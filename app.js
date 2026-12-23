/* app.js — UI glue for ស៊ីងខ្មែរ (Khmer script ↔ Sing Khmer) */
(function () {
  'use strict';

  var E = window.SingKhmerEngine;
  if (!E) return;
  var TRANSLATION_LANGUAGES = window.SingKhmerTranslationLanguages;
  if (!Array.isArray(TRANSLATION_LANGUAGES)) {
    throw new Error('Translation language catalog is missing.');
  }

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
  var toolBtns = Array.prototype.slice.call(document.querySelectorAll('.tool-btn'));
  var translationControls = document.getElementById('translationControls');
  var sourceLanguageSelect = document.getElementById('sourceLanguageSelect');
  var targetLanguageSelect = document.getElementById('targetLanguageSelect');
  var swapTranslationBtn = document.getElementById('swapTranslationBtn');
  var translateBtn = document.getElementById('translateBtn');
  var examples = document.querySelector('.examples');
  var pasteBtn = document.getElementById('pasteBtn');
  var clearBtn = document.getElementById('clearBtn');
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  var charCount = document.getElementById('charCount');
  var wordCount = document.getElementById('wordCount');
  var chipsEl = document.getElementById('chips');
  var toast = document.getElementById('toast');
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
  var languageSelect = document.getElementById('languageSelect');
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
      pageTitle: 'Khmer Translator — Khmer ↔ Sing Khmer',
      description: 'បម្លែងអក្សរខ្មែរ និងស៊ីងខ្មែរ (Sing Khmer) ទៅវិញទៅមកភ្លាមៗ ក្នុងឧបករណ៍របស់អ្នក។',
      brandAria: 'Khmer Translator — ទំព័រដើម',
      navLabel: 'ការរុករកសំខាន់',
      navHome: 'ទំព័រដើម',
      navConvert: 'បម្លែង',
      navAbout: 'អំពី',
      languageLabel: 'ភាសា',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'របៀបប្រើប្រាស់',
      converterMode: 'បម្លែង',
      translateMode: 'បកប្រែ',
      sourceLanguage: 'ពីភាសា',
      targetLanguage: 'ទៅភាសា',
      swapLanguages: 'ប្តូរភាសាបកប្រែ',
      autoDetect: 'រកភាសាដោយស្វ័យប្រវត្តិ',
      translateButton: 'បកប្រែ',
      translating: 'កំពុងបកប្រែ…',
      translationNotice: 'អត្ថបទនឹងត្រូវបានផ្ញើទៅ Vercel និង Google Cloud Translation នៅពេលអ្នកចុចបកប្រែប៉ុណ្ណោះ។',
      translationLimit: 'អត្ថបទមិនលើស ៥,០០០ តួអក្សរក្នុងមួយសំណើ។',
      translateEmptyTitle: 'លទ្ធផលបកប្រែនឹងបង្ហាញនៅទីនេះ',
      translateEmptyDescription: 'បញ្ចូលអត្ថបទ ជ្រើសភាសា រួចចុចបកប្រែ។',
      translateHint: 'ចុចបកប្រែ ដើម្បីផ្ញើអត្ថបទទៅសេវាបកប្រែ',
      translateNotConfigured: 'សូមដាក់ app លើ Vercel និងកំណត់ GOOGLE_TRANSLATE_API_KEY ដើម្បីបើកការបកប្រែ។',
      translateFailed: 'ការបកប្រែមិនជោគជ័យទេ។ សូមសាកម្តងទៀត។',
      translateUnavailable: 'មិនអាចភ្ជាប់សេវាបកប្រែបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។',
      translateInput: 'អត្ថបទដើម',
      translateOutput: 'លទ្ធផលបកប្រែ',
      translatePlaceholder: 'វាយ ឬបិទភ្ជាប់អត្ថបទនៅទីនេះ…',
      translatePanelLabel: 'ផ្ទាំងបកប្រែអត្ថបទតាមអ៊ីនធឺណិត',
      privacy: 'បម្លែងក្នុងឧបករណ៍ · បកប្រែផ្ញើទៅ Google',
      tagKhmer: 'ខ្មែរ',
      tagSing: 'ស៊ីងខ្មែរ',
      instant: 'បម្លែងភ្លាមៗ',
      heroHeading1: 'វាយអក្សរខ្មែរ',
      heroHeading2: 'ចេញជា',
      heroHeadingHighlight: 'ស៊ីងខ្មែរ',
      heroDescription: 'បម្លែងអក្សរខ្មែរទៅជាស៊ីងខ្មែរ ដែលគេប្រើសរសេរក្នុងឆាតរៀងរាល់ថ្ងៃ។ វាយរួច បានលទ្ធផលភ្លាម — ងាយអាន និងត្រឹមត្រូវ។',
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
      note3Title: 'ជម្រើសឯកជនភាព',
      note3Text: 'ការបម្លែងដំណើរការក្នុងឧបករណ៍។ ប្រសិនបើប្រើការបកប្រែ អត្ថបទនឹងត្រូវបានផ្ញើទៅ Vercel និង Google Cloud Translation។',
      footerBrand: 'Khmer Translator — បង្កើតសម្រាប់អ្នកសរសេរខ្មែរ',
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
      pageTitle: 'Khmer Translator — Khmer ↔ Sing Khmer',
      description: 'Convert Khmer script and Sing Khmer back and forth instantly on your device.',
      brandAria: 'Khmer Translator — Home',
      navLabel: 'Main navigation',
      navHome: 'Home',
      navConvert: 'Converter',
      navAbout: 'About',
      languageLabel: 'Language',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'Tool mode',
      converterMode: 'Convert',
      translateMode: 'Translate',
      sourceLanguage: 'From',
      targetLanguage: 'To',
      swapLanguages: 'Swap source and target languages',
      autoDetect: 'Detect language',
      translateButton: 'Translate',
      translating: 'Translating…',
      translationNotice: 'Only when you click Translate, your text is sent to Vercel and Google Cloud Translation.',
      translationLimit: 'Up to 5,000 characters per request.',
      translateEmptyTitle: 'Your translation will appear here',
      translateEmptyDescription: 'Enter text, choose languages, then click Translate.',
      translateHint: 'Click Translate to send text to the translation service',
      translateNotConfigured: 'Deploy the app to Vercel and set GOOGLE_TRANSLATE_API_KEY to enable translation.',
      translateFailed: 'Translation failed. Please try again.',
      translateUnavailable: 'Could not reach the translation service. Check your connection.',
      translateInput: 'Source text',
      translateOutput: 'Translation',
      translatePlaceholder: 'Type or paste text here…',
      translatePanelLabel: 'Online text translation panel',
      privacy: 'Converter stays local · Translate sends text to Google',
      tagKhmer: 'Khmer',
      tagSing: 'Sing Khmer',
      instant: 'Instant conversion',
      heroHeading1: 'Type in Khmer',
      heroHeading2: 'Get\u00a0',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'Convert Khmer script into the Sing Khmer spelling used in everyday chats. Type and get an instant, easy-to-read result.',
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
      note3Title: 'Your privacy',
      note3Text: 'Conversion runs on your device. If you use Translate, your text is sent to Vercel and Google Cloud Translation.',
      footerBrand: 'Khmer Translator — made for Khmer writers',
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
    },
    th: {
      pageTitle: 'Khmer Translator — เขมร ↔ Sing Khmer',
      description: 'แปลงอักษรเขมรและ Sing Khmer ไปมาทันทีบนอุปกรณ์ของคุณ',
      brandAria: 'Khmer Translator — หน้าแรก',
      navLabel: 'เมนูหลัก',
      navHome: 'หน้าแรก',
      navConvert: 'แปลงข้อความ',
      navAbout: 'เกี่ยวกับ',
      languageLabel: 'ภาษา',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'โหมดเครื่องมือ',
      converterMode: 'แปลง',
      translateMode: 'แปล',
      sourceLanguage: 'จาก',
      targetLanguage: 'เป็น',
      swapLanguages: 'สลับภาษาต้นทางและปลายทาง',
      autoDetect: 'ตรวจหาภาษาอัตโนมัติ',
      translateButton: 'แปล',
      translating: 'กำลังแปล…',
      translationNotice: 'ข้อความจะถูกส่งไปยัง Vercel และ Google Cloud Translation เฉพาะเมื่อคุณกดแปลเท่านั้น',
      translationLimit: 'ไม่เกิน 5,000 อักขระต่อคำขอ',
      translateEmptyTitle: 'คำแปลจะแสดงที่นี่',
      translateEmptyDescription: 'ป้อนข้อความ เลือกภาษา แล้วกดแปล',
      translateHint: 'กดแปลเพื่อส่งข้อความไปยังบริการแปลภาษา',
      translateNotConfigured: 'ปรับใช้แอปบน Vercel และตั้งค่า GOOGLE_TRANSLATE_API_KEY เพื่อเปิดใช้การแปล',
      translateFailed: 'แปลไม่สำเร็จ โปรดลองอีกครั้ง',
      translateUnavailable: 'เชื่อมต่อบริการแปลภาษาไม่ได้ โปรดตรวจสอบอินเทอร์เน็ต',
      translateInput: 'ข้อความต้นฉบับ',
      translateOutput: 'คำแปล',
      translatePlaceholder: 'พิมพ์หรือวางข้อความที่นี่…',
      translatePanelLabel: 'แผงแปลข้อความออนไลน์',
      privacy: 'แปลงในอุปกรณ์ · แปลแล้วส่งไปยัง Google',
      tagKhmer: 'ภาษาเขมร',
      tagSing: 'Sing Khmer',
      instant: 'แปลงทันที',
      heroHeading1: 'พิมพ์ภาษาเขมร',
      heroHeading2: 'รับเป็น',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'แปลงอักษรเขมรเป็นรูปแบบ Sing Khmer ที่ใช้กันในแชตทั่วไป พิมพ์แล้วได้ผลลัพธ์ทันที อ่านง่ายและถูกต้อง',
      sampleKhmer: 'อักษรเขมร',
      sampleSing: 'Sing Khmer',
      benchForward: 'เครื่องมือแปลงอักษรเขมรเป็น Sing Khmer',
      benchReverse: 'เครื่องมือแปลง Sing Khmer เป็นอักษรเขมร',
      switchDirection: 'สลับทิศทาง',
      switchToReverse: 'สลับเป็นการแปลง Sing Khmer เป็นอักษรเขมร',
      switchToForward: 'สลับเป็นการแปลงอักษรเขมรเป็น Sing Khmer',
      inputKhmer: 'อักษรเขมร',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'พิมพ์หรือวางข้อความภาษาเขมรที่นี่…',
      placeholderSing: 'พิมพ์หรือวาง Sing Khmer ที่นี่…',
      paste: 'วาง',
      clear: 'ล้าง',
      inputForwardHint: 'แปลงทันทีขณะพิมพ์',
      inputReverseHint: 'คำที่พบในพจนานุกรมจะแปลงทันที',
      modeGroupLabel: 'รูปแบบการเขียน Sing Khmer',
      modeReadable: 'อ่านง่าย',
      modeReadableTitle: 'ใช้รูปสะกดเต็มที่อ่านง่าย',
      modeShort: 'แบบแชต',
      modeShortTitle: 'ใช้รูปสะกดสั้นแบบแชต',
      emptyForwardTitle: 'ผลลัพธ์ Sing Khmer จะแสดงที่นี่',
      emptyReverseTitle: 'ผลลัพธ์อักษรเขมรจะแสดงที่นี่',
      emptyForwardDescription: 'พิมพ์อักษรเขมรทางซ้ายเพื่อดูผลการแปลงทันที',
      emptyReverseDescription: 'พิมพ์ Sing Khmer ทางซ้ายเพื่อแปลงเป็นอักษรเขมร',
      outputHintForward: 'คลิกคำเพื่อเปลี่ยนรูปสะกด',
      outputHintReverse: 'คำที่ไม่รู้จักจะคงเดิม',
      hintLong: 'รูปแบบการเขียน',
      copy: 'คัดลอก',
      copied: 'คัดลอกแล้ว',
      examples: 'ตัวอย่าง',
      exampleTitle: 'คลิกเพื่อลองตัวอย่างนี้',
      aboutLabel: 'เกี่ยวกับแอปนี้',
      note1Title: 'พจนานุกรมกว่า 9,000 คำ',
      note1Text: 'คำภาษาเขมรที่ใช้ทั่วไปจับคู่กับรูปสะกด Sing Khmer ที่นิยมใช้ คำที่ไม่มีในพจนานุกรมจะถอดเสียงตามกฎการออกเสียง',
      note2Title: 'คลิกคำเพื่อเปลี่ยนรูปสะกด',
      note2Text: 'คำภาษาเขมรบางคำเขียนได้หลายแบบ คลิกคำในผลลัพธ์เพื่อวนดูรูปสะกดอื่น',
      note3Title: 'ความเป็นส่วนตัวของคุณ',
      note3Text: 'การแปลงทำงานบนอุปกรณ์ของคุณ หากใช้การแปล ข้อความจะถูกส่งไปยัง Vercel และ Google Cloud Translation',
      footerBrand: 'Khmer Translator — สร้างขึ้นเพื่อผู้เขียนภาษาเขมร',
      footerSources: 'ข้อมูล: Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' อักขระ',
      words: ' คำ',
      matched: ' คำที่พบ',
      unmatched: ' คำที่ไม่พบ',
      ruleBased: ' ตามกฎ',
      unknownWord: 'ไม่มีในพจนานุกรม; ถอดเสียงตามกฎการออกเสียง',
      cycleWord: 'คลิกเพื่อวนดูรูปสะกด',
      pasteUnavailable: 'ไม่สามารถเข้าถึงคลิปบอร์ดได้ — คลิกช่องข้อความแล้ววางด้วยตนเอง',
      pasteFailed: 'อ่านคลิปบอร์ดไม่ได้ — กรุณาวางด้วยตนเอง',
      pasteChanged: 'ข้อความเปลี่ยนแล้ว — คลิกวางอีกครั้ง',
      clipboardEmpty: 'คลิปบอร์ดว่าง',
      pasteSuccess: 'วางจากคลิปบอร์ดแล้ว',
      pasteDenied: 'ไม่ได้รับอนุญาตให้อ่านคลิปบอร์ด — อนุญาตการเข้าถึงหรือวางด้วยตนเอง',
      copyFailed: 'คัดลอกอัตโนมัติไม่ได้ — เลือกข้อความแล้วคัดลอกด้วยตนเอง',
      copySuccess: 'คัดลอกไปยังคลิปบอร์ดแล้ว'
    },
    vi: {
      pageTitle: 'Khmer Translator — Khmer ↔ Sing Khmer',
      description: 'Chuyển đổi qua lại giữa chữ Khmer và Sing Khmer ngay trên thiết bị của bạn.',
      brandAria: 'Khmer Translator — Trang chủ',
      navLabel: 'Điều hướng chính',
      navHome: 'Trang chủ',
      navConvert: 'Chuyển đổi',
      navAbout: 'Giới thiệu',
      languageLabel: 'Ngôn ngữ',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'Chế độ công cụ',
      converterMode: 'Chuyển đổi',
      translateMode: 'Dịch',
      sourceLanguage: 'Từ',
      targetLanguage: 'Sang',
      swapLanguages: 'Hoán đổi ngôn ngữ nguồn và đích',
      autoDetect: 'Tự động nhận diện ngôn ngữ',
      translateButton: 'Dịch',
      translating: 'Đang dịch…',
      translationNotice: 'Chỉ khi bạn nhấn Dịch, văn bản mới được gửi đến Vercel và Google Cloud Translation.',
      translationLimit: 'Tối đa 5.000 ký tự mỗi yêu cầu.',
      translateEmptyTitle: 'Bản dịch sẽ xuất hiện ở đây',
      translateEmptyDescription: 'Nhập văn bản, chọn ngôn ngữ rồi nhấn Dịch.',
      translateHint: 'Nhấn Dịch để gửi văn bản đến dịch vụ dịch thuật',
      translateNotConfigured: 'Hãy triển khai ứng dụng lên Vercel và đặt GOOGLE_TRANSLATE_API_KEY để bật tính năng dịch.',
      translateFailed: 'Dịch không thành công. Vui lòng thử lại.',
      translateUnavailable: 'Không thể kết nối dịch vụ dịch thuật. Hãy kiểm tra mạng.',
      translateInput: 'Văn bản nguồn',
      translateOutput: 'Bản dịch',
      translatePlaceholder: 'Nhập hoặc dán văn bản tại đây…',
      translatePanelLabel: 'Bảng dịch văn bản trực tuyến',
      privacy: 'Chuyển đổi trên máy · Dịch gửi văn bản đến Google',
      tagKhmer: 'Tiếng Khmer',
      tagSing: 'Sing Khmer',
      instant: 'Chuyển đổi tức thì',
      heroHeading1: 'Nhập tiếng Khmer',
      heroHeading2: 'để có',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'Chuyển chữ Khmer sang cách viết Sing Khmer thường dùng trong trò chuyện hằng ngày. Nhập văn bản để xem kết quả ngay — dễ đọc và chính xác.',
      sampleKhmer: 'Chữ Khmer',
      sampleSing: 'Sing Khmer',
      benchForward: 'Công cụ chuyển chữ Khmer sang Sing Khmer',
      benchReverse: 'Công cụ chuyển Sing Khmer sang chữ Khmer',
      switchDirection: 'Đổi chiều',
      switchToReverse: 'Chuyển sang đổi Sing Khmer thành chữ Khmer',
      switchToForward: 'Chuyển sang đổi chữ Khmer thành Sing Khmer',
      inputKhmer: 'Chữ Khmer',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'Nhập hoặc dán chữ Khmer tại đây…',
      placeholderSing: 'Nhập hoặc dán Sing Khmer tại đây…',
      paste: 'Dán',
      clear: 'Xóa',
      inputForwardHint: 'Chuyển đổi ngay khi bạn nhập',
      inputReverseHint: 'Các từ có trong từ điển được chuyển đổi ngay',
      modeGroupLabel: 'Kiểu viết Sing Khmer',
      modeReadable: 'Dễ đọc',
      modeReadableTitle: 'Dùng cách viết đầy đủ, dễ đọc',
      modeShort: 'Ngắn gọn',
      modeShortTitle: 'Dùng cách viết ngắn kiểu trò chuyện',
      emptyForwardTitle: 'Kết quả Sing Khmer sẽ hiện ở đây',
      emptyReverseTitle: 'Kết quả chữ Khmer sẽ hiện ở đây',
      emptyForwardDescription: 'Nhập chữ Khmer ở bên trái để xem kết quả chuyển đổi ngay.',
      emptyReverseDescription: 'Nhập Sing Khmer ở bên trái để chuyển thành chữ Khmer.',
      outputHintForward: 'Nhấp vào từ để đổi cách viết',
      outputHintReverse: 'Từ không nhận diện được sẽ giữ nguyên',
      hintLong: 'Kiểu viết',
      copy: 'Sao chép',
      copied: 'Đã sao chép',
      examples: 'Ví dụ',
      exampleTitle: 'Nhấp để thử ví dụ này',
      aboutLabel: 'Giới thiệu ứng dụng',
      note1Title: 'Từ điển hơn 9.000 từ',
      note1Text: 'Các từ Khmer thông dụng được ghép với cách viết Sing Khmer phổ biến. Từ không có trong từ điển sẽ được phiên âm theo quy tắc phát âm.',
      note2Title: 'Nhấp vào từ để đổi cách viết',
      note2Text: 'Một số từ Khmer có nhiều cách viết. Nhấp vào từ trong kết quả để xem lần lượt các cách viết khác.',
      note3Title: 'Quyền riêng tư của bạn',
      note3Text: 'Chuyển đổi chạy trên thiết bị. Nếu dùng tính năng Dịch, văn bản sẽ được gửi đến Vercel và Google Cloud Translation.',
      footerBrand: 'Khmer Translator — dành cho người viết tiếng Khmer',
      footerSources: 'Dữ liệu: Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' ký tự',
      words: ' từ',
      matched: ' đã khớp',
      unmatched: ' chưa khớp',
      ruleBased: ' theo quy tắc',
      unknownWord: 'Không có trong từ điển; được phiên âm theo quy tắc phát âm',
      cycleWord: 'Nhấp để đổi cách viết',
      pasteUnavailable: 'Không thể truy cập bảng nhớ tạm — hãy chọn ô nhập rồi tự dán',
      pasteFailed: 'Không thể đọc bảng nhớ tạm — vui lòng tự dán',
      pasteChanged: 'Văn bản đã thay đổi — hãy nhấp Dán lần nữa',
      clipboardEmpty: 'Bảng nhớ tạm đang trống',
      pasteSuccess: 'Đã dán từ bảng nhớ tạm',
      pasteDenied: 'Không được phép đọc bảng nhớ tạm — hãy cấp quyền hoặc tự dán',
      copyFailed: 'Không thể tự sao chép — hãy chọn văn bản và tự sao chép',
      copySuccess: 'Đã sao chép vào bảng nhớ tạm'
    },
    'zh-Hans': {
      pageTitle: 'Khmer Translator — 高棉语 ↔ Sing Khmer',
      description: '在设备上即时双向转换高棉文字和 Sing Khmer。',
      brandAria: 'Khmer Translator — 首页',
      navLabel: '主导航',
      navHome: '首页',
      navConvert: '转换器',
      navAbout: '关于',
      languageLabel: '语言',
      brandName: 'Khmer Translator',
      toolGroupLabel: '工具模式',
      converterMode: '转换',
      translateMode: '翻译',
      sourceLanguage: '源语言',
      targetLanguage: '目标语言',
      swapLanguages: '交换源语言和目标语言',
      autoDetect: '自动检测语言',
      translateButton: '翻译',
      translating: '正在翻译…',
      translationNotice: '仅当你点击“翻译”时，文本才会发送到 Vercel 和 Google Cloud Translation。',
      translationLimit: '每次请求最多 5,000 个字符。',
      translateEmptyTitle: '译文将在此显示',
      translateEmptyDescription: '输入文本，选择语言，然后点击“翻译”。',
      translateHint: '点击“翻译”将文本发送到翻译服务',
      translateNotConfigured: '请将应用部署到 Vercel 并设置 GOOGLE_TRANSLATE_API_KEY，以启用翻译。',
      translateFailed: '翻译失败，请重试。',
      translateUnavailable: '无法连接翻译服务，请检查网络连接。',
      translateInput: '原文',
      translateOutput: '译文',
      translatePlaceholder: '在此输入或粘贴文本…',
      translatePanelLabel: '在线文本翻译面板',
      privacy: '转换在本机进行 · 翻译会发送文本到 Google',
      tagKhmer: '高棉语',
      tagSing: 'Sing Khmer',
      instant: '即时转换',
      heroHeading1: '输入高棉文字',
      heroHeading2: '转换为',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: '将高棉文字转换为日常聊天中常用的 Sing Khmer 拼写。输入后即可获得易读、准确的结果。',
      sampleKhmer: '高棉文字',
      sampleSing: 'Sing Khmer',
      benchForward: '高棉文字转 Sing Khmer 转换器',
      benchReverse: 'Sing Khmer 转高棉文字转换器',
      switchDirection: '切换方向',
      switchToReverse: '切换为 Sing Khmer 转高棉文字',
      switchToForward: '切换为高棉文字转 Sing Khmer',
      inputKhmer: '高棉文字',
      inputSing: 'Sing Khmer',
      placeholderKhmer: '在此输入或粘贴高棉文字…',
      placeholderSing: '在此输入或粘贴 Sing Khmer…',
      paste: '粘贴',
      clear: '清空',
      inputForwardHint: '输入时即时转换',
      inputReverseHint: '词典中匹配的词会即时转换',
      modeGroupLabel: 'Sing Khmer 拼写风格',
      modeReadable: '易读',
      modeReadableTitle: '使用完整、易读的拼写',
      modeShort: '聊天简写',
      modeShortTitle: '使用聊天中常见的简短拼写',
      emptyForwardTitle: 'Sing Khmer 结果将在此显示',
      emptyReverseTitle: '高棉文字结果将在此显示',
      emptyForwardDescription: '在左侧输入高棉文字，即可查看即时转换结果。',
      emptyReverseDescription: '在左侧输入 Sing Khmer，即可转换为高棉文字。',
      outputHintForward: '点击词语可切换拼写',
      outputHintReverse: '无法识别的词语会保持不变',
      hintLong: '拼写风格',
      copy: '复制',
      copied: '已复制',
      examples: '示例',
      exampleTitle: '点击试用此示例',
      aboutLabel: '关于此应用',
      note1Title: '收录 9,000 多个词条',
      note1Text: '常见高棉语词汇会匹配常用的 Sing Khmer 拼写。词典中没有的词会按照发音规则转写。',
      note2Title: '点击词语可切换拼写',
      note2Text: '有些高棉语词汇有多种拼写。点击结果中的词语即可循环切换其他拼写。',
      note3Title: '隐私说明',
      note3Text: '转换在你的设备上进行。使用翻译功能时，文本会发送到 Vercel 和 Google Cloud Translation。',
      footerBrand: 'Khmer Translator — 为高棉语使用者打造',
      footerSources: '数据来源：Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' 个字符',
      words: ' 个词',
      matched: ' 个已匹配',
      unmatched: ' 个未匹配',
      ruleBased: ' 个按规则转写',
      unknownWord: '词典中没有此词；已按照发音规则转写',
      cycleWord: '点击切换拼写',
      pasteUnavailable: '无法访问剪贴板 — 请先点击输入框，再手动粘贴',
      pasteFailed: '无法读取剪贴板 — 请手动粘贴',
      pasteChanged: '文本已更改 — 请再次点击粘贴',
      clipboardEmpty: '剪贴板为空',
      pasteSuccess: '已从剪贴板粘贴',
      pasteDenied: '剪贴板访问被拒绝 — 请允许访问或手动粘贴',
      copyFailed: '无法自动复制 — 请选中文本并手动复制',
      copySuccess: '已复制到剪贴板'
    },
    'zh-Hant': {
      pageTitle: 'Khmer Translator — 高棉語 ↔ Sing Khmer',
      description: '在裝置上即時雙向轉換高棉文字和 Sing Khmer。',
      brandAria: 'Khmer Translator — 首頁',
      navLabel: '主導覽',
      navHome: '首頁',
      navConvert: '轉換器',
      navAbout: '關於',
      languageLabel: '語言',
      brandName: 'Khmer Translator',
      toolGroupLabel: '工具模式',
      converterMode: '轉換',
      translateMode: '翻譯',
      sourceLanguage: '來源語言',
      targetLanguage: '目標語言',
      swapLanguages: '交換來源語言和目標語言',
      autoDetect: '自動偵測語言',
      translateButton: '翻譯',
      translating: '正在翻譯…',
      translationNotice: '只有在你點擊「翻譯」時，文字才會傳送至 Vercel 和 Google Cloud Translation。',
      translationLimit: '每次要求最多 5,000 個字元。',
      translateEmptyTitle: '譯文會顯示在這裡',
      translateEmptyDescription: '輸入文字、選擇語言，然後點擊「翻譯」。',
      translateHint: '點擊「翻譯」將文字傳送至翻譯服務',
      translateNotConfigured: '請將應用程式部署至 Vercel 並設定 GOOGLE_TRANSLATE_API_KEY，以啟用翻譯。',
      translateFailed: '翻譯失敗，請再試一次。',
      translateUnavailable: '無法連線至翻譯服務，請檢查網路。',
      translateInput: '原文',
      translateOutput: '譯文',
      translatePlaceholder: '在此輸入或貼上文字…',
      translatePanelLabel: '線上文字翻譯面板',
      privacy: '轉換在本機進行 · 翻譯會傳送文字至 Google',
      tagKhmer: '高棉語',
      tagSing: 'Sing Khmer',
      instant: '即時轉換',
      heroHeading1: '輸入高棉文字',
      heroHeading2: '轉換為',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: '將高棉文字轉換為日常聊天中常用的 Sing Khmer 拼寫。輸入後即可取得易讀、準確的結果。',
      sampleKhmer: '高棉文字',
      sampleSing: 'Sing Khmer',
      benchForward: '高棉文字轉 Sing Khmer 轉換器',
      benchReverse: 'Sing Khmer 轉高棉文字轉換器',
      switchDirection: '切換方向',
      switchToReverse: '切換為 Sing Khmer 轉高棉文字',
      switchToForward: '切換為高棉文字轉 Sing Khmer',
      inputKhmer: '高棉文字',
      inputSing: 'Sing Khmer',
      placeholderKhmer: '在此輸入或貼上高棉文字…',
      placeholderSing: '在此輸入或貼上 Sing Khmer…',
      paste: '貼上',
      clear: '清除',
      inputForwardHint: '輸入時即時轉換',
      inputReverseHint: '字典中符合的詞語會即時轉換',
      modeGroupLabel: 'Sing Khmer 拼寫風格',
      modeReadable: '易讀',
      modeReadableTitle: '使用完整、易讀的拼寫',
      modeShort: '聊天簡寫',
      modeShortTitle: '使用聊天中常見的簡短拼寫',
      emptyForwardTitle: 'Sing Khmer 結果會顯示在這裡',
      emptyReverseTitle: '高棉文字結果會顯示在這裡',
      emptyForwardDescription: '在左側輸入高棉文字，即可查看即時轉換結果。',
      emptyReverseDescription: '在左側輸入 Sing Khmer，即可轉換為高棉文字。',
      outputHintForward: '點擊詞語即可切換拼寫',
      outputHintReverse: '無法辨識的詞語會保持不變',
      hintLong: '拼寫風格',
      copy: '複製',
      copied: '已複製',
      examples: '範例',
      exampleTitle: '點擊試用此範例',
      aboutLabel: '關於此應用程式',
      note1Title: '收錄超過 9,000 個詞條',
      note1Text: '常見高棉語詞彙會配對常用的 Sing Khmer 拼寫。字典中沒有的詞會依照發音規則轉寫。',
      note2Title: '點擊詞語即可切換拼寫',
      note2Text: '有些高棉語詞彙有多種拼寫。點擊結果中的詞語即可循環切換其他拼寫。',
      note3Title: '隱私說明',
      note3Text: '轉換在你的裝置上進行。使用翻譯功能時，文字會傳送至 Vercel 和 Google Cloud Translation。',
      footerBrand: 'Khmer Translator — 為高棉語使用者打造',
      footerSources: '資料來源：Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' 個字元',
      words: ' 個詞',
      matched: ' 個符合',
      unmatched: ' 個未符合',
      ruleBased: ' 個依規則轉寫',
      unknownWord: '字典中沒有此詞；已依照發音規則轉寫',
      cycleWord: '點擊切換拼寫',
      pasteUnavailable: '無法存取剪貼簿 — 請先點選輸入框，再手動貼上',
      pasteFailed: '無法讀取剪貼簿 — 請手動貼上',
      pasteChanged: '文字已變更 — 請再次點擊貼上',
      clipboardEmpty: '剪貼簿是空的',
      pasteSuccess: '已從剪貼簿貼上',
      pasteDenied: '剪貼簿存取遭拒 — 請允許存取或手動貼上',
      copyFailed: '無法自動複製 — 請選取文字並手動複製',
      copySuccess: '已複製到剪貼簿'
    },
    ja: {
      pageTitle: 'Khmer Translator — クメール語 ↔ Sing Khmer',
      description: 'クメール文字とSing Khmerを、お使いの端末上ですぐに相互変換します。',
      brandAria: 'Khmer Translator — ホーム',
      navLabel: 'メインナビゲーション',
      navHome: 'ホーム',
      navConvert: '変換',
      navAbout: 'アプリについて',
      languageLabel: '言語',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'ツールモード',
      converterMode: '変換',
      translateMode: '翻訳',
      sourceLanguage: '翻訳元',
      targetLanguage: '翻訳先',
      swapLanguages: '翻訳元と翻訳先を入れ替える',
      autoDetect: '言語を自動検出',
      translateButton: '翻訳',
      translating: '翻訳中…',
      translationNotice: '「翻訳」をクリックした場合のみ、テキストがVercelとGoogle Cloud Translationに送信されます。',
      translationLimit: '1回のリクエストにつき最大5,000文字です。',
      translateEmptyTitle: '翻訳結果がここに表示されます',
      translateEmptyDescription: 'テキストと言語を選び、「翻訳」をクリックしてください。',
      translateHint: 'クリックするとテキストが翻訳サービスに送信されます',
      translateNotConfigured: '翻訳を有効にするには、アプリをVercelにデプロイし、GOOGLE_TRANSLATE_API_KEYを設定してください。',
      translateFailed: '翻訳に失敗しました。もう一度お試しください。',
      translateUnavailable: '翻訳サービスに接続できません。ネットワークを確認してください。',
      translateInput: '原文',
      translateOutput: '翻訳結果',
      translatePlaceholder: 'テキストを入力または貼り付け…',
      translatePanelLabel: 'オンラインテキスト翻訳パネル',
      privacy: '変換は端末内 · 翻訳時はGoogleに送信',
      tagKhmer: 'クメール語',
      tagSing: 'Sing Khmer',
      instant: 'すぐに変換',
      heroHeading1: 'クメール文字を入力',
      heroHeading2: 'すると',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'クメール文字を、日常のチャットで使われるSing Khmer表記に変換します。入力すると、読みやすく正確な結果がすぐに表示されます。',
      sampleKhmer: 'クメール文字',
      sampleSing: 'Sing Khmer',
      benchForward: 'クメール文字からSing Khmerへの変換',
      benchReverse: 'Sing Khmerからクメール文字への変換',
      switchDirection: '変換方向を切り替え',
      switchToReverse: 'Sing Khmerからクメール文字への変換に切り替え',
      switchToForward: 'クメール文字からSing Khmerへの変換に切り替え',
      inputKhmer: 'クメール文字',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'クメール文字を入力または貼り付け…',
      placeholderSing: 'Sing Khmerを入力または貼り付け…',
      paste: '貼り付け',
      clear: 'クリア',
      inputForwardHint: '入力するとすぐに変換',
      inputReverseHint: '辞書にある単語はすぐに変換',
      modeGroupLabel: 'Sing Khmerの表記スタイル',
      modeReadable: '読みやすい',
      modeReadableTitle: '読みやすい完全な表記を使う',
      modeShort: 'チャット向け短縮',
      modeShortTitle: 'チャットで使う短い表記を使う',
      emptyForwardTitle: 'Sing Khmerの結果がここに表示されます',
      emptyReverseTitle: 'クメール文字の結果がここに表示されます',
      emptyForwardDescription: '左側にクメール文字を入力すると、すぐに変換結果が表示されます。',
      emptyReverseDescription: '左側にSing Khmerを入力すると、クメール文字に変換されます。',
      outputHintForward: '単語をクリックして表記を変更',
      outputHintReverse: '不明な単語はそのまま表示',
      hintLong: '表記スタイル',
      copy: 'コピー',
      copied: 'コピーしました',
      examples: '例',
      exampleTitle: 'クリックして例を試す',
      aboutLabel: 'このアプリについて',
      note1Title: '9,000語以上の辞書',
      note1Text: '一般的なクメール語の単語を、よく使われるSing Khmer表記に対応付けます。辞書にない単語は発音規則に沿って音訳されます。',
      note2Title: '単語をクリックして表記を変更',
      note2Text: 'クメール語の単語には複数の表記があるものもあります。結果内の単語をクリックすると、別の表記に切り替わります。',
      note3Title: 'プライバシーについて',
      note3Text: '変換は端末上で行われます。翻訳機能を使うと、文章はVercelとGoogle Cloud Translationに送信されます。',
      footerBrand: 'Khmer Translator — クメール語を書く人のために',
      footerSources: 'データ：Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' 文字',
      words: ' 単語',
      matched: ' 件一致',
      unmatched: ' 件不一致',
      ruleBased: ' 件を規則で変換',
      unknownWord: '辞書にない単語です。発音規則に沿って音訳しました',
      cycleWord: 'クリックして表記を切り替え',
      pasteUnavailable: 'クリップボードを利用できません — 入力欄を選択して手動で貼り付けてください',
      pasteFailed: 'クリップボードを読み取れません — 手動で貼り付けてください',
      pasteChanged: '文章が変更されました — もう一度「貼り付け」をクリックしてください',
      clipboardEmpty: 'クリップボードは空です',
      pasteSuccess: 'クリップボードから貼り付けました',
      pasteDenied: 'クリップボードへのアクセスが拒否されました — 許可するか手動で貼り付けてください',
      copyFailed: '自動コピーできません — 文章を選択して手動でコピーしてください',
      copySuccess: 'クリップボードにコピーしました'
    },
    fr: {
      pageTitle: 'Khmer Translator — khmer ↔ Sing Khmer',
      description: 'Convertissez instantanément le texte khmer et Sing Khmer dans les deux sens, directement sur votre appareil.',
      brandAria: 'Khmer Translator — Accueil',
      navLabel: 'Navigation principale',
      navHome: 'Accueil',
      navConvert: 'Convertisseur',
      navAbout: 'À propos',
      languageLabel: 'Langue',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'Mode outil',
      converterMode: 'Convertir',
      translateMode: 'Traduire',
      sourceLanguage: 'De',
      targetLanguage: 'Vers',
      swapLanguages: 'Inverser les langues source et cible',
      autoDetect: 'Détecter la langue',
      translateButton: 'Traduire',
      translating: 'Traduction…',
      translationNotice: 'Le texte est envoyé à Vercel et Google Cloud Translation uniquement lorsque vous cliquez sur Traduire.',
      translationLimit: '5 000 caractères maximum par requête.',
      translateEmptyTitle: 'Votre traduction apparaîtra ici',
      translateEmptyDescription: 'Saisissez un texte, choisissez les langues, puis cliquez sur Traduire.',
      translateHint: 'Cliquez sur Traduire pour envoyer le texte au service de traduction',
      translateNotConfigured: 'Déployez l’application sur Vercel et définissez GOOGLE_TRANSLATE_API_KEY pour activer la traduction.',
      translateFailed: 'Échec de la traduction. Veuillez réessayer.',
      translateUnavailable: 'Impossible de joindre le service de traduction. Vérifiez votre connexion.',
      translateInput: 'Texte source',
      translateOutput: 'Traduction',
      translatePlaceholder: 'Saisissez ou collez du texte ici…',
      translatePanelLabel: 'Panneau de traduction en ligne',
      privacy: 'Conversion locale · traduction envoyée à Google',
      tagKhmer: 'Khmer',
      tagSing: 'Sing Khmer',
      instant: 'Conversion instantanée',
      heroHeading1: 'Écrivez en khmer',
      heroHeading2: 'obtenez',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'Convertissez le texte khmer en orthographe Sing Khmer, utilisée dans les conversations quotidiennes. Obtenez un résultat immédiat, lisible et précis.',
      sampleKhmer: 'Texte khmer',
      sampleSing: 'Sing Khmer',
      benchForward: 'Convertisseur khmer vers Sing Khmer',
      benchReverse: 'Convertisseur Sing Khmer vers khmer',
      switchDirection: 'Inverser le sens',
      switchToReverse: 'Passer à la conversion Sing Khmer vers khmer',
      switchToForward: 'Passer à la conversion khmer vers Sing Khmer',
      inputKhmer: 'Texte khmer',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'Saisissez ou collez du texte khmer ici…',
      placeholderSing: 'Saisissez ou collez du Sing Khmer ici…',
      paste: 'Coller',
      clear: 'Effacer',
      inputForwardHint: 'Conversion pendant la saisie',
      inputReverseHint: 'Les mots du dictionnaire sont convertis immédiatement',
      modeGroupLabel: 'Style d’écriture Sing Khmer',
      modeReadable: 'Lisible',
      modeReadableTitle: 'Utiliser des graphies complètes et faciles à lire',
      modeShort: 'Abrégé chat',
      modeShortTitle: 'Utiliser des graphies courtes comme dans les chats',
      emptyForwardTitle: 'Le résultat Sing Khmer s’affichera ici',
      emptyReverseTitle: 'Le résultat en khmer s’affichera ici',
      emptyForwardDescription: 'Saisissez du texte khmer à gauche pour le convertir instantanément.',
      emptyReverseDescription: 'Saisissez du Sing Khmer à gauche pour le convertir en khmer.',
      outputHintForward: 'Cliquez sur un mot pour changer son orthographe',
      outputHintReverse: 'Les mots inconnus restent inchangés',
      hintLong: 'Style d’écriture',
      copy: 'Copier',
      copied: 'Copié',
      examples: 'Exemples',
      exampleTitle: 'Cliquez pour essayer cet exemple',
      aboutLabel: 'À propos de l’application',
      note1Title: 'Plus de 9 000 mots dans le dictionnaire',
      note1Text: 'Les mots khmers courants sont associés aux graphies Sing Khmer les plus utilisées. Les mots absents du dictionnaire sont transcrits selon les règles de prononciation.',
      note2Title: 'Cliquez sur un mot pour changer son orthographe',
      note2Text: 'Certains mots khmers ont plusieurs graphies. Cliquez sur un mot du résultat pour parcourir les autres variantes.',
      note3Title: 'Votre confidentialité',
      note3Text: 'La conversion fonctionne sur votre appareil. Si vous utilisez la traduction, le texte est envoyé à Vercel et Google Cloud Translation.',
      footerBrand: 'Khmer Translator — conçu pour les personnes qui écrivent en khmer',
      footerSources: 'Données : Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' caractères',
      words: ' mots',
      matched: ' correspondants',
      unmatched: ' non correspondants',
      ruleBased: ' selon les règles',
      unknownWord: 'Absent du dictionnaire ; transcription selon les règles de prononciation',
      cycleWord: 'Cliquez pour parcourir les graphies',
      pasteUnavailable: 'Accès au presse-papiers indisponible — cliquez dans la zone de texte et collez manuellement',
      pasteFailed: 'Impossible de lire le presse-papiers — veuillez coller manuellement',
      pasteChanged: 'Le texte a changé — cliquez de nouveau sur Coller',
      clipboardEmpty: 'Le presse-papiers est vide',
      pasteSuccess: 'Texte collé depuis le presse-papiers',
      pasteDenied: 'Accès au presse-papiers refusé — autorisez l’accès ou collez manuellement',
      copyFailed: 'Copie automatique impossible — sélectionnez le texte et copiez-le manuellement',
      copySuccess: 'Copié dans le presse-papiers'
    },
    es: {
      pageTitle: 'Khmer Translator — jemer ↔ Sing Khmer',
      description: 'Convierte texto jemer y Sing Khmer en ambas direcciones al instante, directamente en tu dispositivo.',
      brandAria: 'Khmer Translator — Inicio',
      navLabel: 'Navegación principal',
      navHome: 'Inicio',
      navConvert: 'Convertidor',
      navAbout: 'Acerca de',
      languageLabel: 'Idioma',
      brandName: 'Khmer Translator',
      toolGroupLabel: 'Modo de herramienta',
      converterMode: 'Convertir',
      translateMode: 'Traducir',
      sourceLanguage: 'De',
      targetLanguage: 'A',
      swapLanguages: 'Intercambiar los idiomas de origen y destino',
      autoDetect: 'Detectar idioma',
      translateButton: 'Traducir',
      translating: 'Traduciendo…',
      translationNotice: 'El texto solo se envía a Vercel y Google Cloud Translation cuando haces clic en Traducir.',
      translationLimit: 'Hasta 5.000 caracteres por solicitud.',
      translateEmptyTitle: 'La traducción aparecerá aquí',
      translateEmptyDescription: 'Escribe el texto, elige los idiomas y haz clic en Traducir.',
      translateHint: 'Haz clic en Traducir para enviar el texto al servicio',
      translateNotConfigured: 'Despliega la aplicación en Vercel y configura GOOGLE_TRANSLATE_API_KEY para habilitar la traducción.',
      translateFailed: 'La traducción falló. Inténtalo de nuevo.',
      translateUnavailable: 'No se pudo conectar al servicio de traducción. Revisa tu conexión.',
      translateInput: 'Texto original',
      translateOutput: 'Traducción',
      translatePlaceholder: 'Escribe o pega texto aquí…',
      translatePanelLabel: 'Panel de traducción de texto en línea',
      privacy: 'Conversión local · la traducción envía texto a Google',
      tagKhmer: 'Jemer',
      tagSing: 'Sing Khmer',
      instant: 'Conversión instantánea',
      heroHeading1: 'Escribe en jemer',
      heroHeading2: 'y obtén',
      heroHeadingHighlight: 'Sing Khmer',
      heroDescription: 'Convierte el texto jemer a la escritura Sing Khmer que se usa en las conversaciones cotidianas. Escribe y obtén un resultado al instante, fácil de leer y preciso.',
      sampleKhmer: 'Texto jemer',
      sampleSing: 'Sing Khmer',
      benchForward: 'Convertidor de jemer a Sing Khmer',
      benchReverse: 'Convertidor de Sing Khmer a jemer',
      switchDirection: 'Cambiar dirección',
      switchToReverse: 'Cambiar a la conversión de Sing Khmer a jemer',
      switchToForward: 'Cambiar a la conversión de jemer a Sing Khmer',
      inputKhmer: 'Texto jemer',
      inputSing: 'Sing Khmer',
      placeholderKhmer: 'Escribe o pega texto jemer aquí…',
      placeholderSing: 'Escribe o pega Sing Khmer aquí…',
      paste: 'Pegar',
      clear: 'Borrar',
      inputForwardHint: 'Convierte mientras escribes',
      inputReverseHint: 'Las palabras del diccionario se convierten al instante',
      modeGroupLabel: 'Estilo de escritura Sing Khmer',
      modeReadable: 'Fácil de leer',
      modeReadableTitle: 'Usa escrituras completas y fáciles de leer',
      modeShort: 'Abreviado',
      modeShortTitle: 'Usa escrituras cortas, como en los chats',
      emptyForwardTitle: 'El resultado en Sing Khmer aparecerá aquí',
      emptyReverseTitle: 'El resultado en jemer aparecerá aquí',
      emptyForwardDescription: 'Escribe texto jemer a la izquierda para ver la conversión al instante.',
      emptyReverseDescription: 'Escribe Sing Khmer a la izquierda para convertirlo a escritura jemer.',
      outputHintForward: 'Haz clic en una palabra para cambiar su escritura',
      outputHintReverse: 'Las palabras desconocidas no cambian',
      hintLong: 'Estilo de escritura',
      copy: 'Copiar',
      copied: 'Copiado',
      examples: 'Ejemplos',
      exampleTitle: 'Haz clic para probar este ejemplo',
      aboutLabel: 'Acerca de esta aplicación',
      note1Title: 'Diccionario con más de 9.000 palabras',
      note1Text: 'Las palabras jemeres comunes se relacionan con las escrituras Sing Khmer más usadas. Las palabras que no están en el diccionario se transcriben según las reglas de pronunciación.',
      note2Title: 'Haz clic en una palabra para cambiar su escritura',
      note2Text: 'Algunas palabras jemeres tienen varias escrituras. Haz clic en una palabra del resultado para recorrer las alternativas.',
      note3Title: 'Tu privacidad',
      note3Text: 'La conversión se realiza en tu dispositivo. Si usas la traducción, el texto se envía a Vercel y Google Cloud Translation.',
      footerBrand: 'Khmer Translator — creado para quienes escriben en jemer',
      footerSources: 'Datos: Bayon-Labs/typer · M0nGKol/singkhmer · Khmer-Loeun',
      characters: ' caracteres',
      words: ' palabras',
      matched: ' coincidentes',
      unmatched: ' no coincidentes',
      ruleBased: ' según reglas',
      unknownWord: 'No está en el diccionario; se transcribió según las reglas de pronunciación',
      cycleWord: 'Haz clic para cambiar la escritura',
      pasteUnavailable: 'No se puede acceder al portapapeles — haz clic en el campo y pega manualmente',
      pasteFailed: 'No se pudo leer el portapapeles — pega el texto manualmente',
      pasteChanged: 'El texto cambió — vuelve a hacer clic en Pegar',
      clipboardEmpty: 'El portapapeles está vacío',
      pasteSuccess: 'Texto pegado desde el portapapeles',
      pasteDenied: 'Se denegó el acceso al portapapeles — permite el acceso o pega manualmente',
      copyFailed: 'No se pudo copiar automáticamente — selecciona el texto y cópialo manualmente',
      copySuccess: 'Copiado al portapapeles'
    }
  };

  var state = {
    direction: 'forward',
    tool: 'convert',
    language: 'km',
    mode: 'readable',
    overrides: { readable: {}, short: {} },
    last: null,
    translationResult: '',
    translating: false,
    translationRequestId: 0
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
    languageSelect.value = state.language;
    copyLabel.textContent = copyBtn.classList.contains('is-copied') ? t('copied') : t('copy');
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  function populateTranslationLanguages() {
    TRANSLATION_LANGUAGES.forEach(function (language) {
      [sourceLanguageSelect, targetLanguageSelect].forEach(function (select) {
        var option = document.createElement('option');
        option.value = language.code;
        option.textContent = language.name;
        option.lang = language.code;
        select.appendChild(option);
      });
    });
    sourceLanguageSelect.value = 'km';
    targetLanguageSelect.value = 'en';
    updateSwapButton();
  }

  function updateSwapButton() {
    swapTranslationBtn.disabled = sourceLanguageSelect.value === 'auto';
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
    if (state.tool === 'translate') {
      renderTranslation();
      return;
    }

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

  function renderTranslation() {
    var hasOutput = state.translationResult.length > 0;
    output.textContent = state.translationResult;
    output.lang = targetLanguageSelect.value;
    output.hidden = !hasOutput;
    outEmpty.hidden = hasOutput;
    emptyTitle.textContent = t('translateEmptyTitle');
    emptyDescription.textContent = t('translateEmptyDescription');
    inputLabelText.textContent = t('translateInput');
    outputLabelText.textContent = t('translateOutput');
    inputHint.textContent = t('translationLimit');
    outputHintText.textContent = t('translateHint');
    hintLong.hidden = true;
    charCount.textContent = formatCount(input.value.length) + t('characters');
    wordCount.textContent = '';
    clearBtn.disabled = input.value.length === 0;
    copyBtn.disabled = !hasOutput;
    translateBtn.disabled = state.translating || !input.value.trim();
    translateBtn.textContent = t(state.translating ? 'translating' : 'translateButton');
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
      render();
    });
  });

  swapTranslationBtn.addEventListener('click', function () {
    if (sourceLanguageSelect.value === 'auto') return;
    var source = sourceLanguageSelect.value;
    sourceLanguageSelect.value = targetLanguageSelect.value;
    targetLanguageSelect.value = source;
    invalidateTranslation();
    updateSwapButton();
    render();
  });

  function invalidateTranslation() {
    state.translationRequestId += 1;
    state.translating = false;
    state.translationResult = '';
  }

  function switchTool(tool) {
    if (tool !== 'convert' && tool !== 'translate') return;
    if (state.tool === tool) return;
    invalidateTranslation();
    state.tool = tool;
    updateDirectionUI();
    render();
  }

  toolBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTool(btn.getAttribute('data-tool'));
    });
  });

  async function requestTranslation() {
    var text = input.value;
    if (!text.trim() || state.translating) return;
    if (text.length > 5000) {
      showToast(t('translationLimit'));
      return;
    }
    if (window.location.protocol === 'file:') {
      showToast(t('translateNotConfigured'));
      return;
    }

    var requestId = state.translationRequestId + 1;
    state.translationRequestId = requestId;
    state.translationResult = '';
    state.translating = true;
    render();

    try {
      var response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
          source: sourceLanguageSelect.value,
          target: targetLanguageSelect.value
        })
      });
      var result;
      try {
        result = await response.json();
      } catch {
        if (requestId === state.translationRequestId) {
          var isMissingApi = [403, 404, 405, 501].indexOf(response.status) >= 0;
          showToast(t(isMissingApi ? 'translateNotConfigured' : 'translateFailed'));
        }
        return;
      }

      if (requestId !== state.translationRequestId) return;
      if (!response.ok) {
        var errorKey = result && result.error === 'translation_not_configured'
          ? 'translateNotConfigured'
          : result && result.error === 'text_too_long'
            ? 'translationLimit'
            : result && result.error === 'translation_provider_unavailable'
              ? 'translateUnavailable'
              : 'translateFailed';
        showToast(t(errorKey));
        return;
      }
      if (!result || typeof result.translatedText !== 'string') {
        showToast(t('translateFailed'));
        return;
      }

      state.translationResult = result.translatedText;
    } catch {
      if (requestId === state.translationRequestId) {
        var connectionErrorKey = window.location.protocol === 'file:'
          ? 'translateNotConfigured'
          : 'translateUnavailable';
        showToast(t(connectionErrorKey));
      }
    } finally {
      if (requestId === state.translationRequestId) {
        state.translating = false;
        render();
      }
    }
  }

  translateBtn.addEventListener('click', requestTranslation);
  sourceLanguageSelect.addEventListener('change', function () {
    invalidateTranslation();
    updateSwapButton();
    render();
  });
  targetLanguageSelect.addEventListener('change', function () {
    invalidateTranslation();
    render();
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
    var translating = state.tool === 'translate';
    bench.setAttribute('data-direction', state.direction);
    bench.setAttribute('data-tool', state.tool);
    bench.setAttribute('aria-label', t(translating ? 'translatePanelLabel' : (reverse ? 'benchReverse' : 'benchForward')));
    input.lang = translating ? '' : (reverse ? 'en' : 'km');
    input.name = translating ? 'translation-text' : (reverse ? 'sing-khmer' : 'khmer');
    input.placeholder = t(translating ? 'translatePlaceholder' : (reverse ? 'placeholderSing' : 'placeholderKhmer'));
    inputLabelText.textContent = t(translating ? 'translateInput' : (reverse ? 'inputSing' : 'inputKhmer'));
    outputLabelText.textContent = t(translating ? 'translateOutput' : (reverse ? 'inputKhmer' : 'inputSing'));
    inputHint.textContent = t(translating ? 'translationLimit' : (reverse ? 'inputReverseHint' : 'inputForwardHint'));
    emptyTitle.textContent = t(translating ? 'translateEmptyTitle' : (reverse ? 'emptyReverseTitle' : 'emptyForwardTitle'));
    emptyDescription.textContent = t(translating ? 'translateEmptyDescription' : (reverse ? 'emptyReverseDescription' : 'emptyForwardDescription'));
    outputHintText.textContent = t(translating ? 'translateHint' : (reverse ? 'outputHintReverse' : 'outputHintForward'));
    hintLong.textContent = t('hintLong');
    hintLong.hidden = reverse || translating;
    directionBtn.setAttribute('aria-label', t(reverse ? 'switchToForward' : 'switchToReverse'));
    directionBtn.hidden = translating;
    modeSwitch.setAttribute('aria-label', t('modeGroupLabel'));
    modeSwitch.hidden = reverse || translating;
    translationControls.hidden = !translating;
    translateBtn.hidden = !translating;
    examples.hidden = translating;
    toolBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-tool') === state.tool;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (translating) renderTranslation();
  }

  languageSelect.addEventListener('change', function () {
    var language = languageSelect.value;
    if (!Object.prototype.hasOwnProperty.call(TEXT, language)) {
      languageSelect.value = state.language;
      return;
    }
    if (language === state.language) return;
    state.language = language;
    applyLanguage();
    updateDirectionUI();
    rebuildChips();
    render();
  });

  directionBtn.addEventListener('click', function () {
    input.value = state.last ? state.last.output : '';
    state.direction = state.direction === 'forward' ? 'reverse' : 'forward';
    resetOverrides();
    updateDirectionUI();
    rebuildChips();
    render();
    input.focus();
  });

  input.addEventListener('input', function () {
    resetOverrides();
    invalidateTranslation();
    updateChips();
    render();
  });

  clearBtn.addEventListener('click', function () {
    input.value = '';
    resetOverrides();
    invalidateTranslation();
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
    var text = state.tool === 'translate'
      ? state.translationResult
      : state.last && state.last.output;
    if (!text) return;

    function finish(ok) {
      if (!ok) {
        showToast(t('copyFailed'));
        return;
      }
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
  populateTranslationLanguages();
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
