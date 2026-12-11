'use strict';

// FRAME Local Video Player — Node 22+, built-in modules only.
const http = require('node:http');
const { createHistoryStore, validateHistory, validateFavorites } = require('./history-store');
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const crypto = require('node:crypto');
const { spawn, execFile } = require('node:child_process');

const SESSION_MS = 12 * 60 * 60 * 1000;
const LOCKOUT_MS = 5 * 60 * 1000;
const COOKIE = 'frame_session';
const QUALITY_PRESETS = {
  '360':  { width: 640,  height: 360,  crf: '26', maxrate: '900k',   bufsize: '1800k',  audio: '96k' },
  '480':  { width: 854,  height: 480,  crf: '25', maxrate: '1500k',  bufsize: '3000k',  audio: '128k' },
  '720':  { width: 1280, height: 720,  crf: '23', maxrate: '3000k',  bufsize: '6000k',  audio: '160k' },
  '1080': { width: 1920, height: 1080, crf: '22', maxrate: '5500k',  bufsize: '11000k', audio: '192k' },
};
const MIME = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm',
  '.ogv': 'video/ogg', '.mov': 'video/quicktime', '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo', '.wmv': 'video/x-ms-wmv', '.flv': 'video/x-flv',
  '.ts': 'video/mp2t', '.m2ts': 'video/mp2t', '.mpg': 'video/mpeg',
  '.mpeg': 'video/mpeg', '.3gp': 'video/3gpp',
};
const THUMB_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const THUMB_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

// Strict address parsing avoids alternate numeric IPv4 and DNS-rebinding hosts.
function privateIPv4(address) {
  if (net.isIP(address) !== 4) return false;
  const [a, b] = address.split('.').map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

const VIRTUAL_IFACE_RE = /vethernet|virtualbox|vbox|vmware|docker|br-|virbr|wsl|hyper-v|hamachi|zerotier|tailscale|tun|tap|utun|loopback/i;

function getLanAddresses(interfaces = os.networkInterfaces()) {
  const list = [];
  for (const [name, addresses] of Object.entries(interfaces || {})) {
    for (const item of addresses || []) {
      if (!item.internal && item.family === 'IPv4' && privateIPv4(item.address)) {
        list.push({ name, address: item.address, virtual: VIRTUAL_IFACE_RE.test(name) });
      }
    }
  }
  return list.sort((a, b) => Number(a.virtual) - Number(b.virtual));
}

function normalizeIP(address = '') {
  return address.startsWith('::ffff:') ? address.slice(7) : address;
}

function loopback(address) {
  return address === '127.0.0.1' || address === '::1';
}

function parseHost(value) {
  const match = /^(localhost|\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?$/.exec(value || '');
  if (!match || (match[2] && (Number(match[2]) < 1 || Number(match[2]) > 65535))) return null;
  const name = match[1];
  if (name !== 'localhost' && net.isIP(name) !== 4) return null;
  return { name, local: name === 'localhost' || name === '127.0.0.1' };
}

function validateConfig(input) {
  const config = { includeSubfolders: true, port: 8000, logRequests: true,
    lanAccess: false, lanPin: '', maxCompatibleStreams: 2, ...input };
  if (!config.videoFolder || typeof config.videoFolder !== 'string') throw new Error('videoFolder must be a folder path.');
  if (typeof config.lanAccess !== 'boolean') throw new Error('lanAccess must be true or false.');
  if (config.lanAccess && (typeof config.lanPin !== 'string' || !/^\d{4,}$/.test(config.lanPin))) {
    throw new Error('LAN refused: lanPin must be a string containing at least 4 digits. Set lanAccess=false or configure a PIN.');
  }
  if (!Number.isInteger(config.maxCompatibleStreams) || config.maxCompatibleStreams < 1) {
    throw new Error('maxCompatibleStreams must be an integer of at least 1.');
  }
  if (!Number.isInteger(config.port) || config.port < 0 || config.port > 65535) throw new Error('Invalid port.');
  return config;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// Authentication uses a same-origin header, never a query string or URL PIN.
function pinPage() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b1018">
<title>Unlock FRAME</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#0b1018;color:#f1f4f9;font:16px system-ui;padding:24px}
main{width:min(100%,400px);background:#192334;border:1px solid #3b475b;border-radius:24px;padding:32px}b{display:inline-grid;place-items:center;background:#edb877;color:#17130e;width:48px;height:48px;border-radius:12px;font:32px Georgia}
h1{font:28px Georgia}p{color:#b9c3d4;line-height:1.6}label{display:block;margin:24px 0 8px}input,button{width:100%;height:48px;border-radius:12px;font:inherit}input{border:1px solid #64748b;background:#0b1018;color:#fff;padding:12px}button{border:0;background:#edb877;color:#17130e;font-weight:650;margin-top:16px;cursor:pointer}input:focus-visible,button:focus-visible{outline:3px solid #edb877;outline-offset:4px}#message{min-height:48px;font-size:14px;color:#ffcbad}.note{font-size:13px}
</style></head><body><main><b aria-hidden="true">F</b><h1>Your cinema, connected.</h1><p>Enter the PIN configured on your computer to open its video collection.</p><form id="unlock"><label for="pin">Access PIN</label><input id="pin" type="password" inputmode="numeric" pattern="[0-9]{4,}" minlength="4" autocomplete="off" required autofocus><button>Unlock collection</button></form><p id="message" role="status"></p><p class="note">Trusted home Wi-Fi only. This connection uses plain HTTP.</p></main><script>
document.getElementById('unlock').addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button'),message=document.getElementById('message');button.disabled=true;try{const response=await fetch('/auth',{method:'GET',headers:{'X-FRAME-PIN':document.getElementById('pin').value},cache:'no-store'});const result=await response.json();if(response.ok){location.replace('/');return;}message.textContent=result.error||'Could not unlock.';}catch{message.textContent='Cannot reach the computer. Check your Wi-Fi and try again.';}finally{document.getElementById('pin').value='';button.disabled=false;}});
</script></body></html>`;
}

function createPlayer(input, options = {}) {
  const config = validateConfig(input);
  const now = options.now || Date.now;
  const baseDirectory = options.baseDirectory || __dirname;
  const historyFile = options.historyFile || path.join(baseDirectory, 'frame-history.json');
  const historyStore = createHistoryStore(historyFile);
  const favoritesStore = createHistoryStore(options.favoritesFile || path.join(baseDirectory, 'frame-favorites.json'), validateFavorites);
  async function saveHistory(req, res, store = historyStore, validate = validateHistory, header = 'x-frame-history') {
    if (req.headers[header] !== 'save') return json(res, 403, { error: 'Use player history controls.' });
    let body = '';
    for await (const chunk of req) {
      body += chunk.toString('utf8');
      if (Buffer.byteLength(body) > 2 * 1024 * 1024) return json(res, 413, { error: 'History request too large.' });
    }
    let updates;
    try { updates = validate(JSON.parse(body)); }
    catch { return json(res, 400, { error: 'Invalid history data.' }); }
    try {
      await store.update(updates);
    } catch (error) {
      log('ERROR', 'History save failed: ' + error.message);
      return json(res, 503, { error: 'Cannot save history. Check app folder permissions or retry.' });
    }
    return json(res, 200, { ok: true });
  }

  function resolveVideoFolder(configuredPath, baseDir) {
    if (configuredPath && fs.existsSync(configuredPath)) {
      return path.resolve(configuredPath);
    }
    const relativeCandidates = [
      path.resolve(baseDir, '../../Videos'),
      path.resolve(baseDir, '../Videos'),
      path.resolve(baseDir, 'Videos'),
      path.resolve(process.cwd(), '../../Videos'),
      path.resolve(process.cwd(), '../Videos'),
      path.resolve(process.cwd(), 'Videos')
    ];
    for (const candidate of relativeCandidates) {
      if (fs.existsSync(candidate)) return candidate;
    }
    return path.resolve(configuredPath || path.resolve(baseDir, '../../Videos'));
  }

  const defaultRoot = resolveVideoFolder(config.videoFolder, baseDirectory);
  const thumbnailRoot = options.thumbnailDirectory
    ? path.resolve(options.thumbnailDirectory)
    : path.resolve(baseDirectory, config.thumbnailFolder || 'thumbnails');
  let root = defaultRoot;
  let folderBusy = false;
  const publicRoot = path.join(baseDirectory, 'public');
  const cacheRoot = options.cacheDirectory || path.join(baseDirectory, '.frame-cache', 'thumbnails');
  const maxStreams = config.lanAccess ? 1 : config.maxCompatibleStreams;
  const sessions = new Map();
  const attempts = new Map();
  const clients = new Map();
  const metadata = new Map();
  const thumbnailJobs = new Map();
  const children = new Set();
  const stoppingChildren = new Set();
  let files = new Map();
  let scanCache = null;
  let scanPromise = null;
  let scannedAt = 0;
  let activeStreams = 0;
  let thumbnailTail = Promise.resolve();

  function log(level, message) {
    const clean = String(message).replace(/[\r\n\x00-\x1f\x7f]/g, ' ').slice(0, 1600);
    const time = new Date(now()).toLocaleTimeString('en-GB', { hour12: false });
    (options.log || console.log)(`[${time}] [${level}] ${clean}`);
  }

  function tool(name) {
    const envKey = name.toUpperCase().replace(/[^A-Z0-9]/g, '_') + '_PATH';
    if (process.env[envKey]) {
      return process.env[envKey];
    }
    const toolsCandidates = [
      config.toolsFolder,
      path.resolve(baseDirectory, '../../ffmpeg'),
      path.resolve(baseDirectory, '../ffmpeg'),
      path.resolve(baseDirectory, 'ffmpeg'),
      path.resolve(process.cwd(), '../../ffmpeg')
    ].filter(Boolean);

    if (process.platform === 'win32') {
      for (const dir of toolsCandidates) {
        const bin = path.join(dir, name + '.exe');
        if (fs.existsSync(bin)) return bin;
      }
      return name + '.exe';
    } else {
      for (const dir of toolsCandidates) {
        const bin = path.join(dir, name);
        if (fs.existsSync(bin)) return bin;
      }
      return name;
    }
  }

  function json(res, status, value, extra = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
    res.end(JSON.stringify(value));
  }

  function securityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  }

  function logRequest(req, res) {
    const started = now();
    // Query strings are omitted to avoid accidentally recording credentials.
    const label = `${req.method} ${(req.url || '/').split('?')[0]}`;
    if (config.logRequests) log('REQUEST', label + (req.headers.range ? ' | ' + req.headers.range : ''));
    let complete = false;
    res.on('finish', () => {
      complete = true;
      if (config.logRequests) log('HTTP', `${res.statusCode} ${label} | ${now() - started} ms`);
    });
    res.on('close', () => {
      if (!complete && config.logRequests) log('CLOSED', `${label} | browser closed the request`);
    });
  }

  // Sessions and lockouts are memory-only; restarting the server revokes them.
  function pruneAuthentication() {
    for (const [token, session] of sessions) if (session.expires <= now()) sessions.delete(token);
    for (const [ip, state] of attempts) if (state.until <= now()) attempts.delete(ip);
    for (const [ip, expires] of clients) if (expires <= now()) clients.delete(ip);
  }

  function authenticated(req, ip) {
    const match = /(?:^|;\s*)frame_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '');
    if (!match) return false;
    const session = sessions.get(match[1]);
    return !!session && session.ip === ip && session.expires > now();
  }

  function unlock(req, res, ip) {
    const state = attempts.get(ip);
    if (state && state.locked && state.until > now()) {
      const seconds = Math.ceil((state.until - now()) / 1000);
      return json(res, 429, { error: `Too many attempts. Try again in ${seconds} seconds.` }, { 'Retry-After': String(seconds) });
    }
    const supplied = String(req.headers['x-frame-pin'] || '');
    const digest = value => crypto.createHash('sha256').update(value).digest();
    const valid = crypto.timingSafeEqual(digest(supplied), digest(config.lanPin));
    if (!valid) {
      const count = (state?.count || 0) + 1;
      const locked = count >= 5;
      attempts.set(ip, { count, locked, until: now() + LOCKOUT_MS });
      if (attempts.size > 10000) attempts.delete(attempts.keys().next().value);
      log('AUTH', `${ip}: rejected PIN${locked ? ' (locked for 5 minutes)' : ''}`);
      return json(res, locked ? 429 : 401, { error: locked ? 'Too many attempts. Wait 5 minutes.' : 'Incorrect PIN. Try again.' }, locked ? { 'Retry-After': '300' } : {});
    }
    attempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    if (sessions.size >= 10000) sessions.delete(sessions.keys().next().value);
    sessions.set(token, { ip, expires: now() + SESSION_MS });
    log('AUTH', `${ip}: session unlocked for 12 hours`);
    return json(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200` });
  }

  // Scan only regular files. Symlinks are skipped and paths rechecked on access.
  async function scan(force = false) {
    if (scanPromise) return scanPromise;
    if (!force && scanCache && now() - scannedAt < 10000) return scanCache;
    scanPromise = (async () => {
      const started = now();
      const list = [];
      const next = new Map();
      const thumbsByRelStem = new Map();
      const thumbsByName = new Map();
      const sidecarThumbsByStem = new Map();
      log('SCAN', 'Scanning ' + root);
      function relativeStemKey(baseRoot, fullPath) {
        const rel = path.relative(baseRoot, fullPath);
        const parsed = path.parse(rel);
        return path.join(parsed.dir, parsed.name).split(path.sep).join('/').toLowerCase();
      }
      async function walkThumbnails(directory) {
        let entries;
        try { entries = await fsp.readdir(directory, { withFileTypes: true }); }
        catch { return; }
        for (const entry of entries) {
          if (entry.isSymbolicLink()) continue;
          const full = path.join(directory, entry.name);
          if (entry.isDirectory()) {
            await walkThumbnails(full);
            continue;
          }
          if (!entry.isFile()) continue;
          const ext = path.extname(entry.name).toLowerCase();
          const thumbRank = THUMB_EXTS.indexOf(ext);
          if (thumbRank === -1) continue;
          try {
            const stat = await fsp.stat(full);
            const relStem = relativeStemKey(thumbnailRoot, full);
            const prevRel = thumbsByRelStem.get(relStem);
            if (!prevRel || thumbRank < prevRel.rank) {
              thumbsByRelStem.set(relStem, { rank: thumbRank, version: `${stat.mtimeMs}-${stat.size}` });
            }
            const nameStem = path.parse(entry.name).name.toLowerCase();
            const prevName = thumbsByName.get(nameStem);
            if (!prevName || thumbRank < prevName.rank) {
              thumbsByName.set(nameStem, { rank: thumbRank, version: `${stat.mtimeMs}-${stat.size}` });
            }
          } catch {}
        }
      }
      async function walk(directory, top = false) {
        let entries;
        try { entries = await fsp.readdir(directory, { withFileTypes: true }); }
        catch (error) { if (top) throw error; log('WARN', 'Skipped inaccessible folder: ' + directory); return; }
        for (const entry of entries) {
          if (list.length >= 10000) break;
          if (entry.isSymbolicLink()) continue;
          const full = path.join(directory, entry.name);
          if (entry.isDirectory()) {
            if (config.includeSubfolders) await walk(full);
            continue;
          }
          if (!entry.isFile()) continue;
          const ext = path.extname(entry.name).toLowerCase();
          const thumbRank = THUMB_EXTS.indexOf(ext);
          if (thumbRank !== -1) {
            try {
              const stat = await fsp.stat(full);
              const stemKey = path.join(directory, path.parse(entry.name).name).toLowerCase();
              const prev = sidecarThumbsByStem.get(stemKey);
              if (!prev || thumbRank < prev.rank) {
                sidecarThumbsByStem.set(stemKey, { rank: thumbRank, version: `${stat.mtimeMs}-${stat.size}` });
              }
            } catch {}
            continue;
          }
          if (!MIME[ext]) continue;
          try {
            const stat = await fsp.stat(full);
            const relative = path.relative(root, full);
            // Keep existing default-folder history; isolate IDs for other roots.
            const identity = root === defaultRoot ? relative : root + '\0' + relative;
            const id = crypto.createHash('sha256').update(identity).digest('hex').slice(0, 24);
            next.set(id, full);
            list.push({ id, name: entry.name, title: path.parse(entry.name).name,
              folder: path.dirname(relative) === '.' ? '' : path.dirname(relative),
              extension: ext.slice(1).toUpperCase(), size: stat.size, modified: stat.mtimeMs,
              _relStem: relativeStemKey(root, full),
              _stemKey: path.join(directory, path.parse(entry.name).name).toLowerCase(),
              _nameLower: path.parse(entry.name).name.toLowerCase() });
          } catch { /* The downloader may still be moving a file. Retry on the next scan. */ }
        }
      }
      try {
        await Promise.all([walkThumbnails(thumbnailRoot), walk(root, true)]);
        const videos = list.map(({ _relStem, _stemKey, _nameLower, ...item }) => {
          const thumb = thumbsByRelStem.get(_relStem)
            || sidecarThumbsByStem.get(_stemKey)
            || thumbsByName.get(_nameLower);
          return thumb ? { ...item, thumbVersion: `sidecar-${thumb.version}` } : item;
        });
        files = next;
        scanCache = { videos, folder: root, defaultFolder: defaultRoot, isDefaultFolder: root === defaultRoot, error: null };
        log('SCAN', `${videos.length} videos found in ${now() - started} ms`);
      } catch (error) {
        files = new Map();
        scanCache = { videos: [], folder: root, defaultFolder: defaultRoot, isDefaultFolder: root === defaultRoot, error: error.code === 'ENOENT'
          ? 'Your video folder was not found. Check videoFolder in config.json.'
          : 'Cannot read the configured video folder.' };
        log('ERROR', scanCache.error);
      }
      scannedAt = now();
      return scanCache;
    })().finally(() => { scanPromise = null; });
    return scanPromise;
  }

  async function videoPath(id) {
    if (!scanCache) await scan();
    const file = files.get(id);
    if (!file) return null;
    const stat = await fsp.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink()) return null;
    const [realRoot, realFile] = await Promise.all([fsp.realpath(root), fsp.realpath(file)]);
    const relative = path.relative(realRoot, realFile);
    if (relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative)) return null;
    return file;
  }

  // Only the computer's localhost UI can change the shared, read-only library.
  // The configured default stays on disk; an alternate root lasts until restart.
  function pickFolder() {
    if (options.pickFolder) return options.pickFolder(root);
    if (process.platform === 'win32') {
      const script = [
        "[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)",
        'Add-Type -AssemblyName System.Windows.Forms',
        '$picker = New-Object System.Windows.Forms.FolderBrowserDialog',
        "$picker.Description = 'Choose videos for FRAME. Connected LAN devices can view this collection.'",
        '$picker.ShowNewFolderButton = $false',
        '$picker.SelectedPath = $env:FRAME_INITIAL_FOLDER',
        'try { if ($picker.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Write($picker.SelectedPath) } } finally { $picker.Dispose() }',
      ].join('; ');
      return new Promise((resolve, reject) => {
        execFile('powershell.exe', ['-NoProfile', '-STA', '-Command', script],
          { timeout: 300000, maxBuffer: 65536, windowsHide: true, encoding: 'utf8', env: { ...process.env, FRAME_INITIAL_FOLDER: root } },
          (error, output) => error ? reject(new Error('Folder picker could not open. Paste a folder path instead.')) : resolve(output.replace(/^\uFEFF/, '').trim()));
      });
    }
    // On Linux / Unix: try zenity or kdialog
    return new Promise((resolve, reject) => {
      execFile('zenity', ['--file-selection', '--directory', '--title=Choose videos for FRAME', `--filename=${root}/`],
        { timeout: 300000 }, (error, output) => {
          if (!error) return resolve(output.trim());
          if (error && error.code === 1) return resolve(''); // User cancelled
          execFile('kdialog', ['--getexistingdirectory', root], { timeout: 300000 }, (kErr, kOut) => {
            if (!kErr) return resolve(kOut.trim());
            if (kErr && kErr.code === 1) return resolve('');
            reject(new Error('Use the folder path field on this system (or install zenity).'));
          });
        });
    });
  }

  async function changeFolder(req, res, action) {
    if (req.method !== 'GET') return json(res, 405, { error: 'Use GET to choose a folder.' });
    // A custom same-origin header prevents navigation/link/prefetch-triggered changes.
    if (req.headers['x-frame-folder'] !== 'change') return json(res, 403, { error: 'Choose a folder from the player controls.' });
    if (folderBusy) return json(res, 409, { error: 'A folder selection is already open on this computer.' });
    folderBusy = true;
    try {
      let candidate;
      if (action === 'default') candidate = defaultRoot;
      else if (action === 'choose') candidate = await pickFolder();
      else {
        try { candidate = decodeURIComponent(req.headers['x-frame-folder-path'] || ''); }
        catch { return json(res, 400, { error: 'Invalid folder path.' }); }
      }
      if (action === 'choose' && !candidate) return json(res, 200, { cancelled: true });
      if (typeof candidate !== 'string' || !path.isAbsolute(candidate) || candidate.includes('\0')) {
        return json(res, 400, { error: 'Enter a complete folder path, such as D:\\Movies.' });
      }
      const nextRoot = path.resolve(candidate);
      if (action !== 'default') {
        try {
          const stat = await fsp.lstat(nextRoot);
          if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Not a regular folder');
          await fsp.access(nextRoot, fs.constants.R_OK);
          const directory = await fsp.opendir(nextRoot);
          await directory.close();
        } catch { return json(res, 400, { error: 'This folder cannot be opened. Check the path and its permissions.' }); }
      }
      // Finish any in-flight discovery before replacing its root and ID map.
      if (scanPromise) await scanPromise;
      root = nextRoot;
      files = new Map();
      scanCache = null;
      scannedAt = 0;
      log('FOLDER', root === defaultRoot ? 'Restored default: ' + root : 'Selected: ' + root);
      return json(res, 200, await scan(true));
    } catch (error) {
      log('WARN', error.message);
      return json(res, 503, { error: error.message });
    } finally { folderBusy = false; }
  }

  // Duration and codec details are cached against size + modification time.
  async function probe(file) {
    const stat = await fsp.stat(file);
    const key = `${file}|${stat.size}|${stat.mtimeMs}`;
    if (metadata.has(key)) return metadata.get(key);
    const result = await new Promise(resolve => {
      execFile(tool('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height', '-of', 'json', file],
        { timeout: 15000, maxBuffer: 1024 * 1024, windowsHide: true }, (error, out) => {
          if (error) { log('WARN', `FFprobe failed: ${path.basename(file)} (${error.code || error.message})`); return resolve({ duration: 0, probeAvailable: false }); }
          try {
            const data = JSON.parse(out);
            const video = data.streams.find(stream => stream.codec_type === 'video') || {};
            resolve({ duration: Number(data.format?.duration) || 0, width: video.width, height: video.height, codec: video.codec_name, probeAvailable: true });
          } catch { resolve({ duration: 0, probeAvailable: false }); }
        });
    });
    if (result.probeAvailable) {
      if (metadata.size >= 10000) metadata.clear();
      metadata.set(key, result);
      log('VIDEO', `${path.basename(file)} | ${result.width}x${result.height} | ${result.duration.toFixed(1)}s | ${result.codec}`);
    }
    return result;
  }

  async function findBestThumbInDir(dir, allowedRoot, stemLower) {
    let entries;
    try { entries = await fsp.readdir(dir, { withFileTypes: true }); }
    catch { return null; }
    let best = null;
    for (const entry of entries) {
      if (entry.isSymbolicLink() || !entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const rank = THUMB_EXTS.indexOf(ext);
      if (rank === -1) continue;
      if (path.parse(entry.name).name.toLowerCase() !== stemLower) continue;
      if (!best || rank < best.rank) {
        best = { rank, filePath: path.join(dir, entry.name), mime: THUMB_MIME[ext] };
      }
    }
    if (!best) return null;
    try {
      const stat = await fsp.lstat(best.filePath);
      if (!stat.isFile() || stat.isSymbolicLink()) return null;
      const [realAllowed, realThumb] = await Promise.all([fsp.realpath(allowedRoot), fsp.realpath(best.filePath)]);
      const relative = path.relative(realAllowed, realThumb);
      if (relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative)) return null;
      return { filePath: best.filePath, mime: best.mime };
    } catch { return null; }
  }

  async function findSidecarThumbnail(videoFile) {
    const stemLower = path.parse(videoFile).name.toLowerCase();
    const rel = path.relative(root, videoFile);
    const relDir = path.dirname(rel) === '.' ? '' : path.dirname(rel);
    if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
      const inThumbRel = await findBestThumbInDir(path.join(thumbnailRoot, relDir), thumbnailRoot, stemLower);
      if (inThumbRel) return inThumbRel;
      if (relDir) {
        const inThumbRoot = await findBestThumbInDir(thumbnailRoot, thumbnailRoot, stemLower);
        if (inThumbRoot) return inThumbRoot;
      }
    }
    return await findBestThumbInDir(path.dirname(videoFile), root, stemLower);
  }

  function extractEmbeddedCover(file) {
    return new Promise((resolve, reject) => {
      execFile(tool('ffmpeg'), ['-hide_banner', '-loglevel', 'error', '-threads', '1', '-i', file,
        '-map', '0:v:m:attached_pic', '-frames:v', '1', '-an', '-sn',
        '-threads', '1', '-q:v', '2', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'],
      { timeout: 15000, maxBuffer: 4 * 1024 * 1024, encoding: 'buffer', windowsHide: true }, (error, bytes) => {
        if (error || !bytes || bytes.length < 4 || bytes[0] !== 255 || bytes[1] !== 216) {
          return reject(new Error('No embedded cover art.'));
        }
        resolve(bytes);
      });
    });
  }

  // Generate one thumbnail at a time to avoid excessive CPU use.
  function extractFrame(file, seek) {
    return new Promise((resolve, reject) => {
      execFile(tool('ffmpeg'), ['-hide_banner', '-loglevel', 'error', '-threads', '1', '-ss', String(seek), '-i', file,
        '-map', '0:v:0', '-frames:v', '1', '-an', '-sn', '-vf',
        'scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2',
        '-threads', '1', '-q:v', '4', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'],
      { timeout: 20000, maxBuffer: 2 * 1024 * 1024, encoding: 'buffer', windowsHide: true }, (error, bytes) => {
        if (error || !bytes || bytes.length < 4 || bytes[0] !== 255 || bytes[1] !== 216) {
          return reject(new Error('Cannot generate thumbnail. Check FFmpeg in config.json.'));
        }
        resolve(bytes);
      });
    });
  }

  async function thumbnail(file) {
    const sidecar = await findSidecarThumbnail(file);
    if (sidecar) return sidecar;
    const stat = await fsp.stat(file);
    const key = crypto.createHash('sha256').update(`v2|${file}|${stat.size}|${stat.mtimeMs}`).digest('hex');
    const destination = path.join(cacheRoot, key + '.jpg');
    try { await fsp.access(destination); return { filePath: destination, mime: 'image/jpeg' }; } catch { /* Generate below. */ }
    if (thumbnailJobs.has(key)) return thumbnailJobs.get(key);
    const job = thumbnailTail.then(async () => {
      log('THUMB', 'Generating ' + path.basename(file));
      await fsp.mkdir(cacheRoot, { recursive: true });
      let bytes;
      try { bytes = await extractEmbeddedCover(file); }
      catch {
        try { bytes = await extractFrame(file, 1); } catch { bytes = await extractFrame(file, 0); }
      }
      const temporary = destination + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
      await fsp.writeFile(temporary, bytes);
      await fsp.rename(temporary, destination);
      log('THUMB', 'Ready: ' + path.basename(file));
      return { filePath: destination, mime: 'image/jpeg' };
    });
    thumbnailJobs.set(key, job);
    thumbnailTail = job.catch(() => {});
    try { return await job; } finally { thumbnailJobs.delete(key); }
  }

  // HTTP byte ranges work identically on localhost and authenticated LAN clients.
  async function sendFile(req, res, file, type, cacheControl = 'no-cache') {
    const stat = await fsp.stat(file);
    const { size } = stat;
    const etag = `"${size}-${Math.floor(stat.mtimeMs)}"`;
    const lastModified = stat.mtime.toUTCString();
    const ifNoneMatch = req.headers['if-none-match'];
    if (!req.headers.range && ['GET', 'HEAD'].includes(req.method) && ifNoneMatch &&
        ifNoneMatch.split(',').some(tag => tag.trim() === etag)) {
      res.writeHead(304, { 'Cache-Control': cacheControl, 'ETag': etag, 'Last-Modified': lastModified });
      return res.end();
    }
    let start = 0;
    let end = size - 1;
    let status = 200;
    const ifRange = req.headers['if-range'];
    const rangeAllowed = !ifRange || ifRange === etag || ifRange === lastModified;
    if (req.headers.range && rangeAllowed) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) return invalidRange();
      if (match[1]) {
        start = Number(match[1]);
        end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      } else {
        if (Number(match[2]) <= 0) return invalidRange();
        start = Math.max(0, size - Number(match[2]));
      }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) return invalidRange();
      status = 206;
    }
    function invalidRange() {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      res.end();
    }
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': Math.max(0, end - start + 1),
      'Cache-Control': cacheControl, 'ETag': etag, 'Last-Modified': lastModified };
    if (status === 206) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    res.writeHead(status, headers);
    if (req.method === 'HEAD' || size === 0) return res.end();
    const stream = fs.createReadStream(file, { start, end, highWaterMark: 256 * 1024 });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  }

  function formatMediaTime(totalSeconds) {
    const sec = Math.max(0, Number(totalSeconds) || 0);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = (sec % 60).toFixed(1).padStart(4, '0');
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${s}`;
  }

  // Shared FFmpeg process runner for local compatible mode and remote URL streams.
  async function runFfmpegStream(req, res, args, label, startOffset = 0) {
    if (req.method === 'HEAD') {
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Cache-Control': 'no-store' });
      return res.end();
    }
    // A seek closes the previous encoder. Wait briefly for its real exit,
    // without allowing a second encoder or rejecting a normal seek as busy.
    const waitingSince = Date.now();
    while (activeStreams >= maxStreams && stoppingChildren.size && Date.now() - waitingSince < 750) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    if (res.destroyed) return;
    if (activeStreams >= maxStreams) return json(res, 503, { error: `All ${maxStreams} compatible stream slot(s) are busy. Close another player and retry.` });
    activeStreams++;
    let released = false;
    let disconnected = false;
    const release = () => { if (!released) { released = true; activeStreams--; } };
    const child = spawn(tool('ffmpeg'), args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    children.add(child);
    let errors = '';
    let pending = '';
    const progress = {};
    child.stderr.on('data', bytes => {
      pending += bytes.toString();
      let index;
      while ((index = pending.indexOf('\n')) >= 0) {
        const line = pending.slice(0, index).trim();
        pending = pending.slice(index + 1);
        const match = /^([a-z_]+)=(.*)$/.exec(line);
        if (match) {
          progress[match[1]] = match[2];
          if (match[1] === 'progress') {
            const outUs = Number(progress.out_time_us);
            const timeline = Number.isFinite(outUs) && outUs >= 0
              ? formatMediaTime(startOffset + outUs / 1e6)
              : (progress.out_time || '?');
            log('FFMPEG', `${label} | ${timeline} | speed ${progress.speed || '?'}`);
          }
        } else if (line) errors = (errors + line + ' ').slice(-2000);
      }
    });
    child.on('error', error => {
      log('ERROR', 'Cannot start FFmpeg: ' + error.message);
      release();
      if (!res.headersSent) json(res, 503, { error: 'FFmpeg was not found. Check toolsFolder in config.json.' });
      else res.destroy();
    });
    child.stdout.once('data', chunk => {
      if (res.destroyed) return;
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Cache-Control': 'no-store' });
      res.write(chunk);
      child.stdout.pipe(res);
    });
    child.on('close', (code, signal) => {
      children.delete(child);
      stoppingChildren.delete(child);
      release();
      if (disconnected) log('FFMPEG', 'Stopped: browser closed ' + label);
      else if (code === 0) log('FFMPEG', 'Finished: ' + label);
      else log('ERROR', `FFmpeg exited ${code ?? signal}: ${errors || 'conversion failed'}`);
      if (!res.headersSent) json(res, 422, { error: 'Unable to convert or stream this video. Check FFmpeg and the terminal log.' });
      else if (code) res.destroy();
      else res.end();
    });
    res.on('close', () => {
      disconnected = !res.writableFinished;
      if (child.exitCode === null) { stoppingChildren.add(child); child.kill(); }
      // Slot releases when the process actually exits, preventing overlapping encoders.
    });
  }

  // Live conversion is disposable and never writes to a user video.
  async function compatibleStream(req, res, file, start, quality = '720') {
    const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS['720'];
    log('FFMPEG', `Compatible playback: ${path.basename(file)} | ${quality}p | start=${formatMediaTime(start)}`);
    return runFfmpegStream(req, res, [
      '-hide_banner', '-loglevel', 'error', '-nostats', '-stats_period', '2', '-progress', 'pipe:2',
      '-probesize', '1000000', '-analyzeduration', '1500000',
      '-ss', String(start), '-i', file, '-map', '0:v:0', '-map', '0:a:0?', '-sn', '-vf',
      `scale=w=min(if(gte(iw\\,ih)\\,${preset.width}\\,${preset.height})\\,iw):h=min(if(gte(iw\\,ih)\\,${preset.height}\\,${preset.width})\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'zerolatency', '-g', '48', '-keyint_min', '48',
      '-crf', preset.crf, '-maxrate', preset.maxrate, '-bufsize', preset.bufsize,
      '-threads', String(maxStreams === 1 ? 0 : 2), '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', preset.audio, '-flush_packets', '1', '-movflags', 'frag_keyframe+empty_moov+default_base_moof', '-f', 'mp4', 'pipe:1',
    ], path.basename(file), start);
  }

  // Request boundary: method, Host, actual peer IP, Origin, then PIN session.
  const handler = async (req, res) => {
    securityHeaders(res);
    logRequest(req, res);
    const historyWrite = req.method === 'POST' && ['/api/history', '/api/favorites'].includes(req.url);
    if (!['GET', 'HEAD'].includes(req.method) && !historyWrite) return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
    const host = parseHost(req.headers.host);
    if (!host || (!host.local && (!config.lanAccess || !privateIPv4(host.name)))) return json(res, 403, { error: 'Host rejected.' });
    const ip = normalizeIP(req.socket.remoteAddress);
    const local = host.local && loopback(ip);
    if ((!config.lanAccess && !local) || (config.lanAccess && !loopback(ip) && !privateIPv4(ip))) return json(res, 403, { error: 'This connection is outside the permitted local network.' });
    if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return json(res, 403, { error: 'Origin rejected.' });
    const site = req.headers['sec-fetch-site'];
    if (site === 'cross-site') return json(res, 403, { error: 'Cross-site access rejected.' });
    try {
      const url = new URL(req.url, 'http://' + req.headers.host);
      pruneAuthentication();
      if (!local) {
        if (!clients.has(ip)) { log('LAN', 'New client: ' + ip); clients.set(ip, now() + SESSION_MS); }
        if (url.pathname === '/auth') {
          if (req.method === 'HEAD') return json(res, 405, { error: 'Use GET to unlock.' });
          return unlock(req, res, ip);
        }
        if (!authenticated(req, ip)) {
          if (url.pathname === '/') {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
            return res.end(req.method === 'HEAD' ? undefined : pinPage());
          }
          return json(res, 401, { error: 'PIN required. Open the player home page to unlock.', loginRequired: true });
        }
      }
      if (url.pathname === '/api/favorites') {
        if (historyWrite) return await saveHistory(req, res, favoritesStore, validateFavorites, 'x-frame-favorites');
        return json(res, 200, favoritesStore.read());
      }
      if (url.pathname === '/api/history') {
        if (historyWrite) return await saveHistory(req, res);
        return json(res, 200, historyStore.read());
      }
      if (url.pathname === '/api/status') return json(res, 200, { lanAccess: config.lanAccess, maxCompatibleStreams: maxStreams,
        canChangeFolder: local, nativeFolderPicker: local && (process.platform === 'win32' || process.platform === 'linux' || !!options.pickFolder), defaultFolder: defaultRoot });
      if (/^\/api\/folders\/(choose|open|default)$/.test(url.pathname)) {
        if (!local) return json(res, 403, { error: 'Choose folders on the computer at localhost. LAN devices can watch the selected collection.' });
        return await changeFolder(req, res, url.pathname.split('/').pop());
      }
      if (url.pathname === '/api/library') return json(res, 200, await scan(url.searchParams.get('refresh') === '1'));
      const match = /^\/api\/(media|info|stream|thumbnail)\/([a-f0-9]{24})$/.exec(url.pathname);
      if (match) {
        const file = await videoPath(match[2]);
        if (!file) return json(res, 404, { error: 'Video no longer exists. Refresh the library.' });
        if (match[1] === 'info') return json(res, 200, await probe(file));
        if (match[1] === 'thumbnail') {
          try {
            const thumb = await thumbnail(file);
            return await sendFile(req, res, thumb.filePath, thumb.mime, 'private, max-age=31536000, immutable');
          }
          catch (error) { log('WARN', error.message); return json(res, 503, { error: error.message }); }
        }
        if (match[1] === 'media') {
          log('PLAY', 'Direct: ' + path.basename(file));
          return await sendFile(req, res, file, MIME[path.extname(file).toLowerCase()], 'private, max-age=86400');
        }
        const start = Number(url.searchParams.get('t') || 0);
        if (!Number.isFinite(start) || start < 0) return json(res, 400, { error: 'Invalid seek position.' });
        const quality = url.searchParams.get('q') || '720';
        if (!Object.hasOwn(QUALITY_PRESETS, quality)) return json(res, 400, { error: 'Invalid video quality.' });
        return compatibleStream(req, res, file, start, quality);
      }
      const assets = { '/': ['index.html', 'text/html; charset=utf-8'], '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
        '/style.css': ['style.css', 'text/css; charset=utf-8'], '/favicon.svg': ['favicon.svg', 'image/svg+xml'],
        '/logo.jpg': ['logo.jpg', 'image/jpeg'] };
      const asset = assets[url.pathname];
      if (!asset) return json(res, 404, { error: 'Not found.' });
      return await sendFile(req, res, path.join(publicRoot, asset[0]), asset[1]);
    } catch (error) {
      log('ERROR', error.message);
      if (!res.headersSent) json(res, error.code === 'ENOENT' ? 404 : 500, { error: 'Could not read this file. Check the terminal log.' });
      else res.destroy();
    }
  };

  const server = http.createServer(handler);
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.on('close', () => { for (const child of children) child.kill(); });

  function start({ openBrowser = true } = {}) {
    return new Promise((resolve, reject) => {
      let port = config.port;
      let retries = 0;
      const address = config.lanAccess ? '0.0.0.0' : '127.0.0.1';
      function onError(error) {
        if (error.code === 'EADDRINUSE' && retries++ < 10 && port > 0) {
          log('WARN', `Port ${port} is busy; trying ${port + 1}`);
          port = port < 65535 ? port + 1 : 0;
          server.listen(port, address);
        } else if (['EADDRINUSE', 'EACCES'].includes(error.code) && port !== 0) {
          log('WARN', 'Selecting an available port automatically');
          port = 0;
          server.listen(0, address);
        } else { server.removeListener('error', onError); reject(error); }
      }
      server.on('error', onError);
      server.once('listening', () => {
        server.removeListener('error', onError);
        const actualPort = server.address().port;
        const url = `http://localhost:${actualPort}`;
        log('SERVER', `FRAME — ${url} | LAN ${config.lanAccess ? 'on' : 'off'} | compatible slots ${maxStreams}`);
        log('SERVER', 'Videos: ' + root);
        if (config.lanAccess) {
          let interfaces = {};
          try { interfaces = (options.networkInterfaces || os.networkInterfaces)(); }
          catch { log('WARN', 'Cannot list network interfaces here. Run ipconfig on Windows or ip addr on Linux to find your private IPv4 address.'); }
          const lanLinks = getLanAddresses(interfaces);
          if (lanLinks.length) {
            for (const item of lanLinks) log('LAN', `http://${item.address}:${actualPort} (${item.name})`);
            log('LAN', 'On your phone: connect to the same trusted home Wi-Fi, open a LAN URL above, then enter your configured PIN.');
            log('LAN', 'Plain HTTP. Allow Windows Private networks only. Never port-forward this server.');
          } else {
            log('WARN', 'No active LAN/Wi-Fi IPv4 connection detected.');
            log('LAN', `Local URL only: ${url} — connect Wi-Fi/Ethernet for phone access.`);
          }
        }
        log('SERVER', 'Keep this window open. Press Ctrl+C to stop.');
        for (const name of ['ffmpeg', 'ffprobe']) execFile(tool(name), ['-version'], { timeout: 5000, windowsHide: true }, (error, out) => {
          log(error ? 'WARN' : 'TOOLS', error ? `${name} unavailable: ${tool(name)}` : String(out).split('\n')[0]);
        });
        scan().catch(error => log('ERROR', error.message));
        if (openBrowser) {
          if (process.platform === 'win32') {
            spawn('explorer.exe', [url], { stdio: 'ignore' }).on('error', () => {});
          } else if (process.platform === 'darwin') {
            spawn('open', [url], { stdio: 'ignore' }).on('error', () => {});
          } else {
            spawn('xdg-open', [url], { stdio: 'ignore' }).on('error', () => {});
          }
        }
        resolve({ url, port: actualPort, address });
      });
      server.listen(port, address);
    });
  }

  return { server, handler, start, config, maxStreams, scan, probe,
    get activeStreams() { return activeStreams; } };
}

if (require.main === module) {
  try {
    const source = process.env.FRAME_CONFIG_PATH || (
      process.platform !== 'win32' && fs.existsSync(path.join(__dirname, 'config.linux.json'))
        ? path.join(__dirname, 'config.linux.json')
        : path.join(__dirname, 'config.json')
    );
    const fallback = path.join(__dirname, 'config.example.json');
    const chosen = fs.existsSync(source) ? source : fallback;
    const config = fs.existsSync(chosen) ? JSON.parse(fs.readFileSync(chosen, 'utf8')) : { videoFolder: './videos' };
    if (process.env.VIDEO_FOLDER) config.videoFolder = process.env.VIDEO_FOLDER;
    if (process.env.TOOLS_FOLDER !== undefined) config.toolsFolder = process.env.TOOLS_FOLDER;
    if (process.env.PORT) config.port = Number(process.env.PORT);
    createPlayer(config).start({ openBrowser: !process.argv.includes('--no-open') }).catch(error => {
      console.error('[ERROR] ' + error.message);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error('[ERROR] ' + error.message);
    process.exitCode = 1;
  }
}

module.exports = { createPlayer, validateConfig, privateIPv4, parseHost, normalizeIP, getLanAddresses };
