global.window = globalThis;
require('../lexicon.js');

const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');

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

test('ខឹង uses khg in both conversion directions', () => {
  assert.equal(engine.convert('ខឹង').output, 'khg');
  assert.equal(engine.convert('ខឹង', { mode: 'short' }).output, 'khg');
  assert.equal(engine.reverse('khg').output, 'ខឹង');
  assert.equal(engine.reverse('khoeng').output, 'khoeng');
});
