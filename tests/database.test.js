// database.test.js — offline/Node behaviour of the data layer (no network).
// Run: node --test tests/database.test.js
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '..');
const SRC = fs.readFileSync(path.join(ROOT, 'assets/js/database.js'), 'utf8');

// --- minimal browser-ish environment -------------------------------------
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
  const window = {
    SING_KHM_SUPABASE: cfg,
    localStorage: store,
    fetch: fetchImpl
  };
  // database.js is an IIFE that reads window.SingKhmerDB and calls fetch from
  // its own scope, so hand it both explicitly.
  const fn = new Function('window', 'fetch', SRC + '\n;return window.SingKhmerDB;');
  const fakeFetch = fetchImpl || (() => Promise.reject(new Error('no network')));
  return fn(window, fakeFetch);
}

test('not configured: works offline from localStorage, reports local source', async () => {
  const store = makeStore({
    'singkhmer.customWords.v1': JSON.stringify([{ kh: 'សាលារៀន', readable: 'sala rean', short: 'sala rean' }])
  });
  const db = loadDb({ url: '', anonKey: '' }, store);

  assert.equal(db.isConfigured(), false);
  const status = db.getStatus();
  assert.equal(status.source, 'local');
  assert.equal(status.enabled, false);

  const list = await db.load();
  assert.equal(list.length, 1);
  assert.equal(list[0].kh, 'សាលារៀន');

  const up = await db.upsert({ kh: 'កាបូប', readable: 'kabou', short: 'kabou' });
  assert.equal(up.ok, true);
  assert.equal(up.source, 'local');
  assert.equal(up.updated, false);

  const saved = JSON.parse(store.getItem('singkhmer.customWords.v1'));
  assert.equal(saved.length, 2);
});

test('configured but unreachable: falls back to local and never claims remote', async () => {
  const store = makeStore({});
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    () => Promise.reject(new Error('network down'))
  );

  assert.equal(db.isConfigured(), true);

  const list = await db.load();
  assert.deepEqual(list, []);
  const status = db.getStatus();
  assert.equal(status.source, 'local');
  assert.equal(status.reachable, false);
  assert.ok(status.error.length > 0);

  const up = await db.upsert({ kh: 'សួស្តី', readable: 'suoste' });
  assert.equal(up.ok, true);
  assert.equal(up.source, 'local'); // wrote to browser, did not pretend it synced
});

test('configured and reachable: loads remote rows, upserts and removes', async () => {
  const store = makeStore({});
  const table = [
    { kh: 'សាលារៀន', readable: 'sala rean', short: 'sala rean' }
  ];
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    (url, options) => {
      const method = (options && options.method) || 'GET';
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
        // Read the IN list from the query string and drop those rows.
        const match = /\?kh=in\.(.+)$/.exec(url);
        if (match) {
          const wanted = match[1].split(',');
          for (let i = table.length - 1; i >= 0; i--) {
            if (wanted.indexOf(table[i].kh) !== -1) table.splice(i, 1);
          }
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }
      return Promise.resolve({ ok: false, status: 405, json: () => Promise.resolve([]) });
    }
  );

  const list = await db.load();
  assert.equal(list.length, 1);
  assert.equal(db.getStatus().source, 'supabase');
  assert.equal(db.getStatus().reachable, true);

  const up = await db.upsert({ kh: 'កាបូប', readable: 'kabou', short: 'kabou' });
  assert.equal(up.ok, true);
  assert.equal(up.source, 'supabase');
  assert.equal(up.updated, false);

  const removed = await db.remove('សាលារៀន');
  assert.equal(removed.ok, true);
  assert.equal(removed.source, 'supabase');

  // The browser cache must reflect the deletion too.
  assert.ok(!JSON.parse(store.getItem('singkhmer.customWords.v1')).some((w) => w.kh === 'សាលារៀន'));

  const after = await db.load();
  assert.deepEqual(after.map((w) => w.kh), ['កាបូប']);
});

test('configured write failure: save stays in browser but reports local', async () => {
  const store = makeStore({});
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    (url, options) => {
      const method = (options && options.method) || 'GET';
      if (method === 'GET') return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve([]) });
    }
  );

  await db.load();
  const up = await db.upsert({ kh: 'ជួប', readable: 'chuop' });
  assert.equal(up.ok, true);
  assert.equal(up.source, 'local');

  const local = JSON.parse(store.getItem('singkhmer.customWords.v1'));
  assert.ok(local.some((w) => w.kh === 'ជួប'));
  assert.equal(db.getStatus().source, 'local');
});

test('normalizes rows and drops malformed entries', async () => {
  const store = makeStore({});
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    () => Promise.resolve({
      ok: true,
      json: () => Promise.resolve([
        { kh: 'ក', readable: 'a', short: '' },
        { kh: '', readable: 'nope' },
        { kh: 'ខ', readable: '' },
        null
      ])
    })
  );

  const list = await db.load();
  assert.equal(list.length, 1);
  assert.equal(list[0].kh, 'ក');
  assert.equal(list[0].short, 'a'); // short defaults to readable
});

test('clear removes everything from the remote table when configured', async () => {
  const store = makeStore({});
  const table = [
    { kh: 'ក', readable: 'ka', short: 'ka' },
    { kh: 'ខ', readable: 'kha', short: 'kha' }
  ];
  let deleteCalls = 0;
  const db = loadDb(
    { url: 'https://example.supabase.co', anonKey: 'anon-key' },
    store,
    (url, options) => {
      const method = (options && options.method) || 'GET';
      if (method === 'GET') return Promise.resolve({ ok: true, json: () => Promise.resolve(table.slice()) });
      if (method === 'DELETE') {
        deleteCalls += 1;
        const match = /\?kh=in\.(.+)$/.exec(url);
        if (match) {
          const wanted = match[1].split(',');
          for (let i = table.length - 1; i >= 0; i--) {
            if (wanted.indexOf(table[i].kh) !== -1) table.splice(i, 1);
          }
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }
      return Promise.resolve({ ok: false, status: 405 });
    }
  );
  await db.load();
  assert.equal(table.length, 2);
  const res = await db.clear();
  assert.equal(res.ok, true);
  assert.equal(deleteCalls, 1);
  assert.equal(table.length, 0);
});