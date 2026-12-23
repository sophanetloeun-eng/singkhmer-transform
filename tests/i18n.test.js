const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = appSource.indexOf('  var TEXT = ') + '  var TEXT = '.length;
const end = appSource.indexOf('\n\n  var state = ', start);
assert.ok(start >= '  var TEXT = '.length && end > start, 'translation table should exist');

const literal = appSource.slice(start, end).trim();
assert.ok(literal.endsWith(';'), 'translation table should end with a semicolon');
const translations = vm.runInNewContext(`(${literal.slice(0, -1)})`);

test('each selectable language has a complete translation table', () => {
  const expectedKeys = Object.keys(translations.km).sort();
  for (const [locale, strings] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(strings).sort(), expectedKeys, `${locale} has missing or extra keys`);
    for (const [key, value] of Object.entries(strings)) {
      assert.equal(typeof value, 'string', `${locale}.${key} should be a string`);
    }
  }
});

test('the language menu offers every translation table', () => {
  const languageSelect = htmlSource.match(/<select[\s\S]*?id="languageSelect"[\s\S]*?<\/select>/);
  assert.ok(languageSelect, 'interface language selector should exist');
  const options = Array.from(languageSelect[0].matchAll(/<option value="([^"]+)"/g), match => match[1]);
  assert.deepEqual(options, Object.keys(translations));
});

test('all UI translation references exist in every locale', () => {
  const keys = new Set(Object.keys(translations.km));
  const htmlKeys = Array.from(
    htmlSource.matchAll(/data-i18n(?:-aria|-title)?="([^"]+)"/g),
    match => match[1]
  );
  const appKeys = Array.from(appSource.matchAll(/\bt\('([^']+)'\)/g), match => match[1]);

  for (const key of [...htmlKeys, ...appKeys]) {
    assert.ok(keys.has(key), `translation key "${key}" is missing`);
  }
});
