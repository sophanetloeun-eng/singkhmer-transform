/* engine.js — Khmer script ↔ Sing Khmer (romanized Khmer chat spelling)
 *
 * Pure client-side logic, no dependencies. Loaded after lexicon.js.
 * Works in the browser (window.SingKhmerEngine) and in Node for tests.
 */
(function (root) {
  'use strict';

  var RAW_LEXICON = root.SING_KH_LEXICON || {};

  // ======================================================================
  // 1. Khmer orthography helpers
  // ======================================================================
  var ZW_RE = /[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g;

  function foldKey(word) {
    return word
      .replace(/\u17d2\u178a/g, '\u17d2\u178f') // ្ដ → ្ត
      .replace(/\u17b2/g, '\u17b1');            // ឲ → ឱ
  }

  function normalizeKhmer(text) {
    var s = text.replace(/\r\n?/g, '\n').replace(ZW_RE, '');
    if (typeof s.normalize === 'function') s = s.normalize('NFC');
    return s;
  }

  function isKhmerLetter(cp) {
    return (cp >= 0x1780 && cp <= 0x17d3) || cp === 0x17dc || cp === 0x17dd;
  }
  function isKhmerPunct(cp) {
    return cp >= 0x17d4 && cp <= 0x17da;
  }
  function isKhmerDigit(cp) {
    return cp >= 0x17e0 && cp <= 0x17e9;
  }

  var KHMER_DIGITS = '០១២៣៤៥៦៧៨៩';
  var KHMER_PUNCT_MAP = {
    '។': '.', '៕': '!', '៖': ':', '៘': '...', '៙': '...', '៚': '...'
  };

  // ======================================================================
  // 2. Rule-based romanizer (port of Bayon-Labs/typer data/romanize.py, MIT)
  //    Used for words that are not in the lexicon.
  // ======================================================================
  var CONS = {
    'ក': [['k'], 'a'], 'ខ': [['kh', 'k'], 'a'], 'គ': [['k', 'g'], 'o'], 'ឃ': [['kh', 'k'], 'o'],
    'ង': [['ng'], 'o'], 'ច': [['ch', 'j', 'c'], 'a'], 'ឆ': [['chh', 'ch'], 'a'], 'ជ': [['ch', 'j'], 'o'],
    'ឈ': [['chh', 'ch'], 'o'], 'ញ': [['nh'], 'o'], 'ដ': [['d'], 'a'], 'ឋ': [['th', 't'], 'a'],
    'ឌ': [['d'], 'o'], 'ឍ': [['th', 't'], 'o'], 'ណ': [['n'], 'a'], 'ត': [['t'], 'a'],
    'ថ': [['th', 't'], 'a'], 'ទ': [['t'], 'o'], 'ធ': [['th', 't'], 'o'], 'ន': [['n'], 'o'],
    'ប': [['b'], 'a'], 'ផ': [['ph', 'p'], 'a'], 'ព': [['p', 'ph'], 'o'], 'ភ': [['ph', 'p'], 'o'],
    'ម': [['m'], 'o'], 'យ': [['y'], 'o'], 'រ': [['r'], 'o'], 'ល': [['l'], 'o'], 'វ': [['v', 'w'], 'o'],
    'ស': [['s'], 'a'], 'ហ': [['h'], 'a'], 'ឡ': [['l'], 'a'], 'អ': [[''], 'a']
  };
  var H_CLUSTER = {
    'ស': ['z', 's', 'hs'], 'វ': ['f', 'v', 'hv'], 'គ': ['g', 'k', 'hk'], 'ន': ['n', 'hn'], 'ម': ['m', 'hm'],
    'ល': ['l', 'hl'], 'យ': ['y', 'hy'], 'រ': ['r', 'hr']
  };
  var FINAL = {
    'ក': ['k'], 'ខ': ['kh', 'k'], 'គ': ['k'], 'ឃ': ['k', 'kh'], 'ង': ['ng'], 'ច': ['ch', 'c', 'j'], 'ញ': ['nh', 'n'],
    'ដ': ['d', 't'], 'ឌ': ['d'], 'ត': ['t'], 'ទ': ['t'], 'ធ': ['t', 'th'], 'ថ': ['t', 'th'], 'ណ': ['n'], 'ន': ['n'],
    'ប': ['b', 'p'], 'ព': ['p', 'b'], 'ផ': ['p', 'ph'], 'ភ': ['p', 'ph'], 'ម': ['m'], 'យ': ['y', 'i'], 'រ': ['r', ''],
    'ល': ['l'], 'វ': ['v', 'w', 'o'], 'ស': ['s', 'h'], 'ហ': ['h'], 'ឡ': ['l'], 'ជ': ['ch', 'j'], 'ឆ': ['ch'],
    'ឈ': ['ch'], 'ញ់': ['nh']
  };
  var VOWELS = {
    '': [['a', 'o', 'or'], ['o', 'or', 'a']],
    'ា': [['a', 'ar', 'aa'], ['ea', 'a', 'eia']],
    'ិ': [['e', 'i'], ['i', 'e']],
    'ី': [['ei', 'i', 'ey'], ['i', 'ii', 'ei']],
    'ឹ': [['oe', 'e', 'eu'], ['ue', 'eu', 'e']],
    'ឺ': [['eu', 'ue'], ['ueu', 'eu', 'ue']],
    'ុ': [['o', 'u'], ['u', 'o']],
    'ូ': [['ou', 'o', 'u'], ['u', 'ou', 'o']],
    'ួ': [['uo', 'ou', 'u'], ['uo', 'ou', 'u']],
    'ើ': [['ae', 'er', 'aeu'], ['eu', 'er', 'au', 'oe']],
    'ឿ': [['oea', 'eua'], ['oea', 'eua', 'ue']],
    'ៀ': [['ie', 'ea'], ['ie', 'ea']],
    'េ': [['e', 'ei'], ['e', 'ei']],
    'ែ': [['ae', 'e'], ['ae', 'e']],
    'ៃ': [['ai', 'ay'], ['ey', 'ai', 'ei']],
    'ោ': [['ao', 'o'], ['o', 'ou', 'ao']],
    'ៅ': [['av', 'ao', 'ov'], ['ov', 'ou', 'av']],
    'ុំ': [['om', 'um'], ['um', 'om']],
    'ំ': [['am', 'om'], ['um', 'om', 'am']],
    'ាំ': [['am'], ['oam', 'eam', 'am']],
    'ះ': [['ah', 'as', 'a'], ['eah', 'eas', 'ea']],
    'ុះ': [['oh', 'os'], ['uh', 'us', 'oh']],
    'េះ': [['eh', 'es', 'is'], ['eh', 'is', 'es']],
    'ោះ': [['aoh', 'oh', 'os'], ['uoh', 'us', 'oh']],
    'ិះ': [['eh', 'is'], ['ih', 'is', 'eh']],
    'ែះ': [['aeh', 'eh'], ['aeh', 'eh']],
    'ៈ': [['a', 'ak'], ['ea', 'eak']],
    '័': [['a'], ['oa', 'o', 'a']]
  };
  var SHORT_VOWEL = { 'ea': 'a', 'oa': 'o', 'ou': 'o', 'ei': 'i', 'ae': 'a', 'ie': 'e', 'uo': 'o', 'eu': 'o' };
  var INDEPENDENT = {
    'ឥ': ['e', 'i'], 'ឦ': ['ei', 'i'], 'ឧ': ['o', 'u'], 'ឩ': ['ou', 'u'], 'ឪ': ['ov', 'ou'],
    'ឫ': ['rue', 'reu'], 'ឬ': ['rue', 'reu', 'ru'], 'ឭ': ['lue', 'leu'], 'ឮ': ['lue', 'leu', 'lu'],
    'ឯ': ['ae', 'e'], 'ឰ': ['ai'], 'ឱ': ['ao', 'o'], 'ឲ': ['ao', 'oy'], 'ឳ': ['av', 'ov']
  };
  var COENG = '្', BANTOC = '់', SILENT = '៍', ROBAT = '៌';
  var SERIES_MARKS = { '៊': 'o', '៉': 'a' };
  var VOWEL_CHARS = {};
  Array.from('ាិីឹឺុូួើឿៀេែៃោៅំះៈ័').forEach(function (c) { VOWEL_CHARS[c] = true; });
  var MAX_RULE_OUT = 8;
  var MAX_COMBOS = 50000;

  function cartesian(lists) {
    var res = [];
    (function walk(i, cur) {
      if (res.length >= MAX_COMBOS) return;
      if (i === lists.length) { res.push(cur.slice()); return; }
      var list = lists[i];
      for (var j = 0; j < list.length; j++) {
        cur.push(list[j]);
        walk(i + 1, cur);
        cur.pop();
        if (res.length >= MAX_COMBOS) return;
      }
    })(0, []);
    return res;
  }

  function ruleClusters(word) {
    var chars = Array.from(word), out = [], i = 0, n = chars.length;
    while (i < n) {
      var c = chars[i++];
      if (INDEPENDENT[c]) {
        out.push({ cons: [], vowel: '', bantoc: false, silent: false, indep: INDEPENDENT[c], series: 'a', closed: false });
        continue;
      }
      if (!CONS[c]) continue; // stray sign or punctuation
      var k = { cons: [c], vowel: '', bantoc: false, silent: false, indep: null, series: CONS[c][1], closed: false };
      while (i < n) {
        var ch = chars[i];
        if (ch === COENG && i + 1 < n && CONS[chars[i + 1]]) {
          k.cons.push(chars[i + 1]); i += 2;
        } else if (SERIES_MARKS[ch]) {
          k.series = SERIES_MARKS[ch]; i++;
        } else if (VOWEL_CHARS[ch]) {
          k.vowel += ch; i++;
        } else if (ch === BANTOC) {
          k.bantoc = true; i++;
        } else if (ch === SILENT || ch === ROBAT) {
          k.silent = true; i++;
        } else break;
      }
      out.push(k);
    }
    return out;
  }

  function ruleOnset(k) {
    var cs = k.cons.slice(), heads;
    if (cs[0] === 'ហ' && cs.length > 1 && H_CLUSTER[cs[1]]) {
      heads = [H_CLUSTER[cs[1]]]; cs = cs.slice(2);
    } else if (cs[0] === 'អ') {
      heads = [cs.length > 1 ? ['', 'a'] : ['']]; cs = cs.slice(1);
    } else {
      heads = [CONS[cs[0]][0]]; cs = cs.slice(1);
    }
    if (k.series === 'a' && cs.length) {
      var last = cs[cs.length - 1];
      if (CONS[last][1] === 'o' && 'ងញនមយរលវ'.indexOf(last) === -1) k.series = 'o';
    }
    var parts = heads.concat(cs.map(function (c) { return c === 'អ' ? ['', 'a'] : CONS[c][0]; }));
    return cartesian(parts).map(function (arr) { return arr.join(''); });
  }

  function ruleVowel(k) {
    var v = k.vowel;
    if (VOWELS[v]) return k.series === 'a' ? VOWELS[v][0] : VOWELS[v][1];
    var chars = Array.from(v);
    var opts = chars.map(function (ch) { return (VOWELS[ch] || [[''], ['']])[0]; });
    return cartesian(opts).map(function (arr) { return arr.join(''); });
  }

  function ruleShorten(opts) {
    var res = [];
    for (var i = 0; i < opts.length; i++) {
      var s = opts[i][0], r = opts[i][1];
      res.push([s, r]);
      for (var long in SHORT_VOWEL) {
        if (s.length >= long.length && s.slice(-long.length) === long) {
          res.push([s.slice(0, -long.length) + SHORT_VOWEL[long], r]);
        }
      }
    }
    return res;
  }

  function ruleParts(word) {
    var ks = ruleClusters(word), out = [];
    for (var i = 0; i < ks.length; i++) {
      var k = ks[i];
      if (k.indep) {
        out.push(k.indep.map(function (s, r) { return [s, r]; }));
        continue;
      }
      if (k.silent && !k.vowel) continue;
      var prev = i > 0 ? ks[i - 1] : null;
      var nxt = i + 1 < ks.length ? ks[i + 1] : null;
      var bare = k.cons.length === 1 && !k.vowel;
      var prevEnd = prev && prev.vowel ? prev.vowel.slice(-1) : '';
      var canClose = !!prev && !(prev.vowel && 'ំះៈ'.indexOf(prevEnd) !== -1 && k.cons.join('') !== 'ង') && !prev.closed;
      var doubled = !k.vowel && k.cons.length === 2 && k.cons[0] === k.cons[1] && FINAL[k.cons[0]];
      if (doubled && canClose) {
        var fin = FINAL[k.cons[0]].map(function (s, r) { return [s, r]; });
        if (!nxt) {
          out.push(fin);
        } else {
          var again = [];
          for (var a = 0; a < fin.length; a++) {
            for (var ro = 0; ro < CONS[k.cons[0]][0].length; ro++) {
              var o = CONS[k.cons[0]][0][ro];
              var vs = ['', 'a', 'o'];
              for (var rv = 0; rv < vs.length; rv++) {
                again.push([fin[a][0] + o + vs[rv], fin[a][1] + ro + rv]);
              }
            }
          }
          out.push(again);
        }
        k.closed = true;
        continue;
      }
      if (bare && FINAL[k.cons[0]] && canClose && k.bantoc) {
        k.closed = true;
        if (out.length) out[out.length - 1] = ruleShorten(out[out.length - 1]);
        out.push(FINAL[k.cons[0]].map(function (s, r) { return [s, r]; }));
        continue;
      }
      var on = ruleOnset(k), vo = ruleVowel(k);
      var own = [];
      for (var oi = 0; oi < on.length; oi++) {
        for (var vi = 0; vi < vo.length; vi++) own.push([on[oi] + vo[vi], oi + vi]);
      }
      if (k.bantoc) own = ruleShorten(own);
      if (bare && FINAL[k.cons[0]] && canClose && !(nxt && nxt.bantoc)) {
        var finalFirst = !nxt || !!nxt.vowel || nxt.cons.length > 1 || !!nxt.indep;
        var rawFin = FINAL[k.cons[0]].map(function (s, r) { return [s, r + (finalFirst ? 0 : 2)]; });
        var rawOwn = own.map(function (p) { return [p[0], p[1] + (finalFirst ? 2 : 0)]; });
        k.closed = finalFirst;
        out.push(rawFin.concat(rawOwn));
      } else {
        out.push(own);
      }
    }
    return out;
  }

  /** Rule-based fallback: returns up to `limit` romanizations, best first. */
  function ruleRomanize(word, limit) {
    limit = limit || MAX_RULE_OUT;
    var ps = ruleParts(word);
    if (!ps.length) return [];
    var scored = Object.create(null);
    var combos = cartesian(ps);
    for (var c = 0; c < combos.length; c++) {
      var combo = combos[c], s = '', cost = 0;
      for (var i = 0; i < combo.length; i++) { s += combo[i][0]; cost += combo[i][1]; }
      s = s.replace(/m(ng)/g, '$1');
      if (!s) continue;
      if (scored[s] === undefined || cost < scored[s]) scored[s] = cost;
    }
    return Object.keys(scored)
      .sort(function (a, b) { return scored[a] - scored[b] || a.length - b.length || (a < b ? -1 : a > b ? 1 : 0); })
      .slice(0, limit);
  }

  // ======================================================================
  // 3. Lexicon
  // ======================================================================
  var ENTRIES = Object.create(null);
  var ALIAS = Object.create(null);
  var REVERSE_ENTRIES = Object.create(null);
  var REVERSE_PREFER = { hot: 'ហត់' };
  var TOTAL_FREQ = 0;
  var LOG_TOTAL = 1;
  var MAX_WORD_LEN = 1;
  var WORD_COUNT = 0;

  // User-added words live alongside the built-in lexicon (the UI layer persists
  // them with listWords/setWords). They always win segmentation and reverse lookup.
  var CUSTOM = Object.create(null);
  var CUSTOM_ORDER = [];
  var CUSTOM_PHRASES = [];
  var CUSTOM_FREQ = 1000000000;
  var CUSTOM_LOGPROB = -0.7;

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function rebuildLexicon() {
    ENTRIES = Object.create(null);
    ALIAS = Object.create(null);
    REVERSE_ENTRIES = Object.create(null);
    CUSTOM_PHRASES = [];
    TOTAL_FREQ = 0;
    MAX_WORD_LEN = 1;
    WORD_COUNT = 0;

    function register(word, freq, readable, shortForm, alts, custom) {
      var choices = [];
      [readable, shortForm].concat(alts).forEach(function (v) {
        if (v && choices.indexOf(v) === -1) choices.push(v);
      });
      ENTRIES[word] = {
        word: word, freq: freq, readable: readable, short: shortForm,
        alts: alts, choices: choices, logp: 0, custom: !!custom
      };
      choices.forEach(function (spelling) {
        var key = spelling.toLowerCase();
        if (!REVERSE_ENTRIES[key]) REVERSE_ENTRIES[key] = [];
        REVERSE_ENTRIES[key].push({ word: word, freq: freq });
        if (custom && /\s/.test(key) && CUSTOM_PHRASES.indexOf(key) === -1) {
          CUSTOM_PHRASES.push(key);
        }
      });
      var len = Array.from(word).length;
      if (len > MAX_WORD_LEN) MAX_WORD_LEN = len;
    }

    for (var w in RAW_LEXICON) {
      if (!hasOwn(RAW_LEXICON, w)) continue;
      var raw = RAW_LEXICON[w];
      if (!raw || !raw[1]) continue;
      var freq = Math.max(1, raw[0] | 0);
      register(w, freq, raw[1], raw[2] || raw[1], raw[3] ? raw[3].split('|').filter(Boolean) : [], false);
      TOTAL_FREQ += freq;
    }
    LOG_TOTAL = Math.log(TOTAL_FREQ + 1);
    for (var word in ENTRIES) {
      ENTRIES[word].logp = Math.log(ENTRIES[word].freq + 1) - LOG_TOTAL;
    }
    for (var ci = 0; ci < CUSTOM_ORDER.length; ci++) {
      var c = CUSTOM[CUSTOM_ORDER[ci]];
      if (!c) continue;
      register(c.kh, CUSTOM_FREQ, c.readable, c.short, [], true);
      ENTRIES[c.kh].logp = CUSTOM_LOGPROB;
    }
    CUSTOM_PHRASES.sort(function (a, b) { return b.length - a.length; });
    for (var counted in ENTRIES) WORD_COUNT++;

    // Orthographic twins (subscript ta/da, ឲ/ឱ) resolve to an existing entry.
    for (var word2 in ENTRIES) {
      var f = foldKey(word2);
      if (!(f in ENTRIES) && !(f in ALIAS)) ALIAS[f] = word2;
    }
    for (var spelling in REVERSE_ENTRIES) {
      var preferredWord = REVERSE_PREFER[spelling];
      REVERSE_ENTRIES[spelling].sort(function (a, b) {
        if (preferredWord) {
          if (a.word === preferredWord) return -1;
          if (b.word === preferredWord) return 1;
        }
        return b.freq - a.freq || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
      });
    }
  }
  rebuildLexicon();

  function lookup(word) {
    var e = ENTRIES[word];
    if (e) return e;
    var alias = ALIAS[foldKey(word)];
    return alias ? ENTRIES[alias] : null;
  }

  // ----------------------------------------------------------------------
  // 3b. Custom words (personal dictionary)
  // ----------------------------------------------------------------------
  var KHMER_WORD_RE = /^[\u1780-\u17d3\u17dc\u17dd]+$/;
  var SING_WORD_RE = /^[A-Za-z][A-Za-z'’]*(?:\s+[A-Za-z][A-Za-z'’]*)*$/;

  function cleanKhmerWord(word) {
    return normalizeKhmer(String(word == null ? '' : word)).trim();
  }

  function cleanSpelling(text) {
    return String(text == null ? '' : text).trim().replace(/\s+/g, ' ').toLowerCase();
  }

  /** True when the word already exists in the built-in dictionary (directly or as an orthographic twin). */
  function isBuiltinWord(word) {
    var kh = cleanKhmerWord(word);
    if (!kh || !KHMER_WORD_RE.test(kh)) return false;
    if (hasOwn(RAW_LEXICON, kh) && RAW_LEXICON[kh] && RAW_LEXICON[kh][1]) return true;
    var f = foldKey(kh);
    if (hasOwn(RAW_LEXICON, f) && RAW_LEXICON[f] && RAW_LEXICON[f][1]) return true;
    for (var w in RAW_LEXICON) {
      if (hasOwn(RAW_LEXICON, w) && RAW_LEXICON[w] && RAW_LEXICON[w][1] && foldKey(w) === f) return true;
    }
    return false;
  }

  /**
   * Add (or update) a custom word. `readable` is required; `short` defaults to it.
   * Returns { ok: true, updated, entry } or { ok: false, error }.
   */
  function addWord(word, options) {
    options = options || {};
    var kh = cleanKhmerWord(word);
    if (!kh) return { ok: false, error: 'empty-word' };
    if (!KHMER_WORD_RE.test(kh)) return { ok: false, error: 'invalid-word' };
    var readable = cleanSpelling(options.readable);
    if (!readable) return { ok: false, error: 'empty-readable' };
    if (!SING_WORD_RE.test(readable)) return { ok: false, error: 'invalid-readable' };
    var rawShort = cleanSpelling(options.short);
    var shortForm = rawShort || readable;
    if (rawShort && !SING_WORD_RE.test(shortForm)) return { ok: false, error: 'invalid-short' };
    var updated = hasOwn(CUSTOM, kh);
    CUSTOM[kh] = { kh: kh, readable: readable, short: shortForm };
    if (!updated) CUSTOM_ORDER.push(kh);
    rebuildLexicon();
    return { ok: true, updated: updated, entry: { kh: kh, readable: readable, short: shortForm } };
  }

  function removeWord(word) {
    var kh = cleanKhmerWord(word);
    if (!hasOwn(CUSTOM, kh)) return false;
    delete CUSTOM[kh];
    CUSTOM_ORDER.splice(CUSTOM_ORDER.indexOf(kh), 1);
    rebuildLexicon();
    return true;
  }

  function clearWords() {
    CUSTOM = Object.create(null);
    CUSTOM_ORDER = [];
    rebuildLexicon();
  }

  function listWords() {
    return CUSTOM_ORDER.map(function (kh) {
      var c = CUSTOM[kh];
      return { kh: c.kh, readable: c.readable, short: c.short };
    });
  }

  /** Replace the whole custom dictionary (used when restoring from storage). */
  function setWords(list) {
    CUSTOM = Object.create(null);
    CUSTOM_ORDER = [];
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        if (!item) continue;
        var kh = cleanKhmerWord(item.kh != null ? item.kh : item.word);
        var readable = cleanSpelling(item.readable);
        var shortForm = cleanSpelling(item.short) || readable;
        if (!KHMER_WORD_RE.test(kh) || !SING_WORD_RE.test(readable) || !SING_WORD_RE.test(shortForm)) continue;
        if (hasOwn(CUSTOM, kh)) continue;
        CUSTOM[kh] = { kh: kh, readable: readable, short: shortForm };
        CUSTOM_ORDER.push(kh);
      }
    }
    rebuildLexicon();
    return listWords();
  }

  var UNKNOWN_PENALTY = -26;

  /** Segment a run of Khmer letters into lexicon words / unknown chunks. */
  function segmentKhmer(run) {
    var chars = Array.from(run), n = chars.length;
    if (!n) return [];
    var best = new Array(n + 1), prev = new Int32Array(n + 1), used = new Array(n + 1);
    for (var i = 0; i <= n; i++) { best[i] = -Infinity; prev[i] = -1; used[i] = null; }
    best[0] = 0;
    for (var start = 0; start < n; start++) {
      if (best[start] === -Infinity) continue;
      var cand = '';
      var limit = Math.min(n, start + MAX_WORD_LEN);
      for (var end = start; end < limit; end++) {
        cand += chars[end];
        var entry = lookup(cand);
        if (entry) {
          var sc = best[start] + entry.logp;
          // Prefer the longer word (fewer segments) on ties.
          if (sc > best[end + 1] + 1e-9) {
            best[end + 1] = sc; prev[end + 1] = start; used[end + 1] = entry;
          }
        }
      }
      // Unknown spans: a whole out-of-vocabulary chunk is much better than chopping it
      // into stray signs around accidental short dictionary words (e.g. សប្តាហ៍).
      var maxUnknown = Math.min(n, start + 8);
      for (var uEnd = start + 1; uEnd <= maxUnknown; uEnd++) {
        var uScore = best[start] + UNKNOWN_PENALTY - 3 * (uEnd - start - 1);
        if (uScore > best[uEnd] + 1e-9) {
          best[uEnd] = uScore; prev[uEnd] = start; used[uEnd] = null;
        }
      }
    }
    var parts = [], pos = n;
    while (pos > 0) {
      var p = prev[pos];
      if (p < 0) { p = pos - 1; used[pos] = null; } // safety net
      parts.push({ entry: used[pos], text: chars.slice(p, pos).join('') });
      pos = p;
    }
    parts.reverse();
    // Merge adjacent unknown characters into one OOV word.
    var merged = [];
    for (var k = 0; k < parts.length; k++) {
      var part = parts[k];
      if (!part.entry && merged.length && !merged[merged.length - 1].entry) {
        merged[merged.length - 1].text += part.text;
      } else {
        merged.push(part);
      }
    }
    // A stray combining sign (bantoc ់, ៎, …) left over after a known word belongs to
    // that word: glue it back so it never surfaces as a separate out-of-vocabulary token.
    var folded = [];
    for (var j = 0; j < merged.length; j++) {
      var cur = merged[j];
      if (!cur.entry && folded.length && /^[\u17b4-\u17d3\u17dd]+$/.test(cur.text)) {
        folded[folded.length - 1].text += cur.text;
      } else {
        folded.push(cur);
      }
    }
    return folded;
  }

  // ======================================================================
  // 4. Tokenizer
  // ======================================================================
  var PUNCT_MAP = KHMER_PUNCT_MAP;
  var OPENERS = { '(': true, '[': true, '{': true, '«': true, '“': true, '‘': true };
  var CLOSERS = { ')': true, ']': true, '}': true, '»': true, '”': true, '’': true };
  var GLUE_PUNCT = {
    '-': true, '–': true, '—': true, '/': true, '\\': true, '&': true, '+': true, '=': true,
    '_': true, '@': true, '#': true, '*': true, '|': true, '~': true, '^': true, '$': true,
    "'": true, '"': true, '…': true
  };
  var ASCII_PUNCT = /[!-\/:-@\[-`{-~]/;
  var LATIN_GLUE_CHARS = '.,:;!?/%#&+=-_@';

  function isSpaceChar(ch) { return ch === ' ' || ch === '\t' || ch === '\u00a0' || ch === '\u2003' || ch === '\u2009'; }
  function isLatinWordChar(ch) { return /[A-Za-z0-9]/.test(ch); }

  function tokenize(text) {
    var chars = Array.from(text), tokens = [], i = 0, n = chars.length;
    while (i < n) {
      var ch = chars[i], cp = ch.codePointAt(0);
      if (ch === '\n') {
        tokens.push({ type: 'newline' }); i++; continue;
      }
      if (isSpaceChar(ch)) {
        while (i < n && isSpaceChar(chars[i])) i++;
        tokens.push({ type: 'space' }); continue;
      }
      if (isKhmerLetter(cp)) {
        var run = '';
        while (i < n && isKhmerLetter(chars[i].codePointAt(0))) { run += chars[i]; i++; }
        var segs = segmentKhmer(run);
        for (var s = 0; s < segs.length; s++) {
          var seg = segs[s];
          if (seg.entry) {
            var e = seg.entry;
            tokens.push({
              type: 'word', kind: 'kh', kh: seg.text, entry: e,
              choices: e.choices, baseReadable: e.readable, baseShort: e.short,
              out: e.readable, overridden: false
            });
          } else {
            var rule = ruleRomanize(seg.text, 4);
            var out = rule[0] || '';
            tokens.push({
              type: 'word', kind: 'kh', kh: seg.text, entry: null, unknown: true,
              choices: rule.length ? rule : [out], baseReadable: out, baseShort: out,
              out: out, overridden: false
            });
          }
        }
        continue;
      }
      if (isKhmerPunct(cp)) {
        if (ch === 'ៗ') { tokens.push({ type: 'repeat' }); i++; continue; }
        tokens.push({ type: 'punct', text: PUNCT_MAP[ch] || '', raw: ch, khmer: true });
        i++; continue;
      }
      if (isKhmerDigit(cp)) {
        var digits = '';
        while (i < n && isKhmerDigit(chars[i].codePointAt(0))) {
          digits += String(chars[i].codePointAt(0) - 0x17e0); i++;
        }
        tokens.push({ type: 'word', kind: 'latin', out: digits, latin: true });
        continue;
      }
      if (isLatinWordChar(ch)) {
        var lat = '';
        while (i < n && isLatinWordChar(chars[i])) { lat += chars[i]; i++; }
        tokens.push({ type: 'word', kind: 'latin', out: lat, latin: true });
        continue;
      }
      if (ASCII_PUNCT.test(ch)) {
        // Collapse "..." into one ellipsis token.
        if (ch === '.' && chars[i + 1] === '.' && chars[i + 2] === '.') {
          tokens.push({ type: 'punct', text: '…', raw: '...' }); i += 3; continue;
        }
        tokens.push({ type: 'punct', text: ch, raw: ch });
        i++; continue;
      }
      // Emoji, currency signs, other scripts: keep them as opaque symbol tokens.
      var sym = '';
      while (i < n) {
        var c2 = chars[i], cp2 = c2.codePointAt(0);
        if (c2 === '\n' || isSpaceChar(c2) || isKhmerLetter(cp2) || isKhmerPunct(cp2) || isKhmerDigit(cp2) ||
            isLatinWordChar(c2) || ASCII_PUNCT.test(c2)) break;
        // Include variation selectors / ZWJ sequences with the preceding symbol.
        sym += c2; i++;
      }
      if (sym) tokens.push({ type: 'word', kind: 'symbol', out: sym, latin: false });
    }
    return tokens;
  }

  // ======================================================================
  // 5. Renderer
  // ======================================================================
  function nextImmediate(tokens, i) {
    var t = tokens[i + 1];
    return t && t.type === 'word' ? t : null;
  }

  /**
   * Lay tokens out into parts: plain text runs and clickable Khmer word parts.
   * Returns [{ t: 'text', s } | { t: 'word', i, s, kh, unknown }].
   */
  function renderParts(tokens) {
    var parts = [];
    var buf = '';
    var tail = '';           // last character emitted so far
    var prev = null;         // previous significant token record
    var pendingSpace = false;
    var newlineRun = 0;
    var lineStart = true;

    function flush() {
      if (buf) { parts.push({ t: 'text', s: buf }); buf = ''; }
    }
    function emitText(s) {
      if (!s) return;
      buf += s;
      tail = s[s.length - 1];
    }
    function addSpace() {
      if (!lineStart && tail && tail !== ' ' && tail !== '\n') emitText(' ');
    }
    function addNewline() {
      buf = buf.replace(/[ \t]+$/, '');
      if (parts.length && parts[parts.length - 1].t === 'word' && /\n$/.test(parts[parts.length - 1].s)) {
        // unreachable in practice, kept for safety
      }
      if (tail) {
        newlineRun++;
        if (newlineRun > 2) return; // keep at most one blank line
        emitText('\n');
      }
      lineStart = true;
      pendingSpace = false;
      prev = null;
    }
    function appendToPrevWord(s) {
      flush();
      var last = parts[parts.length - 1];
      if (last && last.t === 'word') { last.s += s; tail = s[s.length - 1]; return true; }
      emitText(s);
      return false;
    }

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type === 'space') { pendingSpace = true; continue; }
      if (t.type === 'newline') { addNewline(); continue; }
      newlineRun = 0;

      if (t.type === 'repeat') {
        if (prev && prev.type === 'word' && !lineStart) {
          appendToPrevWord('2');
        } else if (!lineStart) {
          emitText('2');
        }
        pendingSpace = false;
        continue;
      }

      if (t.type === 'word') {
        var text = t.out || '';
        if (!text) { continue; }
        if (!lineStart) {
          var needSpace = pendingSpace ||
            (prev && prev.type === 'word') ||
            (prev && prev.type === 'punct' && !prev.glueRight);
          if (needSpace) addSpace();
        }
        flush();
        if (t.wordIndex !== undefined) {
          parts.push({ t: 'word', i: t.wordIndex, s: text, kh: t.kh, unknown: !!t.unknown });
        } else {
          buf += text;
        }
        lineStart = false;
        pendingSpace = false;
        tail = text[text.length - 1];
        prev = { type: 'word', kind: t.kind || 'kh', out: t.out, latin: !!t.latin };
        continue;
      }

      if (t.type === 'punct') {
        var p = t.text || '';
        if (!p) { pendingSpace = false; continue; }
        var next = nextImmediate(tokens, i);

        if (OPENERS[p]) {
          var spaceBeforeOpen = pendingSpace || (prev && (prev.type === 'word' || (prev.type === 'punct' && !prev.glueRight)));
          if (spaceBeforeOpen) addSpace();
          emitText(p);
          lineStart = false;
          pendingSpace = false;
          prev = { type: 'punct', glueRight: true, isOpen: true, text: p };
          continue;
        }

        if (CLOSERS[p]) {
          pendingSpace = false;
          emitText(p);
          lineStart = false;
          prev = { type: 'punct', glueRight: false, isClosingBracket: true, text: p };
          continue;
        }

        if (GLUE_PUNCT[p]) {
          if (pendingSpace) addSpace();
          emitText(p);
          lineStart = false;
          pendingSpace = false;
          prev = { type: 'punct', glueRight: true, text: p };
          continue;
        }

        // Ordinary punctuation: .,!?;:% etc.
        pendingSpace = false;
        emitText(p);
        lineStart = false;
        var glueRight = false;
        if (next && prev && prev.type === 'word' && prev.kind === 'latin' && next.kind === 'latin' &&
            LATIN_GLUE_CHARS.indexOf(p) !== -1) {
          glueRight = true;
        }
        prev = { type: 'punct', glueRight: glueRight, text: p };
        continue;
      }
    }
    flush();

    // Tidy whitespace inside text parts (spaces before newlines, leading / trailing).
    for (var k = 0; k < parts.length; k++) {
      if (parts[k].t !== 'text') continue;
      parts[k].s = parts[k].s.replace(/[ \t]+\n/g, '\n');
    }
    if (parts.length && parts[0].t === 'text') parts[0].s = parts[0].s.replace(/^\s+/, '');
    if (parts.length && parts[parts.length - 1].t === 'text') {
      parts[parts.length - 1].s = parts[parts.length - 1].s.replace(/\s+$/, '');
    }
    return parts.filter(function (p) { return p.s; });
  }

  function renderTokens(tokens) {
    return renderParts(tokens).map(function (p) { return p.s; }).join('');
  }

  // ======================================================================
  // 6. Public API
  // ======================================================================
  /**
   * Convert Khmer text into Sing Khmer.
   * @param {string} text
   * @param {{mode?: 'readable'|'short', overrides?: Object<number,string>}} [options]
   *        overrides maps a word index (order of Khmer word tokens) to a chosen spelling.
   */
  function convert(text, options) {
    options = options || {};
    var mode = options.mode === 'short' ? 'short' : 'readable';
    var overrides = options.overrides || {};
    var normalized = normalizeKhmer(String(text == null ? '' : text));
    var tokens = tokenize(normalized);
    var words = [];
    var unknownCount = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type !== 'word' || t.kind !== 'kh') continue;
      var idx = words.length;
      t.wordIndex = idx;
      var base = mode === 'short' ? t.baseShort : t.baseReadable;
      if (Object.prototype.hasOwnProperty.call(overrides, idx)) {
        var chosen = overrides[idx];
        if (t.choices.indexOf(chosen) !== -1) { t.out = chosen; t.overridden = chosen !== base; }
        else { t.out = base; t.overridden = false; }
      } else {
        t.out = base; t.overridden = false;
      }
      words.push({
        index: idx,
        kh: t.kh,
        out: t.out,
        choices: t.choices,
        base: base,
        unknown: !!t.unknown,
        overridden: t.overridden,
        custom: !!(t.entry && t.entry.custom)
      });
      if (t.unknown) unknownCount++;
    }
    var parts = renderParts(tokens);
    var output = parts.map(function (p) { return p.s; }).join('');
    return {
      output: output,
      parts: parts,
      words: words,
      tokens: tokens,
      stats: {
        inputChars: Array.from(normalized).length,
        outputChars: Array.from(output).length,
        words: words.length,
        unknown: unknownCount
      }
    };
  }

  var LATIN_WORD_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Convert romanized Sing Khmer back to its most common dictionary match.
   * Unmatched roman words are kept as typed; ambiguous spellings prefer frequency.
   * Custom spellings that contain spaces are matched as whole phrases first.
   */
  function reverse(text) {
    var normalized = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    var words = 0;
    var unknown = 0;
    var output = normalized;
    if (CUSTOM_PHRASES.length) {
      var phraseRe = new RegExp('(^|[^A-Za-z])(' + CUSTOM_PHRASES.map(function (p) {
        return escapeRegExp(p).replace(/ +/g, '\\s+');
      }).join('|') + ')(?=$|[^A-Za-z])', 'gi');
      output = output.replace(phraseRe, function (match, lead, phrase) {
        var matches = REVERSE_ENTRIES[phrase.toLowerCase().replace(/\s+/g, ' ')];
        if (!matches || !matches.length) return match;
        words++;
        return lead + matches[0].word;
      });
    }
    output = output.replace(LATIN_WORD_RE, function (spelling) {
      var matches = REVERSE_ENTRIES[spelling.toLowerCase()];
      if (!matches) {
        unknown++;
        return spelling;
      }
      words++;
      return matches[0].word;
    });
    return {
      output: output,
      stats: {
        inputChars: Array.from(normalized).length,
        outputChars: Array.from(output).length,
        words: words,
        unknown: unknown
      }
    };
  }

  function render(tokens) { return renderTokens(tokens); }

  var api = {
    convert: convert,
    reverse: reverse,
    render: render,
    renderParts: renderParts,
    ruleRomanize: ruleRomanize,
    segment: segmentKhmer,
    normalize: normalizeKhmer,
    lookup: lookup,
    addWord: addWord,
    removeWord: removeWord,
    clearWords: clearWords,
    listWords: listWords,
    setWords: setWords,
    isBuiltin: isBuiltinWord,
    stats: function () {
      return { words: WORD_COUNT, totalFreq: TOTAL_FREQ, maxLen: MAX_WORD_LEN, custom: CUSTOM_ORDER.length };
    }
  };

  root.SingKhmerEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
