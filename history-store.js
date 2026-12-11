'use strict';
const fs = require('node:fs');
const crypto = require('node:crypto');

function validateHistory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid history');
  const entries = Object.entries(value);
  if (entries.length > 10000) throw new Error('Too much history');
  return Object.fromEntries(entries.map(([id, entry]) => {
    if (!/^[a-f0-9]{24}$/.test(id) || !entry || !['position', 'duration', 'watched'].every(k => Number.isFinite(entry[k]) && entry[k] >= 0)) throw new Error('Invalid history entry');
    return [id, { position: entry.position, duration: entry.duration, watched: entry.watched }];
  }));
}

function validateFavorites(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid favorites');
  const entries = Object.entries(value);
  if (entries.length > 10000) throw new Error('Too many favorites');
  return Object.fromEntries(entries.map(([id, entry]) => {
    if (!/^[a-f0-9]{24}$/.test(id) || !entry || typeof entry.favorite !== 'boolean' || !Number.isFinite(entry.watched) || entry.watched < 0) throw new Error('Invalid favorite');
    return [id, { favorite: entry.favorite, watched: entry.watched }];
  }));
}

function createHistoryStore(filename, validate = validateHistory) {
  const lockfile = filename + '.lock';
  function read() {
    try { return validate(JSON.parse(fs.readFileSync(filename, 'utf8'))); }
    catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  }
  function clearAbandonedLock() {
    try {
      const content = fs.readFileSync(lockfile, 'utf8');
      const pid = Number(content);
      if (Number.isSafeInteger(pid) && pid > 0) {
        try { process.kill(pid, 0); }
        catch (error) { if (error.code === 'ESRCH') fs.unlinkSync(lockfile); }
      } else if (Date.now() - fs.statSync(lockfile).mtimeMs > 30000) {
        // Recover a crash between exclusive creation and writing the PID.
        fs.unlinkSync(lockfile);
      }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  async function update(updates) {
    updates = validate(updates);
    const deadline = Date.now() + 3000;
    let lock;
    while (lock === undefined) {
      try { lock = fs.openSync(lockfile, 'wx', 0o600); }
      catch (error) {
        if (error.code !== 'EEXIST') throw error;
        clearAbandonedLock();
        if (Date.now() >= deadline) throw new Error('History is busy; retry shortly.');
        await new Promise(resolve => setTimeout(resolve, 25));
      }
    }
    let temporary;
    try {
      fs.writeFileSync(lock, String(process.pid));
      // Read under the shared file lock, never merge with a startup snapshot.
      const merged = read();
      for (const [id, entry] of Object.entries(updates)) {
        if (!merged[id] || entry.watched >= merged[id].watched) merged[id] = entry;
      }
      const retained = Object.fromEntries(Object.entries(merged).sort((a, b) => b[1].watched - a[1].watched).slice(0, 10000));
      temporary = filename + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
      fs.writeFileSync(temporary, JSON.stringify(retained, null, 2), { mode: 0o600 });
      for (let attempt = 0; ; attempt++) {
        try {
          fs.renameSync(temporary, filename);
          break;
        } catch (error) {
          if (!['EPERM', 'EACCES', 'EBUSY'].includes(error.code) || attempt >= 15) throw error;
          await new Promise(resolve => setTimeout(resolve, 20));
        }
      }
      return retained;
    } finally {
      if (temporary) { try { fs.unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') console.error('Cannot clean history temporary file:', error.message); } }
      fs.closeSync(lock);
      fs.unlinkSync(lockfile);
    }
  }
  read(); // Refuse corrupt existing data instead of overwriting it.
  return { read, update };
}
module.exports = { createHistoryStore, validateHistory, validateFavorites };
