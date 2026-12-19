// DOM Elements
const overlayEl = document.getElementById('overlay');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const viewerBadge = document.getElementById('viewerBadge');
const viewerCountEl = document.getElementById('viewerCount');
const likeBadge = document.getElementById('likeBadge');
const likeCountEl = document.getElementById('likeCount');
const giftBadge = document.getElementById('giftBadge');
const giftCountEl = document.getElementById('giftCount');

const connectForm = document.getElementById('connectForm');
const usernameInput = document.getElementById('usernameInput');
const profileSelect = document.getElementById('profileSelect');
const btnSaveProfile = document.getElementById('btnSaveProfile');
const btnConnect = document.getElementById('btnConnect');
const btnDemo = document.getElementById('btnDemo');
const btnMute = document.getElementById('btnMute');
const iconSoundOn = document.getElementById('iconSoundOn');
const iconSoundOff = document.getElementById('iconSoundOff');
const btnLock = document.getElementById('btnLock');
const btnSettings = document.getElementById('btnSettings');
const btnHide = document.getElementById('btnHide');
const btnQuit = document.getElementById('btnQuit');
const lockedPill = document.getElementById('lockedPill');
const lockedHotkeyLabel = document.getElementById('lockedHotkeyLabel');
const lockedViewerBadge = document.getElementById('lockedViewerBadge');
const lockedViewerCount = document.getElementById('lockedViewerCount');
const lockedLikeBadge = document.getElementById('lockedLikeBadge');
const lockedLikeCount = document.getElementById('lockedLikeCount');
const lockedGiftBadge = document.getElementById('lockedGiftBadge');
const lockedGiftCount = document.getElementById('lockedGiftCount');
const lockedCoinBadge = document.getElementById('lockedCoinBadge');
const lockedCoinCount = document.getElementById('lockedCoinCount');
const lockedUptimeBadge = document.getElementById('lockedUptimeBadge');
const lockedUptimeVal = document.getElementById('lockedUptimeVal');
const settingsPanel = document.getElementById('settingsPanel');

// Style tab
const themeSelect = document.getElementById('themeSelect');
const fontFamilySelect = document.getElementById('fontFamilySelect');
const outlineSelect = document.getElementById('outlineSelect');
const accentColorInput = document.getElementById('accentColorInput');
const opacityRange = document.getElementById('opacityRange');
const opacityVal = document.getElementById('opacityVal');
const fontSizeRange = document.getElementById('fontSizeRange');
const fontSizeVal = document.getElementById('fontSizeVal');
const chkAutoFade = document.getElementById('chkAutoFade');
const fadeSecondsInput = document.getElementById('fadeSecondsInput');
const chkAutoHideQuiet = document.getElementById('chkAutoHideQuiet');
const quietSecondsInput = document.getElementById('quietSecondsInput');
const chkTimestamps = document.getElementById('chkTimestamps');
const chkLockedUptime = document.getElementById('chkLockedUptime');
const chkLockedCoins = document.getElementById('chkLockedCoins');
const monitorSelect = document.getElementById('monitorSelect');

// Chat & System tab
const chkGifts = document.getElementById('chkGifts');
const chkFollows = document.getElementById('chkFollows');
const chkShares = document.getElementById('chkShares');
const chkLikes = document.getElementById('chkLikes');
const chkJoins = document.getElementById('chkJoins');
const chkEmotes = document.getElementById('chkEmotes');
const chkBadges = document.getElementById('chkBadges');
const chkHideBot = document.getElementById('chkHideBot');
const highlightInput = document.getElementById('highlightInput');
const blockedWordsInput = document.getElementById('blockedWordsInput');
const mutedUsersInput = document.getElementById('mutedUsersInput');
const btnUnmuteAll = document.getElementById('btnUnmuteAll');
const chkAutoConnect = document.getElementById('chkAutoConnect');
const chkAutoReconnect = document.getElementById('chkAutoReconnect');
const chkStartup = document.getElementById('chkStartup');
const hkLock = document.getElementById('hkLock');
const hkHide = document.getElementById('hkHide');
const hkMute = document.getElementById('hkMute');
const hkSkipTts = document.getElementById('hkSkipTts');
const hotkeyStatusEl = document.getElementById('hotkeyStatus');
const apiKeyInput = document.getElementById('apiKeyInput');
const btnClearChat = document.getElementById('btnClearChat');
const btnResetSettings = document.getElementById('btnResetSettings');

// Narrator (TTS) tab
const ttsModeSelect = document.getElementById('ttsModeSelect');
const chkTtsFollow = document.getElementById('chkTtsFollow');
const ttsAudienceSelect = document.getElementById('ttsAudienceSelect');
const ttsVipInput = document.getElementById('ttsVipInput');
const chkTtsStripEmoji = document.getElementById('chkTtsStripEmoji');
const chkTtsSkipSpam = document.getElementById('chkTtsSkipSpam');
const ttsMaxCharsInput = document.getElementById('ttsMaxCharsInput');
const ttsVoiceSelect = document.getElementById('ttsVoiceSelect');
const ttsRateRange = document.getElementById('ttsRateRange');
const ttsRateVal = document.getElementById('ttsRateVal');
const ttsVolRange = document.getElementById('ttsVolRange');
const ttsVolVal = document.getElementById('ttsVolVal');
const ttsCooldownInput = document.getElementById('ttsCooldownInput');
const ttsChatTplInput = document.getElementById('ttsChatTplInput');
const ttsGiftTplInput = document.getElementById('ttsGiftTplInput');
const ttsFollowTplInput = document.getElementById('ttsFollowTplInput');
const btnSkipTts = document.getElementById('btnSkipTts');
const btnTestTts = document.getElementById('btnTestTts');

// Pinned & Chat
const pinnedBanner = document.getElementById('pinnedBanner');
const pinnedContent = document.getElementById('pinnedContent');
const btnUnpin = document.getElementById('btnUnpin');
const chatList = document.getElementById('chatList');
const emptyState = document.getElementById('emptyState');
const scrollToBottomBtn = document.getElementById('scrollToBottom');
const btnDonate = document.getElementById('btnDonate');

let currentSettings = {};
let connectionState = 'disconnected';
let isUserScrolledUp = false;
let isHoveringChat = false;
let isLocked = false;
let quietTimer = null;
let ttsQueue = [];
let isSpeaking = false;
let activeTtsAudio = null;
let ttsWatchdog = null;
let ttsGeneration = 0;
let isConnectingBusy = false;
let scrollRafId = null;
let pendingRows = [];
let flushRowsRafId = null;
let uptimeIntervalId = null;
let cachedMutedUsers = [];
let cachedBlockedWords = [];
let cachedHighlightKeywords = [];
let cachedVipUsers = [];
const userLastTts = new Map();
const userColorCache = new Map();
let demoIndex = 0;
let sessionGiftCount = 0;
let sessionCoinCount = 0;
let sessionLikeCount = 0;
let connectedAt = 0;

const USER_COLORS = [
  '#25F4EE', '#FF6B8B', '#FFD166', '#7BF1A8', '#A78BFA',
  '#38BDF8', '#FB923C', '#F472B6', '#4ADE80', '#FACC15',
];

const DEMO_MESSAGES = [
  { nickname: 'AlexGaming', uniqueId: 'alexgaming', badges: [{ kind: 'mod', label: 'MOD' }], comment: 'Let’s gooo! That clutch was insane 🔥' },
  { nickname: 'Giorgi', uniqueId: 'giorgi_ge', badges: [], comment: 'გამარჯობა! მაგარი სტრიმია 🔥' },
  { nickname: 'Mina_TT', uniqueId: 'mina_tt', badges: [{ kind: 'fan', label: 'VIP 8' }], comment: 'Overlay looks super clean over the game!' },
];

const EDGE_VOICES = [
  { id: 'edge:ka-GE-EkaNeural', label: '🇬🇪 Georgian Neural (Eka - Female)' },
  { id: 'edge:ka-GE-GiorgiNeural', label: '🇬🇪 Georgian Neural (Giorgi - Male)' },
  { id: 'edge:en-US-AriaNeural', label: '🇺🇸 English Neural (Aria - Female)' },
  { id: 'edge:en-US-GuyNeural', label: '🇺🇸 English Neural (Guy - Male)' },
  { id: 'edge:ru-RU-SvetlanaNeural', label: '🇷🇺 Russian Neural (Svetlana)' },
  { id: 'edge:tr-TR-EmelNeural', label: '🇹🇷 Turkish Neural (Emel)' },
  { id: 'edge:ar-SA-ZariyahNeural', label: '🇸🇦 Arabic Neural (Zariyah)' },
  { id: 'edge:es-ES-ElviraNeural', label: '🇪🇸 Spanish Neural (Elvira)' },
];

const GEORGIAN_REGEX = /[\u10A0-\u10FF]/;
const CYRILLIC_REGEX = /[\u0400-\u04FF]/;
const ARABIC_REGEX = /[\u0600-\u06FF]/;
const TURKISH_REGEX = /[ğĞşŞıİçÇöÖüÜ]/;
const SPANISH_REGEX = /[ñÑ¿¡áéíóúÁÉÍÓÚ]/;

function detectAutoNeuralVoice(text) {
  const str = String(text || '');
  if (GEORGIAN_REGEX.test(str)) return 'ka-GE-EkaNeural';
  if (CYRILLIC_REGEX.test(str)) return 'ru-RU-SvetlanaNeural';
  if (ARABIC_REGEX.test(str)) return 'ar-SA-ZariyahNeural';
  if (TURKISH_REGEX.test(str)) return 'tr-TR-EmelNeural';
  if (SPANISH_REGEX.test(str)) return 'es-ES-ElviraNeural';
  return '';
}

function sanitizeTtsText(rawText) {
  let text = String(rawText || '').trim();
  if (!text) return '';
  if (currentSettings.ttsStripEmojis !== false) {
    text = text
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  if (!text) return '';
  if (currentSettings.ttsSkipSpam !== false) {
    // Skip repeated single-character spam like "aaaaaaaa" or "!!!!!!!"
    if (/(.)\1{5,}/u.test(text)) return '';
  }
  const maxChars = Math.max(30, Math.min(300, Number(currentSettings.ttsMaxChars) || 140));
  return text.slice(0, maxChars);
}

function isUserAllowedForTts(uniqueId, nickname, badges) {
  const audience = currentSettings.ttsAudience || 'all';
  if (audience === 'all') return true;
  if (audience === 'mod_gifter') {
    const list = Array.isArray(badges) ? badges : [];
    return list.some((b) => b.kind === 'mod' || b.kind === 'host' || b.kind === 'gifter' || b.kind === 'fan');
  }
  if (audience === 'vip') {
    if (cachedVipUsers.length === 0) return false;
    const u = String(uniqueId || '').toLowerCase().replace(/^@/, '');
    const n = String(nickname || '').toLowerCase();
    return cachedVipUsers.some((c) => c === u || c === n);
  }
  return true;
}

function clearTtsWatchdog() {
  if (ttsWatchdog) {
    clearTimeout(ttsWatchdog);
    ttsWatchdog = null;
  }
}

function armTtsWatchdog(ms = 20000) {
  clearTtsWatchdog();
  ttsWatchdog = setTimeout(() => {
    ttsWatchdog = null;
    skipCurrentTts();
  }, ms);
}

function skipCurrentTts() {
  ttsGeneration += 1;
  clearTtsWatchdog();
  if (activeTtsAudio) {
    try { activeTtsAudio.pause(); activeTtsAudio.src = ''; } catch (e) {}
    activeTtsAudio = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  isSpeaking = false;
  processTtsQueue();
}
const GEORGIAN_PHONETIC = {
  'ა': 'a', 'ბ': 'b', 'გ': 'g', 'დ': 'd', 'ე': 'e', 'ვ': 'v', 'ზ': 'z', 'თ': 't',
  'ი': 'i', 'კ': 'k', 'ლ': 'l', 'მ': 'm', 'ნ': 'n', 'ო': 'o', 'პ': 'p', 'ჟ': 'zh',
  'რ': 'r', 'ს': 's', 'ტ': 't', 'უ': 'u', 'ფ': 'p', 'ქ': 'k', 'ღ': 'gh', 'ყ': 'q',
  'შ': 'sh', 'ჩ': 'ch', 'ც': 'ts', 'ძ': 'dz', 'წ': 'ts', 'ჭ': 'ch', 'ხ': 'kh', 'ჯ': 'j', 'ჰ': 'h',
};

function transliterateGeorgianLocal(text) {
  return String(text || '').replace(/[\u10D0-\u10F0]/g, (ch) => GEORGIAN_PHONETIC[ch] || ch);
}

function getUserColor(name) {
  const str = String(name || 'user');
  const cached = userColorCache.get(str);
  if (cached) return cached;
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  const color = USER_COLORS[Math.abs(hash) % USER_COLORS.length];
  if (userColorCache.size >= 500) userColorCache.delete(userColorCache.keys().next().value);
  userColorCache.set(str, color);
  return color;
}

function parseList(csv) {
  return String(csv || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

function formatHotkeyDisplay(accel) {
  return String(accel || '').replace(/CommandOrControl/g, 'Ctrl');
}

function normalizeHotkeyInput(val) {
  return String(val || '')
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (/^(ctrl|control|commandorcontrol)$/i.test(p) ? 'CommandOrControl' : p.length === 1 ? p.toUpperCase() : p))
    .join('+');
}

function applyHotkeyStatus(status) {
  if (!status || !hotkeyStatusEl) return;
  const map = [
    ['lock', hkLock, 'Lock'],
    ['hide', hkHide, 'Hide'],
    ['mute', hkMute, 'Mute'],
    ['skipTts', hkSkipTts, 'Skip TTS'],
  ];
  const failed = [];
  map.forEach(([key, inputEl, label]) => {
    const entry = status[key];
    const ok = !entry || entry.ok !== false;
    if (inputEl) {
      inputEl.classList.toggle('hotkey-error', !ok);
      inputEl.title = ok ? '' : `${label} hotkey conflicted with another app — try another combo`;
    }
    if (!ok) failed.push(`${label} (${formatHotkeyDisplay(entry.accel)})`);
  });

  if (failed.length > 0) {
    hotkeyStatusEl.textContent = `⚠ Hotkey in use by another app: ${failed.join(', ')}. Change it (e.g. Ctrl+Alt+L) or use the System Tray icon.`;
    hotkeyStatusEl.classList.remove('hidden');
  } else {
    hotkeyStatusEl.textContent = '';
    hotkeyStatusEl.classList.add('hidden');
  }
}

// ==========================================
// Narrator (Georgian Neural + System Voices)
// ==========================================
function populateVoices() {
  const prev = currentSettings.ttsVoice || ttsVoiceSelect.value;
  ttsVoiceSelect.innerHTML = '<option value="">Auto (Georgian Neural + System)</option>';

  const neuralGroup = document.createElement('optgroup');
  neuralGroup.label = 'Online Neural Voices (Georgian & HD)';
  EDGE_VOICES.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.label;
    neuralGroup.appendChild(opt);
  });
  ttsVoiceSelect.appendChild(neuralGroup);

  if (window.speechSynthesis) {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const sysGroup = document.createElement('optgroup');
      sysGroup.label = 'Windows System Voices';
      voices.forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = `${v.name} (${v.lang})`;
        sysGroup.appendChild(opt);
      });
      ttsVoiceSelect.appendChild(sysGroup);
    }
  }

  if (prev) ttsVoiceSelect.value = prev;
}
populateVoices();
if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = populateVoices;

function applyTemplate(tpl, vars) {
  return String(tpl || '')
    .replace(/\{user\}/gi, vars.user || 'Someone')
    .replace(/\{message\}/gi, vars.message || '')
    .replace(/\{gift\}/gi, vars.gift || 'a gift')
    .replace(/\{count\}/gi, String(vars.count || 1))
    .trim();
}

function rebuildFilterCaches() {
  cachedMutedUsers = parseList(currentSettings.mutedUsers).map((m) => m.replace(/^@/, ''));
  cachedBlockedWords = parseList(currentSettings.blockedWords);
  cachedHighlightKeywords = parseList(currentSettings.highlightKeywords);
  cachedVipUsers = parseList(currentSettings.ttsVipUsers).map((v) => v.replace(/^@/, ''));
}

function canUserTriggerTts(uniqueId) {
  const cdSec = Math.max(0, Number(currentSettings.ttsCooldownSec) || 0);
  if (cdSec === 0 || !uniqueId) return true;
  const key = String(uniqueId).toLowerCase();
  const now = Date.now();
  const last = userLastTts.get(key) || 0;
  if (now - last < cdSec * 1000) return false;
  userLastTts.set(key, now);
  // Prevent unbounded memory growth on long streams
  if (userLastTts.size > 500) {
    const cutoff = now - Math.max(cdSec * 1000, 60000);
    for (const [k, ts] of userLastTts.entries()) {
      if (ts < cutoff) userLastTts.delete(k);
    }
  }
  return true;
}

function speakWithSystemVoice(text, myGen) {
  if (myGen !== ttsGeneration) return;
  if (!window.speechSynthesis || currentSettings.audioMuted) {
    clearTtsWatchdog();
    isSpeaking = false;
    processTtsQueue();
    return;
  }
  const safeText = GEORGIAN_REGEX.test(text) ? transliterateGeorgianLocal(text) : text;
  const utter = new SpeechSynthesisUtterance(safeText);
  utter.rate = Number(currentSettings.ttsRate) || 1.05;
  utter.volume = Math.max(0, Math.min(1, Number(currentSettings.ttsVolume) || 0.85));
  if (currentSettings.ttsVoice && !currentSettings.ttsVoice.startsWith('edge:')) {
    const voice = window.speechSynthesis.getVoices().find((v) => v.name === currentSettings.ttsVoice);
    if (voice) utter.voice = voice;
  }
  const done = () => {
    if (myGen !== ttsGeneration) return;
    clearTtsWatchdog();
    isSpeaking = false;
    processTtsQueue();
  };
  utter.onend = done;
  utter.onerror = done;
  armTtsWatchdog(20000);
  window.speechSynthesis.speak(utter);
}

async function processTtsQueue() {
  if (isSpeaking || ttsQueue.length === 0 || currentSettings.audioMuted) return;
  const text = ttsQueue.shift();
  isSpeaking = true;
  const myGen = ++ttsGeneration;

  const selected = currentSettings.ttsVoice || '';
  let edgeVoice = '';

  if (selected.startsWith('edge:')) edgeVoice = selected.slice(5);
  else edgeVoice = detectAutoNeuralVoice(text);

  if (edgeVoice) {
    try {
      const res = await window.overlayAPI.synthesizeTts(text, edgeVoice, Number(currentSettings.ttsRate) || 1.05);
      // Discard stale result if user skipped/muted while synthesis was in-flight
      if (myGen !== ttsGeneration) return;
      if (currentSettings.audioMuted) { clearTtsWatchdog(); isSpeaking = false; return; }
      if (res && res.ok && res.dataUrl) {
        const audio = new Audio(res.dataUrl);
        activeTtsAudio = audio;
        audio.volume = Math.max(0, Math.min(1, Number(currentSettings.ttsVolume) || 0.85));
        audio.onended = () => {
          if (myGen !== ttsGeneration) return;
          clearTtsWatchdog();
          activeTtsAudio = null;
          isSpeaking = false;
          processTtsQueue();
        };
        audio.onerror = () => {
          if (myGen !== ttsGeneration) return;
          clearTtsWatchdog();
          activeTtsAudio = null;
          speakWithSystemVoice(text, myGen);
        };
        armTtsWatchdog(25000);
        await audio.play();
        return;
      }
    } catch (err) {
      if (myGen !== ttsGeneration) return;
      clearTtsWatchdog();
      activeTtsAudio = null;
    }
  }

  speakWithSystemVoice(text, myGen);
}

function enqueueTts(text) {
  if (currentSettings.audioMuted || !text) return;
  if (ttsQueue.length >= 5) ttsQueue.shift();
  ttsQueue.push(String(text).slice(0, 220));
  processTtsQueue();
}

function stopTts() {
  ttsGeneration += 1;
  clearTtsWatchdog();
  ttsQueue = [];
  isSpeaking = false;
  if (activeTtsAudio) {
    try { activeTtsAudio.pause(); activeTtsAudio.src = ''; } catch (e) {}
    activeTtsAudio = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// ==========================================
// Settings & Visual Helpers
// ==========================================
function resetQuietTimer() {
  overlayEl.classList.remove('quiet-hidden');
  if (quietTimer) { clearTimeout(quietTimer); quietTimer = null; }
  if (!currentSettings.autoHideQuiet || !isLocked) return;
  const secs = Math.max(10, Number(currentSettings.quietSeconds) || 30);
  quietTimer = setTimeout(() => {
    if (currentSettings.autoHideQuiet && isLocked) overlayEl.classList.add('quiet-hidden');
  }, secs * 1000);
}

function updateMuteUi() {
  const muted = Boolean(currentSettings.audioMuted);
  iconSoundOn.classList.toggle('hidden', muted);
  iconSoundOff.classList.toggle('hidden', !muted);
  btnMute.classList.toggle('muted-state', muted);
  if (muted) stopTts();
}

function renderProfiles() {
  const profiles = Array.isArray(currentSettings.savedProfiles) ? currentSettings.savedProfiles : [];
  profileSelect.innerHTML = '<option value="">Profiles</option>';
  profiles.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p;
    opt.textContent = `@${p}`;
    profileSelect.appendChild(opt);
  });
  profileSelect.classList.toggle('hidden', profiles.length === 0);
}

function applyAllSettingsToUi() {
  const s = currentSettings;
  document.body.dataset.theme = s.theme || 'glass';
  document.body.dataset.outline = s.textOutline || 'soft';

  const alpha = Math.max(0, Math.min(0.95, Number(s.bgOpacity) || 0));
  const fontSize = Math.max(11, Math.min(24, Number(s.fontSize) || 14));
  const fontFam = s.fontFamily || 'Segoe UI';
  document.documentElement.style.setProperty('--bg-alpha', String(alpha));
  document.body.classList.toggle('no-blur', alpha <= 0.01);
  document.documentElement.style.setProperty('--font-size', `${fontSize}px`);
  document.documentElement.style.setProperty('--font-family', `'${fontFam}', 'Segoe UI', sans-serif`);
  if (s.accentColor) document.documentElement.style.setProperty('--accent-pink', s.accentColor);

  themeSelect.value = s.theme || 'glass';
  fontFamilySelect.value = fontFam;
  outlineSelect.value = s.textOutline || 'soft';
  accentColorInput.value = s.accentColor || '#fe2c55';
  opacityRange.value = String(Math.round(alpha * 100));
  opacityVal.textContent = `${Math.round(alpha * 100)}%`;
  fontSizeRange.value = String(fontSize);
  fontSizeVal.textContent = `${fontSize}px`;
  chkAutoFade.checked = Boolean(s.autoFade);
  fadeSecondsInput.value = String(s.fadeSeconds || 25);
  chkAutoHideQuiet.checked = Boolean(s.autoHideQuiet);
  quietSecondsInput.value = String(s.quietSeconds || 30);
  chkTimestamps.checked = Boolean(s.showTimestamps);
  chkLockedUptime.checked = s.showUptimeLocked !== false;
  chkLockedCoins.checked = s.showCoinsLocked !== false;

  chkGifts.checked = Boolean(s.showGifts);
  chkFollows.checked = Boolean(s.showFollows);
  chkShares.checked = Boolean(s.showShares);
  chkLikes.checked = Boolean(s.showLikes);
  chkJoins.checked = Boolean(s.showJoins);
  chkEmotes.checked = Boolean(s.showEmotes);
  chkBadges.checked = Boolean(s.showBadges);
  chkHideBot.checked = Boolean(s.hideBotCommands);
  highlightInput.value = s.highlightKeywords || '';
  blockedWordsInput.value = s.blockedWords || '';
  mutedUsersInput.value = s.mutedUsers || '';
  chkAutoConnect.checked = Boolean(s.autoConnect);
  chkAutoReconnect.checked = Boolean(s.autoReconnect);
  chkStartup.checked = Boolean(s.launchAtStartup);
  hkLock.value = formatHotkeyDisplay(s.hotkeyLock);
  hkHide.value = formatHotkeyDisplay(s.hotkeyHide);
  hkMute.value = formatHotkeyDisplay(s.hotkeyMute);
  hkSkipTts.value = formatHotkeyDisplay(s.hotkeySkipTts || 'CommandOrControl+Shift+S');
  lockedHotkeyLabel.textContent = formatHotkeyDisplay(s.hotkeyLock) || 'Ctrl+Shift+L';
  apiKeyInput.value = s.signApiKey || '';

  ttsModeSelect.value = s.ttsMode || 'off';
  chkTtsFollow.checked = Boolean(s.ttsOnFollow);
  ttsAudienceSelect.value = s.ttsAudience || 'all';
  ttsVipInput.value = s.ttsVipUsers || '';
  chkTtsStripEmoji.checked = s.ttsStripEmojis !== false;
  chkTtsSkipSpam.checked = s.ttsSkipSpam !== false;
  ttsMaxCharsInput.value = String(s.ttsMaxChars || 140);
  if (s.ttsVoice) ttsVoiceSelect.value = s.ttsVoice;
  const rate = Number(s.ttsRate) || 1.05;
  ttsRateRange.value = String(rate);
  ttsRateVal.textContent = `${rate.toFixed(2)}x`;
  const rawVol = Number(s.ttsVolume);
  const volPct = Math.round((Number.isFinite(rawVol) ? rawVol : 0.85) * 100);
  ttsVolRange.value = String(volPct);
  ttsVolVal.textContent = `${volPct}%`;
  ttsCooldownInput.value = String(s.ttsCooldownSec ?? 2);
  ttsChatTplInput.value = s.ttsChatTemplate || '{user} says {message}';
  ttsGiftTplInput.value = s.ttsGiftTemplate || '{user} sent {count} {gift}!';
  ttsFollowTplInput.value = s.ttsFollowTemplate || '{user} just followed!';

  if (s.showUptimeLocked === false) lockedUptimeBadge.classList.add('hidden');
  if (s.showCoinsLocked === false) lockedCoinBadge.classList.add('hidden');

  rebuildFilterCaches();
  renderProfiles();
  updateMuteUi();
  resetQuietTimer();
}

function savePartial(partial) {
  currentSettings = { ...currentSettings, ...partial };
  if (
    partial &&
    ('mutedUsers' in partial || 'blockedWords' in partial || 'highlightKeywords' in partial || 'ttsVipUsers' in partial)
  ) {
    rebuildFilterCaches();
  }
  window.overlayAPI.updateSettings(partial);
}

function setStatus(status, message) {
  connectionState = status;
  statusDot.className = `status-dot ${status}`;
  statusText.textContent = message || 'TikTok Live Overlay';
  if (status === 'connected') {
    btnConnect.textContent = 'Disconnect';
    btnConnect.classList.add('disconnect');
  } else if (status === 'connecting') {
    btnConnect.textContent = 'Cancel';
    btnConnect.classList.add('disconnect');
  } else {
    btnConnect.textContent = 'Connect';
    btnConnect.classList.remove('disconnect');
    viewerBadge.classList.add('hidden');
    lockedViewerBadge.classList.add('hidden');
    likeBadge.classList.add('hidden');
    lockedLikeBadge.classList.add('hidden');
    giftBadge.classList.add('hidden');
    lockedGiftBadge.classList.add('hidden');
    lockedCoinBadge.classList.add('hidden');
    lockedUptimeBadge.classList.add('hidden');
    sessionGiftCount = 0;
    sessionCoinCount = 0;
    sessionLikeCount = 0;
    connectedAt = 0;
    stopUptimeClock();
  }
}

// ==========================================
// Chat Rendering & Filtering
// ==========================================
function isUserMuted(uniqueId, nickname) {
  if (cachedMutedUsers.length === 0) return false;
  const u = String(uniqueId || '').toLowerCase().replace(/^@/, '');
  const n = String(nickname || '').toLowerCase();
  return cachedMutedUsers.some((c) => c === u || c === n);
}

function containsBlockedWord(text) {
  if (cachedBlockedWords.length === 0 || !text) return false;
  const lower = String(text).toLowerCase();
  return cachedBlockedWords.some((w) => lower.includes(w));
}

function shouldHighlight(text) {
  if (cachedHighlightKeywords.length === 0 || !text) return false;
  const lower = String(text).toLowerCase();
  return cachedHighlightKeywords.some((k) => lower.includes(k));
}

function scheduleFadeIfEnabled(el) {
  if (!currentSettings.autoFade) return;
  const delayMs = Math.max(5, Number(currentSettings.fadeSeconds) || 25) * 1000;
  setTimeout(() => {
    if (!el.isConnected) return;
    el.classList.add('fading');
    setTimeout(() => { if (el.isConnected) el.remove(); }, 650);
  }, delayMs);
}

function trimOldMessages() {
  const max = Number(currentSettings.maxMessages) || 100;
  // chatList contains #emptyState plus .chat-item children; trim oldest .chat-item in O(1)
  while (chatList.childElementCount - 1 > max) {
    const first = chatList.firstElementChild === emptyState
      ? emptyState.nextElementSibling
      : chatList.firstElementChild;
    if (!first || first === emptyState) break;
    first.remove();
  }
}

function scrollChatIfPinned() {
  if (isUserScrolledUp) {
    scrollToBottomBtn.classList.remove('hidden');
    return;
  }
  if (isHoveringChat || scrollRafId !== null) return;
  // setTimeout instead of requestAnimationFrame: rAF is paused when Windows treats the
  // overlay as occluded (e.g. over fullscreen games), which froze auto-scroll.
  scrollRafId = setTimeout(() => {
    scrollRafId = null;
    if (!isUserScrolledUp && !isHoveringChat) {
      chatList.scrollTop = chatList.scrollHeight;
    }
  }, 0);
}

function enqueueChatRow(row) {
  pendingRows.push(row);
  // Never let hidden/occluded periods grow the queue unbounded
  const max = Number(currentSettings.maxMessages) || 100;
  if (pendingRows.length > max) pendingRows.splice(0, pendingRows.length - max);
  if (flushRowsRafId !== null) return;
  // Timer-based batching (~1 frame). rAF would stall while the window is occluded/hidden.
  flushRowsRafId = setTimeout(() => {
    flushRowsRafId = null;
    if (pendingRows.length === 0) return;
    const batch = pendingRows;
    pendingRows = [];
    const skipAnim = batch.length > 4;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < batch.length; i++) {
      const el = batch[i];
      if (skipAnim) el.classList.add('no-anim');
      frag.appendChild(el);
    }
    chatList.appendChild(frag);
    trimOldMessages();
    scrollChatIfPinned();
    if (currentSettings.autoFade) {
      for (let i = 0; i < batch.length; i++) scheduleFadeIfEnabled(batch[i]);
    }
  }, 16);
}

function createAvatarNode(avatarUrl, nickname, color) {
  if (avatarUrl) {
    const img = document.createElement('img');
    img.className = 'avatar';
    img.src = avatarUrl;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => img.replaceWith(createAvatarNode('', nickname, color));
    return img;
  }
  const fallback = document.createElement('div');
  fallback.className = 'avatar-fallback';
  fallback.style.background = color;
  fallback.textContent = (nickname || '?').trim().charAt(0).toUpperCase() || '?';
  return fallback;
}

function appendTimestamp(container) {
  if (!currentSettings.showTimestamps) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ts = document.createElement('span');
  ts.className = 'chat-time';
  ts.textContent = `${hh}:${mm}`;
  container.appendChild(ts);
}

function appendBadges(container, badges) {
  if (!currentSettings.showBadges || !Array.isArray(badges) || badges.length === 0) return;
  badges.forEach((b) => {
    const span = document.createElement('span');
    span.className = `badge ${b.kind || ''}`;
    span.textContent = b.label;
    container.appendChild(span);
  });
}

function pinMessage(displayName, color, text) {
  pinnedContent.innerHTML = '';
  const userSpan = document.createElement('span');
  userSpan.className = 'chat-user';
  userSpan.style.color = color;
  userSpan.textContent = displayName;
  const textSpan = document.createElement('span');
  textSpan.className = 'chat-text';
  textSpan.textContent = text;
  pinnedContent.append(userSpan, textSpan);
  pinnedBanner.classList.remove('hidden');
}

function muteUserLocally(uniqueId, displayName) {
  const raw = uniqueId || displayName;
  if (!raw) return;
  const list = parseList(currentSettings.mutedUsers);
  const cleanId = String(uniqueId || '').toLowerCase().replace(/^@/, '').trim();
  const cleanNick = String(displayName || '').toLowerCase().trim();
  const primary = cleanId || cleanNick;

  if (primary && !list.includes(primary)) {
    list.push(primary);
    const updated = list.join(', ');
    mutedUsersInput.value = updated;
    savePartial({ mutedUsers: updated });
    appendSystemMessage(`Muted @${primary} locally`);
  }

  chatList.querySelectorAll('.chat-item').forEach((el) => {
    const elId = (el.dataset.userKey || '').toLowerCase();
    const elNick = (el.dataset.userNick || '').toLowerCase();
    if ((cleanId && elId === cleanId) || (cleanNick && elNick === cleanNick)) el.remove();
  });
}

function attachHoverActions(row, { displayName, uniqueId, color, text }) {
  row.dataset.userKey = String(uniqueId || displayName || '').toLowerCase().replace(/^@/, '');
  row.dataset.userNick = String(displayName || '').toLowerCase();
  row.dataset.displayName = displayName;
  row.dataset.userColor = color;
  row.dataset.msgText = text;

  const actions = document.createElement('div');
  actions.className = 'msg-actions';

  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = 'msg-act-btn';
  pinBtn.dataset.action = 'pin';
  pinBtn.textContent = 'Pin';

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'msg-act-btn';
  muteBtn.dataset.action = 'mute';
  muteBtn.textContent = 'Mute';

  actions.append(pinBtn, muteBtn);
  row.appendChild(actions);
}

function appendSystemMessage(text) {
  emptyState.classList.add('hidden');
  resetQuietTimer();
  const row = document.createElement('div');
  row.className = 'chat-item system';
  row.textContent = text;
  enqueueChatRow(row);
}

function appendChatMessage({ nickname, uniqueId, avatar, badges, comment, emotes }) {
  if (isUserMuted(uniqueId, nickname)) return;
  if (currentSettings.hideBotCommands && String(comment || '').trim().startsWith('!')) return;
  if (containsBlockedWord(comment)) return;

  emptyState.classList.add('hidden');
  resetQuietTimer();

  const displayName = nickname || uniqueId || 'Viewer';
  const color = getUserColor(uniqueId || displayName);

  const row = document.createElement('div');
  row.className = 'chat-item';
  if (shouldHighlight(comment)) row.classList.add('highlighted');

  row.appendChild(createAvatarNode(avatar, displayName, color));
  const body = document.createElement('div');
  body.className = 'chat-body';
  appendTimestamp(body);
  appendBadges(body, badges);

  const userSpan = document.createElement('span');
  userSpan.className = 'chat-user';
  userSpan.style.color = color;
  userSpan.textContent = displayName;
  body.appendChild(userSpan);

  if (comment) {
    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = comment;
    body.appendChild(textSpan);
  }
  if (currentSettings.showEmotes && Array.isArray(emotes) && emotes.length > 0) {
    emotes.forEach((url) => {
      const img = document.createElement('img');
      img.className = 'emote-img';
      img.src = url;
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      body.appendChild(img);
    });
  }

  row.appendChild(body);
  attachHoverActions(row, { displayName, uniqueId, color, text: comment || '[emote]' });
  enqueueChatRow(row);

  if (comment && isUserAllowedForTts(uniqueId, displayName, badges) && canUserTriggerTts(uniqueId || displayName)) {
    const mode = currentSettings.ttsMode;
    if (mode === 'all') {
      const cleaned = sanitizeTtsText(comment);
      if (cleaned) {
        enqueueTts(applyTemplate(currentSettings.ttsChatTemplate || '{user} says {message}', { user: displayName, message: cleaned }));
      }
    } else if (mode === 'command' && /^!tts\s+/i.test(comment.trim())) {
      const cleaned = sanitizeTtsText(comment.trim().replace(/^!tts\s+/i, ''));
      if (cleaned) {
        enqueueTts(applyTemplate(currentSettings.ttsChatTemplate || '{user} says {message}', { user: displayName, message: cleaned }));
      }
    }
  }
}

function appendGiftMessage({ nickname, uniqueId, avatar, badges, giftName, giftIcon, repeatCount, coins }) {
  if (isUserMuted(uniqueId, nickname)) return;
  const displayName = nickname || uniqueId || 'Viewer';
  const count = Number(repeatCount) || 1;
  const coinTotal = Number(coins) || count;
  sessionGiftCount += count;
  sessionCoinCount += coinTotal;
  const formattedGifts = sessionGiftCount.toLocaleString();
  giftCountEl.textContent = formattedGifts;
  giftBadge.classList.remove('hidden');
  lockedGiftCount.textContent = formattedGifts;
  lockedGiftBadge.classList.remove('hidden');
  if (currentSettings.showCoinsLocked !== false) {
    lockedCoinCount.textContent = sessionCoinCount.toLocaleString();
    lockedCoinBadge.classList.remove('hidden');
  }

  if (currentSettings.showGifts) {
    emptyState.classList.add('hidden');
    resetQuietTimer();
    const color = getUserColor(uniqueId || displayName);
    const row = document.createElement('div');
    row.className = 'chat-item gift';
    row.appendChild(createAvatarNode(avatar, displayName, color));

    const body = document.createElement('div');
    body.className = 'chat-body';
    appendBadges(body, badges);
    const userSpan = document.createElement('span');
    userSpan.className = 'chat-user';
    userSpan.style.color = color;
    userSpan.textContent = displayName;
    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = `sent ${giftName}`;
    body.append(userSpan, textSpan);
    if (giftIcon) {
      const img = document.createElement('img');
      img.className = 'gift-icon';
      img.src = giftIcon;
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      body.appendChild(img);
    }
    const pill = document.createElement('span');
    pill.className = 'gift-pill';
    pill.textContent = coinTotal > 0 ? `×${count} · ${coinTotal.toLocaleString()} 🪙` : `×${count}`;
    body.appendChild(pill);
    row.appendChild(body);
    attachHoverActions(row, { displayName, uniqueId, color, text: `sent ${giftName} ×${count}` });
    enqueueChatRow(row);
  }

  if (currentSettings.ttsMode === 'all' || currentSettings.ttsMode === 'gifts') {
    enqueueTts(applyTemplate(currentSettings.ttsGiftTemplate || '{user} sent {count} {gift}!', { user: displayName, gift: giftName, count }));
  }
}

function appendSimpleEvent(kind, { nickname, uniqueId, avatar, badges }, verbText) {
  if (isUserMuted(uniqueId, nickname)) return;
  emptyState.classList.add('hidden');
  resetQuietTimer();
  const displayName = nickname || uniqueId || 'Viewer';
  const color = getUserColor(uniqueId || displayName);
  const row = document.createElement('div');
  row.className = `chat-item ${kind}`;
  row.appendChild(createAvatarNode(avatar, displayName, color));
  const body = document.createElement('div');
  body.className = 'chat-body';
  appendTimestamp(body);
  appendBadges(body, badges);
  const userSpan = document.createElement('span');
  userSpan.className = 'chat-user';
  userSpan.style.color = color;
  userSpan.textContent = displayName;
  const textSpan = document.createElement('span');
  textSpan.className = 'chat-text';
  textSpan.textContent = verbText;
  body.append(userSpan, textSpan);
  row.appendChild(body);
  attachHoverActions(row, { displayName, uniqueId, color, text: verbText });
  enqueueChatRow(row);
}

// ==========================================
// UI Listeners
// ==========================================
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === target));
  });
});

document.querySelectorAll('.snap-btn').forEach((btn) => {
  btn.addEventListener('click', () => window.overlayAPI.snapToCorner(btn.dataset.corner));
});

connectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isConnectingBusy) return;
  isConnectingBusy = true;
  try {
    if (connectionState === 'connected' || connectionState === 'connecting') {
      await window.overlayAPI.disconnect();
      return;
    }
    const username = usernameInput.value.trim();
    if (!username) { appendSystemMessage('Enter a TikTok @username first.'); usernameInput.focus(); return; }
    const res = await window.overlayAPI.connect(username, apiKeyInput.value.trim());
    if (!res.ok && res.error) appendSystemMessage(res.error);
  } finally {
    isConnectingBusy = false;
  }
});

profileSelect.addEventListener('change', () => {
  if (profileSelect.value) { usernameInput.value = profileSelect.value; profileSelect.value = ''; }
});

btnSaveProfile.addEventListener('click', () => {
  const clean = usernameInput.value.trim().replace(/^@+/, '');
  if (!clean) return;
  const profiles = Array.isArray(currentSettings.savedProfiles) ? [...currentSettings.savedProfiles] : [];
  const idx = profiles.findIndex((p) => p.toLowerCase() === clean.toLowerCase());
  if (idx >= 0) { profiles.splice(idx, 1); appendSystemMessage(`Removed @${clean} from profiles`); }
  else { profiles.push(clean); appendSystemMessage(`Saved @${clean} to profiles`); }
  savePartial({ savedProfiles: profiles });
  renderProfiles();
});

btnDemo.addEventListener('click', () => {
  const sample = DEMO_MESSAGES[demoIndex % DEMO_MESSAGES.length];
  demoIndex += 1;
  appendChatMessage(sample);
});

btnMute.addEventListener('click', () => { savePartial({ audioMuted: !currentSettings.audioMuted }); updateMuteUi(); });
btnLock.addEventListener('click', () => window.overlayAPI.setClickThrough(true));
btnSettings.addEventListener('click', () => {
  const willOpen = settingsPanel.classList.contains('hidden');
  settingsPanel.classList.toggle('hidden', !willOpen);
  btnSettings.classList.toggle('active', willOpen);
});
btnHide.addEventListener('click', () => window.overlayAPI.hideOverlay());
btnQuit.addEventListener('click', () => window.overlayAPI.quitApp());
btnUnpin.addEventListener('click', () => pinnedBanner.classList.add('hidden'));
btnClearChat.addEventListener('click', () => {
  pendingRows = [];
  chatList.querySelectorAll('.chat-item').forEach((el) => el.remove());
  emptyState.classList.remove('hidden');
});

// Style bindings
themeSelect.addEventListener('change', () => { savePartial({ theme: themeSelect.value }); applyAllSettingsToUi(); });
fontFamilySelect.addEventListener('change', () => { savePartial({ fontFamily: fontFamilySelect.value }); applyAllSettingsToUi(); });
outlineSelect.addEventListener('change', () => { savePartial({ textOutline: outlineSelect.value }); applyAllSettingsToUi(); });
chkTimestamps.addEventListener('change', () => savePartial({ showTimestamps: chkTimestamps.checked }));
chkLockedUptime.addEventListener('change', () => {
  savePartial({ showUptimeLocked: chkLockedUptime.checked });
  if (!chkLockedUptime.checked) lockedUptimeBadge.classList.add('hidden');
  else if (connectedAt > 0) lockedUptimeBadge.classList.remove('hidden');
});
chkLockedCoins.addEventListener('change', () => {
  savePartial({ showCoinsLocked: chkLockedCoins.checked });
  if (!chkLockedCoins.checked) lockedCoinBadge.classList.add('hidden');
  else if (sessionCoinCount > 0) lockedCoinBadge.classList.remove('hidden');
});
monitorSelect.addEventListener('change', () => {
  if (monitorSelect.value) window.overlayAPI.moveToDisplay(monitorSelect.value);
});
accentColorInput.addEventListener('input', () => {
  currentSettings.accentColor = accentColorInput.value;
  document.documentElement.style.setProperty('--accent-pink', accentColorInput.value);
});
accentColorInput.addEventListener('change', () => savePartial({ accentColor: accentColorInput.value }));
opacityRange.addEventListener('input', () => {
  currentSettings.bgOpacity = Number(opacityRange.value) / 100;
  document.documentElement.style.setProperty('--bg-alpha', String(currentSettings.bgOpacity));
  document.body.classList.toggle('no-blur', currentSettings.bgOpacity <= 0.01);
  opacityVal.textContent = `${opacityRange.value}%`;
});
opacityRange.addEventListener('change', () => savePartial({ bgOpacity: currentSettings.bgOpacity }));
fontSizeRange.addEventListener('input', () => {
  currentSettings.fontSize = Number(fontSizeRange.value);
  document.documentElement.style.setProperty('--font-size', `${currentSettings.fontSize}px`);
  fontSizeVal.textContent = `${currentSettings.fontSize}px`;
});
fontSizeRange.addEventListener('change', () => savePartial({ fontSize: currentSettings.fontSize }));
chkAutoFade.addEventListener('change', () => savePartial({ autoFade: chkAutoFade.checked }));
fadeSecondsInput.addEventListener('change', () => savePartial({ fadeSeconds: Math.max(5, Number(fadeSecondsInput.value) || 25) }));
chkAutoHideQuiet.addEventListener('change', () => { savePartial({ autoHideQuiet: chkAutoHideQuiet.checked }); resetQuietTimer(); });
quietSecondsInput.addEventListener('change', () => { savePartial({ quietSeconds: Math.max(10, Number(quietSecondsInput.value) || 30) }); resetQuietTimer(); });

// Chat & System bindings
chkGifts.addEventListener('change', () => savePartial({ showGifts: chkGifts.checked }));
chkFollows.addEventListener('change', () => savePartial({ showFollows: chkFollows.checked }));
chkShares.addEventListener('change', () => savePartial({ showShares: chkShares.checked }));
chkLikes.addEventListener('change', () => savePartial({ showLikes: chkLikes.checked }));
chkJoins.addEventListener('change', () => savePartial({ showJoins: chkJoins.checked }));
chkEmotes.addEventListener('change', () => savePartial({ showEmotes: chkEmotes.checked }));
chkBadges.addEventListener('change', () => savePartial({ showBadges: chkBadges.checked }));
chkHideBot.addEventListener('change', () => savePartial({ hideBotCommands: chkHideBot.checked }));
highlightInput.addEventListener('change', () => savePartial({ highlightKeywords: highlightInput.value }));
blockedWordsInput.addEventListener('change', () => savePartial({ blockedWords: blockedWordsInput.value }));
mutedUsersInput.addEventListener('change', () => savePartial({ mutedUsers: mutedUsersInput.value }));
btnUnmuteAll.addEventListener('click', () => {
  mutedUsersInput.value = '';
  savePartial({ mutedUsers: '' });
  appendSystemMessage('Cleared all locally muted users.');
});
chkAutoConnect.addEventListener('change', () => savePartial({ autoConnect: chkAutoConnect.checked }));
chkAutoReconnect.addEventListener('change', () => savePartial({ autoReconnect: chkAutoReconnect.checked }));
chkStartup.addEventListener('change', () => savePartial({ launchAtStartup: chkStartup.checked }));
function attachHotkeyRecorder(inputEl, settingKey, fallbackAccel, onApplied) {
  inputEl.title = 'Click and press a key combination (e.g. Ctrl+Alt+L)';
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') return;
    e.preventDefault();
    e.stopPropagation();
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
    if (e.key === 'Escape') { inputEl.blur(); return; }

    const mods = [];
    if (e.ctrlKey || e.metaKey) mods.push('CommandOrControl');
    if (e.altKey) mods.push('Alt');
    if (e.shiftKey) mods.push('Shift');

    let mainKey = e.key;
    if (mainKey === ' ') mainKey = 'Space';
    else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
    else if (/^Arrow(Up|Down|Left|Right)$/.test(mainKey)) mainKey = mainKey.replace('Arrow', '');

    // Require at least one modifier unless it's a function key (F1-F12)
    if (mods.length === 0 && !/^F\d{1,2}$/i.test(mainKey)) return;

    const accel = [...mods, mainKey].join('+');
    inputEl.value = formatHotkeyDisplay(accel);
    savePartial({ [settingKey]: accel });
    if (onApplied) onApplied(accel);
    inputEl.blur();
  });

  inputEl.addEventListener('change', () => {
    const accel = normalizeHotkeyInput(inputEl.value) || fallbackAccel;
    inputEl.value = formatHotkeyDisplay(accel);
    savePartial({ [settingKey]: accel });
    if (onApplied) onApplied(accel);
  });
}

attachHotkeyRecorder(hkLock, 'hotkeyLock', 'CommandOrControl+Shift+L', (accel) => {
  lockedHotkeyLabel.textContent = formatHotkeyDisplay(accel);
});
attachHotkeyRecorder(hkHide, 'hotkeyHide', 'CommandOrControl+Shift+H');
attachHotkeyRecorder(hkMute, 'hotkeyMute', 'CommandOrControl+Shift+M');
attachHotkeyRecorder(hkSkipTts, 'hotkeySkipTts', 'CommandOrControl+Shift+S');
apiKeyInput.addEventListener('change', () => savePartial({ signApiKey: apiKeyInput.value.trim() }));
btnResetSettings.addEventListener('click', async () => {
  const defaults = await window.overlayAPI.resetSettings();
  if (defaults) {
    currentSettings = { ...defaults };
    applyAllSettingsToUi();
    appendSystemMessage('All settings reset to defaults.');
  }
});

// Narrator bindings
ttsModeSelect.addEventListener('change', () => savePartial({ ttsMode: ttsModeSelect.value }));
chkTtsFollow.addEventListener('change', () => savePartial({ ttsOnFollow: chkTtsFollow.checked }));
ttsAudienceSelect.addEventListener('change', () => savePartial({ ttsAudience: ttsAudienceSelect.value }));
ttsVipInput.addEventListener('change', () => savePartial({ ttsVipUsers: ttsVipInput.value }));
chkTtsStripEmoji.addEventListener('change', () => savePartial({ ttsStripEmojis: chkTtsStripEmoji.checked }));
chkTtsSkipSpam.addEventListener('change', () => savePartial({ ttsSkipSpam: chkTtsSkipSpam.checked }));
ttsMaxCharsInput.addEventListener('change', () => savePartial({ ttsMaxChars: Math.max(30, Math.min(300, Number(ttsMaxCharsInput.value) || 140)) }));
btnSkipTts.addEventListener('click', skipCurrentTts);
ttsVoiceSelect.addEventListener('change', () => savePartial({ ttsVoice: ttsVoiceSelect.value }));
ttsRateRange.addEventListener('input', () => {
  currentSettings.ttsRate = Number(ttsRateRange.value);
  ttsRateVal.textContent = `${currentSettings.ttsRate.toFixed(2)}x`;
});
ttsRateRange.addEventListener('change', () => savePartial({ ttsRate: currentSettings.ttsRate }));
ttsVolRange.addEventListener('input', () => {
  currentSettings.ttsVolume = Number(ttsVolRange.value) / 100;
  ttsVolVal.textContent = `${ttsVolRange.value}%`;
});
ttsVolRange.addEventListener('change', () => savePartial({ ttsVolume: currentSettings.ttsVolume }));
ttsCooldownInput.addEventListener('change', () => savePartial({ ttsCooldownSec: Math.max(0, Number(ttsCooldownInput.value) || 0) }));
ttsChatTplInput.addEventListener('change', () => savePartial({ ttsChatTemplate: ttsChatTplInput.value }));
ttsGiftTplInput.addEventListener('change', () => savePartial({ ttsGiftTemplate: ttsGiftTplInput.value }));
ttsFollowTplInput.addEventListener('change', () => savePartial({ ttsFollowTemplate: ttsFollowTplInput.value }));
btnTestTts.addEventListener('click', () => {
  const v = currentSettings.ttsVoice || '';
  if (v.includes('ka-GE')) enqueueTts('გამარჯობა! ტიკტოკ ლაივის ხმოვანი ასისტენტი მუშაობს!');
  else enqueueTts('TikTok Live Overlay narrator is working! გამარჯობა!');
});

chatList.addEventListener('mousedown', (e) => {
  const btn = e.target.closest('.msg-act-btn');
  if (!btn) return;
  const row = btn.closest('.chat-item');
  if (!row) return;
  e.preventDefault();
  e.stopPropagation();
  const action = btn.dataset.action;
  if (action === 'pin') {
    pinMessage(row.dataset.displayName || 'Viewer', row.dataset.userColor || '#25F4EE', row.dataset.msgText || '');
  } else if (action === 'mute') {
    muteUserLocally(row.dataset.userKey || '', row.dataset.displayName || '');
    if (row.isConnected) row.remove();
  }
});
chatList.addEventListener('mouseenter', () => { isHoveringChat = true; });
chatList.addEventListener('mouseleave', () => { isHoveringChat = false; scrollChatIfPinned(); });
chatList.addEventListener('scroll', () => {
  isUserScrolledUp = chatList.scrollHeight - chatList.scrollTop - chatList.clientHeight > 36;
  if (!isUserScrolledUp) scrollToBottomBtn.classList.add('hidden');
}, { passive: true });
scrollToBottomBtn.addEventListener('click', () => {
  isUserScrolledUp = false;
  chatList.scrollTop = chatList.scrollHeight;
  scrollToBottomBtn.classList.add('hidden');
});

btnDonate.addEventListener('click', () => {
  window.overlayAPI.openExternal('https://www.revolut.me/grouvya');
});

// IPC Subscriptions
window.overlayAPI.onStatus((data) => {
  setStatus(data.status, data.message);
  if (data.status === 'connected') {
    connectedAt = Date.now();
    lockedUptimeVal.textContent = '00:00';
    if (currentSettings.showUptimeLocked !== false) lockedUptimeBadge.classList.remove('hidden');
    startUptimeClock();
    appendSystemMessage(`Connected to @${data.username}'s live chat`);
  } else if (data.status === 'ended') {
    appendSystemMessage(data.message || 'Live stream ended.');
  }
});
window.overlayAPI.onChat((data) => appendChatMessage(data));
window.overlayAPI.onEmote((data) => { if (currentSettings.showEmotes) appendChatMessage({ ...data, comment: '' }); });
window.overlayAPI.onGift((data) => appendGiftMessage(data));
window.overlayAPI.onFollow((data) => {
  if (currentSettings.showFollows) appendSimpleEvent('follow', data, 'followed the host!');
  if (currentSettings.ttsOnFollow) {
    const displayName = data.nickname || data.uniqueId || 'Someone';
    enqueueTts(applyTemplate(currentSettings.ttsFollowTemplate || '{user} just followed!', { user: displayName }));
  }
});
window.overlayAPI.onShare((data) => { if (currentSettings.showShares) appendSimpleEvent('share', data, 'shared the live!'); });
window.overlayAPI.onLike((data) => {
  if (typeof data.totalLikes === 'number') {
    sessionLikeCount = Math.max(sessionLikeCount, data.totalLikes);
  } else {
    sessionLikeCount += Number(data.likeCount) || 1;
  }
  const formattedLikes = sessionLikeCount.toLocaleString();
  likeCountEl.textContent = formattedLikes;
  likeBadge.classList.remove('hidden');
  lockedLikeCount.textContent = formattedLikes;
  lockedLikeBadge.classList.remove('hidden');
  if (currentSettings.showLikes) appendSimpleEvent('like', data, `sent ${data.likeCount || 1} likes ❤️`);
});
window.overlayAPI.onJoin((data) => { if (currentSettings.showJoins) appendSimpleEvent('join', data, 'joined the live'); });
window.overlayAPI.onViewers(({ viewerCount }) => {
  if (typeof viewerCount === 'number') {
    const formatted = viewerCount.toLocaleString();
    viewerCountEl.textContent = formatted;
    viewerBadge.classList.remove('hidden');
    lockedViewerCount.textContent = formatted;
    lockedViewerBadge.classList.remove('hidden');
  }
});
window.overlayAPI.onRoomPin(({ nickname, text }) => { if (text) pinMessage(nickname || 'Pinned', '#25F4EE', text); });
window.overlayAPI.onError(({ message }) => { if (message) appendSystemMessage(`Warning: ${message}`); });
window.overlayAPI.onClickThroughChanged((enabled) => {
  isLocked = Boolean(enabled);
  document.body.classList.toggle('locked', isLocked);
  lockedPill.classList.toggle('hidden', !isLocked);
  if (isLocked) renderUptimeNow();
  resetQuietTimer();
});
window.overlayAPI.onMuteChanged((muted) => { currentSettings.audioMuted = Boolean(muted); updateMuteUi(); });
window.overlayAPI.onSkipTts(() => skipCurrentTts());
window.overlayAPI.onHotkeyStatus((status) => applyHotkeyStatus(status));

function renderUptimeNow() {
  if (!connectedAt || currentSettings.showUptimeLocked === false) return;
  const secs = Math.max(0, Math.floor((Date.now() - connectedAt) / 1000));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  lockedUptimeVal.textContent = h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function startUptimeClock() {
  stopUptimeClock();
  renderUptimeNow();
  uptimeIntervalId = setInterval(() => {
    if (!isLocked || !connectedAt || currentSettings.showUptimeLocked === false) return;
    renderUptimeNow();
  }, 1000);
}

function stopUptimeClock() {
  if (uptimeIntervalId) {
    clearInterval(uptimeIntervalId);
    uptimeIntervalId = null;
  }
}

async function populateMonitors() {
  const displays = await window.overlayAPI.getDisplays();
  monitorSelect.innerHTML = '<option value="">Move to...</option>';
  (displays || []).forEach((d) => {
    const opt = document.createElement('option');
    opt.value = String(d.id);
    opt.textContent = d.label;
    monitorSelect.appendChild(opt);
  });
}

(async () => {
  const saved = await window.overlayAPI.getSettings();
  if (saved) {
    currentSettings = { ...saved };
    if (saved.username) usernameInput.value = saved.username;
  }
  await populateMonitors();
  applyAllSettingsToUi();
  const hkStatus = await window.overlayAPI.getHotkeyStatus();
  applyHotkeyStatus(hkStatus);
})();
