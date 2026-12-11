'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const crypto = require('node:crypto');
const { Writable } = require('node:stream');
const { execFileSync, spawnSync } = require('node:child_process');
const { createPlayer, validateConfig, privateIPv4, parseHost } = require('../server');
let directory;
let config;
let realVideo = false;
const apps = [];
const logs = [];
function app(overrides = {}, options = {}) {
  const player = createPlayer({ ...config, ...overrides }, { log: line => logs.push(line), ...options });
  apps.push(player);
  return player;
}
function request(player, url, { method = 'GET', headers = {}, ip = '127.0.0.1' } = {}) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    class Response extends Writable {
      constructor() { super(); this.headers = {}; this.headersSent = false; }
      setHeader(name, value) { this.headers[name.toLowerCase()] = value; }
      writeHead(status, headers) {
        this.statusCode = status;
        this.headersSent = true;
        for (const [name, value] of Object.entries(headers || {})) this.setHeader(name, value);
      }
      _write(chunk, encoding, next) { chunks.push(chunk); next(); }
    }
    const res = new Response();
    res.on('finish', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks),
      json() { return JSON.parse(this.body.toString()); } }));
    res.on('error', reject);
    player.handler({ url, method, socket: { remoteAddress: ip }, headers: { host: 'localhost:8000', ...headers } }, res).catch(reject);
  });
}
function networkRequest(port, url, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: url, headers }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
  });
}
before(async () => {
  directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'frame-test-'));
  const videos = path.join(directory, 'videos');
  await fsp.mkdir(path.join(videos, 'subfolder'), { recursive: true });
  await fsp.writeFile(path.join(videos, 'range.mp4'), Buffer.from(Array.from({ length: 256 }, (_, i) => i)));
  await fsp.writeFile(path.join(videos, 'empty.webm'), '');
  await fsp.writeFile(path.join(videos, 'ignore.txt'), 'not a video');
  try {
    execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=12', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '3', '-c:v', 'libx264', '-preset', 'ultrafast', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', path.join(videos, 'real.mp4')], { timeout: 30000, stdio: 'pipe' });
    execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', path.join(videos, 'real.mp4'), '-c', 'copy', path.join(videos, 'subfolder', 'real.mkv')], { timeout: 15000, stdio: 'pipe' });
    realVideo = true;
  } catch { /* Tests which require FFmpeg skip explicitly. */ }
  config = { videoFolder: videos, toolsFolder: path.resolve(__dirname, '..', '..', 'ffmpeg'),
    includeSubfolders: true, port: 0, logRequests: true, lanAccess: false, lanPin: '', maxCompatibleStreams: 2 };
});
after(async () => {
  for (const player of apps) {
    player.server.closeAllConnections();
    await new Promise(resolve => player.server.close(() => resolve()));
  }
  await fsp.rm(directory, { recursive: true, force: true });
});

test('configuration and private IPv4 boundaries', () => {
  for (const address of ['10.0.0.1', '172.16.0.1', '172.31.255.255', '192.168.1.2']) assert(privateIPv4(address));
  for (const address of ['172.15.0.1', '172.32.0.1', '192.169.0.1', '8.8.8.8', '999.1.1.1', '10.1', '010.0.0.1']) assert(!privateIPv4(address));
  for (const host of ['evil.example', 'localhost.evil', '127.0.0.1@evil', 'localhost:99999', '[::1]', '192.168.1.999']) assert.equal(parseHost(host), null);
  for (const pin of ['', '123', 'abcd', 2468, '12a4']) assert.throws(() => validateConfig({ ...config, lanAccess: true, lanPin: pin }), /LAN refused/);
  assert.equal(app().maxStreams, 2);
  assert.equal(app({ lanAccess: true, lanPin: '2468', maxCompatibleStreams: 6 }).maxStreams, 1);
});

test('localhost defaults, method/Host/Origin restrictions and actual peer checks', async () => {
  const player = app();
  assert.equal((await request(player, '/api/status')).json().lanAccess, false);
  assert.equal((await request(player, '/')).status, 200);
  assert.equal((await request(player, '/api/library', { headers: { host: '192.168.1.2:8000' } })).status, 403);
  assert.equal((await request(player, '/api/library', { headers: { host: 'evil.example' } })).status, 403);
  assert.equal((await request(player, '/api/library', { headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await request(player, '/api/library', { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  assert.equal((await request(player, '/api/library', { ip: '192.168.1.99' })).status, 403);
  assert.equal((await request(player, '/api/library', { method: 'POST' })).status, 405);
  assert.equal((await request(player, '/../../config.json')).status, 404);
  assert.equal((await request(player, '/server.js')).status, 404);
});

test('PIN page, header-only login, session cookie, tampering, IP binding and expiry', async () => {
  let clock = Date.now();
  const player = app({ lanAccess: true, lanPin: '2468' }, { now: () => clock });
  const remote = { ip: '192.168.1.42', headers: { host: '192.168.1.10:8000' } };
  const send = (url, headers = {}) => request(player, url, { ...remote, headers: { ...remote.headers, ...headers } });
  assert.match((await send('/')).body.toString(), /Unlock FRAME/);
  assert.equal((await send('/api/library')).status, 401);
  assert.equal((await send('/auth?pin=2468')).status, 401);
  assert.equal((await send('/auth', { 'x-frame-pin': '1111' })).status, 401);
  const login = await send('/auth', { 'x-frame-pin': '2468' });
  assert.equal(login.status, 200);
  const cookie = login.headers['set-cookie'];
  assert.match(cookie, /HttpOnly; SameSite=Strict; Path=\/; Max-Age=43200/);
  const session = cookie.split(';')[0];
  assert.equal((await send('/api/library', { cookie: session })).status, 200);
  assert.equal((await send('/api/library', { cookie: session + '0' })).status, 401);
  assert.equal((await request(player, '/api/library', { ip: '192.168.1.43', headers: { ...remote.headers, cookie: session } })).status, 401);
  assert.equal((await request(player, '/api/library', { ip: remote.ip, headers: { host: 'localhost:8000' } })).status, 401, 'spoofed localhost does not bypass PIN');
  assert.equal((await request(player, '/', { headers: { host: '8.8.8.8:8000' } })).status, 403);
  assert.equal((await request(player, '/', { ip: '8.8.8.8', headers: remote.headers })).status, 403);
  clock += 12 * 60 * 60 * 1000 + 1;
  assert.equal((await send('/api/library', { cookie: session })).status, 401);
  assert.equal(logs.filter(line => line.includes('[LAN] New client: 192.168.1.42')).length, 2);
  assert(!logs.some(line => line.includes('2468')), 'PIN must not appear in logs');
});

test('five incorrect attempts lock a client for five minutes; other IP remains usable', async () => {
  let clock = Date.now();
  const player = app({ lanAccess: true, lanPin: '2468' }, { now: () => clock });
  const headers = { host: '192.168.1.10:8000', 'x-frame-pin': '1111' };
  for (let index = 0; index < 4; index++) assert.equal((await request(player, '/auth', { ip: '192.168.2.99', headers })).status, 401);
  assert.equal((await request(player, '/auth', { ip: '192.168.2.99', headers })).status, 429);
  const correct = { ...headers, 'x-frame-pin': '2468' };
  assert.equal((await request(player, '/auth', { ip: '192.168.2.99', headers: correct })).status, 429);
  assert.equal((await request(player, '/auth', { ip: '192.168.2.98', headers: correct })).status, 200);
  clock += 300001;
  assert.equal((await request(player, '/auth', { ip: '192.168.2.99', headers: correct })).status, 200);
});

test('discovery, MIME, GET/HEAD and byte ranges preserve video bytes', async () => {
  const player = app();
  const list = (await request(player, '/api/library')).json().videos;
  const file = list.find(item => item.name === 'range.mp4');
  assert(file);
  assert(!list.some(item => item.name === 'ignore.txt'));
  const before = crypto.createHash('sha256').update(await fsp.readFile(path.join(config.videoFolder, file.name))).digest('hex');
  let result = await request(player, '/api/media/' + file.id, { headers: { range: 'bytes=5-24' } });
  assert.equal(result.status, 206); assert.equal(result.body.length, 20);
  assert.equal(result.headers['content-type'], 'video/mp4'); assert.equal(result.headers['content-range'], 'bytes 5-24/256');
  assert.equal(result.body[0], 5); assert.equal(result.body[19], 24);
  result = await request(player, '/api/media/' + file.id, { headers: { range: 'bytes=-10' } });
  assert.equal(result.body.length, 10);
  for (const range of ['bytes=-0', 'bytes=9999-', 'bytes=10-5', 'bytes=-', 'bytes=0-1,4-5']) assert.equal((await request(player, '/api/media/' + file.id, { headers: { range } })).status, 416);
  assert.equal((await request(player, '/api/media/' + file.id, { method: 'HEAD' })).body.length, 0);
  const empty = list.find(item => item.name === 'empty.webm');
  assert.equal((await request(player, '/api/media/' + empty.id)).body.length, 0);
  const after = crypto.createHash('sha256').update(await fsp.readFile(path.join(config.videoFolder, file.name))).digest('hex');
  assert.equal(before, after);
});

test('symlinks are skipped and a replaced file cannot escape the video root', async t => {
  const target = path.join(directory, 'outside.mp4');
  await fsp.writeFile(target, 'private outside file');
  const link = path.join(config.videoFolder, 'outside-link.mp4');
  try { await fsp.symlink(target, link); } catch (error) { t.skip('Symlinks unavailable: ' + error.code); return; }
  const regular = path.join(config.videoFolder, 'replaced.mp4');
  await fsp.writeFile(regular, 'original video');
  const player = app();
  const list = (await request(player, '/api/library')).json().videos;
  assert(!list.some(item => item.name === 'outside-link.mp4'));
  const item = list.find(item => item.name === 'replaced.mp4');
  await fsp.unlink(regular); await fsp.symlink(target, regular);
  assert.equal((await request(player, '/api/media/' + item.id)).status, 404);
  await fsp.unlink(regular); await fsp.unlink(link);
});

test('real FFmpeg thumbnail/info and authenticated LAN direct/compatible playback (720p cap)', async t => {
  if (!realVideo) return t.skip('FFmpeg/FFprobe are not installed.');
  const player = app({ lanAccess: true, lanPin: '2468' }, { cacheDirectory: path.join(directory, 'thumbs') });
  const headers = { host: '192.168.1.10:8000' };
  const ip = '192.168.9.42';
  const login = await request(player, '/auth', { ip, headers: { ...headers, 'x-frame-pin': '2468' } });
  headers.cookie = login.headers['set-cookie'].split(';')[0];
  const send = (url, extra = {}) => request(player, url, { ip, headers: { ...headers, ...extra } });
  const list = (await send('/api/library')).json().videos;
  const item = list.find(item => item.name === 'real.mp4');
  assert.equal((await send('/api/info/' + item.id)).json().height, 1080);
  assert.equal((await send('/api/media/' + item.id, { range: 'bytes=0-99' })).status, 206);
  const frames = await Promise.all([send('/api/thumbnail/' + item.id), send('/api/thumbnail/' + item.id)]);
  assert.equal(frames[0].headers['content-type'], 'image/jpeg'); assert(frames[0].body.length > 1000);
  assert.deepEqual(frames[0].body, frames[1].body);
  const mkv = list.find(item => item.name === 'real.mkv');
  assert.equal((await send('/api/thumbnail/' + mkv.id)).status, 200);
  const streams = await Promise.all([send('/api/stream/' + item.id + '?t=1'), send('/api/stream/' + item.id + '?t=0')]);
  assert.deepEqual(streams.map(result => result.status).sort(), [200, 503]);
  const stream = streams.find(result => result.status === 200);
  assert.equal(stream.headers['content-type'], 'video/mp4');
  const output = path.join(directory, 'converted.mp4'); await fsp.writeFile(output, stream.body);
  const info = JSON.parse(execFileSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', output]));
  const converted = info.streams.find(item => item.codec_type === 'video');
  assert.equal(converted.codec_name, 'h264'); assert(converted.height <= 720); assert(converted.width <= 1280);
  assert(info.streams.some(item => item.codec_name === 'aac'));
});

test('actual socket binds: localhost-only vs all interfaces, with PIN on private Host', async () => {
  const local = app(); const a = await local.start({ openBrowser: false });
  assert.equal(local.server.address().address, '127.0.0.1');
  assert.equal((await networkRequest(a.port, '/api/status')).status, 200);
  assert.equal((await networkRequest(a.port, '/api/status', { Host: '192.168.1.10:' + a.port })).status, 403);
  const lan = app({ lanAccess: true, lanPin: '2468' }); const b = await lan.start({ openBrowser: false });
  assert.equal(lan.server.address().address, '0.0.0.0');
  const host = '192.168.1.10:' + b.port;
  assert.equal((await networkRequest(b.port, '/api/library', { Host: host })).status, 401);
  const login = await networkRequest(b.port, '/auth', { Host: host, 'X-FRAME-PIN': '2468' });
  const cookie = login.headers['set-cookie'][0].split(';')[0];
  assert.equal((await networkRequest(b.port, '/api/library', { Host: host, Cookie: cookie })).status, 200);
  assert.equal((await networkRequest(b.port, '/', { Host: 'public.example:' + b.port })).status, 403);
});

test('startup refuses an invalid LAN PIN with a clear message', async () => {
  const filename = path.join(directory, 'invalid-config.json');
  await fsp.writeFile(filename, JSON.stringify({ ...config, lanAccess: true, lanPin: '' }));
  const child = spawnSync(process.execPath, [path.join(__dirname, '..', 'server.js'), '--no-open'], { env: { ...process.env, FRAME_CONFIG_PATH: filename }, encoding: 'utf8', timeout: 5000 });
  assert.equal(child.status, 1); assert.match(child.stderr, /LAN refused/);
});

test('LAN startup prints private URLs and plain phone instructions without the PIN', async () => {
  const output = [];
  const player = app({ lanAccess: true, lanPin: '2468' }, {
    log: line => output.push(line),
    networkInterfaces: () => ({ wifi: [
      { address: '192.168.1.25', family: 'IPv4', internal: false },
      { address: '8.8.8.8', family: 'IPv4', internal: false },
    ] }),
  });
  const result = await player.start({ openBrowser: false });
  assert(output.some(line => line.includes('http://192.168.1.25:' + result.port)));
  assert(output.some(line => line.includes('On your phone:')));
  assert(!output.some(line => line.includes('http://8.8.8.8')));
  assert(!output.some(line => line.includes('2468')));
});

test('a LAN compatible seek can replace a cancelled stream without exceeding one encoder', async t => {
  if (!realVideo) return t.skip('FFmpeg is not installed.');
  const player = app({ lanAccess: true, lanPin: '2468' });
  const { port } = await player.start({ openBrowser: false });
  const host = '192.168.1.10:' + port;
  const login = await networkRequest(port, '/auth', { Host: host, 'X-FRAME-PIN': '2468' });
  const cookie = login.headers['set-cookie'][0].split(';')[0];
  const headers = { Host: host, Cookie: cookie };
  const data = JSON.parse((await networkRequest(port, '/api/library', headers)).body);
  const item = data.videos.find(item => item.name === 'real.mp4');
  await new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/api/stream/' + item.id, headers }, res => {
      res.once('data', () => { res.destroy(); req.destroy(); resolve(); });
    });
    req.on('error', error => { if (error.code !== 'ECONNRESET') reject(error); });
  });
  const replacement = await networkRequest(port, '/api/stream/' + item.id + '?t=1', headers);
  assert.equal(replacement.status, 200);
  assert(replacement.body.includes(Buffer.from('ftyp')));
  assert(player.activeStreams <= 1);
});

// A remote viewer can watch the chosen folder, but cannot choose host folders.
test('folder controls require localhost, explicit header, GET and same origin', async () => {
  let picks = 0;
  const player = app({ lanAccess: true, lanPin: '2468' }, { pickFolder: async () => { picks++; return config.videoFolder; } });
  const change = { 'x-frame-folder': 'change' };
  assert.equal((await request(player, '/api/folders/choose')).status, 403);
  assert.equal((await request(player, '/api/folders/choose', { method: 'HEAD', headers: change })).status, 405);
  assert.equal((await request(player, '/api/folders/choose', { headers: { ...change, origin: 'https://example.org' } })).status, 403);
  const remote = { ip: '192.168.1.42', headers: { host: '192.168.1.10:8000' } };
  const login = await request(player, '/auth', { ...remote, headers: { ...remote.headers, 'x-frame-pin': '2468' } });
  const cookie = login.headers['set-cookie'].split(';')[0];
  for (const host of ['192.168.1.10:8000', 'localhost:8000']) {
    for (const action of ['choose', 'default', 'open']) assert.equal((await request(player, '/api/folders/' + action, { ...remote, headers: { host, cookie, ...change, 'x-frame-folder-path': encodeURIComponent(directory) } })).status, 403);
  }
  assert.equal(picks, 0);
  assert.equal((await request(player, '/api/status')).json().canChangeFolder, true);
  assert.equal((await request(player, '/api/status', { ...remote, headers: { ...remote.headers, cookie } })).json().canChangeFolder, false);
});

test('new folder IDs, range playback, LAN visibility, default restoration and originals are preserved', async () => {
  const alternate = path.join(directory, 'Other videos اردو');
  await fsp.mkdir(alternate);
  const bytes = Buffer.from('alternate video content');
  await fsp.writeFile(path.join(alternate, 'range.mp4'), bytes);
  const input = { ...config, lanAccess: true, lanPin: '2468' };
  const original = JSON.stringify(input);
  const player = createPlayer(input, { log: () => {}, pickFolder: async () => alternate }); apps.push(player);
  const oldID = (await request(player, '/api/library')).json().videos.find(x => x.name === 'range.mp4').id;
  const headers = { 'x-frame-folder': 'change' };
  const changed = await request(player, '/api/folders/choose', { headers });
  assert.equal(changed.status, 200);
  const library = changed.json();
  assert.equal(library.folder, alternate); assert.equal(library.defaultFolder, config.videoFolder); assert.equal(library.isDefaultFolder, false);
  assert.equal(library.videos.length, 1); assert.notEqual(library.videos[0].id, oldID);
  assert.equal((await request(player, '/api/media/' + oldID)).status, 404);
  const ranged = await request(player, '/api/media/' + library.videos[0].id, { headers: { range: 'bytes=0-8' } });
  assert.equal(ranged.status, 206); assert.deepEqual(ranged.body, bytes.subarray(0, 9));
  const remote = { ip: '192.168.1.44', headers: { host: '192.168.1.10:8000' } };
  const login = await request(player, '/auth', { ...remote, headers: { ...remote.headers, 'x-frame-pin': '2468' } });
  const cookie = login.headers['set-cookie'].split(';')[0];
  assert.equal((await request(player, '/api/library', { ...remote, headers: { ...remote.headers, cookie } })).json().folder, alternate);
  assert.deepEqual((await request(player, '/api/media/' + library.videos[0].id, { ...remote, headers: { ...remote.headers, cookie } })).body, bytes);
  const restored = (await request(player, '/api/folders/default', { headers })).json();
  assert.equal(restored.isDefaultFolder, true); assert.equal(restored.videos.find(x => x.name === 'range.mp4').id, oldID);
  assert.equal(JSON.stringify(input), original); assert.deepEqual(await fsp.readFile(path.join(alternate, 'range.mp4')), bytes);
  assert.equal((await request(player, '/api/folders/open', { headers: { ...headers, 'x-frame-folder-path': encodeURIComponent(alternate) } })).json().folder, alternate);
  assert.equal((await request(app(), '/api/library')).json().folder, config.videoFolder);
});

test('cancel, invalid path, symlink root and picker failure leave the library intact', async () => {
  const player = app({}, { pickFolder: async () => '' });
  const headers = { 'x-frame-folder': 'change' };
  assert.equal((await request(player, '/api/folders/choose', { headers })).json().cancelled, true);
  for (const candidate of ['', '.', path.join(directory, 'missing'), path.join(config.videoFolder, 'range.mp4'), '\0']) {
    assert.equal((await request(player, '/api/folders/open', { headers: { ...headers, 'x-frame-folder-path': encodeURIComponent(candidate) } })).status, 400);
  }
  assert.equal((await request(player, '/api/folders/open', { headers: { ...headers, 'x-frame-folder-path': '%invalid' } })).status, 400);
  const link = path.join(directory, 'folder-link');
  let symlinkCreated = false;
  try { await fsp.symlink(config.videoFolder, link, 'dir'); symlinkCreated = true; } catch (error) {
    if (error.code !== 'EPERM') throw error;
  }
  if (symlinkCreated) {
    assert.equal((await request(player, '/api/folders/open', { headers: { ...headers, 'x-frame-folder-path': encodeURIComponent(link) } })).status, 400);
  }
  assert.equal((await request(player, '/api/library')).json().folder, config.videoFolder);
  const failed = app({}, { pickFolder: async () => { throw new Error('Picker unavailable'); } });
  assert.equal((await request(failed, '/api/folders/choose', { headers })).status, 503);
  assert.equal((await request(failed, '/api/library')).json().folder, config.videoFolder);
});

test('only one folder picker opens and in-flight scans finish safely', async () => {
  let release;
  const selected = new Promise(resolve => { release = resolve; });
  const player = app({}, { pickFolder: () => selected });
  const headers = { 'x-frame-folder': 'change' };
  const first = request(player, '/api/folders/choose', { headers });
  assert.equal((await request(player, '/api/folders/default', { headers })).status, 409);
  const scan = request(player, '/api/library?refresh=1');
  release(config.videoFolder);
  assert.equal((await first).status, 200); assert.equal((await scan).status, 200);
  assert.equal((await request(player, '/api/folders/default', { headers })).status, 200);
});

test('sidecar thumbnails are served directly, prioritized over cache, and update thumbVersion', async t => {
  const thumbRoot = path.join(directory, 'sidecar-videos');
  await fsp.mkdir(path.join(thumbRoot, 'nested'), { recursive: true });
  await fsp.writeFile(path.join(thumbRoot, 'clip [abc123].mp4'), 'not-a-real-mp4');
  const fakeJpg = Buffer.from([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1]);
  await fsp.writeFile(path.join(thumbRoot, 'clip [abc123].jpg'), fakeJpg);
  await fsp.writeFile(path.join(thumbRoot, 'nested', 'second.mkv'), 'not-a-real-mkv');
  const fakeWebp = Buffer.from('RIFF\x00\x00\x00\x00WEBPVP8 ');
  await fsp.writeFile(path.join(thumbRoot, 'nested', 'second.webp'), fakeWebp);

  const player = app({ videoFolder: thumbRoot }, { cacheDirectory: path.join(directory, 'sidecar-cache') });
  const lib = (await request(player, '/api/library?refresh=1')).json();
  assert.equal(lib.videos.length, 2);
  const clip = lib.videos.find(v => v.name === 'clip [abc123].mp4');
  const second = lib.videos.find(v => v.name === 'second.mkv');
  assert.match(clip.thumbVersion, /^sidecar-/);
  assert.match(second.thumbVersion, /^sidecar-/);

  const jpgRes = await request(player, '/api/thumbnail/' + clip.id);
  assert.equal(jpgRes.status, 200);
  assert.equal(jpgRes.headers['content-type'], 'image/jpeg');
  assert.deepEqual(jpgRes.body, fakeJpg);

  const webpRes = await request(player, '/api/thumbnail/' + second.id);
  assert.equal(webpRes.status, 200);
  assert.equal(webpRes.headers['content-type'], 'image/webp');
  assert.deepEqual(webpRes.body, fakeWebp);
});

test('embedded cover art is extracted when no sidecar thumbnail exists', async t => {
  if (!realVideo) return t.skip('FFmpeg/FFprobe are not installed.');
  const coverDir = path.join(directory, 'embedded-cover');
  await fsp.mkdir(coverDir, { recursive: true });
  const coverImg = path.join(coverDir, 'tmp-cover.png');
  const outMp4 = path.join(coverDir, 'with-cover.mp4');
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=blue:s=320x180:d=1', '-frames:v', '1', coverImg], { timeout: 15000, stdio: 'pipe' });
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', path.join(config.videoFolder, 'real.mp4'), '-i', coverImg, '-map', '0', '-map', '1', '-c', 'copy', '-disposition:v:1', 'attached_pic', outMp4], { timeout: 15000, stdio: 'pipe' });
  await fsp.unlink(coverImg);

  const player = app({ videoFolder: coverDir }, { cacheDirectory: path.join(directory, 'embedded-cache') });
  const list = (await request(player, '/api/library?refresh=1')).json().videos;
  const item = list.find(v => v.name === 'with-cover.mp4');
  assert(item);
  assert.equal(item.thumbVersion, undefined);
  const res = await request(player, '/api/thumbnail/' + item.id);
  assert.equal(res.status, 200);
  assert.equal(res.headers['content-type'], 'image/jpeg');
  assert.equal(res.body[0], 255);
  assert.equal(res.body[1], 216);
});

test('thumbnails stored in player thumbnailFolder are matched and served without polluting videoFolder', async () => {
  const vidDir = path.join(directory, 'clean-videos');
  const playerThumbDir = path.join(directory, 'player-thumbnails');
  await fsp.mkdir(path.join(vidDir, 'sub'), { recursive: true });
  await fsp.mkdir(path.join(playerThumbDir, 'sub'), { recursive: true });
  await fsp.writeFile(path.join(vidDir, 'sub', 'lecture [xyz789].mkv'), 'not-a-real-mkv');
  const fakeJpg = Buffer.from([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 2]);
  await fsp.writeFile(path.join(playerThumbDir, 'sub', 'lecture [xyz789].jpg'), fakeJpg);

  const player = app({ videoFolder: vidDir }, {
    cacheDirectory: path.join(directory, 'player-thumb-cache'),
    thumbnailDirectory: playerThumbDir,
  });
  const lib = (await request(player, '/api/library?refresh=1')).json();
  assert.equal(lib.videos.length, 1);
  const item = lib.videos[0];
  assert.match(item.thumbVersion, /^sidecar-/);

  const res = await request(player, '/api/thumbnail/' + item.id);
  assert.equal(res.status, 200);
  assert.equal(res.headers['content-type'], 'image/jpeg');
  assert.deepEqual(res.body, fakeJpg);
});
