/* app antigo do GitHub Pages: remove o cache e se desliga; o StatsZone agora é statszone.vercel.app */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    try { for (const k of await caches.keys()) await caches.delete(k); } catch (err) {}
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) { try { c.navigate('https://statszone.vercel.app/'); } catch (err) {} }
  })());
});
