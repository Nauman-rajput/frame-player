'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const { createPlayer } = require('../server');
const { createHistoryStore, validateFavorites } = require('../history-store');

test('favorites survive another port/restart; removals, validation and authentication work', async () => {
  const dir = await fs.mkdtemp(path.join(__dirname, 'favorites-'));
  const filename = path.join(dir, 'frame-favorites.json');
  const players = [];
  const make = extra => {
    const p = createPlayer({ videoFolder: dir, port: 0, logRequests: false, ...extra },
      { historyFile: path.join(dir, 'history.json'), favoritesFile: filename, log: () => {}, networkInterfaces: () => ({}) });
    players.push(p); return p;
  };
  const request = (port, data, headers = {}) => new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: '/api/favorites', method: data ? 'POST' : 'GET', headers }, res => {
      let body = ''; res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }); req.on('error', reject); req.end(data ? JSON.stringify(data) : undefined);
  });
  try {
    const a = await make().start({ openBrowser: false });
    const b = await make().start({ openBrowser: false });
    const id = 'e'.repeat(24), other = 'f'.repeat(24);
    const headers = { 'X-FRAME-FAVORITES': 'save' };
    const add = { [id]: { favorite: true, watched: 100 } };
    assert.equal((await request(a.port, add)).status, 403);
    assert.equal((await request(a.port, add, { ...headers, Origin: 'https://evil.example' })).status, 403);
    assert.equal((await request(a.port, { [id]: { favorite: 'yes', watched: 100 } }, headers)).status, 400);
    assert.equal((await request(a.port, add, headers)).status, 200);
    await request(b.port, { [other]: { favorite: true, watched: 100 } }, headers);
    assert.equal(Object.keys((await request(a.port)).body).length, 2);
    await request(b.port, { [id]: { favorite: false, watched: 200 } }, headers);
    await request(a.port, add, headers);
    assert.equal((await request(a.port)).body[id].favorite, false);
    const restarted = await make().start({ openBrowser: false });
    const restored = (await request(restarted.port)).body;
    assert.equal(restored[id].favorite, false); assert.equal(restored[other].favorite, true);
    const lan = await make({ lanAccess: true, lanPin: '1234' }).start({ openBrowser: false });
    assert.equal((await request(lan.port, add, { ...headers, Host: '192.168.1.1:' + lan.port })).status, 401);
    assert.equal(createHistoryStore(filename, validateFavorites).read()[other].favorite, true);
  } finally {
    for (const p of players) await new Promise(resolve => { p.server.closeAllConnections(); p.server.close(resolve); });
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('browser migration preserves removals; toggles save without browser storage', async () => {
  const source = await fs.readFile(path.join(__dirname, '../public/app.js'), 'utf8');
  const code = source.slice(source.indexOf('let favorites ='), source.indexOf('let videos ='));
  const toggle = source.slice(source.indexOf('function toggleFavorite('), source.indexOf('function updateFavorite('));
  const id = 'a'.repeat(24), removed = 'b'.repeat(24);
  let stored = { [removed]: { favorite: false, watched: 100 } }; let cleaned = false;
  const context = vm.createContext({ load: () => [id, removed],
    api: async (url, options) => {
      if (!options) return JSON.parse(JSON.stringify(stored));
      Object.assign(stored, JSON.parse(options.body)); return { ok: true };
    }, localStorage: { removeItem: () => { cleaned = true; } }, initializeHistory: () => {},
    render: () => {}, toast: message => assert.fail(message), setTimeout, clearTimeout });
  vm.runInContext(code + toggle, context);
  await vm.runInContext('initializeFavorites()', context);
  assert.equal(stored[id].favorite, true); assert.equal(stored[removed].favorite, false); assert.equal(cleaned, true);
  vm.runInContext('toggleFavorite("' + id + '")', context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stored[id].favorite, false);
  context.load = () => [];
  await vm.runInContext('initializeFavorites()', context);
  assert.equal(vm.runInContext('favorites.size', context), 0);
});
