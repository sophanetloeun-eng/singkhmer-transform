/* app.js — UI glue for ស៊ីងខ្មែរ (Khmer script → Sing Khmer) */
(function () {
  'use strict';

  var E = window.SingKhmerEngine;
  if (!E) return;

  var input = document.getElementById('input');
  var output = document.getElementById('output');
  var outEmpty = document.getElementById('outEmpty');
  var outStage = document.getElementById('outStage');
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
    if (w.unknown) text = w.kh + '  →  ' + w.out + '  ·  ពាក្យក្រៅបញ្ជី សរសេរតាមក្បួនបញ្ចេញសំឡេង';
    if (w.choices.length > 1) {
      text += '  ·  ចុចដើម្បីប្តូរ (' + toKhmerDigits(pos + 1) + '/' + toKhmerDigits(w.choices.length) + ')';
    }
    return text;
  }

  function render() {
    var overrides = state.overrides[state.mode];
    var res = E.convert(input.value, { mode: state.mode, overrides: overrides });
    state.last = res;

    var scrollTop = outStage.scrollTop;
    var frag = document.createDocumentFragment();

    res.parts.forEach(function (p) {
      if (p.t === 'word') {
        var w = res.words[p.i];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'out-word' +
          (w.overridden ? ' is-alt' : '') +
          (w.unknown ? ' is-guess' : '') +
          (w.choices.length <= 1 && !w.unknown ? ' is-single' : '');
        btn.setAttribute('data-w', String(p.i));
        btn.textContent = p.s;
        btn.title = wordTitle(w);
        btn.setAttribute('aria-label', wordTitle(w));
        frag.appendChild(btn);
      } else {
        frag.appendChild(document.createTextNode(p.s));
      }
    });

    output.textContent = '';
    output.appendChild(frag);

    var hasOutput = res.output.length > 0;
    output.hidden = !hasOutput;
    outEmpty.hidden = hasOutput;
    outStage.scrollTop = scrollTop;

    // Meta
    charCount.textContent = toKhmerDigits(res.stats.inputChars) + ' តួអក្សរ';
    if (res.stats.words > 0) {
      var wc = toKhmerDigits(res.stats.words) + ' ពាក្យ';
      if (res.stats.unknown > 0) wc += ' · ' + toKhmerDigits(res.stats.unknown) + ' តាមក្បួន';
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

  // ------------------------------------------------------------------
  // Example chips
  // ------------------------------------------------------------------
  function updateChips() {
    var current = input.value.trim();
    Array.prototype.forEach.call(chipsEl.children, function (chip) {
      chip.classList.toggle('is-active', chip.textContent === current);
    });
  }

  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = example;
    chip.title = 'ចុចដើម្បីសាកមើលឧទាហរណ៍នេះ';
    chip.addEventListener('click', function () {
      input.value = example;
      resetOverrides();
      updateChips();
      haptic('select');
      render();
    });
    chipsEl.appendChild(chip);
  });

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
  // Brand link: back to top without touching the URL hash
  // ------------------------------------------------------------------
  var brand = document.querySelector('.brand');
  if (brand) {
    brand.addEventListener('click', function (ev) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  input.value = EXAMPLES[0];
  updateChips();
  render();

  // Debug / test hook (harmless in production).
  window.SingKhmerApp = {
    state: state,
    render: render,
    cycleWord: cycleWord,
    setInput: function (text) { input.value = text; resetOverrides(); updateChips(); render(); }
  };
})();
