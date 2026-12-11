const CACHE_NAME = 'statszone-v3';
const SHELL = [
  './',
  'manifest.json',
  'icon-192.png',
  'icon-180.png',
  'favicon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Network-first for HTML/JS/JSON so deploys take effect immediately, fallback to cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (err) {
    data = { title: 'StatsZone', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'StatsZone';
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-192.png',
    badge: '/badge-96.png',
    image: data.image || undefined,
    timestamp: Date.now(),
    tag: data.tag || 'sz-live',
    renotify: true,
    data: { url: data.url || './' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  const targetUrl = new URL(target, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const alvo = new URL(targetUrl);
      const pag = (u) => { const p = new URL(u).pathname; return p === '/' ? '/index.html' : p; };
      /* app já aberto na mesma página: só troca o endereço interno, sem recarregar */
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && pag(client.url) === pag(alvo.href) && 'focus' in client) {
          client.postMessage({ sz: 'nav', hash: alvo.hash });
          return client.focus();
        }
      }
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.navigate(targetUrl).then(() => client.focus()).catch(() => client.focus());
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
