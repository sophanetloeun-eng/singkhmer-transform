// admin.test.js — the admin write path: add word → data layer → storage.
// Verifies that saving from the admin form goes through SingKhmerDB and that
// the browser store stays in sync, including the offline fallback.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '..');
const DB_SRC = fs.readFileSync(path.join(ROOT, 'assets/js/database.js'), 'utf8');

function makeStore(initial) {
  const data = Object.assign({}, initial || {});
  return {
    data,
    getItem(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem(k, v) { data[k] = String(v); },
    removeItem(k) { delete data[k]; }
  };
}

function loadDb(cfg, store, fetchImpl) {
  const window = { SING_KHM_SUPABASE: cfg, localStorage: store };
  const fn = new Function('window', 'fetch', DB_SRC + '\n;return window.SingKhmerDB;');
  return fn(window, fetchImpl);
}

test('upsert from admin input is written to Supabase when configured', async () => {
  const store = makeStore({});
  const calls = [];
  const table = [];
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    (url, options) => {
      calls.push([options.method || 'GET', url]);
      const method = options.method || 'GET';
      if (method === 'GET') return Promise.resolve({ ok: true, json: () => Promise.resolve(table.slice()) });
      if (method === 'POST') {
        const incoming = JSON.parse(options.body || '[]');
        incoming.forEach((row) => table.push(row));
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }
      return Promise.resolve({ ok: false, status: 405 });
    }
  );

  await db.load();
  const result = await db.upsert({
    kh: 'សាលារៀន',
    readable: 'sala rean',
    short: 'sala rean'
  });

  assert.equal(result.ok, true);
  assert.equal(result.source, 'supabase');

  const posted = calls.filter((c) => c[0] === 'POST');
  assert.equal(posted.length, 1);
  assert.match(posted[0][1], /\/rest\/v1\/singkhmer_words$/);

  // The word must also be in the browser store, so an offline edit survives.
  const local = JSON.parse(store.getItem('singkhmer.customWords.v1'));
  assert.ok(local.some((w) => w.kh === 'សាលារៀន' && w.readable === 'sala rean'));
});

test('adding a word with no backend configured stays offline and reported', async () => {
  const store = makeStore({});
  const db = loadDb({ url: '', anonKey: '' }, store, () => {
    throw new Error('must not call network when unconfigured');
  });

  const result = await db.upsert({ kh: 'ជួប', readable: 'chuop', short: 'chuop' });
  assert.equal(result.ok, true);
  assert.equal(result.source, 'local');
  assert.equal(db.getStatus().source, 'local');
  assert.equal(db.getStatus().enabled, false);

  const local = JSON.parse(store.getItem('singkhmer.customWords.v1'));
  assert.equal(local.length, 1);
});

test('backend unreachable after a sync: new word is kept locally and flagged', async () => {
  const store = makeStore({});
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    () => Promise.reject(new Error('offline'))
  );

  await db.load();
  const result = await db.upsert({ kh: 'សួស្តី', readable: 'suoste', short: 'suoste' });
  assert.equal(result.ok, true);
  assert.equal(result.source, 'local');
  assert.equal(db.getStatus().source, 'local');

  const list = await db.load();
  assert.ok(list.some((w) => w.kh === 'សួស្តី'));
});