/* database.js — word storage (Supabase when configured, localStorage otherwise)
 *
 * One word record is { kh, readable, short }.
 *
 * Priority: Supabase when the project is configured and reachable, otherwise
 * the browser store (key singkhmer.customWords.v1). Writes to Supabase fall
 * back to localStorage if the network call fails, so the admin page still
 * saves on a flaky connection. The two stores are merged on load: remote rows
 * first, then any browser-only rows (which stay there rather than being lost).
 *
 * No Supabase client library is bundled: this file talks REST + PostgREST
 * directly with window.fetch, so the app stays dependency-free and works from
 * file:// when the project is set up. Requires the Supabase URL/anon key in
 * supabase-config.js (empty = offline mode).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'singkhmer.customWords.v1';
  var LAST_SYNC_KEY = 'singkhmer.words.lastSync.v1';
  var REMOTE_TABLE = 'singkhmer_words';
  var DEFAULT_TIMEOUT_MS = 6000;

  var cfg = (window.SING_KHM_SUPABASE || {});
  var URL = String(cfg.url || '').replace(/\/+$/, '');
  var ANON_KEY = cfg.anonKey || '';
  var ENABLED = /^https:\/\/.+\.supabase\.co$/.test(URL) && ANON_KEY.length > 0;

  var status = {
    enabled: ENABLED,
    reachable: false,
    source: ENABLED ? 'supabase' : 'local',
    lastSync: 0,
    error: ''
  };

  var cache = []; // [{ kh, readable, short }]
  var inflight = null;

  // ---------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------
  function normalizeList(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    var seen = Object.create(null);
    raw.forEach(function (row) {
      if (!row) return;
      var kh = String(row.kh == null ? row.word : row.kh || '').trim();
      var readable = String(row.readable || '').trim().replace(/\s+/g, ' ').toLowerCase();
      var short = String(row.short || '').trim().replace(/\s+/g, ' ').toLowerCase() || readable;
      if (!kh || !readable) return;
      if (seen[kh]) return;
      seen[kh] = true;
      out.push({ kh: kh, readable: readable, short: short });
    });
    return out;
  }

  function readLocal() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? normalizeList(parsed) : [];
    } catch (error) {
      return [];
    }
  }

  function writeLocal(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (error) {
      return false;
    }
  }

  function mergeLists(remote, local) {
    var byKh = Object.create(null);
    remote.forEach(function (w) { byKh[w.kh] = w; });
    local.forEach(function (w) { if (!byKh[w.kh]) byKh[w.kh] = w; });
    return Object.keys(byKh).map(function (kh) { return byKh[kh]; });
  }

  function apiPath() {
    return URL + '/rest/v1/' + REMOTE_TABLE;
  }

  function headers(extra) {
    var h = {
      apikey: ANON_KEY,
      Authorization: 'Bearer ' + ANON_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
    return Object.assign(h, extra || {});
  }

  function request(path, options) {
    var opts = options || {};
    var controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
    var timer = null;
    if (controller) {
      timer = setTimeout(function () { controller.abort(); }, DEFAULT_TIMEOUT_MS);
    }
    var fetchOptions = {
      method: opts.method || 'GET',
      headers: headers(opts.headers),
      body: opts.body
    };
    if (controller) fetchOptions.signal = controller.signal;

    return fetch(apiPath() + path, fetchOptions).finally(function () {
      if (timer) clearTimeout(timer);
    });
  }

  // ---------------------------------------------------------------------
  // REST calls
  // ---------------------------------------------------------------------
  function fetchRemote() {
    return request('?select=kh,readable,short&order=kh.asc')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        status.reachable = true;
        status.error = '';
        return normalizeList(rows);
      });
  }

  function upsertRemote(list) {
    if (!list.length) return Promise.resolve(true);
    return request('', {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates',
        ReturnRepresentation: 'false'
      },
      body: JSON.stringify(list.map(function (w) {
        return { kh: w.kh, readable: w.readable, short: w.short };
      }))
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return true;
    });
  }

  function deleteRemote(words) {
    if (!words.length) return Promise.resolve(true);
    // PostgREST: delete rows where kh is one of these values.
    //   ?kh=in.(ក,ខ)   — encoded as a comma-separated list, no quotes needed
    //   so build the list raw and let encodeURIComponent handle separators.
    return request('?kh=in.' + words.map(function (w) { return w.kh; }).join(','),
      { method: 'DELETE', headers: { Prefer: 'return=minimal' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return true;
      });
  }

  // ---------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------
  var api = {
    isConfigured: function () { return ENABLED; },
    getStatus: function () {
      return {
        enabled: status.enabled,
        reachable: status.reachable,
        source: status.source,
        lastSync: status.lastSync,
        error: status.error
      };
    },

    /** Load the dictionary: remote rows merged with local-only rows. */
    load: function () {
      if (!ENABLED) {
        cache = readLocal();
        status.source = 'local';
        status.reachable = false;
        return Promise.resolve(cache.slice());
      }
      if (inflight) return inflight;
      inflight = fetchRemote()
        .then(function (remote) {
          cache = mergeLists(remote, readLocal());
          status.source = 'supabase';
          writeLocal(cache);
          status.lastSync = Date.now();
          try { window.localStorage.setItem(LAST_SYNC_KEY, String(status.lastSync)); } catch (e) {}
          return cache.slice();
        })
        .catch(function (error) {
          // Offline / not configured properly: serve the browser store.
          status.reachable = false;
          status.source = 'local';
          status.error = String((error && error.message) || error);
          cache = readLocal();
          return cache.slice();
        })
        .finally(function () { inflight = null; });
      return inflight;
    },

    /** Add or update one word. Returns { ok, updated, entry, source }. */
    upsert: function (word) {
      var entry = {
        kh: String(word.kh || '').trim(),
        readable: String(word.readable || '').trim().replace(/\s+/g, ' ').toLowerCase(),
        short: String(word.short || '').trim().replace(/\s+/g, ' ').toLowerCase() ||
          String(word.readable || '').trim().replace(/\s+/g, ' ').toLowerCase()
      };
      if (!entry.kh || !entry.readable) return { ok: false, error: 'invalid-word' };

      var updated = cache.some(function (w) { return w.kh === entry.kh; });
      cache = cache.filter(function (w) { return w.kh !== entry.kh; }).concat([entry]);
      writeLocal(cache);

      if (!ENABLED) {
        return Promise.resolve({ ok: true, updated: updated, entry: entry, source: 'local' });
      }
      return upsertRemote([entry])
        .then(function () {
          status.reachable = true;
          status.error = '';
          status.source = 'supabase';
          status.lastSync = Date.now();
          return { ok: true, updated: updated, entry: entry, source: 'supabase' };
        })
        .catch(function (error) {
          status.reachable = false;
          status.source = 'local';
          status.error = String((error && error.message) || error);
          return { ok: true, updated: updated, entry: entry, source: 'local' };
        });
    },

    /** Remove one word from both stores. */
    remove: function (kh) {
      var key = String(kh || '').trim();
      if (!key) return Promise.resolve({ ok: false, error: 'invalid-word' });

      var had = cache.some(function (w) { return w.kh === key; });
      cache = cache.filter(function (w) { return w.kh !== key; });
      writeLocal(cache);

      if (!ENABLED) return Promise.resolve({ ok: had, source: 'local' });
      return deleteRemote([{ kh: key }])
        .then(function () {
          status.reachable = true;
          status.source = 'supabase';
          return { ok: had, source: 'supabase' };
        })
        .catch(function (error) {
          status.reachable = false;
          status.source = 'local';
          status.error = String((error && error.message) || error);
          // Row stays in Supabase; the browser copy is gone, so the remote row
          // would come back on the next sync. Report that honestly.
          return { ok: false, source: 'local', error: status.error };
        });
    },

    /** Replace the whole set (admin "clear all"). */
    clear: function () {
      cache = [];
      writeLocal([]);
      if (!ENABLED) return Promise.resolve({ ok: true, source: 'local' });
      return api.fetchRemoteSync()
        .then(function (remote) {
          return deleteRemote(remote);
        })
        .then(function () {
          status.source = 'supabase';
          return { ok: true, source: 'supabase' };
        })
        .catch(function (error) {
          status.source = 'local';
          status.error = String((error && error.message) || error);
          return { ok: false, source: 'local', error: status.error };
        });
    },

    /** Push the browser store to Supabase (used after loading offline). */
    pushLocal: function () {
      if (!ENABLED) return Promise.resolve({ ok: true, source: 'local' });
      var rows = readLocal();
      return upsertRemote(rows)
        .then(function () {
          cache = mergeLists(rows, []);
          status.source = 'supabase';
          status.lastSync = Date.now();
          return { ok: true, source: 'supabase' };
        })
        .catch(function (error) {
          status.error = String((error && error.message) || error);
          return { ok: false, source: 'local', error: status.error };
        });
    }
  };

  // Clear-all helper: read the table and return every kh for deletion.
  api.fetchRemoteSync = function () {
    // Read the table and hand back every kh so clear() can delete all of them.
    return request('?select=kh')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        return normalizeList(rows).map(function (w) { return { kh: w.kh }; });
      });
  };

  api._setCacheForTests = function (list) { cache = normalizeList(list); };
  api._getCacheForTests = function () { return cache.slice(); };
  api._isEnabled = function () { return ENABLED; };

  window.SingKhmerDB = api;
})();