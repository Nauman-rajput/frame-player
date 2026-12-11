'use strict';

// One inline SVG family: 24px grid, 1.75px strokes, rounded joins and caps.
const ICONS = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  previous: '<path d="M5 5v14m14-14L8 12l11 7Z"/>',
  next: '<path d="M19 5v14M5 5l11 7-11 7Z"/>',
  shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m4-4c1-2 2-4 4-4h3m-4-4 4 4-4 4"/>',
  repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/>',
  repeatOne: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3m8-8 2-1v6"/>',
  volume: '<path d="M11 4 6 8H3v8h3l5 4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M11 4 6 8H3v8h3l5 4Zm5 5 6 6m0-6-6 6"/>',
  captions: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9H8a3 3 0 0 0 0 6h2m8-6h-2a3 3 0 0 0 0 6h2"/>',
  settings: '<path d="m9 3-.8 2.4-2.4.4-1.6 2.8 1.4 1.9-.9 2.3 1.6 2.8 2.4.1L10 18h3l1.2-2.3 2.4-.1 1.6-2.8-.9-2.3 1.4-1.9-1.6-2.8-2.4-.4L14 3Z"/><circle cx="11.5" cy="10.5" r="2.5"/>',
  pip: '<rect x="2" y="4" width="20" height="16" rx="3"/><rect x="12" y="11" width="7" height="6" rx="1"/>',
  fullscreen: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  camera: '<path d="m8 5 2-2h4l2 2h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12" r="4"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  heartFilled: '<path fill="currentColor" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  refresh: '<path d="M20 10a8 8 0 1 0-1 7M20 4v6h-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13Z"/>',
  folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  film: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4M17 8h4m-4 8h4"/>',
  alert: '<path d="m12 3 10 18H2Z M12 9v4m0 4h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m4-12 3 3-3 3"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10"/>',
};
const $ = id => document.getElementById(id);
const video = $('video');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.film}</svg>`;
}
function setIcon(element, name) { element.innerHTML = icon(name); }
document.querySelectorAll('[data-icon]').forEach(element => setIcon(element, element.dataset.icon));

// Browser-only persistence: videos on disk are never edited.
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('frame.' + key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('frame.' + key, JSON.stringify(value)); } catch { /* Private mode/storage full. */ }
}
const DEFAULTS = { volume: .8, speed: 1, quality: 'auto', autonext: true, resume: true, ambient: !reducedMotion.matches,
  ambientStrength: .65, glass: true, theme: 'dark', brightness: 1, contrast: 1, fit: 'contain' };
const QUALITY_OPTIONS = [['auto', 'Auto'], ['original', 'Original'], ['1080', '1080p'], ['720', '720p'], ['480', '480p'], ['360', '360p']];
let prefs = { ...DEFAULTS, ...load('prefs', {}) };
if (!QUALITY_OPTIONS.some(([value]) => value === String(prefs.quality))) prefs.quality = 'auto';
let history = {};
let historyReady = false;
let pendingHistory = {};
let historySaving = false;
let historyRetry = null;
let historyWarning = false;
async function flushHistory() {
  if (historySaving || !Object.keys(pendingHistory).length) return;
  historySaving = true;
  const batch = { ...pendingHistory };
  try {
    const body = JSON.stringify(batch);
    await api('/api/history', { method: 'POST', keepalive: body.length < 60000,
      headers: { 'Content-Type': 'application/json', 'X-FRAME-HISTORY': 'save' }, body });
    for (const [id, entry] of Object.entries(batch)) if (pendingHistory[id] === entry) delete pendingHistory[id];
    historyWarning = false;
    if (!Object.keys(pendingHistory).length) {
      try { localStorage.removeItem('frame.history'); } catch {}
    }
  } catch {
    if (!historyWarning) toast('History could not be saved. Retrying…');
    historyWarning = true;
  } finally {
    historySaving = false;
    clearTimeout(historyRetry);
    if (Object.keys(pendingHistory).length) historyRetry = setTimeout(flushHistory, 3000);
  }
}
async function initializeHistory() {
  try {
    history = await api('/api/history');
    // One-time migration from this browser's old host/port storage.
    const legacy = load('history', {});
    for (const [id, entry] of Object.entries(legacy || {})) {
      if (/^[a-f0-9]{24}$/.test(id) && entry &&
          ['position', 'duration', 'watched'].every(k => Number.isFinite(entry[k]) && entry[k] >= 0) &&
          (!history[id] || entry.watched > history[id].watched)) {
        history[id] = entry;
        pendingHistory[id] = entry;
      }
    }
    historyReady = true;
    await flushHistory();
    await refresh();
  } catch {
    $('notice').hidden = false;
    $('notice').textContent = 'Cannot load saved history. Retrying connection…';
    setTimeout(initializeHistory, 3000);
  }
}
let favorites = new Set();
let favoriteRecords = {};
let pendingFavorites = {};
let favoritesSaving = false;
let favoritesRetry = null;
let favoritesWarning = false;
async function flushFavorites() {
  if (favoritesSaving || !Object.keys(pendingFavorites).length) return;
  favoritesSaving = true;
  const batch = { ...pendingFavorites };
  try {
    const body = JSON.stringify(batch);
    await api('/api/favorites', { method: 'POST', keepalive: body.length < 60000,
      headers: { 'Content-Type': 'application/json', 'X-FRAME-FAVORITES': 'save' }, body });
    for (const [id, entry] of Object.entries(batch)) if (pendingFavorites[id] === entry) delete pendingFavorites[id];
    favoritesWarning = false;
    if (!Object.keys(pendingFavorites).length) {
      try { localStorage.removeItem('frame.favorites'); } catch {}
    }
  } catch {
    if (!favoritesWarning) toast('Favorites could not be saved. Retrying…');
    favoritesWarning = true;
  } finally {
    favoritesSaving = false;
    clearTimeout(favoritesRetry);
    if (Object.keys(pendingFavorites).length) favoritesRetry = setTimeout(flushFavorites, 3000);
  }
}
async function syncFavorites() {
  const saved = await api('/api/favorites');
  for (const [id, entry] of Object.entries(favoriteRecords)) {
    if (!saved[id] || entry.watched > saved[id].watched) saved[id] = entry;
  }
  const before = [...favorites].sort().join(',');
  favoriteRecords = { ...saved, ...pendingFavorites };
  favorites = new Set(Object.entries(favoriteRecords).filter(([, entry]) => entry.favorite).map(([id]) => id));
  return before !== [...favorites].sort().join(',');
}
async function initializeFavorites() {
  try {
    await syncFavorites();
    const legacy = load('favorites', []);
    for (const id of Array.isArray(legacy) ? legacy : []) {
      // A saved removal must win over old browser data from another port.
      if (/^[a-f0-9]{24}$/.test(id) && !favoriteRecords[id]) {
        const entry = { favorite: true, watched: 0 };
        favoriteRecords[id] = pendingFavorites[id] = entry;
        favorites.add(id);
      }
    }
    await flushFavorites();
    initializeHistory();
  } catch {
    $('notice').hidden = false;
    $('notice').textContent = 'Cannot load saved favorites. Retrying connection…';
    setTimeout(initializeFavorites, 3000);
  }
}
let videos = [];
let current = null;
let view = 'all';
let layout = load('layout', 'grid');
let sort = load('sort', 'newest');
let compatible = false;
let base = 0;
let knownDuration = 0;
let pendingSeek = null;
let pendingPlay = false;
let seekAttempts = 0;
let seekFallbackTimer = null;
let loadToken = 0;
let repeat = 0;
let shuffle = false;
let sleepTimer = null;
let toastTimer = null;
let lastSave = 0;
let signature = '';
let folder = '';
let defaultFolder = '';
let refreshToken = 0;
let changingFolder = false;
let subtitleText = '';
let subtitleLabel = '';
let subtitleUrl = null;
const infoCache = new Map();
const infoJobs = new Map();

function time(seconds) {
  seconds = Math.max(0, Math.floor(seconds || 0));
  const hours = Math.floor(seconds / 3600);
  return (hours ? hours + ':' : '') + String(Math.floor(seconds / 60) % 60).padStart(hours ? 2 : 1, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
function size(bytes) { return bytes >= 1073741824 ? (bytes / 1073741824).toFixed(1) + ' GB' : (bytes / 1048576).toFixed(1) + ' MB'; }
function toast(message) {
  $('toastText').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3200);
}
let browserMode = false;
let browserFolderLabel = '';
let browserVideos = [];
const BROWSER_VIDEO_RE = /\.(mp4|m4v|webm|ogv|mov|mkv|avi|wmv|flv|ts|m2ts|mpg|mpeg|3gp)$/i;
const BROWSER_THUMB_RE = /\.(jpg|jpeg|png|webp)$/i;
const BROWSER_THUMB_ORDER = ['.jpg', '.jpeg', '.png', '.webp'];
function browserHashId(seed) {
  let h1 = 0x811c9dc5, h2 = 0x9e3779b9, h3 = 0x85ebca6b;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (c * 31), 0xc2b2ae35) >>> 0;
  }
  return [h1, h2, h3].map(n => n.toString(16).padStart(8, '0')).join('');
}
function browserStoreRead(key) {
  try { return JSON.parse(localStorage.getItem('frame.static.' + key)) || {}; } catch { return {}; }
}
function browserStoreWrite(key, updates) {
  const currentData = browserStoreRead(key);
  for (const [id, entry] of Object.entries(updates || {})) {
    if (!currentData[id] || (entry.watched || 0) >= (currentData[id].watched || 0)) currentData[id] = entry;
  }
  try { localStorage.setItem('frame.static.' + key, JSON.stringify(currentData)); } catch { /* Storage full. */ }
  return currentData;
}
async function browserApi(url, options = {}) {
  if (url.startsWith('/api/favorites')) {
    return options.method === 'POST' ? { ok: true, data: browserStoreWrite('favorites', JSON.parse(options.body)) } : browserStoreRead('favorites');
  }
  if (url.startsWith('/api/history')) {
    return options.method === 'POST' ? { ok: true, data: browserStoreWrite('history', JSON.parse(options.body)) } : browserStoreRead('history');
  }
  if (url.startsWith('/api/library')) {
    return { folder: browserFolderLabel || 'Browser local files (no server)', defaultFolder: '', videos: browserVideos, error: '' };
  }
  if (url.startsWith('/api/info/')) {
    const id = url.slice('/api/info/'.length);
    const item = browserVideos.find(v => v.id === id);
    return { duration: item?.duration || 0, width: item?.width || 0, height: item?.height || 0, codec: '' };
  }
  return {};
}
async function api(url, options = {}) {
  if (browserMode) return browserApi(url, options);
  const response = await fetch(url, { ...options, cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && result.loginRequired) location.assign('/');
    throw new Error(result.error || 'Request failed.');
  }
  return result;
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function fillRange(input) {
  const fraction = (Number(input.value) - Number(input.min || 0)) / (Number(input.max || 100) - Number(input.min || 0));
  input.style.setProperty('--fill', Math.max(0, Math.min(100, fraction * 100)) + '%');
}

// Shared custom listboxes: arrow keys, Home/End, Enter/Space, Escape and outside click.
const dropdowns = [];
function dropdown(id, label, options, initial, onChange) {
  const root = $(id);
  const button = element('button', 'dropdown-trigger');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  button.title = label;
  const valueText = element('span');
  const chevron = element('span');
  setIcon(chevron, 'chevron');
  button.append(valueText, chevron.firstChild);
  const menu = element('div', 'dropdown-menu');
  menu.id = id + '-menu';
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', label);
  menu.hidden = true;
  button.setAttribute('aria-controls', menu.id);
  let value = String(initial);
  const buttons = options.map(([optionValue, text]) => {
    const option = element('button', 'dropdown-option');
    option.type = 'button';
    option.setAttribute('role', 'option');
    option.tabIndex = -1;
    option.dataset.value = String(optionValue);
    option.append(element('span', '', text));
    const check = element('span');
    setIcon(check, 'check');
    option.append(check.firstChild);
    option.onclick = () => { set(optionValue); close(true); onChange(String(optionValue)); };
    menu.append(option);
    return option;
  });
  function set(next) {
    value = String(next);
    const choice = options.find(option => String(option[0]) === value) || options[0];
    value = String(choice[0]);
    valueText.textContent = choice[1];
    button.setAttribute('aria-label', label + ': ' + choice[1]);
    buttons.forEach(option => {
      const selected = option.dataset.value === value;
      option.setAttribute('aria-selected', String(selected));
      option.lastChild.style.visibility = selected ? 'visible' : 'hidden';
    });
  }
  function setDisplay(text) {
    valueText.textContent = text;
    button.setAttribute('aria-label', label + ': ' + text);
  }
  function close(focus = false) {
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (focus) button.focus();
  }
  function open() {
    dropdowns.forEach(other => other.close());
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    (buttons.find(option => option.dataset.value === value) || buttons[0]).focus();
  }
  button.onclick = () => menu.hidden ? open() : close();
  button.onkeydown = event => {
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); open(); }
  };
  menu.onkeydown = event => {
    const index = buttons.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % buttons.length;
    if (event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;
    if (next !== undefined) { event.preventDefault(); buttons[next].focus(); }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); }
    if (event.key === 'Tab') close();
  };
  root.append(button, menu);
  const control = { root, button, menu, set, setDisplay, close, get value() { return value; } };
  dropdowns.push(control);
  set(value);
  return control;
}
document.addEventListener('pointerdown', event => dropdowns.forEach(control => {
  if (!control.root.contains(event.target)) control.close();
}));
const speedControl = dropdown('speedDropdown', 'Playback speed', [.5, .75, 1, 1.25, 1.5, 1.75, 2].map(n => [n, n + '×']), prefs.speed, value => {
  video.playbackRate = Number(value); prefs.speed = Number(value); save('prefs', prefs);
});
let qualityControl;
let qualitySettingControl;
function pickInitialAutoQuality() {
  if (browserMode) return 'original';
  const conn = navigator.connection;
  const isLan = !['localhost', '127.0.0.1'].includes(location.hostname);
  if (conn) {
    if (conn.saveData) return conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g' ? '360' : '480';
    if (conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g') return '360';
    if (conn.effectiveType === '3g' || (conn.downlink > 0 && conn.downlink < 2.5)) return '480';
    if (isLan && conn.downlink > 0 && conn.downlink < 5) return '720';
  }
  return 'original';
}
let autoQuality = pickInitialAutoQuality();
let autoCeiling = 'original';
let autoLastSwitch = 0;
let autoLastStepUpAt = 0;
let autoPlayingSince = 0;
let autoStallTimer = null;
let autoStallTimes = [];
let autoPlaybackStarted = false;
let currentSourceHeight = 0;
function activeQuality() { return browserMode ? 'original' : (prefs.quality === 'auto' ? autoQuality : prefs.quality); }
function syncQualityLabels() {
  const q = activeQuality();
  const qText = q === 'original' ? 'Original' : q + 'p';
  qualityControl?.set(prefs.quality);
  qualitySettingControl?.set(prefs.quality);
  if (prefs.quality === 'auto') {
    qualityControl?.setDisplay('Auto (' + qText + ')');
    qualitySettingControl?.setDisplay('Auto (' + qText + ')');
  }
}
function resetAutoAdaptation() {
  autoQuality = pickInitialAutoQuality();
  autoCeiling = 'original';
  autoLastSwitch = 0;
  autoLastStepUpAt = 0;
  autoPlayingSince = 0;
  autoStallTimes = [];
  autoPlaybackStarted = false;
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
}
function stepQualityDown(from) {
  const h = currentSourceHeight || video.videoHeight || 0;
  if (from === 'original') {
    if (h > 1080) return '1080';
    if (h > 720 || h === 0) return '720';
    if (h > 480) return '480';
    return '360';
  }
  const ladder = ['1080', '720', '480', '360'];
  const idx = ladder.indexOf(from);
  return idx >= 0 && idx < ladder.length - 1 ? ladder[idx + 1] : null;
}
function stepQualityUp(from) {
  const order = ['360', '480', '720', '1080', 'original'];
  const ceilIdx = order.indexOf(autoCeiling);
  const idx = order.indexOf(from);
  if (idx < 0 || idx >= order.length - 1) return null;
  let candidate = order[idx + 1];
  const h = currentSourceHeight || video.videoHeight || 0;
  if (candidate === '1080' && h > 0 && h <= 720) candidate = 'original';
  if (ceilIdx >= 0 && order.indexOf(candidate) > ceilIdx) return null;
  return candidate;
}
function applyAutoQuality(next, reason, isStepDown) {
  if (prefs.quality !== 'auto' || !current || !next || next === autoQuality) return false;
  const now = Date.now();
  if (reason !== 'error' && now - autoLastSwitch < 10000) return false;
  if (isStepDown && autoLastStepUpAt && now - autoLastStepUpAt < 25000) autoCeiling = next;
  const at = position();
  const resume = !video.paused || reason === 'error';
  autoQuality = next;
  autoLastSwitch = now;
  autoPlayingSince = 0;
  autoStallTimes = [];
  autoPlaybackStarted = false;
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
  compatible = next !== 'original';
  $('compatible').checked = compatible;
  syncQualityLabels();
  source(at, resume);
  toast('Auto quality: ' + (next === 'original' ? 'Original' : next + 'p'));
  return true;
}
function setQuality(next, reload = true) {
  const valid = QUALITY_OPTIONS.some(([value]) => value === String(next)) ? String(next) : 'auto';
  const at = current ? position() : 0;
  const wasPlaying = !video.paused;
  const prevActive = activeQuality();
  prefs.quality = valid;
  save('prefs', prefs);
  if (valid === 'auto') resetAutoAdaptation();
  const nextActive = activeQuality();
  const changed = prevActive !== nextActive || compatible !== (nextActive !== 'original');
  compatible = nextActive !== 'original';
  $('compatible').checked = compatible;
  syncQualityLabels();
  if (reload && changed && current) {
    source(at, wasPlaying);
    const label = nextActive === 'original' ? 'Original' : nextActive + 'p';
    toast(valid === 'auto' ? 'Quality: Auto (' + label + ')' : 'Quality: ' + label);
  }
}
qualityControl = dropdown('qualityDropdown', 'Video quality', QUALITY_OPTIONS, prefs.quality, value => setQuality(value));
qualitySettingControl = dropdown('qualitySettingDropdown', 'Video quality', QUALITY_OPTIONS, prefs.quality, value => setQuality(value));
navigator.connection?.addEventListener?.('change', () => {
  if (prefs.quality !== 'auto' || !current) return;
  const target = pickInitialAutoQuality();
  const order = ['360', '480', '720', '1080', 'original'];
  if (order.indexOf(target) < order.indexOf(autoQuality)) applyAutoQuality(target, 'network', true);
});
const sortControl = dropdown('sortDropdown', 'Sort videos', [['newest', 'Recently added'], ['name', 'Name A–Z'], ['size', 'Largest first'], ['recent', 'Recently watched']], sort, value => {
  sort = value; save('sort', value); render();
});
const repeatControl = dropdown('repeatDropdown', 'Repeat', [['0', 'Off'], ['1', 'One video'], ['2', 'All videos']], '0', value => setRepeat(Number(value)));
const fitControl = dropdown('fitDropdown', 'Fit video', [['contain', 'Fit to screen'], ['cover', 'Fill screen']], prefs.fit, value => {
  prefs.fit = value; video.style.objectFit = value; save('prefs', prefs);
});
const sleepControl = dropdown('sleepDropdown', 'Sleep timer', [['0', 'Off'], ['15', '15 minutes'], ['30', '30 minutes'], ['60', '60 minutes']], '0', value => {
  clearTimeout(sleepTimer);
  const minutes = Number(value);
  if (minutes) sleepTimer = setTimeout(() => { video.pause(); sleepControl.set('0'); toast('Sleep timer: playback paused.'); }, minutes * 60000);
  toast(minutes ? `Playback pauses in ${minutes} minutes.` : 'Sleep timer off.');
});

// Lazy metadata is shared between the grid, continue row and player (two jobs max).
const infoQueue = [];
let activeInfoJobs = 0;
function infoKey(item) { return item.id + '|' + item.modified + '|' + item.size; }
function getInfo(item) {
  const key = infoKey(item);
  if (infoCache.has(key)) return Promise.resolve(infoCache.get(key));
  if (infoJobs.has(key)) return infoJobs.get(key);
  const promise = new Promise((resolve, reject) => { infoQueue.push({ item, key, resolve, reject }); pumpInfo(); });
  infoJobs.set(key, promise);
  return promise;
}
function pumpInfo() {
  while (activeInfoJobs < 2 && infoQueue.length) {
    const job = infoQueue.shift();
    activeInfoJobs++;
    api('/api/info/' + job.item.id).then(info => { infoCache.set(job.key, info); job.resolve(info); })
      .catch(job.reject).finally(() => { activeInfoJobs--; infoJobs.delete(job.key); pumpInfo(); });
  }
}
const infoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  infoObserver.unobserve(entry.target);
  const item = videos.find(item => item.id === entry.target.dataset.videoId);
  if (!item) return;
  getInfo(item).then(info => {
    document.querySelectorAll(`[data-duration-id="${item.id}"]`).forEach(chip => {
      chip.textContent = info.duration ? time(info.duration) : '—';
      chip.hidden = !info.duration;
    });
  }).catch(() => {});
}), { rootMargin: '200px' });

// Library rendering uses textContent for filenames and titles.
function inProgress(item) {
  const saved = history[item.id];
  return saved?.position > 5 && (!saved.duration || saved.position < saved.duration - 5);
}
function filtered() {
  const query = $('search').value.trim().toLowerCase();
  return videos.filter(item => (!query || (item.name + ' ' + item.folder).toLowerCase().includes(query)) &&
    (view !== 'favorites' || favorites.has(item.id)) && (view !== 'recent' || inProgress(item))).sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name, undefined, { numeric: true });
    if (sort === 'size') return b.size - a.size;
    if (sort === 'recent') return (history[b.id]?.watched || 0) - (history[a.id]?.watched || 0);
    return b.modified - a.modified;
  });
}
function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  const entry = { favorite: favorites.has(id), watched: Math.max(Date.now(), (favoriteRecords[id]?.watched || 0) + 1) };
  favoriteRecords[id] = pendingFavorites[id] = entry;
  flushFavorites();
  render();
}
function updateFavorite() {
  const favorite = !!current && favorites.has(current.id);
  setIcon($('favorite'), favorite ? 'heartFilled' : 'heart');
  $('favorite').classList.toggle('on', favorite);
  $('favorite').setAttribute('aria-pressed', String(favorite));
}
const browserMetaQueue = [];
let browserMetaBusy = false;
function pumpBrowserMeta() {
  if (browserMetaBusy || !browserMetaQueue.length) return;
  browserMetaBusy = true;
  const { item, image, poster } = browserMetaQueue.shift();
  if (item.thumbUrl) {
    image.src = item.thumbUrl;
    browserMetaBusy = false;
    pumpBrowserMeta();
    return;
  }
  const probe = document.createElement('video');
  probe.muted = true;
  probe.playsInline = true;
  probe.preload = 'metadata';
  let done = false;
  const finish = (failed = false) => {
    if (done) return;
    done = true;
    probe.removeAttribute('src');
    probe.load();
    if (failed) { poster.classList.add('failed'); image.remove(); }
    browserMetaBusy = false;
    pumpBrowserMeta();
  };
  const timer = setTimeout(() => finish(true), 5000);
  probe.onloadedmetadata = () => {
    if (Number.isFinite(probe.duration) && probe.duration > 0) {
      item.duration = probe.duration;
      infoCache.set(infoKey(item), { duration: item.duration, width: probe.videoWidth || 0, height: probe.videoHeight || 0, codec: '' });
      document.querySelectorAll(`[data-duration-id="${item.id}"]`).forEach(chip => {
        chip.textContent = time(item.duration);
        chip.hidden = false;
      });
    }
    item.width = probe.videoWidth || 0;
    item.height = probe.videoHeight || 0;
    probe.currentTime = Math.min(2, Math.max(0.1, (probe.duration || 0) * 0.1));
  };
  probe.onseeked = () => {
    clearTimeout(timer);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = Math.max(180, Math.round(480 * ((probe.videoHeight || 270) / (probe.videoWidth || 480))));
      canvas.getContext('2d').drawImage(probe, 0, 0, canvas.width, canvas.height);
      item.thumbUrl = canvas.toDataURL('image/jpeg', 0.75);
      image.src = item.thumbUrl;
      finish(false);
    } catch { finish(true); }
  };
  probe.onerror = () => { clearTimeout(timer); finish(true); };
  probe.src = item.blobUrl;
}
function videoThumbnailUrl(item) {
  if (!item) return '';
  if (browserMode) return item.thumbUrl || '';
  const version = item.thumbVersion || (item.modified + '-' + item.size);
  return '/api/thumbnail/' + item.id + '?v=' + encodeURIComponent(version);
}
function card(item) {
  const saved = history[item.id];
  const article = element('article', 'card' + (current?.id === item.id ? ' active' : ''));
  article.dataset.videoId = item.id;
  const poster = element('button', 'poster');
  poster.setAttribute('aria-label', 'Play ' + item.title);
  poster.title = item.title;
  const placeholder = element('span', 'poster-placeholder');
  setIcon(placeholder, 'film');
  const image = element('img', 'thumbnail');
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.onload = () => poster.classList.add('ready');
  image.onerror = () => { poster.classList.add('failed'); image.remove(); poster.title = item.title + ' · Thumbnail unavailable.'; };
  if (browserMode) {
    if (item.thumbUrl) image.src = item.thumbUrl;
    else { browserMetaQueue.push({ item, image, poster }); pumpBrowserMeta(); }
  } else {
    image.src = videoThumbnailUrl(item);
  }
  const extension = element('span', 'ext', item.extension);
  const duration = element('span', 'duration-chip', '');
  duration.dataset.durationId = item.id;
  duration.hidden = true;
  const info = infoCache.get(infoKey(item));
  if (info?.duration) { duration.textContent = time(info.duration); duration.hidden = false; }
  const overlay = element('span', 'poster-play');
  const play = element('span');
  setIcon(play, 'play');
  overlay.append(play);
  poster.append(placeholder, image, extension, duration, overlay);
  if (saved?.duration && inProgress(item)) {
    const track = element('span', 'watch-progress');
    const fill = element('span');
    fill.style.width = Math.min(100, saved.position / saved.duration * 100) + '%';
    track.append(fill);
    poster.append(track);
  }
  poster.onclick = () => select(item);
  const body = element('div', 'card-body');
  const copy = element('div', 'card-copy');
  const title = element('h3', 'card-title', item.title);
  title.title = item.title;
  const meta = element('p', 'card-meta', item.extension + ' · ' + size(item.size) + (item.folder ? ' · ' + item.folder : ''));
  meta.title = item.name + (item.folder ? ' · ' + item.folder : '');
  copy.append(title, meta);
  if (inProgress(item)) copy.append(element('p', 'card-resume', `Resume ${time(saved.position)}${saved.duration ? ' / ' + time(saved.duration) : ''}`));
  const heart = element('button', 'icon-button' + (favorites.has(item.id) ? ' on' : ''));
  setIcon(heart, favorites.has(item.id) ? 'heartFilled' : 'heart');
  heart.setAttribute('aria-label', 'Favorite ' + item.title);
  heart.setAttribute('aria-pressed', String(favorites.has(item.id)));
  heart.title = 'Favorite ' + item.title;
  heart.onclick = () => toggleFavorite(item.id);
  body.append(copy, heart);
  article.append(poster, body);
  infoObserver.observe(article);
  return article;
}
function render() {
  infoObserver.disconnect();
  const items = filtered();
  $('total').textContent = videos.length;
  $('count').textContent = items.length + ' video' + (items.length === 1 ? '' : 's');
  $('libraryTitle').firstChild.textContent = ({ all: 'The collection ', recent: 'In progress ', favorites: 'Your favorites ' })[view];
  $('grid').replaceChildren(...items.map(card));
  $('grid').classList.toggle('list-view', layout === 'list');
  $('gridView').setAttribute('aria-pressed', String(layout === 'grid'));
  $('listView').setAttribute('aria-pressed', String(layout === 'list'));
  $('gridView').classList.toggle('active', layout === 'grid');
  $('listView').classList.toggle('active', layout === 'list');
  $('empty').hidden = items.length > 0;
  const missing = !videos.length;
  $('emptyText').textContent = missing
    ? (browserMode ? 'Choose a folder or video files from your device to play them privately in your browser. Nothing is uploaded.' : 'Add videos to this folder, then refresh. Subfolders are included.')
    : 'No videos match this view. Try another filter or search.';
  $('emptyFolder').textContent = folder;
  $('emptyFolder').hidden = browserMode && !folder;
  $('playLatest').disabled = !videos.length;
  const continuing = videos.filter(inProgress).sort((a, b) => (history[b.id]?.watched || 0) - (history[a.id]?.watched || 0)).slice(0, 4);
  $('continueSection').hidden = !continuing.length || view !== 'all' || !!$('search').value.trim();
  $('continueGrid').replaceChildren(...continuing.map(card));
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === view);
    button.setAttribute('aria-pressed', String(button.dataset.filter === view));
  });
  document.querySelectorAll('[data-view]').forEach(button => {
    const active = button.dataset.view === view;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  $('upNext').hidden = !current;
  $('upNextGrid').replaceChildren(...(current ? videos.filter(item => item.id !== current.id).slice(0, 8).map(card) : []));
  updateFavorite();
}
async function refresh(manual = false) {
  const token = ++refreshToken;
  try {
    const data = await api('/api/library' + (manual ? '?refresh=1' : ''));
    if (token !== refreshToken) return;
    const nextSignature = JSON.stringify([data.folder, data.videos.map(item => [item.id, item.modified, item.size, item.thumbVersion || ''])]);
    if (folder && folder !== data.folder && current) { await stopCurrentVideo(false); toast('The video folder changed on your computer.'); }
    folder = data.folder;
    defaultFolder = data.defaultFolder || defaultFolder;
    $('folderPath').textContent = folder;
    $('folderPath').title = folder;
    $('notice').hidden = !data.error;
    $('notice').textContent = data.error || '';
    videos = data.videos;
    if (manual || nextSignature !== signature) { signature = nextSignature; render(); }
    if (manual) toast('Collection refreshed · ' + videos.length + ' videos.');
  } catch (error) {
    if (token !== refreshToken) return;
    $('notice').hidden = false;
    $('notice').textContent = error.message || 'Cannot reach the server. Keep START_PLAYER.bat open.';
  }
}
function setView(next) { view = next; render(); }

// Video source, compatible seek offsets, resume and playback state.
function duration() { return compatible ? knownDuration : (Number.isFinite(video.duration) ? video.duration : knownDuration); }
function position() {
  if (!compatible && pendingSeek !== null) return pendingSeek;
  return (video.currentTime || 0) + base;
}
function storeProgress(force = false) {
  if (!current || ((typeof browserMode === 'undefined' || !browserMode) && !video.currentSrc.includes('/' + current.id)) || pendingSeek !== null || (!force && Date.now() - lastSave < 2500)) return;
  const at = position();
  if (!Number.isFinite(at)) return;
  const total = duration();
  // An infinite duration from live/incomplete media must not poison the whole batch.
  history[current.id] = { position: Math.max(0, at),
    duration: Number.isFinite(total) && total >= 0 ? total : history[current.id]?.duration || 0,
    watched: Date.now() };
  pendingHistory[current.id] = history[current.id];
  flushHistory();
  lastSave = Date.now();
}
function source(at = 0, autoplay = true) {
  if (!current) return;
  at = Math.max(0, Math.round((Number(at) || 0) * 10) / 10);
  if (duration() && at >= duration() - .05) at = 0;
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
  autoPlaybackStarted = false;
  video.pause();
  const q = activeQuality();
  compatible = q !== 'original';
  pendingSeek = at;
  pendingPlay = !compatible && at > 0 ? Boolean(autoplay) : false;
  seekAttempts = 0;
  clearTimeout(seekFallbackTimer);
  seekFallbackTimer = null;
  base = compatible ? at : 0;
  $('busy').hidden = false;
  $('playerError').hidden = true;
  $('compatible').checked = compatible;
  syncQualityLabels();
  $('nowLabel').textContent = browserMode
    ? 'NOW PLAYING · BROWSER LOCAL'
    : (prefs.quality === 'auto'
      ? 'AUTO · ' + (q === 'original' ? 'ORIGINAL' : 'UP TO ' + q + 'p')
      : (compatible ? 'COMPATIBLE · UP TO ' + q + 'p' : 'NOW PLAYING · ORIGINAL'));
  const posterUrl = at === 0 ? videoThumbnailUrl(current) : '';
  if (posterUrl) video.poster = posterUrl;
  else video.removeAttribute('poster');
  video.src = browserMode
    ? current.blobUrl
    : (compatible
      ? '/api/stream/' + current.id + '?t=' + at + '&q=' + q
      : '/api/media/' + current.id + '?v=' + encodeURIComponent(current.modified + '-' + current.size));
  video.load();
  attachSubs();
  video.playbackRate = Number(speedControl.value);
  syncSeekInput();
  if (autoplay && (compatible || at <= 0)) video.play().catch(error => {
    if (!['AbortError', 'NotSupportedError'].includes(error.name)) { $('busy').hidden = true; toast('Press play to start playback.'); }
  });
}
async function select(item) {
  storeProgress(true);
  const token = ++loadToken;
  current = item;
  knownDuration = 0;
  currentSourceHeight = 0;
  resetAutoAdaptation();
  compatible = activeQuality() !== 'original';
  $('compatible').checked = compatible;
  syncQualityLabels();
  base = 0;
  pendingSeek = null;
  pendingPlay = false;
  clearSubs();
  $('welcome').hidden = true;
  $('theater').classList.remove('is-idle');
  document.body.classList.add('watching');
  $('closeVideo').hidden = false;
  updatePlayerBounds();
  $('nowTitle').textContent = item.title;
  $('nowTitle').title = item.title;
  $('codecChip').hidden = true;
  document.title = item.title + ' — FRAME';
  render();
  const posterUrl = videoThumbnailUrl(item);
  if (posterUrl) video.poster = posterUrl;
  else video.removeAttribute('poster');
  let at = prefs.resume ? history[item.id]?.position || 0 : 0;
  if (history[item.id]?.duration && at >= history[item.id].duration - 5) at = 0;
  source(at);
  $('theater').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
  try {
    const info = await getInfo(item);
    if (token !== loadToken) return;
    knownDuration = info.duration || 0;
    currentSourceHeight = info.height || 0;
    $('duration').textContent = time(duration());
    const codec = ({ h264: 'H.264', hevc: 'HEVC', av1: 'AV1', vp9: 'VP9', vp8: 'VP8' })[info.codec] || info.codec?.toUpperCase();
    $('codecChip').textContent = [info.height ? info.height + 'p' : '', codec].filter(Boolean).join(' · ');
    $('codecChip').hidden = !$('codecChip').textContent;
    $('nowTitle').title = item.title + (info.height ? ` · ${info.width}×${info.height} · ${codec}` : '');
  } catch { /* Playback can work without FFprobe. */ }
}
function seek(to) {
  if (!current) return;
  const total = duration();
  to = Math.max(0, total ? Math.min(to, Math.max(0, total - .2)) : to);
  $('elapsed').textContent = time(to);
  $('seek').value = total ? Math.min(1000, to / total * 1000) : 0;
  fillRange($('seek'));
  if (compatible) source(to, !video.paused);
  else { pendingSeek = null; video.currentTime = to; }
  showControls();
}
function togglePlay() {
  if (!current) return filtered()[0] && select(filtered()[0]);
  if (video.paused) video.play().catch(() => toast('Could not start playback. Try compatible mode.'));
  else video.pause();
}
function step(direction) {
  const items = filtered();
  if (!items.length) return;
  let index = items.findIndex(item => item.id === current?.id);
  if (shuffle && items.length > 1) {
    let next;
    do { next = Math.floor(Math.random() * items.length); } while (next === index);
    index = next;
  } else index = (index + direction + items.length) % items.length;
  select(items[index]);
}
function setRepeat(value) {
  repeat = value;
  repeatControl.set(String(value));
  setIcon($('repeat'), value === 1 ? 'repeatOne' : 'repeat');
  $('repeat').classList.toggle('on', value > 0);
  $('repeat').title = 'Repeat: ' + ['off', 'one video', 'all videos'][value];
  $('repeat').setAttribute('aria-label', 'Repeat: ' + ['off', 'one video', 'all videos'][value]);
}
function setShuffle(value) {
  shuffle = value;
  $('shuffle').classList.toggle('on', value);
  $('shuffle').setAttribute('aria-pressed', String(value));
  $('shuffleSetting').checked = value;
}
$('play').onclick = togglePlay;
let suppressVideoClick = false;
video.onclick = () => { if (suppressVideoClick) { suppressVideoClick = false; return; } togglePlay(); };
video.ondblclick = fullscreen;
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('favorite').onclick = () => current && toggleFavorite(current.id);
$('playLatest').onclick = () => videos.length && select([...videos].sort((a, b) => b.modified - a.modified)[0]);
$('browse').onclick = () => $('collection').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
$('shuffle').onclick = () => { setShuffle(!shuffle); toast('Shuffle ' + (shuffle ? 'on.' : 'off.')); };
$('shuffleSetting').onchange = () => setShuffle($('shuffleSetting').checked);
$('repeat').onclick = () => { setRepeat((repeat + 1) % 3); toast('Repeat ' + ['off.', 'one video.', 'all videos.'][repeat]); };

let seekingBar = false;
function syncSeekInput() {
  const total = duration();
  $('elapsed').textContent = time(position());
  $('duration').textContent = time(total);
  if (document.activeElement !== $('seek') && !seekingBar && !pointerEngaged) {
    $('seek').value = total ? Math.min(1000, position() / total * 1000) : 0;
  }
  $('seek').setAttribute('aria-valuetext', time(position()) + ' of ' + time(total));
  fillRange($('seek'));
  updateBuffered();
}
function startPendingPlayback() {
  clearTimeout(seekFallbackTimer);
  seekFallbackTimer = null;
  if (!pendingPlay) return;
  pendingPlay = false;
  video.play().catch(error => {
    if (!['AbortError', 'NotSupportedError'].includes(error.name)) { $('busy').hidden = true; toast('Press play to start playback.'); }
  });
}
function isSeekableAt(target) {
  if (!video.seekable || !video.seekable.length) return false;
  for (let i = 0; i < video.seekable.length; i++) {
    if (video.seekable.start(i) <= target + .5 && video.seekable.end(i) >= target - .5) return true;
  }
  return false;
}
function applyPendingSeek(fromCanPlay = false) {
  if (compatible || pendingSeek === null) return;
  if (pendingSeek <= 0) {
    pendingSeek = null;
    startPendingPlayback();
    return;
  }
  const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : knownDuration;
  const target = total ? Math.min(pendingSeek, Math.max(0, total - .2)) : pendingSeek;
  if (!video.seeking && Math.abs((video.currentTime || 0) - target) <= 1.5) {
    pendingSeek = null;
    startPendingPlayback();
    return;
  }
  if (video.readyState >= 1 && !video.seeking && (isSeekableAt(target) || video.readyState >= 2)) {
    seekAttempts++;
    try { video.currentTime = target; } catch { /* Wait for loadeddata/canplay. */ }
    return;
  }
  if (fromCanPlay && !seekFallbackTimer) {
    seekFallbackTimer = setTimeout(() => {
      seekFallbackTimer = null;
      if (!compatible && pendingSeek !== null) {
        if (isSeekableAt(target) && seekAttempts < 4) {
          applyPendingSeek(false);
        } else {
          pendingSeek = null;
          startPendingPlayback();
        }
      }
    }, 2500);
  }
}
video.addEventListener('loadedmetadata', () => {
  if (!compatible && Number.isFinite(video.duration) && video.duration > 0 && !knownDuration) knownDuration = video.duration;
  if (compatible) pendingSeek = null;
  else applyPendingSeek();
  video.playbackRate = Number(speedControl.value);
  updatePlayerBounds();
  syncSeekInput();
});
video.addEventListener('durationchange', () => {
  if (!compatible && Number.isFinite(video.duration) && video.duration > 0 && !knownDuration) knownDuration = video.duration;
  applyPendingSeek();
  syncSeekInput();
});
video.addEventListener('loadeddata', () => {
  applyPendingSeek();
  syncSeekInput();
});
let lastBufferedKey = '';
function updateBuffered() {
  const total = duration();
  if (!total) {
    if (lastBufferedKey !== '') { $('buffered').replaceChildren(); lastBufferedKey = ''; }
    return;
  }
  const parts = [];
  for (let index = 0; index < video.buffered.length; index++) {
    const start = video.buffered.start(index) + base;
    const end = Math.min(total, video.buffered.end(index) + base);
    parts.push([Math.max(0, start / total * 100), Math.max(0, (end - start) / total * 100)]);
  }
  const key = parts.map(p => p[0].toFixed(2) + ':' + p[1].toFixed(2)).join('|');
  if (key === lastBufferedKey) return;
  lastBufferedKey = key;
  $('buffered').replaceChildren(...parts.map(([left, width]) => {
    const segment = element('span');
    segment.style.left = left + '%';
    segment.style.width = width + '%';
    return segment;
  }));
}
video.addEventListener('progress', updateBuffered);
video.addEventListener('seeked', () => {
  if (!compatible && pendingSeek !== null) {
    const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : knownDuration;
    const target = total ? Math.min(pendingSeek, Math.max(0, total - .2)) : pendingSeek;
    if (Math.abs((video.currentTime || 0) - target) <= 1.5) {
      pendingSeek = null;
      startPendingPlayback();
    } else {
      applyPendingSeek();
      return;
    }
  } else {
    pendingSeek = null;
  }
  syncSeekInput();
  storeProgress(true);
});
video.addEventListener('timeupdate', () => {
  if (pendingSeek !== null) return;
  syncSeekInput();
  storeProgress();
  if (prefs.quality === 'auto' && autoPlaybackStarted && !video.paused && autoQuality !== 'original' && autoPlayingSince && Date.now() - autoPlayingSince >= 45000) {
    const conn = navigator.connection;
    if (!conn?.saveData && (!conn?.downlink || conn.downlink >= 3)) {
      const up = stepQualityUp(autoQuality);
      if (up) { autoLastStepUpAt = Date.now(); applyAutoQuality(up, 'recover', false); }
      else autoPlayingSince = Date.now();
    }
  }
});
let autoStallConfirmTimer = null;
function bufferedAhead() {
  const t = video.currentTime || 0;
  for (let i = 0; i < video.buffered.length; i++) {
    if (video.buffered.start(i) <= t + 0.5 && video.buffered.end(i) > t) return video.buffered.end(i) - t;
  }
  return 0;
}
function clearAutoStallTimers() {
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
  clearTimeout(autoStallConfirmTimer);
  autoStallConfirmTimer = null;
}
video.addEventListener('loadstart', clearAutoStallTimers);
video.addEventListener('playing', () => {
  $('busy').hidden = true;
  video.removeAttribute('poster');
  setIcon($('play'), 'pause');
  autoPlaybackStarted = true;
  clearAutoStallTimers();
  if (!autoPlayingSince) autoPlayingSince = Date.now();
  showControls();
});
video.addEventListener('waiting', () => {
  if (current) $('busy').hidden = false;
  showControls();
  if (prefs.quality === 'auto' && current && autoPlaybackStarted && !video.paused && pendingSeek === null && bufferedAhead() < 1.5) {
    autoPlayingSince = 0;
    if (!autoStallConfirmTimer) {
      autoStallConfirmTimer = setTimeout(() => {
        autoStallConfirmTimer = null;
        if (prefs.quality !== 'auto' || !current || video.paused || pendingSeek !== null || video.readyState >= 3 || bufferedAhead() >= 1.5) return;
        const now = Date.now();
        autoStallTimes = autoStallTimes.filter(t => now - t < 45000);
        autoStallTimes.push(now);
        if (autoStallTimes.length >= 2) {
          applyAutoQuality(stepQualityDown(autoQuality), 'stall', true);
        }
      }, 1500);
    }
    if (!autoStallTimer) {
      autoStallTimer = setTimeout(() => {
        autoStallTimer = null;
        if (prefs.quality === 'auto' && current && !video.paused && pendingSeek === null && video.readyState < 3 && bufferedAhead() < 1.5) {
          applyAutoQuality(stepQualityDown(autoQuality), 'stall', true);
        }
      }, 4500);
    }
  }
});
video.addEventListener('canplay', () => {
  applyPendingSeek(true);
  $('busy').hidden = true;
  showControls();
});
video.addEventListener('pause', () => {
  clearAutoStallTimers();
  autoPlayingSince = 0;
  setIcon($('play'), 'play');
  storeProgress(true);
  if (current && pendingSeek === null) render();
  showControls();
});
video.addEventListener('ended', () => {
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
  autoPlayingSince = 0;
  storeProgress(true);
  if (repeat === 1) { seek(0); video.play().catch(() => {}); }
  else if (prefs.autonext || repeat === 2) {
    const items = filtered();
    if (repeat === 2 || shuffle || items.findIndex(item => item.id === current.id) < items.length - 1) step(1);
  }
  render();
});
video.addEventListener('error', () => {
  if (!current) return;
  if (prefs.quality === 'auto' && autoQuality === 'original') {
    if (applyAutoQuality(stepQualityDown('original') || '720', 'error', true)) return;
  }
  clearTimeout(autoStallTimer);
  autoStallTimer = null;
  $('busy').hidden = true;
  $('playerError').hidden = false;
  showControls();
  $('retryCompat').hidden = compatible || browserMode;
  $('errorText').textContent = browserMode
    ? 'This browser cannot play this video codec directly. Run FRAME locally with Node.js + FFmpeg for compatible transcoding.'
    : (compatible
      ? 'Compatible playback could not start. A stream slot may be busy, or FFmpeg needs attention. Check the terminal log and retry.'
      : 'This browser cannot play this video’s codec directly. Compatible playback converts it into a phone-friendly format.');
});
$('retryCompat').onclick = () => {
  setQuality('720', false);
  if (current) source(position(), true);
};
$('compatible').onchange = () => {
  setQuality($('compatible').checked ? (activeQuality() === 'original' ? '720' : activeQuality()) : 'original', true);
};

// Seek preview uses the real duration, including compatible-mode offsets.
$('seek').addEventListener('pointerdown', () => { seekingBar = true; });
$('seek').onchange = () => { seekingBar = false; if (duration()) seek(Number($('seek').value) / 1000 * duration()); $('seekTooltip').hidden = true; };
$('seek').oninput = () => { seekingBar = true; fillRange($('seek')); if (duration()) $('elapsed').textContent = time(Number($('seek').value) / 1000 * duration()); };
$('seek').addEventListener('pointermove', event => {
  if (!duration()) return;
  const bounds = $('seek').getBoundingClientRect();
  const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  $('seekTooltip').textContent = time(fraction * duration());
  $('seekTooltip').style.left = Math.max(24, Math.min(bounds.width - 24, fraction * bounds.width)) + 'px';
  $('seekTooltip').hidden = false;
});
$('seek').addEventListener('pointerleave', () => { $('seekTooltip').hidden = true; });
$('seek').addEventListener('blur', () => { seekingBar = false; $('seekTooltip').hidden = true; });
$('volume').oninput = () => { video.volume = Number($('volume').value); video.muted = false; prefs.volume = video.volume; save('prefs', prefs); fillRange($('volume')); };
$('mute').onclick = () => { video.muted = !video.muted; };
video.addEventListener('volumechange', () => {
  $('volume').value = video.volume;
  fillRange($('volume'));
  setIcon($('mute'), video.muted || video.volume === 0 ? 'muted' : 'volume');
  $('mute').setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
});

// In-player controls auto-hide in both normal and fullscreen playback.
// Keyboard focus, a held slider, open menus and dialogs keep them visible.
// Keep the speed menu inside short phone videos; all options remain scrollable.
const overlayResize = new ResizeObserver(() => {
  const available = Math.max(88, Math.min(260, $('screen').clientHeight - 64));
  $('theater').style.setProperty('--overlay-menu-height', available + 'px');
});
overlayResize.observe($('screen'));
let idleTimer = null;
let keyboardInput = false;
let pointerEngaged = false;
function showControls() {
  $('theater').classList.remove('controls-hidden');
  clearTimeout(idleTimer);
  if (!current || video.paused || video.ended || !$('busy').hidden || !$('playerError').hidden) return;
  idleTimer = setTimeout(() => {
    if (video.paused || video.ended || pointerEngaged || !$('busy').hidden || !$('playerError').hidden || document.querySelector('dialog[open]') || dropdowns.some(control => !control.menu.hidden)) return;
    if (keyboardInput && $('theater').contains(document.activeElement)) return;
    $('theater').classList.add('controls-hidden');
  }, 3000);
}
$('theater').addEventListener('pointermove', () => { keyboardInput = false; showControls(); });
$('theater').addEventListener('pointerdown', event => {
  keyboardInput = false;
  pointerEngaged = !!event.target.closest('.range');
  if ($('theater').classList.contains('controls-hidden') && event.target === video) suppressVideoClick = true;
  showControls();
});
$('theater').addEventListener('focusin', showControls);
for (const event of ['pointerup', 'pointercancel']) document.addEventListener(event, () => {
  seekingBar = false;
  if (pointerEngaged) { pointerEngaged = false; showControls(); }
});
document.addEventListener('fullscreenchange', showControls);
async function fullscreen() {
  try { document.fullscreenElement ? await document.exitFullscreen() : await $('theater').requestFullscreen(); }
  catch { toast('Fullscreen is unavailable in this browser.'); }
}
async function pip() {
  try {
    if (document.pictureInPictureElement) await document.exitPictureInPicture();
    else if (current) await video.requestPictureInPicture();
  } catch { toast('Picture in picture is unavailable here. Some phone/LAN browsers restrict it.'); }
}
$('fullscreen').onclick = fullscreen;
$('pip').onclick = pip;
if (!document.pictureInPictureEnabled) $('pip').disabled = true;

// External subtitles are rebased after compatible-mode seeking.
function clearSubs(reset = true) {
  [...video.querySelectorAll('track')].forEach(track => track.remove());
  if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
  subtitleUrl = null;
  if (reset) { subtitleText = ''; subtitleLabel = ''; }
  $('captions').classList.remove('on');
}
function attachSubs() {
  clearSubs(false);
  if (!subtitleText) return;
  const seconds = value => value.replace(',', '.').split(':').reduce((total, part) => total * 60 + Number(part), 0);
  const stamp = value => {
    value = Math.max(0, value);
    return String(Math.floor(value / 3600)).padStart(2, '0') + ':' + String(Math.floor(value / 60) % 60).padStart(2, '0') + ':' + (value % 60).toFixed(3).padStart(6, '0');
  };
  const blocks = subtitleText.replace(/^WEBVTT[^\n]*\n/, '').trim().split(/\n\s*\n/);
  const output = [];
  for (const block of blocks) {
    const match = /(\d{2,}:\d{2}(?::\d{2})?[.,]\d{3})\s+-->\s+(\d{2,}:\d{2}(?::\d{2})?[.,]\d{3})/.exec(block);
    if (!match) continue;
    const start = seconds(match[1]) - base;
    const end = seconds(match[2]) - base;
    if (end > 0) output.push(block.replace(match[0], stamp(start) + ' --> ' + stamp(end)));
  }
  subtitleUrl = URL.createObjectURL(new Blob(['WEBVTT\n\n' + output.join('\n\n')], { type: 'text/vtt' }));
  const track = document.createElement('track');
  track.kind = 'subtitles'; track.label = subtitleLabel; track.srclang = 'en'; track.default = true; track.src = subtitleUrl;
  video.append(track);
  track.addEventListener('load', () => { track.track.mode = 'showing'; });
  $('captions').classList.add('on');
}
$('captions').onclick = () => current ? $('subFile').click() : toast('Choose a video first.');
$('subFile').onchange = async () => {
  const file = $('subFile').files[0];
  if (!file) return;
  clearSubs();
  let text = (await file.text()).replace(/^\uFEFF/, '').replace(/\r/g, '');
  if (!/^WEBVTT/.test(text)) text = 'WEBVTT\n\n' + text.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  subtitleText = text; subtitleLabel = file.name;
  attachSubs(); $('subFile').value = ''; toast('Subtitles loaded.');
};
$('clearSubs').onclick = () => { clearSubs(); toast('Subtitles removed.'); };
$('screenshot').onclick = () => {
  if (!current || !video.videoWidth) return toast('Play a video first.');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = current.title.replace(/[<>:"/\\|?*]/g, '_') + '-' + time(position()).replaceAll(':', '-') + '.png';
    link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Screenshot saved.');
  });
};

// Appearance: tiny frame sampling, no work while the tab is hidden or paused.
const ambientCanvas = document.createElement('canvas');
ambientCanvas.width = 48; ambientCanvas.height = 27;
const ambientContext = ambientCanvas.getContext('2d', { willReadFrequently: true });
let ambientTimer = null;
let ambientFailed = false;
function stopAmbient() { clearTimeout(ambientTimer); ambientTimer = null; }
function ambientFrame() {
  ambientTimer = null;
  if (!prefs.ambient || document.hidden || !ambientContext || ambientFailed) return;
  if (video.readyState >= 2 && video.videoWidth) {
    try {
      ambientContext.drawImage(video, 0, 0, 48, 27);
      const pixels = ambientContext.getImageData(0, 0, 48, 27).data;
      const zones = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
      for (let y = 0; y < 27; y += 2) for (let x = 0; x < 48; x += 2) {
        const zone = zones[Math.floor(x / 16)];
        const offset = (y * 48 + x) * 4;
        zone[0] += pixels[offset]; zone[1] += pixels[offset + 1]; zone[2] += pixels[offset + 2]; zone[3]++;
      }
      zones.forEach((zone, index) => {
        const rgb = zone.slice(0, 3).map(n => n / zone[3]);
        const mean = rgb.reduce((sum, n) => sum + n, 0) / 3;
        const color = rgb.map(n => Math.round(Math.max(0, Math.min(255, mean + (n - mean) * 1.55))));
        document.documentElement.style.setProperty('--ambient-' + ['a', 'b', 'c'][index], color.join(' '));
      });
    } catch { ambientFailed = true; return; }
  }
  if (!video.paused && !video.ended) ambientTimer = setTimeout(ambientFrame, reducedMotion.matches || matchMedia('(pointer: coarse)').matches ? 1400 : 700);
}
function startAmbient() { stopAmbient(); ambientFrame(); }
function applyAppearance() {
  document.documentElement.dataset.theme = prefs.theme;
  document.querySelector('meta[name="theme-color"]').content = prefs.theme === 'light' ? '#eef1f6' : '#0b1018';
  document.documentElement.style.setProperty('--ambient-strength', prefs.ambient ? String(prefs.ambientStrength) : '0');
  document.body.classList.toggle('no-glass', !prefs.glass);
  $('ambient').checked = prefs.ambient;
  $('ambientStrength').value = prefs.ambientStrength;
  $('glass').checked = prefs.glass;
  $('lightTheme').checked = prefs.theme === 'light';
  setIcon($('theme'), prefs.theme === 'light' ? 'moon' : 'sun');
  $('theme').title = prefs.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
  $('theme').setAttribute('aria-label', $('theme').title);
  fillRange($('ambientStrength'));
  if (prefs.ambient) startAmbient(); else stopAmbient();
  save('prefs', prefs);
}
$('ambient').onchange = () => { prefs.ambient = $('ambient').checked; applyAppearance(); };
$('ambientStrength').oninput = () => { prefs.ambientStrength = Number($('ambientStrength').value); applyAppearance(); };
$('glass').onchange = () => { prefs.glass = $('glass').checked; applyAppearance(); };
$('lightTheme').onchange = () => { prefs.theme = $('lightTheme').checked ? 'light' : 'dark'; applyAppearance(); };
$('theme').onclick = () => { prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'; applyAppearance(); };
video.addEventListener('playing', startAmbient);
video.addEventListener('seeked', startAmbient);
video.addEventListener('loadeddata', () => { ambientFailed = false; startAmbient(); });
video.addEventListener('pause', () => { stopAmbient(); ambientFrame(); });
video.addEventListener('ended', stopAmbient);
video.addEventListener('emptied', () => { ambientFailed = false; stopAmbient(); });
document.addEventListener('visibilitychange', () => document.hidden ? stopAmbient() : startAmbient());

// Native modal dialogs trap focus and support Esc; dropdown Esc stays in the modal.
function closeDialog(dialog) { dropdowns.forEach(control => control.close()); dialog.close(); showControls(); }
$('settings').onclick = () => { showControls(); $('settingsDialog').showModal(); };
$('closeSettings').onclick = $('doneSettings').onclick = () => closeDialog($('settingsDialog'));
$('shortcuts').onclick = () => { if ($('navigationDialog').open) $('navigationDialog').close(); $('keysDialog').showModal(); };
$('closeKeys').onclick = () => closeDialog($('keysDialog'));
for (const dialog of [$('settingsDialog'), $('keysDialog'), $('navigationDialog'), $('folderDialog')]) {
  dialog.addEventListener('cancel', () => dropdowns.forEach(control => control.close()));
  // Explicit wrapping also covers browsers that otherwise send Shift+Tab to chrome.
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button, input, a[href], [tabindex]')]
      .filter(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (!focusable.includes(active) || (event.shiftKey && active === first) || (!event.shiftKey && active === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  });
}
$('autonext').onchange = () => { prefs.autonext = $('autonext').checked; save('prefs', prefs); };
$('resume').onchange = () => { prefs.resume = $('resume').checked; save('prefs', prefs); };
function picture() {
  prefs.brightness = Number($('brightness').value);
  prefs.contrast = Number($('contrast').value);
  video.style.filter = `brightness(${prefs.brightness}) contrast(${prefs.contrast})`;
  fillRange($('brightness')); fillRange($('contrast')); save('prefs', prefs);
}
$('brightness').oninput = $('contrast').oninput = picture;
function applyPreferences() {
  video.volume = Math.max(0, Math.min(1, Number(prefs.volume)));
  $('volume').value = video.volume;
  speedControl.set(prefs.speed);
  video.playbackRate = Number(speedControl.value);
  setQuality(prefs.quality, false);
  $('autonext').checked = prefs.autonext;
  $('resume').checked = prefs.resume;
  $('brightness').value = prefs.brightness;
  $('contrast').value = prefs.contrast;
  fitControl.set(prefs.fit);
  video.style.objectFit = prefs.fit;
  fillRange($('volume')); picture(); applyAppearance();
}
$('resetSettings').onclick = () => {
  const at = position();
  const prevActive = activeQuality();
  prefs = { ...DEFAULTS };
  setRepeat(0); setShuffle(false); sleepControl.set('0'); clearTimeout(sleepTimer);
  applyPreferences();
  if (prevActive !== activeQuality() && current) source(at);
  toast('Settings reset. Your favorites and history are kept.');
};

// Viewport-sized player: contain any source ratio without moving controls below the fold.
function updatePlayerBounds() {
  const header = document.querySelector('.topbar');
  const style = getComputedStyle(header);
  const top = parseFloat(style.top) || 0;
  const gap = parseFloat(style.marginBottom) || 0;
  const viewport = window.visualViewport?.height || window.innerHeight;
  const padding = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop) || 0;
  const available = Math.max(100, viewport - top - header.offsetHeight - gap - padding - 16);
  document.documentElement.style.setProperty('--player-available', available + 'px');
  document.documentElement.style.setProperty('--scroll-offset', (top + header.offsetHeight + gap) + 'px');
}
new ResizeObserver(updatePlayerBounds).observe(document.querySelector('.topbar'));
window.addEventListener('resize', updatePlayerBounds);
window.visualViewport?.addEventListener('resize', updatePlayerBounds);

// Reuse the sidebar as a modal drawer during playback; native dialog handles focus/Esc.
const navigationDialog = $('navigationDialog');
function openNavigation() {
  if (navigationDialog.open) return;
  $('drawerContent').append($('sidebar'));
  $('collapseSidebar').setAttribute('aria-label', 'Close navigation');
  $('collapseSidebar').title = 'Close navigation';
  setIcon($('collapseSidebar'), 'close');
  navigationDialog.showModal();
}
navigationDialog.addEventListener('close', () => {
  document.body.insertBefore($('sidebar'), document.querySelector('main'));
  setIcon($('collapseSidebar'), 'panel');
  $('collapseSidebar').setAttribute('aria-label', 'Toggle sidebar');
  $('collapseSidebar').title = 'Toggle sidebar';
});
navigationDialog.addEventListener('click', event => {
  if (event.target === navigationDialog) {
    const bounds = navigationDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) navigationDialog.close();
  }
});
$('navigationMenu').onclick = () => current || matchMedia('(max-width: 700px)').matches ? openNavigation() : toggleSidebarRail();
$('collapseSidebar').onclick = () => navigationDialog.open ? navigationDialog.close() : toggleSidebarRail();
$('browsePlaying').onclick = () => $('collection').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
async function stopCurrentVideo(scroll = true) {
  if (document.fullscreenElement) await document.exitFullscreen();
  storeProgress(true);
  resetAutoAdaptation();
  video.pause();
  ++loadToken;
  current = null;
  pendingSeek = null;
  pendingPlay = false;
  seekAttempts = 0;
  clearTimeout(seekFallbackTimer);
  seekFallbackTimer = null;
  video.removeAttribute('poster');
  video.removeAttribute('src');
  video.load();
  clearSubs();
  $('busy').hidden = $('playerError').hidden = true;
  $('welcome').hidden = false;
  $('theater').classList.add('is-idle');
  document.body.classList.remove('watching');
  $('closeVideo').hidden = true;
  document.title = 'FRAME — Local Video Player';
  render();
  updatePlayerBounds();
  if (scroll) $('collection').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}
$('closeVideo').onclick = () => stopCurrentVideo();

// Folder selection changes the server library, never copies or edits video files.
function loadBrowserFiles(fileList, folderLabel) {
  const entries = [];
  const thumbsByStem = new Map();
  for (const item of fileList || []) {
    const file = item.file || item;
    if (!file || !BROWSER_THUMB_RE.test(file.name)) continue;
    const rel = item.relativePath || file.webkitRelativePath || file.name;
    const slash = rel.lastIndexOf('/');
    const sub = slash > 0 ? rel.slice(0, slash) : '';
    const dot = file.name.lastIndexOf('.');
    const ext = dot > 0 ? file.name.slice(dot).toLowerCase() : '';
    const stem = (dot > 0 ? file.name.slice(0, dot) : file.name).toLowerCase();
    const rank = BROWSER_THUMB_ORDER.indexOf(ext);
    const key = sub + '\0' + stem;
    const prev = thumbsByStem.get(key);
    if (rank !== -1 && (!prev || rank < prev.rank)) {
      thumbsByStem.set(key, { rank, file });
    }
  }
  for (const item of fileList || []) {
    const file = item.file || item;
    if (!file || !BROWSER_VIDEO_RE.test(file.name)) continue;
    const rel = item.relativePath || file.webkitRelativePath || file.name;
    const slash = rel.lastIndexOf('/');
    const sub = slash > 0 ? rel.slice(0, slash) : '';
    const dot = file.name.lastIndexOf('.');
    const ext = dot > 0 ? file.name.slice(dot + 1).toUpperCase() : 'VIDEO';
    const title = dot > 0 ? file.name.slice(0, dot) : file.name;
    const sidecar = thumbsByStem.get(sub + '\0' + title.toLowerCase());
    const thumbBlobUrl = sidecar ? URL.createObjectURL(sidecar.file) : '';
    entries.push({
      id: browserHashId(`${rel}|${file.size}|${file.lastModified}`),
      name: file.name,
      title,
      extension: ext,
      folder: sub,
      size: file.size || 0,
      modified: file.lastModified || Date.now(),
      blobUrl: URL.createObjectURL(file),
      thumbUrl: thumbBlobUrl,
      thumbBlobUrl,
      duration: 0,
      width: 0,
      height: 0,
    });
  }
  for (const prev of browserVideos) {
    if (prev.blobUrl) URL.revokeObjectURL(prev.blobUrl);
    if (prev.thumbBlobUrl) URL.revokeObjectURL(prev.thumbBlobUrl);
  }
  browserVideos = entries;
  browserFolderLabel = folderLabel || (entries.length ? 'Selected browser videos' : '');
  $('search').value = '';
  view = 'all';
  if (current) stopCurrentVideo(false);
  refresh(true);
}
async function walkDirectoryHandle(dirHandle, prefix = '') {
  const out = [];
  for await (const entry of dirHandle.values()) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.kind === 'file' && (BROWSER_VIDEO_RE.test(entry.name) || BROWSER_THUMB_RE.test(entry.name))) {
      out.push({ file: await entry.getFile(), relativePath: rel });
    } else if (entry.kind === 'directory') {
      out.push(...await walkDirectoryHandle(entry, rel));
    }
  }
  return out;
}
async function pickBrowserFolder() {
  if (typeof window.showDirectoryPicker === 'function') {
    try {
      const handle = await window.showDirectoryPicker({ mode: 'read' });
      const files = await walkDirectoryHandle(handle);
      loadBrowserFiles(files, handle.name);
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  if ('webkitdirectory' in $('browserFolderInput')) $('browserFolderInput').click();
  else $('browserFilesInput').click();
}
$('browserFolderInput').onchange = event => {
  const files = [...(event.target.files || [])];
  if (files.length) {
    const firstRel = files[0].webkitRelativePath || '';
    const rootName = firstRel.includes('/') ? firstRel.split('/')[0] : 'Selected folder';
    loadBrowserFiles(files, rootName);
  }
  event.target.value = '';
};
$('browserFilesInput').onchange = event => {
  const files = [...(event.target.files || [])];
  if (files.length) loadBrowserFiles(files, 'Picked video files');
  event.target.value = '';
};
function openFolderDialog() {
  if (browserMode) { pickBrowserFolder(); return; }
  $('folderInput').value = folder;
  $('defaultFolderPath').textContent = defaultFolder || folder;
  $('folderMessage').textContent = 'Alternate folders are used until the server restarts.';
  $('folderDialog').showModal();
}
$('chooseFolder').onclick = $('emptyChooseFolder').onclick = openFolderDialog;
$('closeFolder').onclick = $('doneFolder').onclick = () => closeDialog($('folderDialog'));
async function changeVideoFolder(action) {
  if (changingFolder) return;
  const requested = $('folderInput').value.trim();
  if (action === 'open' && !requested) { $('folderInput').focus(); return; }
  changingFolder = true;
  for (const id of ['browseFolder', 'useFolder', 'defaultFolder']) $(id).disabled = true;
  $('folderMessage').textContent = action === 'choose' ? 'Choose a folder in the window on your computer…' : 'Opening folder…';
  try {
    storeProgress(true);
    const headers = { 'X-FRAME-FOLDER': 'change' };
    if (action === 'open') headers['X-FRAME-FOLDER-PATH'] = encodeURIComponent(requested);
    const result = await api('/api/folders/' + action, { headers });
    if (result.cancelled) { $('folderMessage').textContent = 'No folder selected. Your collection stays open.'; return; }
    // Clear filters so the newly selected folder is immediately visible.
    $('search').value = ''; view = 'all';
    await refresh();
    closeDialog($('folderDialog'));
    $('collection').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    toast(action === 'default' ? 'Default video folder restored.' : 'Video folder opened.');
  } catch (error) { $('folderMessage').textContent = error.message; }
  finally {
    changingFolder = false;
    for (const id of ['browseFolder', 'useFolder', 'defaultFolder']) $(id).disabled = false;
  }
}
$('browseFolder').onclick = () => changeVideoFolder('choose');
$('defaultFolder').onclick = () => changeVideoFolder('default');
$('folderForm').onsubmit = event => { event.preventDefault(); changeVideoFolder('open'); };

// Navigation and keyboard shortcuts.
$('search').oninput = render;
$('refresh').onclick = () => browserMode ? pickBrowserFolder() : refresh(true);
$('emptyRefresh').onclick = () => browserMode ? $('browserFilesInput').click() : refresh(true);
$('gridView').onclick = () => { layout = 'grid'; save('layout', layout); render(); };
$('listView').onclick = () => { layout = 'list'; save('layout', layout); render(); };
document.querySelectorAll('[data-view]').forEach(button => { button.onclick = () => { setView(button.dataset.view); if (navigationDialog.open) navigationDialog.close(); if (current) $('collection').scrollIntoView({ behavior: 'smooth' }); }; });
document.querySelectorAll('[data-filter]').forEach(button => { button.onclick = () => setView(button.dataset.filter); });
function toggleSidebarRail() {
  const tablet = matchMedia('(max-width: 1100px)').matches;
  document.body.classList.toggle(tablet ? 'sidebar-expanded' : 'sidebar-collapsed');
  const collapsed = tablet ? !document.body.classList.contains('sidebar-expanded') : document.body.classList.contains('sidebar-collapsed');
  $('collapseSidebar').setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
  $('collapseSidebar').title = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  updatePlayerBounds();
}
document.addEventListener('keydown', event => {
  keyboardInput = true;
  showControls();
  if (document.querySelector('dialog[open]')) return;
  const tag = document.activeElement?.tagName;
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(tag)) { event.preventDefault(); $('search').focus(); return; }
  if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(tag) || event.ctrlKey || event.altKey || event.metaKey) return;
  const actions = {
    ' ': togglePlay, k: togglePlay, arrowleft: () => seek(position() - 5), arrowright: () => seek(position() + 5),
    j: () => seek(position() - 10), l: () => seek(position() + 10),
    arrowup: () => { video.volume = Math.min(1, video.volume + .05); prefs.volume = video.volume; save('prefs', prefs); },
    arrowdown: () => { video.volume = Math.max(0, video.volume - .05); prefs.volume = video.volume; save('prefs', prefs); },
    m: () => { video.muted = !video.muted; }, f: fullscreen, p: pip, n: () => step(1),
  };
  const action = actions[event.key.toLowerCase()];
  if (action) { event.preventDefault(); action(); }
});
window.addEventListener('pagehide', () => {
  storeProgress(true);
  // Flush the final position even when an earlier periodic save is in flight.
  if (!browserMode && Object.keys(pendingHistory).length) {
    const body = JSON.stringify(pendingHistory);
    if (body.length < 60000) fetch('/api/history', { method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'X-FRAME-HISTORY': 'save' }, body }).catch(() => {});
  }
  stopAmbient(); clearTimeout(idleTimer);
  if (!browserMode && Object.keys(pendingFavorites).length) {
    const body = JSON.stringify(pendingFavorites);
    if (body.length < 60000) fetch('/api/favorites', { method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'X-FRAME-FAVORITES': 'save' }, body }).catch(() => {});
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { storeProgress(true); flushHistory(); flushFavorites(); }
});

function enterBrowserMode() {
  browserMode = true;
  compatible = false;
  $('compatible').checked = false;
  $('compatible').disabled = true;
  setQuality('original', false);
  for (const id of ['chooseFolder', 'emptyChooseFolder']) {
    $(id).disabled = false;
    $(id).title = 'Select a folder from your computer';
  }
  $('emptyRefresh').innerHTML = `${icon('film')}<span>Pick video files</span>`;
  $('folderPath').textContent = 'Select a local folder or drop videos';
  $('folderPath').title = 'Videos play directly in your browser without uploading';
  document.querySelector('.sync-tag')?.setAttribute('hidden', '');
  const statusCopy = document.querySelector('.sidebar-footer .status-copy');
  if (statusCopy) statusCopy.textContent = 'Browser mode';
  $('lanStatus').textContent = 'Static web · local files';
  $('lanStatus').title = 'Playing files directly in your browser (run Node.js server locally for FFmpeg & LAN streaming)';
  document.body.addEventListener('dragover', event => { event.preventDefault(); });
  document.body.addEventListener('drop', event => {
    event.preventDefault();
    const allFiles = [...(event.dataTransfer?.files || [])];
    if (allFiles.some(f => BROWSER_VIDEO_RE.test(f.name))) {
      loadBrowserFiles(allFiles.filter(f => BROWSER_VIDEO_RE.test(f.name) || BROWSER_THUMB_RE.test(f.name)), 'Dropped videos');
    }
  });
}

// Initialize once, then update discovery without replacing focused controls.
applyPreferences();
render();
(async () => {
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    if (res.status === 401) {
      initializeFavorites();
      return;
    }
    if (!res.ok || !ct.includes('application/json')) throw new Error('Static host');
    const status = await res.json();
    defaultFolder = status.defaultFolder || '';
    for (const id of ['chooseFolder', 'emptyChooseFolder']) {
      $(id).disabled = !status.canChangeFolder;
      $(id).title = status.canChangeFolder ? 'Choose another video folder' : 'To change folders, open http://localhost:' + location.port + ' on the computer.';
    }
    $('browseFolder').hidden = !status.nativeFolderPicker;
    $('lanStatus').textContent = status.lanAccess ? 'LAN: on' : 'LAN: off';
    $('lanStatus').title = status.lanAccess ? 'PIN-protected LAN access enabled' : 'LAN access disabled — this computer only';
    initializeFavorites();
    setInterval(() => {
      if (!document.hidden && historyReady) {
        refresh();
        syncFavorites().then(changed => { if (changed) render(); }).catch(() => {});
      }
    }, 15000);
  } catch {
    enterBrowserMode();
    initializeFavorites();
  }
})();
