'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { createPlayer } = require('../server');
const vm = require('node:vm');
const { createHistoryStore } = require('../history-store');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

test('two running servers merge disk history and GET sees the other server writes', async () => {
  const dir = await fs.mkdtemp(path.join(__dirname, 'frame-history-'));
  const historyFile = path.join(dir, 'frame-history.json');
  const make = () => createPlayer({ videoFolder: dir, port: 0, logRequests: false }, { historyFile, log: () => {} });
  const a = make(), b = make();
  try {
    const first = await a.start({ openBrowser: false });
    const second = await b.start({ openBrowser: false });
    const header = { 'X-FRAME-HISTORY': 'save' };
    const entry = { position: 40, duration: 300, watched: 100 };
    const id = 'a'.repeat(24), other = 'b'.repeat(24);
    assert.equal((await request(first.port, 'POST', { [id]: entry }, header)).status, 200);
    assert.equal((await request(second.port, 'POST', { [other]: entry }, header)).status, 200);
    assert.equal(Object.keys((await request(first.port)).body).length, 2);
    await request(second.port, 'POST', { [id]: { ...entry, position: 80, watched: 200 } }, header);
    await request(first.port, 'POST', { [id]: entry }, header);
    assert.equal((await request(first.port)).body[id].position, 80);
  } finally { await close(a.server); await close(b.server); await fs.rm(dir, { recursive: true, force: true }); }
});

test('simultaneous independent processes preserve all history records', async () => {
  const dir = await fs.mkdtemp(path.join(__dirname, 'frame-history-'));
  const filename = path.join(dir, 'frame-history.json');
  const modulePath = path.resolve(__dirname, '../history-store.js');
  try {
    const script = `const {createHistoryStore}=require(process.argv[1]); const store=createHistoryStore(process.argv[2]);
      (async()=>{for(let i=0;i<10;i++){const id=(Number(process.argv[3])*10+i).toString(16).padStart(24,'0');
      await store.update({[id]:{position:i,duration:100,watched:i}});}})().catch(e=>{console.error(e);process.exitCode=1});`;
    await Promise.all([0,1,2,3].map(i => promisify(execFile)(process.execPath, ['-e', script, modulePath, filename, String(i)], { windowsHide: true })));
    assert.equal(Object.keys(createHistoryStore(filename).read()).length, 40);
    assert.equal((await fs.readdir(dir)).length, 1, 'no leftover locks or temporary files');
    await fs.writeFile(filename, '{broken');
    assert.throws(() => createHistoryStore(filename));
    assert.equal(await fs.readFile(filename, 'utf8'), '{broken');
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
});

test('progress with infinite media duration stays valid and can be saved', async () => {
  const source = await fs.readFile(path.join(__dirname, '../public/app.js'), 'utf8');
  const code = source.slice(source.indexOf('function storeProgress('), source.indexOf('function source('));
  const id = 'd'.repeat(24); let saves = 0;
  const context = vm.createContext({ current: { id }, video: { currentSrc: '/api/media/' + id }, pendingSeek: null,
    lastSave: 0, position: () => 8, duration: () => Infinity, history: {}, pendingHistory: {},
    flushHistory: () => { saves++; } });
  vm.runInContext(code, context);
  vm.runInContext('storeProgress(true)', context);
  assert.equal(context.history[id].duration, 0); assert.equal(context.history[id].position, 8);
  assert.equal(saves, 1);
  context.history[id].duration = 120;
  vm.runInContext('storeProgress(true)', context);
  assert.equal(context.history[id].duration, 120);
});

test('browser imports legacy history once and uses server history on a fresh port', async () => {
  const source = await fs.readFile(path.join(__dirname, '../public/app.js'), 'utf8');
  const code = source.slice(source.indexOf('let history ='), source.indexOf('let favorites ='));
  const id = 'c'.repeat(24);
  const stored = { [id]: { position: 12, duration: 200, watched: 5 } };
  let removed = false; let refreshed = false;
  const context = vm.createContext({
    load: () => ({ [id]: { position: 80, duration: 200, watched: 10 } }),
    api: async (url, options) => {
      if (!options) return JSON.parse(JSON.stringify(stored));
      Object.assign(stored, JSON.parse(options.body)); return { ok: true };
    },
    localStorage: { removeItem: key => { assert.equal(key, 'frame.history'); removed = true; } },
    refresh: async () => { refreshed = true; },
    clearTimeout, setTimeout, toast: message => assert.fail(message),
  });
  vm.runInContext(code, context);
  await vm.runInContext('initializeHistory()', context);
  assert.equal(stored[id].position, 80); assert.equal(removed, true); assert.equal(refreshed, true);
  // Fresh browser storage on another port still receives the saved resume position.
  context.load = () => ({});
  await vm.runInContext('initializeHistory()', context);
  assert.equal(vm.runInContext('history["' + id + '"].position', context), 80);
});

function request(port, method = 'GET', data, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: '/api/history', method,
      headers: { 'Content-Type': 'application/json', ...headers } }, res => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    });
    req.on('error', reject);
    req.end(data === undefined ? undefined : JSON.stringify(data));
  });
}
const close = server => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); });

test('history survives restart on another port; validates writes and protects LAN access', async () => {
  const dir = await fs.mkdtemp(path.join(__dirname, 'frame-history-'));
  const historyFile = path.join(dir, 'frame-history.json');
  const players = [];
  const make = (extra = {}) => {
    const player = createPlayer({ videoFolder: dir, port: 0, logRequests: false, ...extra },
      { historyFile, log: () => {}, networkInterfaces: () => ({}) });
    players.push(player); return player;
  };
  try {
    const a = make(); const first = await a.start({ openBrowser: false });
    assert.deepEqual((await request(first.port)).body, {});
    const id = 'a'.repeat(24); const id2 = 'b'.repeat(24);
    const entry = { position: 75, duration: 300, watched: 100 };
    const header = { 'X-FRAME-HISTORY': 'save' };
    assert.equal((await request(first.port, 'POST', { [id]: entry })).status, 403);
    assert.equal((await request(first.port, 'POST', { [id]: entry }, { ...header, Origin: 'https://evil.example' })).status, 403);
    assert.equal((await request(first.port, 'POST', { [id]: { ...entry, position: -1 } }, header)).status, 400);
    assert.equal((await request(first.port, 'POST', { [id]: entry }, header)).status, 200);
    await Promise.all([
      request(first.port, 'POST', { [id]: { ...entry, position: 90, watched: 200 } }, header),
      request(first.port, 'POST', { [id2]: entry }, header),
    ]);
    await request(first.port, 'POST', { [id]: entry }, header);
    assert.equal(JSON.parse(await fs.readFile(historyFile, 'utf8'))[id].position, 90);
    const b = make(); const second = await b.start({ openBrowser: false });
    assert.notEqual(first.port, second.port);
    assert.equal((await request(second.port)).body[id].position, 90);
    assert.equal((await request(second.port)).body[id2].position, 75);
    const lan = make({ lanAccess: true, lanPin: '1234' });
    const third = await lan.start({ openBrowser: false });
    assert.equal((await request(third.port, 'POST', { [id]: entry }, { ...header, Host: '192.168.1.10:' + third.port })).status, 401);
    // A busy configured port must select another port without user intervention.
    const busy = make({ port: first.port }); const next = await busy.start({ openBrowser: false });
    assert.notEqual(next.port, first.port);
    await close(a.server);
    const restarted = make({ port: next.port }); const last = await restarted.start({ openBrowser: false });
    assert.equal((await request(last.port)).body[id].position, 90);
  } finally {
    for (const player of players) await close(player.server);
    await fs.rm(dir, { recursive: true, force: true });
  }
});


