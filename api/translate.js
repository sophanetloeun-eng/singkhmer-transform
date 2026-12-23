'use strict';

const languageCatalog = require('../translation-languages');
const SUPPORTED_LANGUAGES = new Set(languageCatalog.map(language => language.code));
const MAX_TEXT_LENGTH = 5000;
const GOOGLE_TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';

function respond(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(status).json(body);
}

async function translate(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { error: 'method_not_allowed' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return respond(res, 400, { error: 'invalid_request' });
  }

  const { text, source, target } = body;
  if (typeof text !== 'string' || !text.trim()) {
    return respond(res, 400, { error: 'text_required' });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return respond(res, 400, { error: 'text_too_long' });
  }
  if (source !== undefined && source !== 'auto' && !SUPPORTED_LANGUAGES.has(source)) {
    return respond(res, 400, { error: 'unsupported_source_language' });
  }
  if (typeof target !== 'string' || !SUPPORTED_LANGUAGES.has(target)) {
    return respond(res, 400, { error: 'unsupported_target_language' });
  }

  if (source === target) {
    return respond(res, 200, {
      translatedText: text,
      detectedSourceLanguage: source
    });
  }

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) {
    return respond(res, 503, { error: 'translation_not_configured' });
  }

  const requestBody = { q: text, target, format: 'text' };
  if (source && source !== 'auto') requestBody.source = source;

  let googleResponse;
  try {
    googleResponse = await fetch(
      GOOGLE_TRANSLATE_URL + '?key=' + encodeURIComponent(apiKey),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(requestBody)
      }
    );
  } catch {
    return respond(res, 502, { error: 'translation_provider_unavailable' });
  }

  let payload;
  try {
    payload = await googleResponse.json();
  } catch {
    return respond(res, 502, { error: 'invalid_translation_response' });
  }

  if (!googleResponse.ok) {
    return respond(res, 502, { error: 'translation_provider_failed' });
  }

  const translation = payload && payload.data && payload.data.translations &&
    payload.data.translations[0];
  if (!translation || typeof translation.translatedText !== 'string') {
    return respond(res, 502, { error: 'invalid_translation_response' });
  }

  return respond(res, 200, {
    translatedText: translation.translatedText,
    detectedSourceLanguage: translation.detectedSourceLanguage || source || null
  });
}

module.exports = translate;
module.exports.SUPPORTED_LANGUAGES = SUPPORTED_LANGUAGES;
module.exports.MAX_TEXT_LENGTH = MAX_TEXT_LENGTH;
