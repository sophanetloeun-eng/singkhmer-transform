// Simulates the real browser flow with a fake Supabase REST endpoint:
// load → add word → verify POST → remove → verify DELETE → clear → verify DELETE all.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const ROOT = path.join(__dirname, '..');
const DB_SRC = fs.readFileSync(path.join(ROOT, 'assets/js/database.js'), 'utf8');

const store = (() => {
  const data = {};
  return {
    data,
    getItem(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem(k, v) { data[k] = String(v); },
    removeItem(k) { delete data[k]; }
  };
})();

const table = [];
const calls = [];

const fetchImpl = (url, options) => {
  const method = (options && options.method) || 'GET';
  calls.push({ method, url });
  if (url.indexOf('singkhmer_words') === -1) return Promise.reject(new Error('unexpected url'));

  if (method === 'GET') {
    return Promise.resolve({ ok: true, json: () => Promise.resolve(table.slice()) });
  }
  if (method === 'POST') {
    const incoming = JSON.parse(options.body || '[]');
    incoming.forEach((row) => {
      const i = table.findIndex((w) => w.kh === row.kh);
      if (i === -1) table.push(row); else table[i] = row;
    });
    return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
  }
  if (method === 'DELETE') {
    const m = /kh=in\.(.+)$/.exec(url);
    if (m) {
      const wanted = m[1].split(',');
      for (let i = table.length - 1; i >= 0; i--) if (wanted.indexOf(table[i].kh) !== -1) table.splice(i, 1);
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
  }
  return Promise.resolve({ ok: false, status: 405 });
};

const window = {
  SING_KHM_SUPABASE: { url: 'https://fake.supabase.co', anonKey: 'fake-anon' },
  localStorage: store
};
const fn = new Function('window', 'fetch', DB_SRC + '\n;return window.SingKhmerDB;');
const db = fn(window, fetchImpl);

(async () => {
  await db.load();
  assert.deepEqual(db.getStatus().source, 'supabase');

  // Add a word exactly as the admin form would.
  const added = await db.upsert({ kh: 'សាលារៀន', readable: 'sala rean', short: 'sala rean' });
  assert.equal(added.source, 'supabase');
  assert.equal(table.length, 1);

  // Add a second one, then delete the first.
  await db.upsert({ kh: 'ជួប', readable: 'chuop', short: 'chuop' });
  assert.equal(table.length, 2);
  const removed = await db.remove('សាលារៀន');
  assert.equal(removed.ok, true);
  assert.equal(table.length, 1);

  // Clear all.
  const cleared = await db.clear();
  assert.equal(cleared.ok, true);
  assert.equal(table.length, 0);

  const deletes = calls.filter((c) => c.method === 'DELETE');
  assert.ok(deletes.length >= 2, 'expected delete calls, got ' + deletes.length);
  console.log('OK — fake Supabase flow passed');
  console.log('delete calls:', deletes.length);
  console.log('last delete URL:', deletes[deletes.length - 1].url.slice(-60));
  process.exit(0);
})().catch((error) => {
  console.error('FAILED:', error.message);
  process.exit(1);
});