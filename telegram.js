/* telegram.js — Telegram Mini App glue for ស៊ីងខ្មែរ
   A safe no-op in a regular browser. Inside Telegram it expands the Web App,
   paints the Telegram chrome with our paper colour, and exposes haptic helpers
   (impact / select / notify) for app.js. */
(function () {
  'use strict';

  var TG = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  // Telegram launches the page with tgWebAppData / tgWebAppPlatform in the hash.
  var active = !!(TG && (TG.initData || (TG.platform && TG.platform !== 'unknown')));

  var api = {
    active: active,
    platform: active ? TG.platform : 'web',
    version: active ? TG.version : null,
    impact: function () {},
    select: function () {},
    notify: function () {}
  };
  window.SingKhmerTG = api;
  if (!active) return;

  var PAPER = '#F3EAD8'; // keep in sync with --paper in styles.css

  function atLeast(ver) {
    try {
      return typeof TG.isVersionAtLeast === 'function' ? TG.isVersionAtLeast(ver) : false;
    } catch (err) {
      return false;
    }
  }

  function haptic(method, arg) {
    if (!atLeast('6.1')) return;
    try {
      var hf = TG.HapticFeedback;
      if (hf && typeof hf[method] === 'function') hf[method](arg);
    } catch (err) { /* haptics are best-effort */ }
  }

  api.impact = function (style) { haptic('impactOccurred', style || 'light'); };
  api.select = function () { haptic('selectionChanged'); };
  api.notify = function (type) { haptic('notificationOccurred', type || 'success'); };

  var root = document.documentElement;
  root.classList.add('is-telegram');
  root.setAttribute('data-tg-platform', TG.platform || 'unknown');

  try {
    TG.ready();  // hide the Telegram loading placeholder
    TG.expand(); // use the full available height
  } catch (err) {}

  // Match the Telegram header, canvas and bottom bar to the parchment paper.
  try {
    if (atLeast('6.1')) {
      TG.setHeaderColor(atLeast('6.9') ? PAPER : 'bg_color');
      TG.setBackgroundColor(PAPER);
    }
    if (atLeast('7.10') && typeof TG.setBottomBarColor === 'function') {
      TG.setBottomBarColor(PAPER);
    }
  } catch (err) {}
})();
