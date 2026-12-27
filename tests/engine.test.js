global.window = globalThis;
require('../assets/js/lexicon.js');

const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../assets/js/engine.js');

test('reverse converts readable and short dictionary spellings', () => {
  assert.equal(engine.reverse('bong bg').output, 'បង បង');
});

test('reverse preserves punctuation and unmatched words', () => {
  const result = engine.reverse('HELLO, bong!');
  assert.equal(result.output, 'HELLO, បង!');
  assert.equal(result.stats.words, 1);
  assert.equal(result.stats.unknown, 1);
});

test('reverse resolves ambiguous spellings to the most frequent dictionary entry', () => {
  assert.equal(engine.reverse('mean').output, 'មាន');
});

test('reverse uses the curated Khmer spelling for hot', () => {
  assert.equal(engine.reverse('hot').output, 'ហត់');
});

test('lov and lv both resolve to the curated Khmer spelling Lov', () => {
  assert.equal(engine.convert('ឡូវ', { mode: 'readable' }).output, 'lov');
  assert.equal(engine.convert('ឡូវ', { mode: 'short' }).output, 'lv');
  assert.equal(engine.reverse('lov').output, 'ឡូវ');
  assert.equal(engine.reverse('lv').output, 'ឡូវ');
});

test('custom words are segmented, converted and reversed', () => {
  const added = engine.addWord('សាលារៀន', { readable: 'sala rean', short: 'sl rean' });
  assert.deepEqual(added, {
    ok: true,
    updated: false,
    entry: { kh: 'សាលារៀន', readable: 'sala rean', short: 'sl rean' }
  });

  const readable = engine.convert('ខ្ញុំចង់ទៅសាលារៀន', { mode: 'readable' });
  assert.equal(readable.output, 'knh jg tv sala rean');
  const customWord = readable.words.find(function (w) { return w.kh === 'សាលារៀន'; });
  assert.equal(customWord.custom, true);
  assert.deepEqual(customWord.choices, ['sala rean', 'sl rean']);
  assert.equal(engine.convert('ខ្ញុំចង់ទៅសាលារៀន', { mode: 'short' }).output, 'knh jg tv sl rean');

  // Multi-word custom spellings reverse as a phrase; word boundaries are respected.
  assert.equal(engine.reverse('tov sala rean').output, 'ទៅ សាលារៀន');
  assert.equal(engine.reverse('SALA REAN nv sl rean').output, 'សាលារៀន នៅ សាលារៀន');
  assert.equal(engine.reverse('xsala reanx').output, 'xsala reanx');

  assert.equal(engine.removeWord('សាលារៀន'), true);
  assert.equal(engine.convert('ខ្ញុំចង់ទៅសាលារៀន', { mode: 'readable' }).output, 'knh jg tv sala rean');
  assert.equal(engine.reverse('tov sala rean').output, 'ទៅ សាលា រៀន');
});

test('custom words can override built-in words and be removed again', () => {
  assert.equal(engine.convert('សួស្តី', { mode: 'readable' }).output, 'sursdey');
  const added = engine.addWord('សួស្តី', { readable: 'suasdey' });
  assert.equal(added.ok, true);
  assert.equal(added.updated, false);
  assert.equal(engine.convert('សួស្តី', { mode: 'short' }).output, 'suasdey');
  assert.equal(engine.reverse('suasdey').output, 'សួស្តី');

  const updated = engine.addWord('សួស្តី', { readable: 'sursdey', short: 'sd' });
  assert.equal(updated.ok, true);
  assert.equal(updated.updated, true);
  assert.equal(engine.convert('សួស្តី', { mode: 'short' }).output, 'sd');
  assert.equal(engine.reverse('sd').output, 'សួស្តី');

  assert.equal(engine.removeWord('សួស្តី'), true);
  assert.equal(engine.convert('សួស្តី', { mode: 'readable' }).output, 'sursdey');
  assert.equal(engine.isBuiltin('សួស្តី'), true);
  assert.equal(engine.isBuiltin('សាលារៀន'), false);
  assert.equal(engine.removeWord('សួស្តី'), false);
});

test('custom words validate input and can be restored with setWords', () => {
  assert.deepEqual(engine.addWord('', { readable: 'x' }), { ok: false, error: 'empty-word' });
  assert.deepEqual(engine.addWord('abc', { readable: 'x' }), { ok: false, error: 'invalid-word' });
  assert.deepEqual(engine.addWord('កូន ខ្ញុំ', { readable: 'x' }), { ok: false, error: 'invalid-word' });
  assert.deepEqual(engine.addWord('កូន', { readable: '   ' }), { ok: false, error: 'empty-readable' });
  assert.deepEqual(engine.addWord('កូន', { readable: '123' }), { ok: false, error: 'invalid-readable' });
  assert.deepEqual(engine.addWord('កូន', { readable: 'kon', short: 'k!' }), { ok: false, error: 'invalid-short' });

  const restored = engine.setWords([
    { kh: 'អីចឹង', readable: 'Ei  Jeng' },
    { kh: 'bad', readable: 'nope' },
    { kh: 'សាលារៀន', readable: 'sala rean', short: 'slrean' },
    { kh: 'អីចឹង', readable: 'ignored duplicate' }
  ]);
  assert.deepEqual(restored, [
    { kh: 'អីចឹង', readable: 'ei jeng', short: 'ei jeng' },
    { kh: 'សាលារៀន', readable: 'sala rean', short: 'slrean' }
  ]);
  assert.equal(engine.stats().custom, 2);
  assert.equal(engine.convert('អីចឹង', { mode: 'short' }).output, 'ei jeng');
  assert.equal(engine.lookup('អីចឹង').custom, true);

  engine.clearWords();
  assert.deepEqual(engine.listWords(), []);
  assert.equal(engine.stats().custom, 0);
  assert.notEqual(engine.convert('អីចឹង', { mode: 'readable' }).output, 'ei jeng');
});
