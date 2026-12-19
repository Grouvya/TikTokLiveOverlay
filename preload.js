const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlayAPI', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial) => ipcRenderer.invoke('settings:update', partial),
  resetSettings: () => ipcRenderer.invoke('settings:reset'),
  connect: (username, signApiKey) =>
    ipcRenderer.invoke('tiktok:connect', { username, signApiKey }),
  disconnect: () => ipcRenderer.invoke('tiktok:disconnect'),
  setClickThrough: (enabled) => ipcRenderer.invoke('overlay:set-click-through', enabled),
  snapToCorner: (corner) => ipcRenderer.invoke('overlay:snap', corner),
  getDisplays: () => ipcRenderer.invoke('overlay:get-displays'),
  moveToDisplay: (displayId) => ipcRenderer.invoke('overlay:move-to-display', displayId),
  synthesizeTts: (text, voice, rate) => ipcRenderer.invoke('tts:synthesize', { text, voice, rate }),
  openExternal: (url) => ipcRenderer.invoke('system:open-external', url),
  hideOverlay: () => ipcRenderer.invoke('overlay:hide'),
  quitApp: () => ipcRenderer.invoke('overlay:quit'),
  getHotkeyStatus: () => ipcRenderer.invoke('hotkeys:status'),
  reregisterHotkeys: () => ipcRenderer.invoke('hotkeys:reregister'),

  onStatus: (cb) => ipcRenderer.on('tiktok:status', (_e, data) => cb(data)),
  onChat: (cb) => ipcRenderer.on('tiktok:chat', (_e, data) => cb(data)),
  onEmote: (cb) => ipcRenderer.on('tiktok:emote', (_e, data) => cb(data)),
  onGift: (cb) => ipcRenderer.on('tiktok:gift', (_e, data) => cb(data)),
  onFollow: (cb) => ipcRenderer.on('tiktok:follow', (_e, data) => cb(data)),
  onShare: (cb) => ipcRenderer.on('tiktok:share', (_e, data) => cb(data)),
  onLike: (cb) => ipcRenderer.on('tiktok:like', (_e, data) => cb(data)),
  onJoin: (cb) => ipcRenderer.on('tiktok:join', (_e, data) => cb(data)),
  onRoomPin: (cb) => ipcRenderer.on('tiktok:room-pin', (_e, data) => cb(data)),
  onViewers: (cb) => ipcRenderer.on('tiktok:viewers', (_e, data) => cb(data)),
  onError: (cb) => ipcRenderer.on('tiktok:error', (_e, data) => cb(data)),
  onClickThroughChanged: (cb) =>
    ipcRenderer.on('overlay:click-through-changed', (_e, enabled) => cb(enabled)),
  onMuteChanged: (cb) =>
    ipcRenderer.on('overlay:mute-changed', (_e, muted) => cb(muted)),
  onSkipTts: (cb) =>
    ipcRenderer.on('overlay:skip-tts', () => cb()),
  onHotkeyStatus: (cb) =>
    ipcRenderer.on('overlay:hotkey-status', (_e, status) => cb(status)),
});
