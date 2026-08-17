var CACHE_NAME = 'puppy-apple-v1';
var CACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(CACHE_URLS).catch(function() {});
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(name) {
          return name !== CACHE_NAME;
        }).map(function(name) {
          return caches.delete(name);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', function(e) {
  if (e.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', function(e) {
  var url = e.request.url;
  if (url.indexOf('kvdb.io') >= 0 || url.indexOf('/api/') >= 0 || url.indexOf('trycloudflare.com') >= 0) {
    return;
  }
  e.respondWith(
    fetch(e.request).then(function(resp) {
      if (resp && resp.status === 200 && e.request.method === 'GET') {
        var respClone = resp.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(e.request, respClone).catch(function() {});
        });
      }
      return resp;
    }).catch(function() {
      return caches.match(e.request).then(function(response) {
        return response || caches.match('./index.html');
      });
    })
  );
});
