/* app.js — UI glue for ស៊ីងខ្មែរ (Khmer script ↔ Sing Khmer) */
(function () {
  'use strict';

  var E = window.SingKhmerEngine;
  if (!E) return;

  var input = document.getElementById('input');
  var bench = document.getElementById('bench');
  var output = document.getElementById('output');
  var outEmpty = document.getElementById('outEmpty');
  var outStage = document.getElementById('outStage');
  var inputLabelText = document.getElementById('inputLabelText');
  var outputLabelText = document.getElementById('outputLabelText');
  var inputHint = document.getElementById('inputHint');
  var emptyTitle = document.getElementById('emptyTitle');
  var emptyDescription = document.getElementById('emptyDescription');
  var outputHintText = document.getElementById('outputHintText');
  var hintLong = document.getElementById('hintLong');
  var directionBtn = document.getElementById('directionBtn');
  var modeSwitch = document.querySelector('.mode-switch');
  var scanImageBtn = document.getElementById('scanImageBtn');
  var scanImageInput = document.getElementById('scanImageInput');
  var scanStatus = document.getElementById('scanStatus');
  var pasteBtn = document.getElementById('pasteBtn');
  var clearBtn = document.getElementById('clearBtn');
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  var charCount = document.getElementById('charCount');
  var wordCount = document.getElementById('wordCount');
  var chipsEl = document.getElementById('chips');
  var toast = document.getElementById('toast');
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));

  var EXAMPLES = [
    'សួស្តីបង! មានសុខភាពល្អទេ?',
    'ខ្ញុំចង់ទៅសាលារៀននៅថ្ងៃនេះ។',
    'ស្រលាញ់អូនណាស់! ជួបគ្នាថ្ងៃស្អែក',
    'អរគុណបងច្រើនសម្រាប់ជំនួយ',
    'កុំភ្លេចញ៉ាំបាយណា!'
  ];

  var state = {
    direction: 'forward',
    mode: 'readable',
    overrides: { readable: {}, short: {} },
    last: null
  };

  var copyTimer = 0;
  var toastTimer = 0;

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function toKhmerDigits(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return String.fromCharCode(0x17E0 + Number(d));
    });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  // Haptic feedback inside Telegram; silent no-op in a regular browser.
  function haptic(kind, arg) {
    var tg = window.SingKhmerTG;
    if (!tg || !tg.active) return;
    if (kind === 'impact') tg.impact(arg);
    else if (kind === 'select') tg.select();
    else if (kind === 'notify') tg.notify(arg);
  }

  // ------------------------------------------------------------------
  // Output rendering
  // ------------------------------------------------------------------
  function wordTitle(w) {
    var pos = w.choices.indexOf(w.out);
    var text = w.kh + '  →  ' + w.out;
    if (w.custom) {
      text += '  ·  ពាក្យផ្ទាល់ខ្លួន';
      if (w.choices.length > 1) {
        text += '  ·  ចុចដើម្បីប្តូរ (' + toKhmerDigits(pos + 1) + '/' + toKhmerDigits(w.choices.length) + ')';
      }
      return text;
    }
    if (w.unknown) text = w.kh + '  →  ' + w.out + '  ·  ពាក្យក្រៅបញ្ជី សរសេរតាមក្បួនបញ្ចេញសំឡេង';
    if (w.choices.length > 1) {
      text += '  ·  ចុចដើម្បីប្តូរ (' + toKhmerDigits(pos + 1) + '/' + toKhmerDigits(w.choices.length) + ')';
    }
    return text;
  }

  function render() {
    var overrides = state.overrides[state.mode];
    var reverse = state.direction === 'reverse';
    var res = reverse
      ? E.reverse(input.value)
      : E.convert(input.value, { mode: state.mode, overrides: overrides });
    state.last = res;

    var scrollTop = outStage.scrollTop;
    output.textContent = '';
    if (reverse) {
      output.textContent = res.output;
    } else {
      var frag = document.createDocumentFragment();
      res.parts.forEach(function (p) {
        if (p.t === 'word') {
          var w = res.words[p.i];
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'out-word' +
            (w.overridden ? ' is-alt' : '') +
            (w.unknown ? ' is-guess' : '') +
            (w.custom ? ' is-custom' : '') +
            (w.choices.length <= 1 ? ' is-single' : '');
          btn.setAttribute('data-w', String(p.i));
          btn.textContent = p.s;
          btn.title = wordTitle(w);
          btn.setAttribute('aria-label', wordTitle(w));
          frag.appendChild(btn);
        } else {
          frag.appendChild(document.createTextNode(p.s));
        }
      });
      output.appendChild(frag);
    }
    output.lang = reverse ? 'km' : 'en';

    var hasOutput = res.output.length > 0;
    output.hidden = !hasOutput;
    outEmpty.hidden = hasOutput;
    outStage.scrollTop = scrollTop;

    // Meta
    charCount.textContent = toKhmerDigits(res.stats.inputChars) + ' តួអក្សរ';
    if (res.stats.words > 0 || (reverse && res.stats.unknown > 0)) {
      var wc = toKhmerDigits(res.stats.words) + (reverse ? ' ផ្គូផ្គង' : ' ពាក្យ');
      if (res.stats.unknown > 0) {
        wc += ' · ' + toKhmerDigits(res.stats.unknown) + (reverse ? ' មិនទាន់ផ្គូផ្គង' : ' តាមក្បួន');
      }
      wordCount.textContent = wc;
    } else {
      wordCount.textContent = '';
    }
    clearBtn.disabled = input.value.length === 0;
    copyBtn.disabled = !hasOutput;
  }

  // ------------------------------------------------------------------
  // Per-word spelling cycle
  // ------------------------------------------------------------------
  function cycleWord(index) {
    if (state.direction !== 'forward') return;
    var res = state.last;
    if (!res) return;
    var w = res.words[index];
    if (!w || w.choices.length <= 1) return;

    var pos = w.choices.indexOf(w.out);
    var next = w.choices[(pos + 1) % w.choices.length];
    var map = state.overrides[state.mode];

    if (next === w.base) delete map[index];
    else map[index] = next;

    haptic('impact', 'light');
    render();

    var btn = output.querySelector('.out-word[data-w="' + index + '"]');
    if (btn) {
      btn.focus({ preventScroll: true });
      // Keep the focused word visible inside the scrolling output stage.
      var top = btn.offsetTop;
      if (top < outStage.scrollTop + 8) outStage.scrollTop = Math.max(0, top - 16);
      else if (top + btn.offsetHeight > outStage.scrollTop + outStage.clientHeight - 8) {
        outStage.scrollTop = top + btn.offsetHeight - outStage.clientHeight + 16;
      }
    }
  }

  output.addEventListener('click', function (ev) {
    var target = ev.target;
    var btn = target && target.closest ? target.closest('.out-word') : null;
    if (!btn || !output.contains(btn)) return;
    cycleWord(parseInt(btn.getAttribute('data-w'), 10));
  });

  // ------------------------------------------------------------------
  // Mode switch
  // ------------------------------------------------------------------
  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-mode');
      if (mode !== 'short' && mode !== 'readable') return;
      if (mode === state.mode) return;
      state.mode = mode;
      modeBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      haptic('select');
      render();
    });
  });

  // ------------------------------------------------------------------
  // Input handling
  // ------------------------------------------------------------------
  function resetOverrides() {
    state.overrides.readable = {};
    state.overrides.short = {};
  }

  function updateDirectionUI() {
    var reverse = state.direction === 'reverse';
    bench.setAttribute('data-direction', state.direction);
    bench.setAttribute('aria-label', reverse
      ? 'ផ្ទាំងបម្លែងស៊ីងខ្មែរ ទៅជាអក្សរខ្មែរ'
      : 'ផ្ទាំងបម្លែងអក្សរខ្មែរ ទៅជាស៊ីងខ្មែរ');
    input.lang = reverse ? 'en' : 'km';
    input.name = reverse ? 'sing-khmer' : 'khmer';
    input.placeholder = reverse
      ? 'វាយ ឬបិទភ្ជាប់ស៊ីងខ្មែរនៅទីនេះ…'
      : 'វាយ ឬបិទភ្ជាប់អក្សរខ្មែរនៅទីនេះ…';
    inputLabelText.textContent = reverse ? 'ស៊ីងខ្មែរ' : 'អក្សរខ្មែរ';
    outputLabelText.textContent = reverse ? 'អក្សរខ្មែរ' : 'ស៊ីងខ្មែរ';
    inputHint.textContent = reverse
      ? 'ពាក្យក្នុងវចនានុក្រមនឹងត្រូវបម្លែងភ្លាមៗ'
      : 'បម្លែងភ្លាមៗ ពេលអ្នកវាយ';
    emptyTitle.textContent = reverse
      ? 'លទ្ធផលអក្សរខ្មែរ នឹងបង្ហាញនៅទីនេះ'
      : 'លទ្ធផលស៊ីងខ្មែរ នឹងបង្ហាញនៅទីនេះ';
    emptyDescription.textContent = reverse
      ? 'សរសេរស៊ីងខ្មែរនៅខាងឆ្វេង ដើម្បីបម្លែងទៅជាអក្សរខ្មែរ។'
      : 'សរសេរអក្សរខ្មែរនៅខាងឆ្វេង រួចមើលវាក្លាយជាស៊ីងខ្មែរភ្លាមៗ។';
    outputHintText.textContent = reverse
      ? 'ពាក្យមិនស្គាល់នៅដដែល'
      : 'ចុចលើពាក្យ ដើម្បីប្តូរ';
    hintLong.hidden = reverse;
    directionBtn.setAttribute('aria-label', reverse
      ? 'ប្តូរទៅបម្លែងអក្សរខ្មែរទៅជាស៊ីងខ្មែរ'
      : 'ប្តូរទៅបម្លែងស៊ីងខ្មែរទៅជាអក្សរខ្មែរ');
    modeSwitch.hidden = reverse;
  }

  directionBtn.addEventListener('click', function () {
    input.value = state.last ? state.last.output : '';
    state.direction = state.direction === 'forward' ? 'reverse' : 'forward';
    resetOverrides();
    updateDirectionUI();
    rebuildChips();
    haptic('select');
    render();
    input.focus();
  });

  input.addEventListener('input', function () {
    resetOverrides();
    updateChips();
    render();
  });

  clearBtn.addEventListener('click', function () {
    input.value = '';
    resetOverrides();
    updateChips();
    render();
    input.focus();
  });

  function pasteInput() {
    var clipboard = navigator.clipboard;
    if (!window.isSecureContext || !clipboard || typeof clipboard.readText !== 'function') {
      input.focus();
      showToast('មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមចុចក្នុងប្រអប់ ហើយបិទភ្ជាប់ដោយដៃ');
      return;
    }

    var previousValue = input.value;
    var read;
    try {
      read = clipboard.readText();
    } catch (error) {
      input.focus();
      showToast('មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមបិទភ្ជាប់ដោយដៃ');
      return;
    }

    read.then(function (text) {
      if (input.value !== previousValue) {
        input.focus();
        showToast('អត្ថបទបានផ្លាស់ប្តូរ — សូមចុចបិទភ្ជាប់ម្តងទៀត');
        return;
      }
      if (!text) {
        input.focus();
        showToast('ក្តារតម្បៀតខ្លីទទេ');
        return;
      }

      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      haptic('select');
      showToast('បានបិទភ្ជាប់ពីក្តារតម្បៀតខ្លី');
    }, function () {
      input.focus();
      showToast('មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមអនុញ្ញាតការចូលប្រើ ឬបិទភ្ជាប់ដោយដៃ');
    });
  }

  pasteBtn.addEventListener('click', pasteInput);

  function scanImage(file) {
    if (!file.type || file.type.indexOf('image/') !== 0) {
      showToast('សូមជ្រើសរើសឯកសាររូបភាព');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showToast('រូបភាពធំពេក — សូមជ្រើសរើសរូបភាពក្រោម ២០ មេកាបៃ');
      return;
    }
    if (!window.Tesseract) {
      showToast('មិនអាចដំណើរការការស្កេនអក្សរបានទេ');
      return;
    }

    var previousValue = input.value;
    var direction = state.direction;
    var worker;
    scanImageBtn.disabled = true;
    scanStatus.hidden = false;
    scanStatus.textContent = 'កំពុងរៀបចំការស្កេន…';

    function updateProgress(message) {
      if (!message || !message.status) return;
      var progress = typeof message.progress === 'number'
        ? ' ' + Math.round(message.progress * 100) + '%'
        : '';
      scanStatus.textContent = 'កំពុងស្កេនអក្សរ…' + progress;
    }

    window.Tesseract.createWorker('khm+eng', window.Tesseract.OEM.LSTM_ONLY, {
      workerPath: './vendor/tesseract/worker.min.js',
      corePath: './vendor/tesseract/tesseract-core.wasm.js',
      langPath: './vendor/tesseract/lang',
      gzip: false,
      logger: updateProgress
    }).then(function (createdWorker) {
      worker = createdWorker;
      return worker.recognize(file);
    }).then(function (result) {
      if (state.direction !== direction || input.value !== previousValue) {
        showToast('អត្ថបទបានផ្លាស់ប្តូរ — សូមស្កេនរូបភាពម្តងទៀត');
        return;
      }

      var text = result.data.text.trim();
      if (!text) {
        showToast('រកមិនឃើញអក្សរក្នុងរូបភាពនេះទេ');
        return;
      }

      var khmerCount = (text.match(/[\u1780-\u17b3\u17dc\u17dd]/g) || []).length;
      var latinCount = (text.match(/[A-Za-z]/g) || []).length;
      if (khmerCount > latinCount) state.direction = 'forward';
      else if (latinCount > khmerCount) state.direction = 'reverse';
      if (state.direction !== direction) {
        updateDirectionUI();
        rebuildChips();
      }

      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      haptic('select');
      showToast(khmerCount > latinCount
        ? 'រកឃើញអក្សរខ្មែរ — បានកំណត់ទិសបម្លែងដោយស្វ័យប្រវត្តិ'
        : latinCount > khmerCount
          ? 'រកឃើញអក្សរឡាតាំង — បានកំណត់ទិសបម្លែងដោយស្វ័យប្រវត្តិ'
          : 'បានស្កេនអក្សរពីរូបភាពរួច');
    }).catch(function (error) {
      console.error('Image text scan failed:', error);
      showToast('ស្កេនមិនបានទេ — សូមសាកល្បងជាមួយរូបភាពផ្សេង');
    }).finally(function () {
      Promise.resolve().then(function () {
        return worker ? worker.terminate() : undefined;
      }).catch(function (error) {
        console.error('Could not stop image text scanner:', error);
      }).then(function () {
        scanImageBtn.disabled = false;
        scanStatus.hidden = true;
        scanImageInput.value = '';
      });
    });
  }

  scanImageBtn.addEventListener('click', function () {
    scanImageInput.click();
  });

  scanImageInput.addEventListener('change', function () {
    var file = scanImageInput.files && scanImageInput.files[0];
    if (!file) return;
    scanImage(file);
  });

  // ------------------------------------------------------------------
  // Example chips
  // ------------------------------------------------------------------
  function updateChips() {
    var current = input.value.trim();
    Array.prototype.forEach.call(chipsEl.children, function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-value') === current);
    });
  }

  function rebuildChips() {
    chipsEl.textContent = '';
    EXAMPLES.forEach(function (example) {
      var value = state.direction === 'reverse'
        ? E.convert(example, { mode: state.mode }).output
        : example;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = value;
      chip.setAttribute('data-value', value);
      chip.title = 'ចុចដើម្បីសាកមើលឧទាហរណ៍នេះ';
      chip.addEventListener('click', function () {
        input.value = value;
        resetOverrides();
        updateChips();
        haptic('select');
        render();
      });
      chipsEl.appendChild(chip);
    });
    updateChips();
  }

  // ------------------------------------------------------------------
  // Custom words (shared with the admin page via Supabase when configured,
  // otherwise this device's localStorage)
  // ------------------------------------------------------------------
  var STORAGE_KEY = 'singkhmer.customWords.v1';
  var DB = window.SingKhmerDB;

  function applyWords(list) {
    E.clearWords();
    var clean = (list || []).filter(function (w) {
      return w && w.kh && w.readable;
    });
    if (clean.length) E.setWords(clean);
  }

  function loadCustomWords() {
    try {
      if (DB && DB.isConfigured && DB.isConfigured()) {
        DB.load().then(function (list) { applyWords(list); });
        return;
      }
      E.clearWords();
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) E.setWords(parsed);
    } catch (error) {
      // Storage may be unavailable (private mode, file://) or hold corrupt data.
    }
  }

  // Keep open tabs in sync when words are changed on the admin page.
  window.addEventListener('storage', function (ev) {
    if (ev.key !== null && ev.key !== STORAGE_KEY) return;
    loadCustomWords();
    resetOverrides();
    rebuildChips();
    render();
  });

  // Backend is back after an offline edit: refresh the shared list.
  window.addEventListener('online', loadCustomWords);
  window.addEventListener('focus', function () {
    if (DB && DB.isConfigured && DB.isConfigured()) {
      DB.load().then(function () {
        resetOverrides();
        rebuildChips();
        render();
      });
    }
  });

  // The admin page hands a word over to try it: index.html?q=<word>
  function applyWordFromQuery() {
    var q = null;
    try {
      q = new URLSearchParams(window.location.search).get('q');
    } catch (error) {
      q = null;
    }
    if (q === null || q === '') return;
    input.value = q;
    resetOverrides();
    updateChips();
    render();
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    } catch (error) {}
    return q;
  }

  // ------------------------------------------------------------------
  // Copy
  // ------------------------------------------------------------------
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.left = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyOutput() {
    var text = state.last && state.last.output;
    if (!text) return;

    function finish(ok) {
      if (!ok) {
        haptic('notify', 'error');
        showToast('មិនអាចចម្លងដោយស្វ័យប្រវត្តិទេ — សូមជ្រើសរើសអក្សរ ហើយចម្លងដោយដៃ');
        return;
      }
      haptic('notify', 'success');
      copyBtn.classList.add('is-copied');
      copyLabel.textContent = 'បានចម្លង';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyBtn.classList.remove('is-copied');
        copyLabel.textContent = 'ចម្លង';
      }, 1900);
      showToast('បានចម្លងទៅក្តារតម្បៀតខ្លី');
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { finish(true); },
        function () { finish(legacyCopy(text)); }
      );
    } else {
      finish(legacyCopy(text));
    }
  }

  copyBtn.addEventListener('click', copyOutput);

  // ------------------------------------------------------------------
  // Nav bar: highlight the section currently in view
  // ------------------------------------------------------------------
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.main-nav .nav-link[href^="#"]')
  );
  var navSections = navLinks.map(function (link) {
    return document.getElementById(link.getAttribute('href').slice(1));
  });
  var navRaf = 0;
  var navClickLock = false;
  var navClickTimer = 0;

  function setActiveNav(id) {
    navLinks.forEach(function (link, index) {
      var active = !!navSections[index] && navSections[index].id === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function updateActiveNav() {
    navRaf = 0;
    if (navClickLock) return;
    var current = null;
    for (var i = 0; i < navSections.length; i++) {
      if (!navSections[i]) continue;
      if (navSections[i].getBoundingClientRect().top <= window.innerHeight * 0.4) {
        current = navSections[i];
      }
    }
    var doc = document.documentElement;
    var canScroll = doc.scrollHeight > window.innerHeight + 4;
    if (canScroll && window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      current = navSections[navSections.length - 1];
    }
    if (!current) current = navSections[0];
    if (current) setActiveNav(current.id);
  }

  function queueActiveNav() {
    if (navRaf || navClickLock) return;
    navRaf = window.requestAnimationFrame(updateActiveNav);
  }

  function releaseNavClick() {
    if (!navClickLock) return;
    navClickLock = false;
    clearTimeout(navClickTimer);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var id = link.getAttribute('href').slice(1);
      if (!document.getElementById(id)) return;
      // Keep the clicked link active while the page smooth-scrolls to it.
      setActiveNav(id);
      navClickLock = true;
      clearTimeout(navClickTimer);
      navClickTimer = setTimeout(releaseNavClick, 900);
    });
  });

  if (navLinks.length) {
    window.addEventListener('scroll', queueActiveNav, { passive: true });
    window.addEventListener('resize', queueActiveNav);
    document.addEventListener('scrollend', releaseNavClick);
  }

  // ------------------------------------------------------------------
  // Brand link: back to top without touching the URL hash
  // ------------------------------------------------------------------
  var brand = document.querySelector('.brand');
  if (brand) {
    brand.addEventListener('click', function (ev) {
      ev.preventDefault();
      var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  loadCustomWords();
  updateDirectionUI();
  rebuildChips();
  render();

  // If the backend was still loading when the page painted, re-render once the
  // remote rows arrive so the translator includes shared words.
  if (DB && DB.isConfigured && DB.isConfigured()) {
    DB.load().then(function () {
      if (DB.getStatus().source === 'supabase') {
        resetOverrides();
        rebuildChips();
        render();
      }
    });
  }

  applyWordFromQuery();
  updateActiveNav();

  // If the backend was still loading when the page painted, re-render once the
  // remote rows arrive so the translator includes shared words. A word handed
  // over by the admin page (?q=) must not be overwritten by that refresh.
  if (DB && DB.isConfigured && DB.isConfigured()) {
    DB.load().then(function () {
      if (DB.getStatus().source !== 'supabase') return;
      if (applyWordFromQuery() !== null) return;
      resetOverrides();
      rebuildChips();
      render();
    });
  }

  // Debug / test hook (harmless in production).
  window.SingKhmerApp = {
    state: state,
    render: render,
    cycleWord: cycleWord,
    reloadCustomWords: loadCustomWords,
    setInput: function (text) { input.value = text; resetOverrides(); updateChips(); render(); }
  };
})();
