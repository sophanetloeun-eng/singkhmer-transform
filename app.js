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
  var pasteBtn = document.getElementById('pasteBtn');
  var clearBtn = document.getElementById('clearBtn');
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  var charCount = document.getElementById('charCount');
  var wordCount = document.getElementById('wordCount');
  var chipsEl = document.getElementById('chips');
  var toast = document.getElementById('toast');
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
  var languageBtns = Array.prototype.slice.call(document.querySelectorAll('.language-btn'));
  var descriptionMeta = document.querySelector('meta[name="description"]');

  var EXAMPLES = [
    'សួស្តីបង! មានសុខភាពល្អទេ?',
    'ខ្ញុំចង់ទៅសាលារៀននៅថ្ងៃនេះ។',
    'ស្រលាញ់អូនណាស់! ជួបគ្នាថ្ងៃស្អែក',
    'អរគុណបងច្រើនសម្រាប់ជំនួយ',
    'កុំភ្លេចញ៉ាំបាយណា!'
  ];

  var TEXT = {
    km: {
      pageTitle: 'ស៊ីងខ្មែរ — បម្លែងអក្សរខ្មែរ ↔ ស៊ីងខ្មែរ',
      description: 'បម្លែងអក្សរខ្មែរ និងស៊ីងខ្មែរ (Sing Khmer) ទៅវិញទៅមកភ្លាមៗ ក្នុងឧបករណ៍របស់អ្នក។',
      brandAria: 'ស៊ីងខ្មែរ — ទំព័រដើម',
      navLabel: 'ការរុករកសំខាន់',
      navHome: 'ទំព័រដើម',
      navConvert: 'បម្លែង',
      navAbout: 'អំពី',
      languageLabel: 'ភាសា',
      brandName: 'ស៊ីងខ្មែរ',
      privacy: 'ដំណើរការក្នុងឧបករណ៍ · មិនបញ្ជូនទិន្នន័យ',
      tagKhmer: 'ខ្មែរ',
      tagSing: 'ស៊ីងខ្មែរ',
      instant: 'បម្លែងភ្លាមៗ',
      heroHeading1: 'វាយអក្សរខ្មែរ',
      heroHeading2: 'ចេញជា',
      heroHeadingHighlight: 'ស៊ីងខ្មែរ',
      heroDescription: 'បម្លែងអក្សរខ្មែរទៅជាស៊ីងខ្មែរ ដែលគេប្រើសរសេរក្នុងឆាតរៀងរាល់ថ្ងៃ។ វាយរួច បានលទ្ធផលភ្លាម — ងាយអាន ត្រឹមត្រូវ ហើយអក្សររបស់អ្នកមិនចេញក្រៅឧបករណ៍ឡើយ។',
      sampleKhmer: 'អក្សរខ្មែរ',
      sampleSing: 'ស៊ីងខ្មែរ',
      benchForward: 'ផ្ទាំងបម្លែងអក្សរខ្មែរ ទៅជាស៊ីងខ្មែរ',
      benchReverse: 'ផ្ទាំងបម្លែងស៊ីងខ្មែរ ទៅជាអក្សរខ្មែរ',
      switchDirection: 'ប្តូរទិស',
      switchToReverse: 'ប្តូរទៅបម្លែងស៊ីងខ្មែរទៅជាអក្សរខ្មែរ',
      switchToForward: 'ប្តូរទៅបម្លែងអក្សរខ្មែរទៅជាស៊ីងខ្មែរ',
      inputKhmer: 'អក្សរខ្មែរ',
      inputSing: 'ស៊ីងខ្មែរ',
      placeholderKhmer: 'វាយ ឬបិទភ្ជាប់អក្សរខ្មែរនៅទីនេះ…',
      placeholderSing: 'វាយ ឬបិទភ្ជាប់ស៊ីងខ្មែរនៅទីនេះ…',
      paste: 'បិទភ្ជាប់',
      clear: 'លុបអស់',
      inputForwardHint: 'បម្លែងភ្លាមៗ ពេលអ្នកវាយ',
      inputReverseHint: 'ពាក្យក្នុងវចនានុក្រមនឹងត្រូវបម្លែងភ្លាមៗ',
      modeGroupLabel: 'របៀបសរសេរស៊ីងខ្មែរ',
      modeReadable: 'អានងាយ',
      modeReadableTitle: 'សរសេរពេញៗ ងាយអាន',
      modeShort: 'ខ្លីលឿន',
      modeShortTitle: 'សរសេរខ្លីៗ ដូចពេលឆាត',
      emptyForwardTitle: 'លទ្ធផលស៊ីងខ្មែរ នឹងបង្ហាញនៅទីនេះ',
      emptyReverseTitle: 'លទ្ធផលអក្សរខ្មែរ នឹងបង្ហាញនៅទីនេះ',
      emptyForwardDescription: 'សរសេរអក្សរខ្មែរនៅខាងឆ្វេង រួចមើលវាក្លាយជាស៊ីងខ្មែរភ្លាមៗ។',
      emptyReverseDescription: 'សរសេរស៊ីងខ្មែរនៅខាងឆ្វេង ដើម្បីបម្លែងទៅជាអក្សរខ្មែរ។',
      outputHintForward: 'ចុចលើពាក្យ ដើម្បីប្តូរ',
      outputHintReverse: 'ពាក្យមិនស្គាល់នៅដដែល',
      hintLong: 'របៀបសរសេរ',
      copy: 'ចម្លង',
      copied: 'បានចម្លង',
      examples: 'ឧទាហរណ៍',
      exampleTitle: 'ចុចដើម្បីសាកមើលឧទាហរណ៍នេះ',
      aboutLabel: 'អំពីការប្រើប្រាស់',
      note1Title: 'វចនានុក្រមជាង ៩ពាន់ពាក្យ',
      note1Text: 'ពាក្យខ្មែរទូទៅ ត្រូវបានផ្គូផ្គងជាមួយការសរសេរស៊ីងខ្មែរដែលគេប្រើច្រើនជាងគេ។ ពាក្យណាគ្មានក្នុងបញ្ជី ត្រូវបានសរសេរតាមក្បួនបញ្ចេញសំឡេង។',
      note2Title: 'ចុចលើពាក្យ ដើម្បីប្តូរ',
      note2Text: 'ពាក្យខ្មែរខ្លះមានរបៀបសរសេរច្រើន។ ចុចលើពាក្យក្នុងប្រអប់លទ្ធផល ដើម្បីប្តូរទៅរបៀបមួយផ្សេង ដែលអ្នកចូលចិត្តជាង។',
      note3Title: 'ធ្វើការក្នុងឧបករណ៍របស់អ្នក',
      note3Text: 'គ្មានអ្វីត្រូវបញ្ជូនទៅម៉ាស៊ីនមេទេ។ អ្នកអាចប្រើបានទោះគ្មានអ៊ីនធឺណិត ហើយអក្សររបស់អ្នកមិនចេញពីឧបករណ៍ឡើយ។',
      footerBrand: 'ស៊ីងខ្មែរ — បង្កើតសម្រាប់អ្នកសរសេរខ្មែរ',
      footerSources: 'ទិន្នន័យ៖ Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' តួអក្សរ',
      words: ' ពាក្យ',
      matched: ' ផ្គូផ្គង',
      unmatched: ' មិនទាន់ផ្គូផ្គង',
      ruleBased: ' តាមក្បួន',
      unknownWord: 'ពាក្យក្រៅបញ្ជី សរសេរតាមក្បួនបញ្ចេញសំឡេង',
      cycleWord: 'ចុចដើម្បីប្តូរ',
      pasteUnavailable: 'មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមចុចក្នុងប្រអប់ ហើយបិទភ្ជាប់ដោយដៃ',
      pasteFailed: 'មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមបិទភ្ជាប់ដោយដៃ',
      pasteChanged: 'អត្ថបទបានផ្លាស់ប្តូរ — សូមចុចបិទភ្ជាប់ម្តងទៀត',
      clipboardEmpty: 'ក្តារតម្បៀតខ្លីទទេ',
      pasteSuccess: 'បានបិទភ្ជាប់ពីក្តារតម្បៀតខ្លី',
      pasteDenied: 'មិនអាចអានក្តារតម្បៀតខ្លីបានទេ — សូមអនុញ្ញាតការចូលប្រើ ឬបិទភ្ជាប់ដោយដៃ',
      copyFailed: 'មិនអាចចម្លងដោយស្វ័យប្រវត្តិទេ — សូមជ្រើសរើសអក្សរ ហើយចម្លងដោយដៃ',
      copySuccess: 'បានចម្លងទៅក្តារតម្បៀតខ្លី'
    },
    en: {
      pageTitle: 'Sing Khmer — Khmer ↔ Sing Khmer',
      description: 'Convert Khmer script and Sing Khmer back and forth instantly on your device.',
      brandAria: 'Sing Khmer — Home',
      navLabel: 'Main navigation',
      navHome: 'Home',
      navConvert: 'Converter',
      navAbout: 'About',
      languageLabel: 'Language',
      brandName: 'Sing Khmer',
      privacy: 'Runs on your device · No data sent',
      tagKhmer: 'Khmer',
      tagSing: 'Sing Khmer',
      instant: 'Instant conversion',
      heroHeading1: 'Type in Khmer',
      heroHeading2: 'Get\u00a0',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'Convert Khmer script into the Sing Khmer spelling used in everyday chats. Type and get an instant result — easy to read, accurate, and kept on your device.',
      sampleKhmer: 'Khmer script',
      sampleSing: 'Sing Khmer',
      benchForward: 'Khmer to Sing Khmer converter',
      benchReverse: 'Sing Khmer to Khmer converter',
      switchDirection: 'Switch direction',
      switchToReverse: 'Switch to Sing Khmer to Khmer',
      switchToForward: 'Switch to Khmer to Sing Khmer',
      inputKhmer: 'Khmer script',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'Type or paste Khmer text here…',
      placeholderSing: 'Type or paste Sing Khmer here…',
      paste: 'Paste',
      clear: 'Clear',
      inputForwardHint: 'Converts as you type',
      inputReverseHint: 'Dictionary matches convert as you type',
      modeGroupLabel: 'Sing Khmer spelling style',
      modeReadable: 'Readable',
      modeReadableTitle: 'Use full, easy-to-read spellings',
      modeShort: 'Chat short',
      modeShortTitle: 'Use short, chat-style spellings',
      emptyForwardTitle: 'Your Sing Khmer result appears here',
      emptyReverseTitle: 'Your Khmer result appears here',
      emptyForwardDescription: 'Type Khmer script on the left to see it converted instantly.',
      emptyReverseDescription: 'Type Sing Khmer on the left to convert it to Khmer script.',
      outputHintForward: 'Click a word to change its spelling',
      outputHintReverse: 'Unknown words stay unchanged',
      hintLong: '',
      copy: 'Copy',
      copied: 'Copied',
      examples: 'Examples',
      exampleTitle: 'Click to try this example',
      aboutLabel: 'About this app',
      note1Title: '9,000+ word dictionary',
      note1Text: 'Common Khmer words are matched to commonly used Sing Khmer spellings. Words not in the dictionary are transliterated using pronunciation rules.',
      note2Title: 'Click a word to change its spelling',
      note2Text: 'Some Khmer words have multiple spellings. Click a word in the result to cycle through the alternatives.',
      note3Title: 'Runs on your device',
      note3Text: 'Nothing is sent to a server. The app works offline, and your text stays on your device.',
      footerBrand: 'Sing Khmer — made for Khmer writers',
      footerSources: 'Data: Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' characters',
      words: ' words',
      matched: ' matched',
      unmatched: ' unmatched',
      ruleBased: ' rule-based',
      unknownWord: 'Not in dictionary; transliterated by pronunciation rules',
      cycleWord: 'Click to cycle',
      pasteUnavailable: 'Clipboard access is unavailable — focus the text box and paste manually',
      pasteFailed: 'Could not read the clipboard — paste manually',
      pasteChanged: 'The text changed — click Paste again',
      clipboardEmpty: 'The clipboard is empty',
      pasteSuccess: 'Pasted from clipboard',
      pasteDenied: 'Clipboard access was denied — allow access or paste manually',
      copyFailed: 'Could not copy automatically — select the text and copy it manually',
      copySuccess: 'Copied to clipboard'
    }
  };

  var state = {
    direction: 'forward',
    language: 'km',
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

  function t(key) {
    return TEXT[state.language][key];
  }

  function formatCount(value) {
    return state.language === 'km' ? toKhmerDigits(value) : String(value);
  }

  function applyLanguage() {
    document.documentElement.lang = state.language;
    document.title = t('pageTitle');
    descriptionMeta.setAttribute('content', t('description'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'), function (el) {
      el.title = t(el.getAttribute('data-i18n-title'));
    });
    languageBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-language') === state.language;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    copyLabel.textContent = copyBtn.classList.contains('is-copied') ? t('copied') : t('copy');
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
    if (w.unknown) text += '  ·  ' + t('unknownWord');
    if (w.choices.length > 1) {
      text += '  ·  ' + t('cycleWord') + ' (' + formatCount(pos + 1) + '/' + formatCount(w.choices.length) + ')';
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
      output.appendChild(frag);
    }
    output.lang = reverse ? 'km' : 'en';

    var hasOutput = res.output.length > 0;
    output.hidden = !hasOutput;
    outEmpty.hidden = hasOutput;
    outStage.scrollTop = scrollTop;

    // Meta
    charCount.textContent = formatCount(res.stats.inputChars) + t('characters');
    if (res.stats.words > 0 || (reverse && res.stats.unknown > 0)) {
      var wc = formatCount(res.stats.words) + (reverse ? t('matched') : t('words'));
      if (res.stats.unknown > 0) {
        wc += ' · ' + formatCount(res.stats.unknown) + (reverse ? t('unmatched') : t('ruleBased'));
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
    bench.setAttribute('aria-label', t(reverse ? 'benchReverse' : 'benchForward'));
    input.lang = reverse ? 'en' : 'km';
    input.name = reverse ? 'sing-khmer' : 'khmer';
    input.placeholder = t(reverse ? 'placeholderSing' : 'placeholderKhmer');
    inputLabelText.textContent = t(reverse ? 'inputSing' : 'inputKhmer');
    outputLabelText.textContent = t(reverse ? 'inputKhmer' : 'inputSing');
    inputHint.textContent = t(reverse ? 'inputReverseHint' : 'inputForwardHint');
    emptyTitle.textContent = t(reverse ? 'emptyReverseTitle' : 'emptyForwardTitle');
    emptyDescription.textContent = t(reverse ? 'emptyReverseDescription' : 'emptyForwardDescription');
    outputHintText.textContent = t(reverse ? 'outputHintReverse' : 'outputHintForward');
    hintLong.textContent = t('hintLong');
    hintLong.hidden = reverse;
    directionBtn.setAttribute('aria-label', t(reverse ? 'switchToForward' : 'switchToReverse'));
    modeSwitch.setAttribute('aria-label', t('modeGroupLabel'));
    modeSwitch.hidden = reverse;
  }

  languageBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var language = btn.getAttribute('data-language');
      if (language !== 'km' && language !== 'en') return;
      if (language === state.language) return;
      state.language = language;
      applyLanguage();
      updateDirectionUI();
      rebuildChips();
      render();
      haptic('select');
    });
  });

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
      showToast(t('pasteUnavailable'));
      return;
    }

    var previousValue = input.value;
    var read;
    try {
      read = clipboard.readText();
    } catch (error) {
      input.focus();
      showToast(t('pasteFailed'));
      return;
    }

    read.then(function (text) {
      if (input.value !== previousValue) {
        input.focus();
        showToast(t('pasteChanged'));
        return;
      }
      if (!text) {
        input.focus();
        showToast(t('clipboardEmpty'));
        return;
      }

      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      haptic('select');
      showToast(t('pasteSuccess'));
    }, function () {
      input.focus();
      showToast(t('pasteDenied'));
    });
  }

  pasteBtn.addEventListener('click', pasteInput);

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
      chip.title = t('exampleTitle');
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
        showToast(t('copyFailed'));
        return;
      }
      haptic('notify', 'success');
      copyBtn.classList.add('is-copied');
      copyLabel.textContent = t('copied');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyBtn.classList.remove('is-copied');
        copyLabel.textContent = t('copy');
      }, 1900);
      showToast(t('copySuccess'));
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
  input.value = '';
  applyLanguage();
  updateDirectionUI();
  rebuildChips();
  render();

  // Debug / test hook (harmless in production).
  window.SingKhmerApp = {
    state: state,
    render: render,
    cycleWord: cycleWord,
    setInput: function (text) { input.value = text; resetOverrides(); updateChips(); render(); }
  };
})();
