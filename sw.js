/**
 * sw.js — Service Worker PWA Portal Agronomi (gas-pwa-github + gas-scale-turbo2).
 * Meng-cache aset statis saja; API Google Apps Script (script.google.com) TIDAK PERNAH di-cache.
 */

var CACHE_NAME = 'portal-agronomi-v1.0.0';
var STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/config.js',
  './js/ikon.js',
  './js/qrcode.js',
  './js/charts.js',
  './js/struk.js',
  './js/api.js',
  './js/demo.js',
  './js/pages.js',
  './js/app.js',
  './icons/icon.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // Permintaan ke Google Apps Script / Google OAuth tidak boleh diambil dari cache SW
  if (url.origin.indexOf('script.google.com') !== -1 || url.origin.indexOf('googleusercontent.com') !== -1 || url.origin.indexOf('accounts.google.com') !== -1) {
    event.respondWith(fetch(req));
    return;
  }

  // Navigasi HTML: jaringan dulu, fallback ke cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  // Aset statis: cache-dulu + segarkan di latar (SWR)
  event.respondWith(
    caches.match(req).then(function (cached) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, clone); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || net;
    })
  );
});
