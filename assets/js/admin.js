/* admin.js — វចនានុក្រមផ្ទាល់ខ្លួន (admin page for custom words) */
(function () {
  'use strict';

  // ==================================================================
  // Admin passcode — change this value to your own passcode.
  // NOTE: This is a static offline app, so the passcode lives in this
  // file. It keeps casual visitors out of the admin page, but it is
  // not real server-side security.
  // ==================================================================
  var ADMIN_PASSCODE = '1234';

  var STORAGE_KEY = 'singkhmer.customWords.v1';
  var SESSION_KEY = 'singkhmer.adminUnlocked.v1';
  var DB = window.SingKhmerDB;

  var STATUS_LABELS = {
    supabase: 'Connected to Supabase',
    local: 'Saved on this device only'
  };

  var E = window.SingKhmerEngine;
  if (!E) return;

  var gate = document.getElementById('adminGate');
  var gateForm = document.getElementById('adminGateForm');
  var gatePasscode = document.getElementById('adminPasscode');
  var gateError = document.getElementById('adminGateError');
  var adminApp = document.getElementById('adminApp');
  var lockBtn = document.getElementById('adminLockBtn');

  var wordForm = document.getElementById('wordForm');
  var wordFormTitle = document.getElementById('wordFormTitle');
  var wordKhmer = document.getElementById('wordKhmer');
  var wordReadable = document.getElementById('wordReadable');
  var wordShort = document.getElementById('wordShort');
  var wordSuggest = document.getElementById('wordSuggest');
  var wordNote = document.getElementById('wordNote');
  var wordPreview = document.getElementById('wordPreview');
  var wordError = document.getElementById('wordError');
  var wordList = document.getElementById('wordList');
  var wordListEmpty = document.getElementById('wordListEmpty');
  var wordListCount = document.getElementById('wordListCount');
  var wordClearAll = document.getElementById('wordClearAll');
  var toast = document.getElementById('toast');

  var DIALOG_ERRORS = {
    'empty-word': 'សូមវាយអក្សរខ្មែរជាមុនសិន',
    'invalid-word': 'អក្សរខ្មែរត្រូវជាពាក្យតែមួយ ដោយគ្មានចន្លោះ ឬសញ្ញាផ្សេងៗ',
    'empty-readable': 'សូមវាយរបៀបសរសេរជាស៊ីងខ្មែរ',
    'invalid-readable': 'ស៊ីងខ្មែរអានងាយ ត្រូវជាអក្សរឡាតាំង (a–z) ប៉ុណ្ណោះ',
    'invalid-short': 'ស៊ីងខ្មែរខ្លីលឿន ត្រូវជាអក្សរឡាតាំង (a–z) ប៉ុណ្ណោះ'
  };
  var EMPTY_PREVIEW_TEXT = 'មើលជាមុន៖ វាយអក្សរខ្មែរ និងស៊ីងខ្មែរខាងលើ';
  var FORM_TITLE = 'បន្ថែមពាក្យថ្មី';
  var dialogSuggestion = null;
  var clearArmTimer = 0;
  var toastTimer = 0;
  var gateShakeTimer = 0;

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

  // ------------------------------------------------------------------
  // Storage (Supabase when configured, localStorage otherwise)
  // ------------------------------------------------------------------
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

  // Connection pill shown under the form. Reads the shared data layer so the
  // admin page can never claim "saved" when the write went to the browser only.
  var connectionNote = document.getElementById('dbStatus');

  function renderConnectionNote() {
    if (!connectionNote) return;
    var status = DB && DB.getStatus ? DB.getStatus() : { source: 'local' };
    connectionNote.textContent = STATUS_LABELS[status.source] || STATUS_LABELS.local;
    connectionNote.classList.toggle('is-offline', status.source !== 'supabase');
  }

  function refresh() {
    loadCustomWords();
    renderWordList();
    updateDialogUI();
    renderConnectionNote();
  }

  // ------------------------------------------------------------------
  // Passcode gate
  // ------------------------------------------------------------------
  function isUnlocked() {
    try {
      return window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (error) {
      return false;
    }
  }

  function setUnlocked(on) {
    try {
      if (on) window.sessionStorage.setItem(SESSION_KEY, '1');
      else window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      // Session storage unavailable: the page still works until reload.
    }
  }

  function clearGateError() {
    gateError.hidden = true;
    gateError.textContent = '';
  }

  function showGateError(message) {
    gateError.textContent = message;
    gateError.hidden = false;
    gateForm.classList.remove('is-shake');
    void gateForm.offsetWidth;
    gateForm.classList.add('is-shake');
    clearTimeout(gateShakeTimer);
    gateShakeTimer = setTimeout(function () {
      gateForm.classList.remove('is-shake');
    }, 420);
  }

  function showGate() {
    adminApp.hidden = true;
    gate.hidden = false;
    lockBtn.hidden = true;
    resetWordForm();
    clearGateError();
    gatePasscode.value = '';
    gatePasscode.focus();
  }

  function showApp() {
    gate.hidden = true;
    adminApp.hidden = false;
    lockBtn.hidden = false;
    renderWordList();
    updateDialogUI();
    wordKhmer.focus();
  }

  gateForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var entered = gatePasscode.value.trim();
    if (ADMIN_PASSCODE && entered === ADMIN_PASSCODE) {
      setUnlocked(true);
      clearGateError();
      gatePasscode.value = '';
      showApp();
      showToast('បានចូល — អ្នកអាចបន្ថែមពាក្យបានហើយ');
      return;
    }
    showGateError('លេខសម្ងាត់មិនត្រឹមត្រូវទេ — សូមសាកម្តងទៀត');
    gatePasscode.select();
    gatePasscode.focus();
  });

  gatePasscode.addEventListener('input', clearGateError);

  lockBtn.addEventListener('click', function () {
    setUnlocked(false);
    showGate();
    showToast('បានចាកចេញពីតំបន់អ្នកគ្រប់គ្រង');
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || !isUnlocked()) return;
    setUnlocked(false);
    showGate();
  });

  // ------------------------------------------------------------------
  // Word form
  // ------------------------------------------------------------------
  function clearWordError() {
    wordError.hidden = true;
    wordError.textContent = '';
  }

  function showWordError(message) {
    wordError.textContent = message;
    wordError.hidden = false;
  }

  function renderWordPreview(kh, readable, shortForm) {
    wordPreview.textContent = '';
    if (!kh && !readable) {
      wordPreview.classList.add('is-empty');
      wordPreview.textContent = EMPTY_PREVIEW_TEXT;
      return;
    }
    wordPreview.classList.remove('is-empty');
    if (kh) {
      var khSpan = document.createElement('span');
      khSpan.className = 'wd-preview-kh';
      khSpan.lang = 'km';
      khSpan.textContent = kh;
      wordPreview.appendChild(khSpan);
    }
    if (kh && readable) {
      var arrow = document.createElement('span');
      arrow.className = 'wd-preview-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      wordPreview.appendChild(arrow);
    }
    if (readable) {
      var sing = document.createElement('span');
      sing.className = 'wd-preview-sing';
      sing.lang = 'en';
      sing.textContent = readable;
      wordPreview.appendChild(sing);
      if (shortForm && shortForm !== readable) {
        var shortEl = document.createElement('span');
        shortEl.className = 'wd-preview-short';
        shortEl.textContent = 'ខ្លី៖ ' + shortForm;
        wordPreview.appendChild(shortEl);
      }
    }
  }

  function updateDialogUI() {
    var kh = E.normalize(wordKhmer.value).trim();
    var readable = wordReadable.value.trim().replace(/\s+/g, ' ');
    var shortForm = wordShort.value.trim().replace(/\s+/g, ' ');
    var entry = kh ? E.lookup(kh) : null;
    var custom = !!(entry && entry.custom);
    var builtin = kh ? E.isBuiltin(kh) : false;

    wordFormTitle.textContent = custom ? 'កែពាក្យ' : FORM_TITLE;

    // Info note: already in the personal list, or overriding a built-in word.
    wordNote.hidden = true;
    wordNote.classList.remove('is-override');
    if (kh && custom) {
      wordNote.hidden = false;
      wordNote.textContent = '«' + kh + '» មានក្នុងបញ្ជីរបស់អ្នករួចហើយ។ រក្សាទុកនឹងកែប្រែពាក្យនេះ។';
    } else if (kh && builtin && entry) {
      wordNote.hidden = false;
      wordNote.classList.add('is-override');
      wordNote.textContent = '«' + kh + '» មានក្នុងវចនានុក្រមរួចហើយ (' +
        entry.readable + (entry.short !== entry.readable ? ' · ' + entry.short : '') +
        ')។ រក្សាទុកនឹងជំនួសដោយរបៀបសរសេររបស់អ្នក។';
    }

    // Suggestion: built-in / personal spelling, otherwise the rule romanizer.
    dialogSuggestion = null;
    if (kh && /^[\u1780-\u17d3\u17dc\u17dd]+$/.test(kh)) {
      if (entry && (custom || builtin)) {
        dialogSuggestion = { readable: entry.readable, short: entry.short, fromDictionary: true };
      } else {
        var ruled = E.ruleRomanize(kh, 1);
        if (ruled.length) dialogSuggestion = { readable: ruled[0], short: ruled[0], fromDictionary: false };
      }
    }
    var showSuggest = false;
    if (dialogSuggestion) {
      var s = dialogSuggestion;
      var needsReadable = readable !== s.readable;
      var needsShort = s.short && s.short !== s.readable && shortForm !== s.short;
      showSuggest = needsReadable || (readable === s.readable && needsShort);
    }
    if (showSuggest) {
      var s2 = dialogSuggestion;
      wordSuggest.hidden = false;
      wordSuggest.textContent = (s2.fromDictionary ? 'ប្រើរបៀបសរសេរនេះ៖ ' : 'សំណើតាមក្បួន៖ ') +
        s2.readable + (s2.short && s2.short !== s2.readable ? ' · ' + s2.short : '');
    } else {
      wordSuggest.hidden = true;
    }

    renderWordPreview(kh, readable, shortForm);
  }

  function resetWordForm() {
    wordForm.reset();
    clearWordError();
    wordNote.hidden = true;
    wordNote.classList.remove('is-override');
    wordSuggest.hidden = true;
    dialogSuggestion = null;
    wordFormTitle.textContent = FORM_TITLE;
    wordPreview.classList.add('is-empty');
    wordPreview.textContent = EMPTY_PREVIEW_TEXT;
  }

  // ------------------------------------------------------------------
  // Saved-words list
  // ------------------------------------------------------------------
  function disarmClearAll() {
    clearTimeout(clearArmTimer);
    wordClearAll.classList.remove('is-armed');
    wordClearAll.textContent = 'លុបទាំងអស់';
  }

  function makeListButton(label, action, extraClass) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wd-mini' + (extraClass ? ' ' + extraClass : '');
    btn.setAttribute('data-action', action);
    btn.textContent = label;
    return btn;
  }

  // Opens the translator page with this word already in the input box.
  function tryCustomWord(item) {
    window.location.href = 'index.html?q=' + encodeURIComponent(item.kh);
  }

  function renderWordList() {
    var words = E.listWords();
    wordList.textContent = '';
    wordListEmpty.hidden = words.length > 0;
    wordClearAll.hidden = words.length === 0;
    wordListCount.textContent = words.length
      ? '· ' + toKhmerDigits(words.length) + ' ពាក្យ'
      : '';
    disarmClearAll();

    words.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'wd-item';

      var main = document.createElement('div');
      main.className = 'wd-item-main';
      var khEl = document.createElement('span');
      khEl.className = 'wd-item-kh';
      khEl.lang = 'km';
      khEl.textContent = item.kh;
      var singEl = document.createElement('span');
      singEl.className = 'wd-item-sing';
      singEl.lang = 'en';
      singEl.textContent = item.readable;
      if (item.short !== item.readable) {
        var shortEl = document.createElement('em');
        shortEl.textContent = ' · ' + item.short;
        singEl.appendChild(shortEl);
      }
      main.appendChild(khEl);
      main.appendChild(singEl);

      var actions = document.createElement('div');
      actions.className = 'wd-item-actions';

      var tryBtn = makeListButton('សាក', 'try');
      tryBtn.title = 'បើកពាក្យនេះក្នុងកម្មវិធីបម្លែង';
      tryBtn.addEventListener('click', function () { tryCustomWord(item); });

      var editBtn = makeListButton('កែ', 'edit');
      editBtn.title = 'កែរបៀបសរសេរពាក្យនេះ';
      editBtn.addEventListener('click', function () {
        resetWordForm();
        wordKhmer.value = item.kh;
        wordReadable.value = item.readable;
        wordShort.value = item.short !== item.readable ? item.short : '';
        updateDialogUI();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        wordReadable.focus();
        wordReadable.select();
      });

      var delBtn = makeListButton('លុប', 'delete', 'wd-mini-danger');
      delBtn.title = 'លុបពាក្យនេះចេញពីបញ្ជី';
      delBtn.addEventListener('click', function () {
        if (!E.removeWord(item.kh)) return;
        DB.remove(item.kh).then(function (result) {
          refresh();
          showToast(result.ok
            ? 'បានលុប «' + item.kh + '» ចេញពីបញ្ជី'
            : 'បានលុប «' + item.kh + '» នៅក្នុងកម្មវិធីនេះ — រាប់អានសម្រាប់បញ្ជាក់');
        });
      });

      actions.appendChild(tryBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      li.appendChild(main);
      li.appendChild(actions);
      wordList.appendChild(li);
    });
  }

  wordSuggest.addEventListener('click', function () {
    if (!dialogSuggestion) return;
    wordReadable.value = dialogSuggestion.readable;
    wordShort.value = dialogSuggestion.short && dialogSuggestion.short !== dialogSuggestion.readable
      ? dialogSuggestion.short
      : '';
    clearWordError();
    updateDialogUI();
    wordReadable.focus();
  });

  wordForm.addEventListener('input', function () {
    clearWordError();
    updateDialogUI();
  });

  wordForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var result = E.addWord(wordKhmer.value, {
      readable: wordReadable.value,
      short: wordShort.value
    });
    if (!result.ok) {
      var field = result.error === 'empty-word' || result.error === 'invalid-word'
        ? wordKhmer
        : result.error === 'invalid-short' ? wordShort : wordReadable;
      showWordError(DIALOG_ERRORS[result.error] || 'សូមពិនិត្យពាក្យម្តងទៀត');
      field.focus();
      return;
    }
    DB.upsert({ kh: wordKhmer.value, readable: wordReadable.value, short: wordShort.value })
      .then(function (result) {
        if (!result.ok) {
          showWordError(DIALOG_ERRORS[result.error] || 'សូមពិនិត្យពាក្យម្តងទៀត');
          return;
        }
        refresh();
        var kh = result.entry.kh;
        resetWordForm();
        showToast(result.source === 'supabase'
          ? (result.updated
              ? 'បានកែ «' + kh + '» រួចរាល់ — បានផ្ទុកក្នុង Supabase'
              : 'បានបន្ថែម «' + kh + '» ទៅវចនានុក្រម — បានផ្ទុកក្នុង Supabase')
          : 'បានបន្ថែម «' + kh + '» សម្រាប់កម្មវិធីនេះ — មិនអាចទាក់ទង Supabase បាន');
        wordKhmer.focus();
      });
  });

  wordClearAll.addEventListener('click', function () {
    if (!wordClearAll.classList.contains('is-armed')) {
      wordClearAll.classList.add('is-armed');
      wordClearAll.textContent = 'ចុចម្តងទៀត ដើម្បីលុបទាំងអស់';
      clearTimeout(clearArmTimer);
      clearArmTimer = setTimeout(disarmClearAll, 3500);
      return;
    }
    DB.clear().then(function (result) {
      refresh();
      showToast(result.ok
        ? 'បានលុបពាក្យផ្ទាល់ខ្លួនទាំងអស់'
        : 'បានលុបនៅក្នុងកម្មវិធីនេះ — មិនអាចលុបនៅ Supabase បាន');
    });
  });

  // Keep other open admin tabs in sync.
  window.addEventListener('storage', function (ev) {
    if (ev.key !== null && ev.key !== STORAGE_KEY) return;
    refresh();
  });

  // Refresh the connection pill and the list when the backend comes back.
  window.addEventListener('online', refresh);
  window.addEventListener('focus', function () {
    if (DB && DB.isConfigured && DB.isConfigured()) {
      DB.load().then(function () { refresh(); });
    }
  });

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  loadCustomWords();
  renderConnectionNote();
  if (isUnlocked()) showApp();
  else showGate();

  // Debug / test hook (harmless in production).
  window.SingKhmerAdmin = {
    isUnlocked: isUnlocked,
    reload: loadCustomWords,
    lock: function () {
      setUnlocked(false);
      showGate();
    }
  };
})();
