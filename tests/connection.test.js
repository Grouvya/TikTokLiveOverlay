const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const path = require('node:path');

function harness() {
  const connections = [];
  const intervals = [];
  const timeouts = [];
  const events = [];
  class Connection extends EventEmitter {
    constructor(username) {
      super();
      this.username = username;
      this.promise = new Promise((resolve, reject) => {
        this.resolve = resolve;
        this.reject = reject;
      });
      connections.push(this);
    }
    connect() { return this.promise; }
    disconnect() { return Promise.resolve(); }
  }
  const names = ['CONNECTED', 'DECODED_DATA', 'DISCONNECTED', 'ERROR', 'CHAT', 'EMOTE', 'GIFT', 'FOLLOW', 'SHARE', 'LIKE', 'MEMBER', 'ROOM_USER', 'ROOM_PIN', 'STREAM_END'];
  const eventNames = Object.fromEntries(names.map((name) => [name, name]));
  const electron = {
    app: { getPath: () => '.', commandLine: { appendSwitch() {} }, requestSingleInstanceLock: () => false, quit() {} },
    ipcMain: { handle() {} },
  };
  const context = {
    require(name) {
      if (name === 'electron') return electron;
      if (name === 'tiktok-live-connector') return { TikTokLiveConnection: Connection, ControlEvent: eventNames, WebcastEvent: eventNames };
      if (name === './integrations') return {};
      if (name === 'fs') return { promises: { writeFile: async () => {} } };
      return require(name);
    },
    process: { platform: 'win32', on() {} },
    console, __dirname: '.', Buffer,
    setTimeout(fn, ms) { const timer = { fn, ms }; timeouts.push(timer); return timer; },
    clearTimeout(timer) { timer.cleared = true; },
    setInterval(fn, ms) { const timer = { fn, ms }; intervals.push(timer); return timer; },
    clearInterval(timer) { timer.cleared = true; },
  };
  vm.createContext(context);
  const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
  vm.runInContext(source + `
    globalThis.testApi = {
      connectTikTok, disconnectTikTok,
      setAutoReconnect(value) { settings.autoReconnect = value; },
      setWindow(window) { mainWindow = window; }
    };`, context);
  context.testApi.setWindow({ isDestroyed: () => false, webContents: { send: (...args) => events.push(args) } });
  return { api: context.testApi, connections, intervals, timeouts, events, context };
}

test('a late failure from a superseded connection cannot replace the current status', async () => {
  const h = harness();
  const first = h.api.connectTikTok('first', '');
  await Promise.resolve();
  const second = h.api.connectTikTok('second', '');
  await new Promise(setImmediate);
  h.connections[1].resolve({ roomId: '2' });
  assert.equal((await second).ok, true);
  const count = h.events.length;
  h.connections[0].reject(new Error('old failure'));
  assert.equal((await first).error, 'Connection superseded.');
  assert.equal(h.events.length, count);
  assert.equal(h.timeouts.filter((t) => t.ms === 15000 && !t.cleared).length, 0);
});

test('a manual disconnect cancels a connection still waiting for cleanup', async () => {
  const h = harness();
  const pending = h.api.connectTikTok('first', '');
  await h.api.disconnectTikTok();
  assert.equal((await pending).error, 'Connection superseded.');
  assert.equal(h.connections.length, 0);
});

test('inactivity does not reconnect when auto reconnect is disabled', async () => {
  const h = harness();
  h.api.setAutoReconnect(false);
  const pending = h.api.connectTikTok('first', '');
  await Promise.resolve();
  h.connections[0].resolve({});
  await pending;
  vm.runInContext('Date.now = () => 10000000000000', h.context);
  h.intervals.find((t) => t.ms === 15000).fn();
  assert.equal(h.timeouts.filter((t) => t.ms === 15000 && !t.cleared).length, 0);
  assert.equal(h.events.at(-1)[1].status, 'disconnected');
});
