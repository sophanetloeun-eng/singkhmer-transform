const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const translate = require('../api/translate');
const languages = require('../translation-languages');

function createResponse() {
  return {
    headers: {},
    statusCode: 0,
    body: undefined,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

async function invoke(method, body) {
  const res = createResponse();
  await translate({ method, body }, res);
  return res;
}

test('only accepts POST requests and disables response caching', async () => {
  const res = await invoke('GET');
  assert.equal(res.statusCode, 405);
  assert.deepEqual(res.body, { error: 'method_not_allowed' });
  assert.equal(res.headers.Allow, 'POST');
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('validates text and supported source and target languages', async () => {
  for (const body of [
    { text: '  ', target: 'en' },
    { text: 'hello', target: 'unsupported' },
    { text: 'hello', source: 'unsupported', target: 'en' },
    { text: 'x'.repeat(translate.MAX_TEXT_LENGTH + 1), target: 'en' }
  ]) {
    const res = await invoke('POST', body);
    assert.equal(res.statusCode, 400);
    assert.equal(typeof res.body.error, 'string');
  }
});

test('returns an explicit configuration error when the server key is missing', async () => {
  const originalKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  delete process.env.GOOGLE_TRANSLATE_API_KEY;
  try {
    const res = await invoke('POST', { text: 'hello', target: 'km' });
    assert.equal(res.statusCode, 503);
    assert.deepEqual(res.body, { error: 'translation_not_configured' });
  } finally {
    if (originalKey === undefined) delete process.env.GOOGLE_TRANSLATE_API_KEY;
    else process.env.GOOGLE_TRANSLATE_API_KEY = originalKey;
  }
});

test('returns unchanged text for matching explicit languages without an API key', async () => {
  const originalKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  delete process.env.GOOGLE_TRANSLATE_API_KEY;
  try {
    const res = await invoke('POST', {
      text: 'សួស្តី',
      source: 'km',
      target: 'km'
    });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      translatedText: 'សួស្តី',
      detectedSourceLanguage: 'km'
    });
  } finally {
    if (originalKey === undefined) delete process.env.GOOGLE_TRANSLATE_API_KEY;
    else process.env.GOOGLE_TRANSLATE_API_KEY = originalKey;
  }
});

test('proxies valid translations without exposing text in the upstream URL', async () => {
  const originalKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  const originalFetch = global.fetch;
  process.env.GOOGLE_TRANSLATE_API_KEY = 'test-secret';
  let requestUrl;
  let requestInit;
  global.fetch = async (url, init) => {
    requestUrl = url;
    requestInit = init;
    return {
      ok: true,
      json: async () => ({
        data: {
          translations: [{
            translatedText: 'Bonjour',
            detectedSourceLanguage: 'en'
          }]
        }
      })
    };
  };

  try {
    const res = await invoke('POST', {
      text: 'Hello',
      source: 'auto',
      target: 'fr'
    });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      translatedText: 'Bonjour',
      detectedSourceLanguage: 'en'
    });
    assert.match(requestUrl, /translation\.googleapis\.com\/language\/translate\/v2/);
    assert.match(requestUrl, /key=test-secret/);
    assert.equal(new URL(requestUrl).searchParams.has('q'), false);
    assert.equal(requestInit.method, 'POST');
    assert.equal(requestInit.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.deepEqual(JSON.parse(requestInit.body), {
      q: 'Hello',
      target: 'fr',
      format: 'text'
    });
    assert.equal(res.headers['Cache-Control'], 'no-store');
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GOOGLE_TRANSLATE_API_KEY;
    else process.env.GOOGLE_TRANSLATE_API_KEY = originalKey;
  }
});

test('returns provider errors without forwarding provider details', async () => {
  const originalKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  const originalFetch = global.fetch;
  process.env.GOOGLE_TRANSLATE_API_KEY = 'test-secret';
  global.fetch = async () => ({
    ok: false,
    json: async () => ({ error: { message: 'private provider detail' } })
  });

  try {
    const res = await invoke('POST', { text: 'hello', target: 'km' });
    assert.equal(res.statusCode, 502);
    assert.deepEqual(res.body, { error: 'translation_provider_failed' });
    assert.equal(JSON.stringify(res.body).includes('private provider detail'), false);
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GOOGLE_TRANSLATE_API_KEY;
    else process.env.GOOGLE_TRANSLATE_API_KEY = originalKey;
  }
});

test('language catalog has unique codes and matches the server allowlist', () => {
  const codes = languages.map(language => language.code);
  assert.ok(codes.length > 100, 'catalog should include the full supported language set');
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual(new Set(codes), translate.SUPPORTED_LANGUAGES);
  for (const language of languages) {
    assert.equal(typeof language.name, 'string');
    assert.ok(language.name.length > 0);
  }
});

test('language selectors are populated from the shared catalog', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const sourceSelect = html.match(/<select id="sourceLanguageSelect"[\s\S]*?<\/select>/);
  const targetSelect = html.match(/<select id="targetLanguageSelect"[\s\S]*?<\/select>/);
  assert.ok(sourceSelect);
  assert.ok(targetSelect);
  assert.deepEqual(Array.from(sourceSelect[0].matchAll(/<option value="([^"]+)"/g), match => match[1]), ['auto']);
  assert.equal(targetSelect[0].includes('<option'), false);
  assert.ok(html.indexOf('<script src="translation-languages.js"></script>') <
    html.indexOf('<script src="app.js"></script>'));
});
