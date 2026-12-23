# ស៊ីងខ្មែរ — Khmer → Sing Khmer

Mini app បម្លែង **អក្សរខ្មែរ ↔ ស៊ីងខ្មែរ (Sing Khmer)** ដែលគេប្រើសរសេរក្នុងឆាតប្រចាំថ្ងៃ។
An offline-first web app that converts Khmer script to romanized chat Khmer and back.

![desktop preview](../browser-screenshots/sing-khmer-desktop.png)

## របៀបប្រើ

បើក `index.html` ក្នុង browser ណាមួយ (គ្រាន់តែ double-click ក៏បាន) — មិនត្រូវការអ៊ីនធឺណិត ឬ server ទេ។

ប្រើប៊ូតុង **English** ក្នុងរបារខាងលើ ដើម្បីប្តូរភាសាចំណុចប្រទាក់ទៅអង់គ្លេស។

1. វាយអក្សរ ឬចុច **បិទភ្ជាប់** ដើម្បីបញ្ចូលពីក្តារតម្បៀតខ្លីក្នុងប្រអប់ខាងឆ្វេង — លទ្ធផលស៊ីងខ្មែរបង្ហាញភ្លាមៗ។ បើ browser មិនអនុញ្ញាត សូមបិទភ្ជាប់ដោយដៃ។
2. ជ្រើសរបៀប **អានងាយ** (ពេញៗ ងាយអាន) ឬ **ខ្លីលឿន** (ខ្លីៗ ដូចពេលឆាត)។
3. ចុចលើពាក្យណាមួយក្នុងលទ្ធផល ដើម្បីប្តូររបៀបសរសេររបស់ពាក្យនោះ (ការជ្រើសរើសចងចាំតាមរបៀបនីមួយៗ)។
4. ចុច **ប្តូរទិស** ដើម្បីបម្លែងស៊ីងខ្មែរត្រឡប់ទៅជាអក្សរខ្មែរ។ ការបម្លែងត្រឡប់ប្រើវចនានុក្រម ដូច្នេះពាក្យមិនស្គាល់នៅដដែល ហើយពាក្យដែលសរសេរដូចគ្នាច្រើនន័យនឹងជ្រើសតាមប្រេកង់ក្នុងវចនានុក្រម។
5. ចុច **ចម្លង** ដើម្បីចម្លងលទ្ធផលទាំងមូល។

### អ្វីដែលគាំទ្រ

- វចនានុក្រម ~៩,៣០០ ពាក្យ + ការបំបែកពាក្យដោយ DP (ពាក្យផ្សំដូចជា `សាលារៀន`, `ថ្ងៃនេះ` ត្រូវបានផ្គុំដោយស្វ័យប្រវត្តិ)
- ពាក្យក្រៅបញ្ជី → សរសេរតាមក្បួនបញ្ចេញសំឡេង ហើយសម្គាល់ដោយបន្ទាត់ចុចក្រោមពណ៌ (ចុចដើម្បីប្តូរបានដែរ)
- បម្លែងត្រឡប់ស៊ីងខ្មែរ → ខ្មែរ តាមវចនានុក្រម; ពាក្យដែលរកមិនឃើញនៅដដែល
- សញ្ញាវណ្ណយុត្តិខ្មែរ៖ `។ → .`, `៕ → !`, `៖ → :`, `៘៙៚ → ...`, `ៗ → 2`
- លេខខ្មែរ → លេខអារ៉ាប់ (`២០២៦ → 2026`)
- រក្សាអក្សរឡាតាំង លេខ emoji និងបន្ទាត់ថ្មីដដែល
- Responsive (desktop / tablet / mobile), keyboard accessible, `prefers-reduced-motion`
- Khmer and English interface
- គ្មាន framework, គ្មាន CDN, គ្មាន network request — អក្សររបស់អ្នកមិនចេញពីឧបករណ៍ឡើយ

## Telegram Mini App

The app is a static site and can run as a Telegram Mini App without a bot token or backend.

1. In the repository, open **Settings → Pages** and set the build source to **GitHub Actions**.
2. Push to `main` (or manually run **Deploy Telegram Mini App** from the Actions tab). After deployment, the app URL is `https://sophanetloeun-eng.github.io/singkhmer-transform/`.
3. In [@BotFather](https://t.me/BotFather), choose your bot under `/mybots`, open **Bot Settings → Configure Mini App**, enable it, and set the app URL. See the [Telegram Mini Apps guide](https://core.telegram.org/bots/webapps) for other launch options.

## រចនាសម្ព័ន្ធឯកសារ

| ឯកសារ | តួនាទី |
| --- | --- |
| `index.html` | ទំព័រ UI (ភាសាខ្មែរ, inline SVG, data-URI favicon) |
| `styles.css` | រចនាប័ទ្មទាំងអស់ + `@font-face` សម្រាប់ពុម្ពអក្សរក្នុងស្រុក |
| `app.js` | UI glue៖ render លទ្ធផល, ចុចប្តូរពាក្យ, mode, ចម្លង, ឧទាហរណ៍ |
| `engine.js` | Engine៖ segmenter, rule-based romanizer, reverse dictionary, renderer, `window.SingKhmerEngine` |
| `lexicon.js` | វចនានុក្រមដែល generate ដោយ `tools/build_lexicon.py` (កុំកែដោយដៃ) |
| `fonts/` | Moul, Kantumruy Pro, Space Grotesk (woff2, ក្នុងស្រុក) |
| `tools/build_lexicon.py` | Script សាងសង់ `lexicon.js` ពីទិន្នន័យខាងក្រោម |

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
```

## សាងសង់វចនានុក្រមឡើងវិញ (optional)

`lexicon.js` ត្រូវបាន commit រួចហើយ — មិនចាំបាច់សាងសង់ឡើងវិញទេ។ បើចង់កែពាក្យ សូមកែតារាង `PREFER` / `SHORT` / `EXTRA` ក្នុង `tools/build_lexicon.py` រួចរត់៖

```bash
python3 tools/build_lexicon.py \
  --typer  /path/to/Bayon-Labs/typer \
  --seed   /path/to/M0nGKol/singkhmer \
  --loeun  /path/to/Khmer-Loeun
```

## ទិន្នន័យ និងអាជ្ញាបណ្ណ

- Spelling data: [Bayon-Labs/typer](https://github.com/Bayon-Labs/typer) (MIT)
- Seed spellings: [M0nGKol/singkhmer](https://github.com/M0nGKol/singkhmer) (CC BY 4.0)
- Dictionary variants: [Khmer-Loeun](https://github.com/chhay-sophal/Khmer-Loeun) (MIT)
- Fonts: Moul, Kantumruy Pro, Space Grotesk (SIL Open Font License 1.1)
