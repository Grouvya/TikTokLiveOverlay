const {
  app,
  BrowserWindow,
  ipcMain,
  globalShortcut,
  Tray,
  Menu,
  nativeImage,
  screen,
  shell,
  powerMonitor,
} = require('electron');
const path = require('path');
const fs = require('fs');
const {
  TikTokLiveConnection,
  WebcastEvent,
  ControlEvent,
} = require('tiktok-live-connector');
const { synthesizeEdgeTts } = require('./integrations');

const SETTINGS_FILE = path.join(app.getPath('userData'), 'overlay-settings.json');

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('enable-transparent-visuals');
}
// Prevent Chromium from throttling timers/IPC/audio when overlay is unfocused or locked
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
// Over fullscreen games Windows can report the overlay as "occluded", which pauses painting
// and requestAnimationFrame (chat appears frozen/empty). Disable occlusion-based backgrounding.
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

// Guard main process against transient async WebSocket errors (tiktok-live-connector / msedge-tts)
process.on('uncaughtException', (err) => {
  console.error('[Main] Uncaught exception:', err?.stack || err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[Main] Unhandled rejection:', reason);
});

const DEFAULT_SETTINGS = {
  username: '',
  signApiKey: '',
  savedProfiles: [],
  // Style
  theme: 'glass', // glass | minimal | cyber | compact
  fontFamily: 'Segoe UI',
  textOutline: 'soft', // none | soft | strong
  accentColor: '#fe2c55',
  bgOpacity: 0.45,
  fontSize: 14,
  maxMessages: 100,
  autoFade: false,
  fadeSeconds: 25,
  autoHideQuiet: false,
  quietSeconds: 30,
  showTimestamps: false,
  showUptimeLocked: true,
  showCoinsLocked: true,
  // Chat events & filters
  showGifts: true,
  showFollows: true,
  showShares: false,
  showLikes: false,
  showJoins: false,
  showEmotes: true,
  showBadges: true,
  hideBotCommands: false,
  highlightKeywords: '',
  blockedWords: '',
  mutedUsers: '',
  // System & connection
  autoConnect: false,
  autoReconnect: true,
  launchAtStartup: false,
  hotkeyLock: 'CommandOrControl+Shift+L',
  hotkeyHide: 'CommandOrControl+Shift+H',
  hotkeyMute: 'CommandOrControl+Shift+M',
  hotkeySkipTts: 'CommandOrControl+Shift+S',
  // Narrator (TTS)
  audioMuted: false,
  ttsMode: 'off', // off | all | gifts | command
  ttsAudience: 'all', // all | mod_gifter | vip
  ttsVipUsers: '',
  ttsVoice: '',
  ttsRate: 1.05,
  ttsVolume: 0.85,
  ttsStripEmojis: true,
  ttsSkipSpam: true,
  ttsMaxChars: 140,
  ttsChatTemplate: '{user} says {message}',
  ttsGiftTemplate: '{user} sent {count} {gift}!',
  ttsFollowTemplate: '{user} just followed!',
  ttsOnFollow: false,
  ttsCooldownSec: 2,
  // Window geometry
  bounds: { width: 390, height: 540, x: null, y: null },
};

let mainWindow = null;
let tray = null;
let isClickThrough = false;
let isQuitting = false;
let tiktokConnection = null;
let activeUsername = '';
let manualDisconnect = false;
let connectionGeneration = 0;
let reconnectTimer = null;
let keepOnTopInterval = null;
let saveDiskTimer = null;
let hotkeyStatus = {
  lock: { accel: DEFAULT_SETTINGS.hotkeyLock, ok: true },
  hide: { accel: DEFAULT_SETTINGS.hotkeyHide, ok: true },
  mute: { accel: DEFAULT_SETTINGS.hotkeyMute, ok: true },
  skipTts: { accel: DEFAULT_SETTINGS.hotkeySkipTts, ok: true },
};
let settings = { ...DEFAULT_SETTINGS };

function loadSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
      settings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        bounds: { ...DEFAULT_SETTINGS.bounds, ...(parsed.bounds || {}) },
      };
    }
  } catch (err) {
    console.error('Failed to load settings:', err);
  }
}

function flushSettingsToDisk(sync = false) {
  if (saveDiskTimer) {
    clearTimeout(saveDiskTimer);
    saveDiskTimer = null;
  }
  const json = JSON.stringify(settings, null, 2);
  if (sync) {
    try { fs.writeFileSync(SETTINGS_FILE, json, 'utf8'); } catch (err) {
      console.error('Failed to save settings:', err);
    }
    return;
  }
  fs.promises.writeFile(SETTINGS_FILE, json, 'utf8').catch((err) => {
    console.error('Failed to save settings:', err);
  });
}

function scheduleSettingsDiskWrite() {
  if (saveDiskTimer) clearTimeout(saveDiskTimer);
  saveDiskTimer = setTimeout(() => {
    saveDiskTimer = null;
    flushSettingsToDisk(false);
  }, 250);
}

function saveSettings(partial) {
  const prevHotkeys = {
    hotkeyLock: settings.hotkeyLock,
    hotkeyHide: settings.hotkeyHide,
    hotkeyMute: settings.hotkeyMute,
    hotkeySkipTts: settings.hotkeySkipTts,
  };
  const prevStartup = settings.launchAtStartup;

  settings = {
    ...settings,
    ...partial,
    bounds: {
      ...settings.bounds,
      ...(partial && partial.bounds ? partial.bounds : {}),
    },
  };

  scheduleSettingsDiskWrite();

  if (
    settings.hotkeyLock !== prevHotkeys.hotkeyLock ||
    settings.hotkeyHide !== prevHotkeys.hotkeyHide ||
    settings.hotkeyMute !== prevHotkeys.hotkeyMute ||
    settings.hotkeySkipTts !== prevHotkeys.hotkeySkipTts
  ) {
    registerHotkeys();
    updateTrayMenu();
  }

  if (settings.launchAtStartup !== prevStartup) {
    applyLaunchAtStartup(settings.launchAtStartup);
  }
}

function applyLaunchAtStartup(enabled) {
  try {
    if (app.isPackaged && (process.platform === 'win32' || process.platform === 'darwin')) {
      app.setLoginItemSettings({ openAtLogin: Boolean(enabled), path: process.execPath });
    }
  } catch (err) {
    console.error('Failed to update startup setting:', err);
  }
}

function getAppIconPath() {
  return path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
}

function createTrayIcon() {
  const pngPath = path.join(__dirname, 'assets', 'icon.png');
  if (fs.existsSync(pngPath)) {
    return nativeImage.createFromPath(pngPath).resize({ width: 16, height: 16, quality: 'best' });
  }
  return nativeImage.createFromPath(getAppIconPath()).resize({ width: 16, height: 16 });
}

function getSafeWindowBounds() {
  const display = screen.getPrimaryDisplay();
  const { width: workW, height: workH, x: workX, y: workY } = display.workArea;
  const w = Math.max(280, Math.min(settings.bounds.width || 390, workW));
  const h = Math.max(240, Math.min(settings.bounds.height || 540, workH));

  let x = settings.bounds.x;
  let y = settings.bounds.y;

  if (typeof x !== 'number' || typeof y !== 'number') {
    x = workX + workW - w - 24;
    y = workY + 40;
  } else {
    const displays = screen.getAllDisplays();
    const visible = displays.some((d) => {
      const b = d.bounds;
      return x + w > b.x + 40 && x < b.x + b.width - 40 && y + h > b.y + 40 && y < b.y + b.height - 40;
    });
    if (!visible) {
      x = workX + workW - w - 24;
      y = workY + 40;
    }
  }

  return { x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) };
}

function applyAlwaysOnTop() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
}

function setClickThrough(enabled) {
  isClickThrough = Boolean(enabled);
  if (mainWindow && !mainWindow.isDestroyed()) {
    // Do NOT pass { forward: true }: on Windows it installs a global WH_MOUSE_LL hook
    // that forwards every desktop mouse move to the renderer and causes game/UI freezes.
    mainWindow.setIgnoreMouseEvents(isClickThrough);
    mainWindow.setFocusable(!isClickThrough);
    if (!isClickThrough) {
      applyAlwaysOnTop();
    }
    mainWindow.webContents.send('overlay:click-through-changed', isClickThrough);
  }
  updateTrayMenu();
}

function toggleVisibility() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    mainWindow.showInactive();
    // On Windows, showing a hidden window can reset WS_EX_TRANSPARENT; re-apply click-through state
    mainWindow.setIgnoreMouseEvents(isClickThrough);
    mainWindow.setFocusable(!isClickThrough);
    applyAlwaysOnTop();
  }
  updateTrayMenu();
}

function toggleAudioMute() {
  const next = !settings.audioMuted;
  saveSettings({ audioMuted: next });
  sendToRenderer('overlay:mute-changed', next);
  updateTrayMenu();
}

function snapToCorner(corner) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const current = mainWindow.getBounds();
  const display = screen.getDisplayMatching(current) || screen.getPrimaryDisplay();
  const { width: workW, height: workH, x: workX, y: workY } = display.workArea;
  const pad = 20;
  let x = workX + pad;
  let y = workY + pad;

  if (corner === 'top-right') {
    x = workX + workW - current.width - pad;
  } else if (corner === 'bottom-left') {
    y = workY + workH - current.height - pad;
  } else if (corner === 'bottom-right') {
    x = workX + workW - current.width - pad;
    y = workY + workH - current.height - pad;
  }

  const nextBounds = { x: Math.round(x), y: Math.round(y), width: current.width, height: current.height };
  mainWindow.setBounds(nextBounds);
  saveSettings({ bounds: nextBounds });
  applyAlwaysOnTop();
}

function resetWindowPosition() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const display = screen.getPrimaryDisplay();
  const { width: workW, x: workX, y: workY } = display.workArea;
  const w = 390;
  const h = 540;
  mainWindow.setBounds({ x: Math.round(workX + workW - w - 24), y: Math.round(workY + 40), width: w, height: h });
  mainWindow.show();
  setClickThrough(false);
  applyAlwaysOnTop();
}

function formatHotkeyLabel(accel) {
  return String(accel || '').replace(/CommandOrControl/g, 'Ctrl');
}

function moveToDisplay(displayId) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const displays = screen.getAllDisplays();
  const target = displays.find((d) => String(d.id) === String(displayId));
  if (!target) return;
  const current = mainWindow.getBounds();
  const { x: workX, y: workY, width: workW } = target.workArea;
  const nextBounds = {
    x: Math.round(workX + workW - current.width - 24),
    y: Math.round(workY + 40),
    width: current.width,
    height: current.height,
  };
  mainWindow.setBounds(nextBounds);
  saveSettings({ bounds: nextBounds });
  applyAlwaysOnTop();
}

function normalizeAccelerator(raw, fallback) {
  const str = String(raw || '').trim();
  if (!str) return fallback || '';
  const parts = str.split('+').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return fallback || '';
  const normalized = parts.map((p) => {
    const lower = p.toLowerCase();
    if (lower === 'ctrl' || lower === 'control' || lower === 'cmdorctrl' || lower === 'commandorcontrol') {
      return 'CommandOrControl';
    }
    if (lower === 'shift') return 'Shift';
    if (lower === 'alt' || lower === 'option') return 'Alt';
    if (lower === 'super' || lower === 'meta' || lower === 'win' || lower === 'cmd' || lower === 'command') {
      return 'Super';
    }
    if (lower === 'space') return 'Space';
    if (lower === 'esc' || lower === 'escape') return 'Escape';
    if (/^f\d{1,2}$/i.test(p)) return p.toUpperCase();
    if (p.length === 1) return p.toUpperCase();
    return p;
  });
  return normalized.join('+');
}

function registerHotkeys() {
  globalShortcut.unregisterAll();
  const used = new Set();
  const tryReg = (rawAccel, fallback, fn) => {
    const accel = normalizeAccelerator(rawAccel, fallback);
    if (!accel) return { accel: '', ok: false, reason: 'empty' };
    const key = accel.toLowerCase();
    if (used.has(key)) {
      console.warn(`[Hotkeys] Duplicate accelerator "${accel}"`);
      return { accel, ok: false, reason: 'duplicate' };
    }
    try {
      const ok = globalShortcut.register(accel, fn);
      if (ok) {
        used.add(key);
      } else {
        console.warn(`[Hotkeys] Failed to register "${accel}" (likely in use by another app).`);
      }
      return { accel, ok: Boolean(ok), reason: ok ? '' : 'conflict' };
    } catch (err) {
      console.warn(`[Hotkeys] Invalid accelerator "${accel}":`, err?.message || err);
      return { accel, ok: false, reason: 'invalid' };
    }
  };

  hotkeyStatus = {
    lock: tryReg(settings.hotkeyLock, DEFAULT_SETTINGS.hotkeyLock, () => setClickThrough(!isClickThrough)),
    hide: tryReg(settings.hotkeyHide, DEFAULT_SETTINGS.hotkeyHide, () => toggleVisibility()),
    mute: tryReg(settings.hotkeyMute, DEFAULT_SETTINGS.hotkeyMute, () => toggleAudioMute()),
    skipTts: tryReg(settings.hotkeySkipTts, DEFAULT_SETTINGS.hotkeySkipTts, () => {
      sendToRenderer('overlay:skip-tts');
    }),
  };

  sendToRenderer('overlay:hotkey-status', hotkeyStatus);
  return hotkeyStatus;
}

function updateTrayMenu() {
  if (!tray) return;
  const visible = mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible();
  const displays = screen.getAllDisplays();
  const monitorSubmenu = displays.map((d, idx) => ({
    label: `Monitor ${idx + 1} (${d.size.width}×${d.size.height})${d.id === screen.getPrimaryDisplay().id ? ' · Primary' : ''}`,
    click: () => moveToDisplay(d.id),
  }));

  const menu = Menu.buildFromTemplate([
    { label: `${visible ? 'Hide' : 'Show'} Overlay (${formatHotkeyLabel(settings.hotkeyHide)})`, click: () => toggleVisibility() },
    { label: `${isClickThrough ? 'Unlock' : 'Lock (Click-Through)'} (${formatHotkeyLabel(settings.hotkeyLock)})`, click: () => setClickThrough(!isClickThrough) },
    { label: `${settings.audioMuted ? 'Unmute' : 'Mute'} Narrator (${formatHotkeyLabel(settings.hotkeyMute)})`, click: () => toggleAudioMute() },
    { label: `Skip Current Narrator (${formatHotkeyLabel(settings.hotkeySkipTts || 'Ctrl+Shift+S')})`, click: () => sendToRenderer('overlay:skip-tts') },
    { type: 'separator' },
    {
      label: 'Move to Monitor',
      submenu: monitorSubmenu,
    },
    {
      label: 'Snap to Corner',
      submenu: [
        { label: 'Top Left', click: () => snapToCorner('top-left') },
        { label: 'Top Right', click: () => snapToCorner('top-right') },
        { label: 'Bottom Left', click: () => snapToCorner('bottom-left') },
        { label: 'Bottom Right', click: () => snapToCorner('bottom-right') },
      ],
    },
    { label: 'Reset Position & Size', click: () => resetWindowPosition() },
    { label: 'Re-register Hotkeys', click: () => { registerHotkeys(); updateTrayMenu(); } },
    { type: 'separator' },
    { label: 'Quit TikTok Live Overlay', click: () => { isQuitting = true; app.quit(); } },
  ]);
  tray.setContextMenu(menu);
}

function createWindow() {
  const bounds = getSafeWindowBounds();
  mainWindow = new BrowserWindow({
    ...bounds,
    icon: getAppIconPath(),
    minWidth: 280,
    minHeight: 240,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    resizable: true,
    hasShadow: false,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  applyAlwaysOnTop();
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  let saveBoundsTimer = null;
  const scheduleBoundsSave = () => {
    if (saveBoundsTimer) clearTimeout(saveBoundsTimer);
    saveBoundsTimer = setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) saveSettings({ bounds: mainWindow.getBounds() });
    }, 400);
  };

  mainWindow.on('move', scheduleBoundsSave);
  mainWindow.on('resize', scheduleBoundsSave);
  mainWindow.on('show', () => applyAlwaysOnTop());
  mainWindow.on('blur', () => {
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible()) {
      mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
    }
  });
  mainWindow.on('minimize', () => {
    // A borderless overlay should never stay minimized behind a game
    if (mainWindow && !mainWindow.isDestroyed()) { mainWindow.restore(); applyAlwaysOnTop(); }
  });
  mainWindow.on('unresponsive', () => {
    console.warn('[Window] Renderer became unresponsive');
  });
  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    console.error('[Window] Render process gone:', details?.reason);
    if (!isQuitting && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.reload();
    }
  });
  mainWindow.on('close', (e) => {
    if (!isQuitting) { e.preventDefault(); mainWindow.hide(); updateTrayMenu(); }
  });

  // Surface renderer errors in the main-process log (helps diagnose "connected but nothing shows")
  mainWindow.webContents.on('console-message', (event) => {
    const level = event?.level;
    if (level === 'error' || level === 'warning' || process.env.TLO_DEBUG) {
      console.log(`[Renderer:${level}] ${event?.message} (${event?.sourceId || ''}:${event?.lineNumber || ''})`);
    }
  });

  if (process.env.TLO_SELFTEST) {
    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        if (process.env.TLO_SELFTEST_USER) { connectTikTok(process.env.TLO_SELFTEST_USER, '', false); return; }
        const u = { uniqueId: 'selftest_user', nickname: 'Self Test', avatar: '', badges: [] };
        sendToRenderer('tiktok:status', { status: 'connected', username: 'selftest', message: 'Live · @selftest' });
        for (let i = 0; i < 5; i++) sendToRenderer('tiktok:chat', { id: `t${i}`, type: 'chat', ...u, comment: `hello ${i} გამარჯობა`, emotes: [] });
        sendToRenderer('tiktok:gift', { id: 'g1', type: 'gift', ...u, giftName: 'Rose', giftIcon: '', repeatCount: 3, coins: 3 });
        sendToRenderer('tiktok:viewers', { viewerCount: 1234 });
        sendToRenderer('tiktok:like', { type: 'like', ...u, likeCount: 10, totalLikes: 500 });
      }, 1500);
      setTimeout(async () => {
        try {
          const report = await mainWindow.webContents.executeJavaScript(`JSON.stringify({
            items: document.querySelectorAll('#chatList .chat-item').length,
            texts: [...document.querySelectorAll('#chatList .chat-item')].map(e => e.textContent.slice(0, 60)),
            viewers: document.getElementById('viewerCount').textContent,
            likes: document.getElementById('likeCount').textContent,
            gifts: document.getElementById('giftCount').textContent,
            status: document.getElementById('statusText').textContent,
            emptyHidden: document.getElementById('emptyState').classList.contains('hidden'),
            ttsGen: typeof ttsGeneration !== 'undefined' ? ttsGeneration : -1,
            ttsSpeaking: typeof isSpeaking !== 'undefined' ? isSpeaking : null,
            ttsAudioPlaying: typeof activeTtsAudio !== 'undefined' && !!activeTtsAudio && !activeTtsAudio.paused,
            ttsQueue: typeof ttsQueue !== 'undefined' ? ttsQueue.length : -1,
          })`);
          console.log('[SelfTest]', report, 'alwaysOnTop=', mainWindow.isAlwaysOnTop(), 'visible=', mainWindow.isVisible());
        } catch (err) {
          console.log('[SelfTest] failed', err);
        }
        isQuitting = true;
        app.quit();
      }, Number(process.env.TLO_SELFTEST_MS) || 4000);
    });
  }

  // Z-order watchdog: games, the taskbar and other topmost windows can push the overlay down
  // without clearing its alwaysOnTop flag, so re-assert topmost + raise it every 2.5s (no focus steal).
  keepOnTopInterval = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible() || mainWindow.isMinimized()) return;
    if (mainWindow.isFocused()) return; // don't disturb while user is interacting with the overlay
    mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
    mainWindow.moveTop();
  }, 2500);
}

function sendToRenderer(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function extractImageUrl(imgObj) {
  if (!imgObj) return '';
  if (typeof imgObj === 'string') return imgObj;
  for (const list of [imgObj.urlList, imgObj.url, imgObj.urls]) {
    if (Array.isArray(list) && list.length > 0 && typeof list[0] === 'string') return list[0];
  }
  return '';
}

function extractAvatarUrl(user) {
  if (!user) return '';
  if (typeof user.profilePictureUrl === 'string') return user.profilePictureUrl;
  return extractImageUrl(user.avatarThumb) || extractImageUrl(user.avatarMedium) || extractImageUrl(user.profilePicture) || '';
}

function extractUser(user, hostUsername) {
  const uniqueId = user?.displayId || user?.uniqueId || user?.idStr || 'viewer';
  const nickname = user?.nickname || uniqueId;
  const avatar = extractAvatarUrl(user);
  const badges = [];
  if (hostUsername && uniqueId.toLowerCase() === hostUsername.toLowerCase()) badges.push({ kind: 'host', label: 'HOST' });
  if (user?.userAttr?.isAdmin || user?.isModerator) badges.push({ kind: 'mod', label: 'MOD' });
  if (user?.verified) badges.push({ kind: 'verified', label: '✓' });
  const fanClubName = user?.fansClub?.data?.clubName || user?.fansClubInfo?.fansClubName;
  const fanLevel = user?.fansClub?.data?.level || user?.fansClubInfo?.fansLevel;
  if (fanClubName) badges.push({ kind: 'fan', label: fanLevel ? `${fanClubName} ${fanLevel}` : fanClubName });
  else if (user?.payGrade?.level && Number(user.payGrade.level) >= 5) badges.push({ kind: 'gifter', label: `Lv.${user.payGrade.level}` });
  return { uniqueId, nickname, avatar, badges };
}

function normalizeUsername(raw) {
  if (!raw) return '';
  let value = String(raw).trim();
  const urlMatch = value.match(/tiktok\.com\/@([^/?#]+)/i);
  if (urlMatch && urlMatch[1]) value = urlMatch[1];
  return value.replace(/^@+/, '').trim();
}

function clearReconnectTimer() {
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
}

function scheduleReconnect(username, reasonText) {
  if (manualDisconnect || !settings.autoReconnect || !username || isQuitting) return;
  clearReconnectTimer();
  sendToRenderer('tiktok:status', { status: 'connecting', username, message: `${reasonText || 'Reconnecting'} · retrying in 15s...` });
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (!manualDisconnect && !isQuitting) connectTikTok(username, settings.signApiKey, true);
  }, 15000);
}

function withTimeout(promise, ms, label = 'Operation timed out') {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(label)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

let activeConnCleanup = null;

async function disconnectTikTok(silent = false, isManual = true, invalidatePending = true) {
  if (invalidatePending) connectionGeneration++;
  if (isManual) { manualDisconnect = true; clearReconnectTimer(); }
  if (activeConnCleanup) {
    try { activeConnCleanup(); } catch (e) {}
    activeConnCleanup = null;
  }
  const conn = tiktokConnection;
  tiktokConnection = null;
  activeUsername = '';
  if (conn) {
    try {
      conn.removeAllListeners();
      await withTimeout(Promise.resolve(conn.disconnect()), 2500, 'Disconnect timeout');
    } catch (err) {}
  }
  if (!silent) sendToRenderer('tiktok:status', { status: 'disconnected', username: '', message: 'Disconnected' });
}

async function connectTikTok(rawUsername, signApiKey, isAutoRetry = false) {
  const username = normalizeUsername(rawUsername);
  if (!username) return { ok: false, error: 'Please enter a TikTok username (e.g. @username).' };

  const generation = ++connectionGeneration;
  clearReconnectTimer();
  await disconnectTikTok(true, false, false);
  if (generation !== connectionGeneration) return { ok: false, error: 'Connection superseded.' };
  manualDisconnect = false;
  activeUsername = username;

  if (!isAutoRetry) {
    saveSettings({ username, signApiKey: typeof signApiKey === 'string' ? signApiKey.trim() : settings.signApiKey });
  }

  sendToRenderer('tiktok:status', { status: 'connecting', username, message: `Connecting to @${username}...` });

  const options = {
    processInitialData: true,
    fetchRoomInfoOnConnect: false,
    enableExtendedGiftInfo: false,
  };
  const apiKey = (typeof signApiKey === 'string' ? signApiKey : settings.signApiKey || '').trim();
  if (apiKey) options.signApiKey = apiKey;

  const conn = new TikTokLiveConnection(username, options);
  tiktokConnection = conn;

  const seenMsgIds = new Set();
  const isDuplicate = (data) => {
    const msgId = data?.common?.msgId;
    if (!msgId) return false;
    const key = String(msgId);
    if (seenMsgIds.has(key)) return true;
    seenMsgIds.add(key);
    if (seenMsgIds.size > 600) seenMsgIds.delete(seenMsgIds.values().next().value);
    return false;
  };

  conn.on(ControlEvent.CONNECTED, (state) => {
    if (tiktokConnection !== conn) return;
    sendToRenderer('tiktok:status', { status: 'connected', username, roomId: state?.roomId || '', message: `Live · @${username}` });
  });

  // Silence watchdog: TikTok can hand out a stale/ended room id (e.g. auto-connect before the
  // stream started). The socket then stays open but no events ever arrive. If the room is silent
  // for too long, reconnect so the current live room id is resolved again.
  let lastActivityAt = Date.now();
  let silenceTimer = null;
  const SILENCE_LIMIT_MS = 75000;
  conn.on(ControlEvent.DECODED_DATA, () => { lastActivityAt = Date.now(); });
  silenceTimer = setInterval(() => {
    if (tiktokConnection !== conn) { clearInterval(silenceTimer); silenceTimer = null; return; }
    if (Date.now() - lastActivityAt < SILENCE_LIMIT_MS) return;
    clearInterval(silenceTimer);
    silenceTimer = null;
    console.warn(`[TikTok] No live activity from @${username} for ${SILENCE_LIMIT_MS / 1000}s`);
    if (activeConnCleanup) { activeConnCleanup(); activeConnCleanup = null; }
    tiktokConnection = null;
    try { conn.removeAllListeners(); conn.disconnect().catch(() => {}); } catch (e) {}
    if (!manualDisconnect && settings.autoReconnect && !isQuitting) {
      scheduleReconnect(username, 'No live activity');
    } else {
      sendToRenderer('tiktok:status', { status: 'disconnected', username, message: 'Disconnected after prolonged inactivity' });
    }
  }, 15000);

  conn.on(ControlEvent.DISCONNECTED, ({ code, reason } = {}) => {
    if (tiktokConnection !== conn) return;
    if (activeConnCleanup) { activeConnCleanup(); activeConnCleanup = null; }
    tiktokConnection = null;
    if (!manualDisconnect && settings.autoReconnect) scheduleReconnect(username, 'Connection lost');
    else sendToRenderer('tiktok:status', { status: 'disconnected', username, message: reason ? `Disconnected: ${reason}` : `Disconnected (${code || 'closed'})` });
  });

  conn.on(ControlEvent.ERROR, (err) => {
    if (tiktokConnection !== conn) return;
    const msg = err?.exception?.message || err?.info || err?.message || String(err);
    sendToRenderer('tiktok:error', { message: msg });
  });

  conn.on(WebcastEvent.CHAT, (data) => {
    if (tiktokConnection !== conn || isDuplicate(data)) return;
    const user = extractUser(data?.user, username);
    const comment = data?.content || data?.comment || '';
    const emotes = Array.isArray(data?.emotes) ? data.emotes.map((e) => extractImageUrl(e?.emote?.image || e?.image)).filter(Boolean) : [];
    if (!comment && emotes.length === 0) return;
    sendToRenderer('tiktok:chat', { id: String(data?.common?.msgId || Date.now()), type: 'chat', ...user, comment, emotes });
  });

  conn.on(WebcastEvent.EMOTE, (data) => {
    if (tiktokConnection !== conn || !settings.showEmotes || isDuplicate(data)) return;
    const user = extractUser(data?.user, username);
    const emotes = (Array.isArray(data?.emoteList) ? data.emoteList : []).map((e) => extractImageUrl(e?.image || e?.emote?.image)).filter(Boolean);
    if (emotes.length === 0) return;
    sendToRenderer('tiktok:emote', { id: String(data?.common?.msgId || Date.now()), type: 'emote', ...user, emotes });
  });

  conn.on(WebcastEvent.GIFT, (data) => {
    if (tiktokConnection !== conn) return;
    const giftType = data?.gift?.type ?? data?.giftDetails?.giftType ?? data?.giftType;
    const repeatEnd = data?.repeatEnd === 1 || data?.repeatEnd === true;
    if (giftType === 1 && !repeatEnd) return;
    if (isDuplicate(data)) return;
    const user = extractUser(data?.user, username);
    const giftName = data?.gift?.name || data?.giftDetails?.giftName || data?.extendedGiftInfo?.name || `Gift #${data?.giftId || ''}`;
    const giftIcon = extractImageUrl(data?.gift?.image || data?.giftDetails?.giftImage);
    const repeatCount = Number(data?.repeatCount || data?.comboCount || 1);
    const diamondUnit = Number(
      data?.gift?.diamondCount ?? data?.giftDetails?.diamondCount ?? data?.extendedGiftInfo?.diamond_count ?? 1
    );
    const coins = (Number.isFinite(diamondUnit) && diamondUnit > 0 ? diamondUnit : 1) * repeatCount;
    sendToRenderer('tiktok:gift', { id: String(data?.common?.msgId || Date.now()), type: 'gift', ...user, giftName, giftIcon, repeatCount, coins });
  });

  conn.on(WebcastEvent.FOLLOW, (data) => {
    if (tiktokConnection !== conn || (!settings.showFollows && !settings.ttsOnFollow) || isDuplicate(data)) return;
    sendToRenderer('tiktok:follow', { type: 'follow', ...extractUser(data?.user, username) });
  });

  conn.on(WebcastEvent.SHARE, (data) => {
    if (tiktokConnection !== conn || !settings.showShares || isDuplicate(data)) return;
    sendToRenderer('tiktok:share', { type: 'share', ...extractUser(data?.user, username) });
  });

  let pendingLikeBatch = null;
  let likeFlushTimer = null;
  const flushLikes = () => {
    likeFlushTimer = null;
    if (!pendingLikeBatch || tiktokConnection !== conn) {
      pendingLikeBatch = null;
      return;
    }
    const payload = pendingLikeBatch;
    pendingLikeBatch = null;
    sendToRenderer('tiktok:like', payload);
  };

  conn.on(WebcastEvent.LIKE, (data) => {
    if (tiktokConnection !== conn) return;
    const likeCount = Number(data?.count ?? data?.likeCount ?? 1);
    const totalLikes = Number(data?.total ?? data?.totalLikeCount);
    const safeCount = Number.isFinite(likeCount) ? likeCount : 1;
    const safeTotal = Number.isFinite(totalLikes) ? totalLikes : null;

    if (!pendingLikeBatch) {
      pendingLikeBatch = {
        type: 'like',
        ...extractUser(data?.user, username),
        likeCount: safeCount,
        totalLikes: safeTotal,
      };
    } else {
      pendingLikeBatch.likeCount += safeCount;
      if (safeTotal !== null) {
        pendingLikeBatch.totalLikes = Math.max(pendingLikeBatch.totalLikes || 0, safeTotal);
      }
    }
    if (!likeFlushTimer) likeFlushTimer = setTimeout(flushLikes, 250);
  });

  conn.on(WebcastEvent.MEMBER, (data) => {
    if (tiktokConnection !== conn || !settings.showJoins || isDuplicate(data)) return;
    sendToRenderer('tiktok:join', { type: 'join', ...extractUser(data?.user, username) });
  });

  let lastViewerSentAt = 0;
  let pendingViewerCount = null;
  let viewerFlushTimer = null;
  conn.on(WebcastEvent.ROOM_USER, (data) => {
    if (tiktokConnection !== conn) return;
    const count = Number(data?.total ?? data?.viewerCount);
    if (!Number.isFinite(count)) return;
    const now = Date.now();
    if (now - lastViewerSentAt >= 500) {
      lastViewerSentAt = now;
      pendingViewerCount = null;
      sendToRenderer('tiktok:viewers', { viewerCount: count });
    } else {
      pendingViewerCount = count;
      if (!viewerFlushTimer) {
        viewerFlushTimer = setTimeout(() => {
          viewerFlushTimer = null;
          if (pendingViewerCount !== null && tiktokConnection === conn) {
            lastViewerSentAt = Date.now();
            const val = pendingViewerCount;
            pendingViewerCount = null;
            sendToRenderer('tiktok:viewers', { viewerCount: val });
          }
        }, 500);
      }
    }
  });

  conn.on(WebcastEvent.ROOM_PIN, (data) => {
    if (tiktokConnection !== conn) return;
    const text = data?.chatMessage?.content || data?.chatMessage?.comment || data?.pinMsg?.content || '';
    const nickname = data?.chatMessage?.user?.nickname || data?.chatMessage?.user?.displayId || data?.operator?.nickname || 'Pinned';
    if (text) sendToRenderer('tiktok:room-pin', { nickname, text });
  });

  activeConnCleanup = () => {
    if (likeFlushTimer) { clearTimeout(likeFlushTimer); likeFlushTimer = null; }
    if (viewerFlushTimer) { clearTimeout(viewerFlushTimer); viewerFlushTimer = null; }
    if (silenceTimer) { clearInterval(silenceTimer); silenceTimer = null; }
    pendingLikeBatch = null;
    pendingViewerCount = null;
  };

  conn.on(WebcastEvent.STREAM_END, () => {
    if (tiktokConnection !== conn) return;
    if (activeConnCleanup) { activeConnCleanup(); activeConnCleanup = null; }
    tiktokConnection = null;
    try { conn.removeAllListeners(); conn.disconnect().catch(() => {}); } catch (e) {}
    sendToRenderer('tiktok:status', { status: 'ended', username, message: `@${username}'s live stream ended` });
    if (!manualDisconnect && settings.autoReconnect) scheduleReconnect(username, `@${username} ended`);
  });

  try {
    const state = await withTimeout(conn.connect(), 20000, 'Connection timed out (20s)');
    if (tiktokConnection !== conn) {
      await withTimeout(Promise.resolve(conn.disconnect()), 2000).catch(() => {});
      return { ok: false, error: 'Connection superseded.' };
    }
    return { ok: true, roomId: state?.roomId || '', username };
  } catch (err) {
    if (tiktokConnection !== conn || generation !== connectionGeneration) {
      return { ok: false, error: 'Connection superseded.' };
    }
    if (activeConnCleanup) { activeConnCleanup(); activeConnCleanup = null; }
    tiktokConnection = null;
    try { conn.removeAllListeners(); conn.disconnect().catch(() => {}); } catch (e) {}
    const rawMsg = err?.message || String(err);
    let friendlyMsg = rawMsg;
    if (/offline|not live|UserOfflineError/i.test(rawMsg)) friendlyMsg = `@${username} is not currently live.`;
    else if (/rate.?limit|429/i.test(rawMsg)) friendlyMsg = `Rate limited by sign server. Try again shortly or add an Euler Stream API key.`;
    if (!manualDisconnect && settings.autoReconnect) scheduleReconnect(username, friendlyMsg);
    else sendToRenderer('tiktok:status', { status: 'error', username, message: friendlyMsg });
    return { ok: false, error: friendlyMsg };
  }
}

// IPC handlers
ipcMain.handle('settings:get', () => settings);
ipcMain.handle('settings:update', (_e, partial) => { saveSettings(partial); return settings; });
ipcMain.handle('settings:reset', () => {
  const keepBounds = settings.bounds;
  const wasStartup = Boolean(settings.launchAtStartup);
  settings = { ...DEFAULT_SETTINGS, bounds: keepBounds };
  if (wasStartup) applyLaunchAtStartup(false);
  saveSettings({});
  registerHotkeys();
  updateTrayMenu();
  return settings;
});
ipcMain.handle('overlay:get-displays', () => {
  const primaryId = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((d, idx) => ({
    id: d.id,
    label: `Monitor ${idx + 1} (${d.size.width}×${d.size.height})${d.id === primaryId ? ' · Primary' : ''}`,
  }));
});
ipcMain.handle('overlay:move-to-display', (_e, displayId) => { moveToDisplay(displayId); return { ok: true }; });
ipcMain.handle('tiktok:connect', (_e, { username, signApiKey }) => connectTikTok(username, signApiKey, false));
ipcMain.handle('tiktok:disconnect', async () => { await disconnectTikTok(false, true); return { ok: true }; });
ipcMain.handle('overlay:set-click-through', (_e, enabled) => { setClickThrough(enabled); return { clickThrough: isClickThrough }; });
ipcMain.handle('overlay:snap', (_e, corner) => { snapToCorner(corner); return { ok: true }; });
ipcMain.handle('tts:synthesize', (_e, { text, voice, rate }) => synthesizeEdgeTts(text, voice, rate));
ipcMain.handle('system:open-external', (_e, url) => {
  if (/^https:\/\//i.test(String(url || ''))) {
    shell.openExternal(String(url));
  }
  return { ok: true };
});
ipcMain.handle('overlay:hide', () => { if (mainWindow && !mainWindow.isDestroyed()) { mainWindow.hide(); updateTrayMenu(); } });
ipcMain.handle('overlay:quit', () => { isQuitting = true; app.quit(); });
ipcMain.handle('hotkeys:status', () => hotkeyStatus);
ipcMain.handle('hotkeys:reregister', () => {
  const status = registerHotkeys();
  updateTrayMenu();
  return status;
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) { mainWindow.show(); applyAlwaysOnTop(); }
  });

  app.whenReady().then(() => {
    loadSettings();
    createWindow();
    tray = new Tray(createTrayIcon());
    tray.setToolTip('TikTok Live Overlay');
    tray.on('double-click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) { mainWindow.show(); setClickThrough(false); applyAlwaysOnTop(); }
    });
    registerHotkeys();
    updateTrayMenu();
    powerMonitor.on('resume', () => {
      setTimeout(() => { registerHotkeys(); applyAlwaysOnTop(); }, 1000);
    });
    powerMonitor.on('unlock-screen', () => {
      setTimeout(() => { registerHotkeys(); applyAlwaysOnTop(); }, 500);
    });
    screen.on('display-metrics-changed', () => {
      if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible()) applyAlwaysOnTop();
    });
    screen.on('display-added', () => setTimeout(() => { registerHotkeys(); updateTrayMenu(); }, 500));
    screen.on('display-removed', () => setTimeout(() => { registerHotkeys(); updateTrayMenu(); }, 500));
    if (settings.autoConnect && settings.username) {
      setTimeout(() => connectTikTok(settings.username, settings.signApiKey, false), 1200);
    }
  });

  app.on('will-quit', async () => {
    clearReconnectTimer();
    if (keepOnTopInterval) clearInterval(keepOnTopInterval);
    flushSettingsToDisk(true);
    globalShortcut.unregisterAll();
    await disconnectTikTok(true, true);
  });

  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
