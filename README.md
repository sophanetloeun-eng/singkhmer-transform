# ស៊ីងខ្មែរ — Khmer → Sing Khmer

Mini app បម្លែង **អក្សរខ្មែរ ↔ ស៊ីងខ្មែរ (Sing Khmer)** ដែលគេប្រើសរសេរក្នុងឆាតប្រចាំថ្ងៃ។
An offline-first web app that converts Khmer script to romanized chat Khmer and back.

![desktop preview](../browser-screenshots/sing-khmer-desktop.png)

## របៀបប្រើ

បើក `index.html` ក្នុង browser ណាមួយ (គ្រាន់តែ double-click ក៏បាន) — មិនត្រូវការអ៊ីនធឺណិត ឬ server ទេ។

1. វាយអក្សរ ចុច **បិទភ្ជាប់** ឬ **ស្កេនរូបភាព** ដើម្បីទាញយកអក្សរពីរូបភាព — លទ្ធផលស៊ីងខ្មែរបង្ហាញភ្លាមៗ។ OCR ដំណើរការនៅក្នុង browser ហើយរក្សាទុកតែអក្សរដែលស្គាល់បានក្នុងប្រអប់បញ្ចូល។
2. ជ្រើសរបៀប **អានងាយ** (ពេញៗ ងាយអាន) ឬ **ខ្លីលឿន** (ខ្លីៗ ដូចពេលឆាត)។
3. ចុចលើពាក្យណាមួយក្នុងលទ្ធផល ដើម្បីប្តូររបៀបសរសេររបស់ពាក្យនោះ (ការជ្រើសរើសចងចាំតាមរបៀបនីមួយៗ)។
4. អ្នកគ្រប់គ្រងបន្ថែមពាក្យថ្មីៗនៅទំព័រ `admin.html` (ទំព័រដាច់ដោយឡែក ចូលបានតាមតំណ **គ្រប់គ្រង** លើរបារម៉ឺនុយ)។ ត្រូវបញ្ចូលលេខសម្ងាត់ជាមុនសិន (លេខសម្ងាត់ដើម `1234` — កែបានក្នុង `ADMIN_PASSCODE` នៅដើម `assets/js/admin.js`)។ ពាក្យត្រូវបានរក្សាទុកក្នុងឧបករណ៍នេះ ហើយទំព័របម្លែងប្រើវាភ្លាមៗទាំងពេលបម្លែងទៅមុខ ទាំងពេលបម្លែងត្រឡប់។ ក្នុងបញ្ជី ចុច **សាក** ដើម្បីបើកពាក្យនោះក្នុងកម្មវិធីបម្លែង។
5. ចុច **ប្តូរទិស** ដើម្បីបម្លែងស៊ីងខ្មែរត្រឡប់ទៅជាអក្សរខ្មែរ។ ការបម្លែងត្រឡប់ប្រើវចនានុក្រម ដូច្នេះពាក្យមិនស្គាល់នៅដដែល ហើយពាក្យដែលសរសេរដូចគ្នាច្រើនន័យនឹងជ្រើសតាមប្រេកង់ក្នុងវចនានុក្រម។
6. ចុច **ចម្លង** ដើម្បីចម្លងលទ្ធផលទាំងមូល។

### អ្វីដែលគាំទ្រ

- វចនានុក្រម ~៩,៣០០ ពាក្យ + ការបំបែកពាក្យដោយ DP (ពាក្យផ្សំដូចជា `សាលារៀន`, `ថ្ងៃនេះ` ត្រូវបានផ្គុំដោយស្វ័យប្រវត្តិ)
- ពាក្យក្រៅបញ្ជី → សរសេរតាមក្បួនបញ្ចេញសំឡេង ហើយសម្គាល់ដោយបន្ទាត់ចុចក្រោមពណ៌ (ចុចដើម្បីប្តូរបានដែរ)
- វចនានុក្រមផ្ទាល់ខ្លួន (អ្នកគ្រប់គ្រង)៖ ទំព័រ `admin.html` មានលេខសម្ងាត់ការពារ ហើយអាចបន្ថែម កែ លុប ឬសាកពាក្យថ្មីៗបាន៖ ពាក្យកំពុងផ្ទុកនៅ Supabase (បើកការដ្ឋាន `assets/js/supabase-config.js`) ហើយបានផ្ទុកនៅ `localStorage` ក្រោម key `singkhmer.customWords.v1` នៅពេលខ្វត់ ឬមិនអាចទាក់ទង។ ទំព័របម្លែងអានពាក្យទាំងនេះដោយស្វ័យប្រវត្តិ រួមទាំងពី tab ផ្សេង។ ពាក្យផ្ទាល់ខ្លួនអាចជំនួសពាក្យក្នុងវចនានុក្រមដើម ហើយបង្ហាញពណ៌ខៀវបៃតងក្នុងលទ្ធផល។ ពាក្យដែលមានចន្លោះ (ឧ. `sala rean`) ត្រូវបានផ្គូផ្គងជាឃ្លាពេលបម្លែងត្រឡប់។
- លេខសម្ងាត់ និងទិន្នន័យពាក្យស្ថិតនៅក្នុង browser តែប៉ុណ្ណោះ (client-side) — មិនមែនជាសុវត្ថិភាពម៉ាស៊ីនមេទេ ហើយពាក្យដែលបន្ថែមនឹងឃើញតែលើឧបករណ៍/browser នោះប៉ុណ្ណោះ លុសល្មមថាបានផ្ទុកនៅ Supabase (បើកការដ្ឋាន)។ បើចង់ឱ្យអ្នកទស្សនាទាំងអស់ឃើញ ត្រូវបញ្ចូលពាក្យទៅ `assets/js/lexicon.js` (តាម `tools/build_lexicon.py`) ឬដាក់ backend ចែករំលែក។
- បម្លែងត្រឡប់ស៊ីងខ្មែរ → ខ្មែរ តាមវចនានុក្រម; ពាក្យដែលរកមិនឃើញនៅដដែល
- ស្កេន និងរកឃើញអក្សរខ្មែរ ឬឡាតាំងពីរូបភាពក្នុងឧបករណ៍ ដោយប្រើ Tesseract.js; កំណត់ទិសបម្លែងតាមអក្សរដែលរកឃើញ ហើយមិនបញ្ជូនរូបភាពទៅម៉ាស៊ីនមេទេ
- សញ្ញាវណ្ណយុត្តិខ្មែរ៖ `។ → .`, `៕ → !`, `៖ → :`, `៘៙៚ → ...`, `ៗ → 2`
- លេខខ្មែរ → លេខអារ៉ាប់ (`២០២៦ → 2026`)
- រក្សាអក្សរឡាតាំង លេខ emoji និងបន្ទាត់ថ្មីដដែល
- របារម៉ឺនុយ (nav bar) ខាងលើ៖ តំណរហ័សទៅ **បម្លែង / ឧទាហរណ៍ / របៀបប្រើ** ជាមួយ scroll-spy និង `aria-current` ព្រមទាំងតំណ **គ្រប់គ្រង** (មានរូបសោ) ទៅទំព័រ `admin.html`; ទំព័រអ្នកគ្រប់គ្រងមានតំណ **បម្លែង / គ្រប់គ្រង** និងប៊ូតុងចាកចេញនៅលើរបារតែមួយ
- Responsive (desktop / tablet / mobile), keyboard accessible, `prefers-reduced-motion`
- គ្មាន framework ឬ CDN; ការបម្លែង និង OCR ដំណើរការក្នុងឧបករណ៍ — អត្ថបទ និងរូបភាពរបស់អ្នកមិនត្រូវបានបញ្ជូនទៅម៉ាស៊ីនមេទេ

## រចនាសម្ព័ន្ធឯកសារ

```text
sing-khmer/
├── index.html                 # ទំព័របម្លែង (បើកដោយផ្ទាល់ ឬ double-click)
├── admin.html                 # ទំព័រអ្នកគ្រប់គ្រង (ភ្ជាប់ពីតំណ "គ្រប់គ្រង" លើរបារម៉ឺនុយ)
├── assets/
│   ├── css/
│   │   ├── styles.css         # រចនាប័ទ្មរួម + @font-face
│   │   └── admin.css          # រចនាប័ទ្មទំព័រអ្នកគ្រប់គ្រង
│   ├── js/
│   │   ├── app.js             # UI glue របស់ទំព័របម្លែង
│   │   ├── admin.js           # លេខសម្ងាត់ + តក្កវិជ្ជាវចនានុក្រមផ្ទាល់ខ្លួន
│   │   ├── database.js        # Data layer: Supabase REST (បើក) ឬ localStorage
│   │   ├── supabase-config.js # URL + anon key របស់គម្រោង Supabase (ទទួលទាន់)
│   │   ├── engine.js          # Engine (segmenter, romanizer, reverse)
│   │   └── lexicon.js         # វចនានុក្រម (generate ដោយ tools/build_lexicon.py)
│   └── fonts/                 # Moul, Kantumruy Pro, Space Grotesk (woff2)
├── supabase/schema.sql        # Table + RLS សម្រាប់ការផ្ទុកពាក្យច្រើន
├── vendor/tesseract/          # Tesseract.js + WASM + ទិន្នន័យភាសា OCR
├── tools/build_lexicon.py     # Script សាងសង់ assets/js/lexicon.js
├── tests/                     # ការសាកល្បង (node --test tests/*.test.js)
└── README.md
```

| ឯកសារ | តួនាទី |
| --- | --- |
| `index.html` | ទំព័រ UI (ភាសាខ្មែរ, inline SVG, data-URI favicon) |
| `admin.html` | ទំព័រអ្នកគ្រប់គ្រង (មានលេខសម្ងាត់ការពារ) សម្រាប់បន្ថែម/កែ/លុបពាក្យផ្ទាល់ខ្លួន |
| `assets/css/styles.css` | រចនាប័ទ្មទាំងអស់ + `@font-face` សម្រាប់ពុម្ពអក្សរក្នុងស្រុក |
| `assets/css/admin.css` | រចនាប័ទ្មទំព័រអ្នកគ្រប់គ្រង (ប្រើ tokens ពី `styles.css`) |
| `assets/js/app.js` | UI glue៖ render លទ្ធផល, ចុចប្តូរពាក្យ, mode, ចម្លង, ឧទាហរណ៍ |
| `assets/js/admin.js` | លេខសម្ងាត់ (`ADMIN_PASSCODE`) និងតក្កវិជ្ជាវចនានុក្រមផ្ទាល់ខ្លួន |
| `assets/js/database.js` | Data layer — Supabase REST ពេលកំណត់ព័ត៌មាន ដើម្បី `localStorage` ពេលខ្វត់; merge, upsert, delete, clear |
| `assets/js/supabase-config.js` | `url` និង `anonKey` របស់គម្រោង Supabase — ទទួលទាន់ = ដំណើរការផ្ទុកពាក្យច្រើន |
| `supabase/schema.sql` | Table `singkhmer_words` + trigger `updated_at` + policy RLS (select ដល់អ្នកទាំងអស់, write តាម `authenticated`) |
| `assets/js/engine.js` | Engine៖ segmenter, rule-based romanizer, reverse dictionary, renderer, `window.SingKhmerEngine` |
| `assets/js/lexicon.js` | វចនានុក្រមដែល generate ដោយ `tools/build_lexicon.py` (កុំកែដោយដៃ) |
| `assets/fonts/` | Moul, Kantumruy Pro, Space Grotesk (woff2, ក្នុងស្រុក) |
| `tools/build_lexicon.py` | Script សាងសង់ `assets/js/lexicon.js` ពីទិន្នន័យខាងក្រោម |
| `vendor/tesseract/` | Tesseract.js, WebAssembly core និងទិន្នន័យ OCR ភាសាខ្មែរ/អង់គ្លេស (Apache 2.0) |

### Engine API (សម្រាប់ប្រើបន្ត)

```js
// window.SingKhmerEngine
const res = SingKhmerEngine.convert('សួស្តីបង! មានសុខភាពល្អទេ?', { mode: 'short' });
res.output; // "sursdey bg! mean sokhapheap lo te?"
res.parts;  // [{t:'word', i:0, s:'sursdey', kh:'សួស្តី'}, {t:'text', s:' '}, ...]
res.words;  // [{kh, out, base, choices, overridden, unknown}, ...]
res.stats;  // {inputChars, outputChars, words, unknown}
SingKhmerEngine.render('សួស្តីបង!'); // plain string
SingKhmerEngine.reverse('sursdey bong!').output; // "សួស្ដី បង!"

// វចនានុក្រមផ្ទាល់ខ្លួន (custom words)
SingKhmerEngine.addWord('សាលារៀន', { readable: 'sala rean', short: 'sl rean' }); // { ok: true, updated: false, entry }
SingKhmerEngine.listWords();      // [{ kh, readable, short }, ...]
SingKhmerEngine.removeWord('សាលារៀន');
SingKhmerEngine.setWords([...]);  // replace all (used when restoring from storage)
```

## សាងសង់វចនានុក្រមឡើងវិញ (optional)

`assets/js/lexicon.js` ត្រូវបាន commit រួចហើយ — មិនចាំបាច់សាងសង់ឡើងវិញទេ។ បើចង់កែពាក្យ សូមកែតារាង `PREFER` / `SHORT` / `EXTRA` ក្នុង `tools/build_lexicon.py` រួចរត់៖

```bash
python3 tools/build_lexicon.py \
  --typer  /path/to/Bayon-Labs/typer \
  --seed   /path/to/M0nGKol/singkhmer \
  --loeun  /path/to/Khmer-Loeun
```

## ការដំឡើង Supabase (ផ្ទុកពាក្យច្រើន)

1. បង្កើត project នៅ [supabase.com] ហើយចម្លង **Project URL** និង **anon key** ពី
   Settings → API។
2. ដំណើកទិន្នន័យ៖ ចម្លង `supabase/schema.sql` ទៅ SQL editor ឬ `supabase db push`។
3. ដំឡើងតម្លៃក្នុង `assets/js/supabase-config.js` (`url` និង `anonKey`)។
4. ផ្ទុក `admin.html` និង `index.html` នៅក្នុង project ដូចគ្នា (GitHub Pages,
   Netlify, hayក្នុង folder ដែលមាន HTTPS) — `file://` ក៏ដែរ ប្រសិនបើមិនចាប់អាក្រហ្មចាប់ផ្តើម។
5. ពាក្យថ្មីនឹងបង្ហាញនៅ `admin.html` ជាពណ៌សូទ្ប បើមិនអាចទាក់ទង Supabase
   បាន (រក្សាទុកនៅក្នុង browser)។ ពេលមានអាសយដ្ឋាន វានឹងបម្លាំងមកវិញ។

ការសាកល្បង៖ `node --test tests/database.test.js tests/admin-write.test.js`
(ជាមួយ `tests/fake-backend-flow.js` សម្រាប់ flow ពេលមានម៉ូឌែម Supabase)។

## ទិន្នន័យ និងអាជ្ញាបណ្ណ

- Spelling data: [Bayon-Labs/typer](https://github.com/Bayon-Labs/typer) (MIT)
- Seed spellings: [M0nGKol/singkhmer](https://github.com/M0nGKol/singkhmer) (CC BY 4.0)
- Dictionary variants: [Khmer-Loeun](https://github.com/chhay-sophal/Khmer-Loeun) (MIT)
- Fonts: Moul, Kantumruy Pro, Space Grotesk (SIL Open Font License 1.1)
