/* The valley is resting. This worker removes only the valley's own offline copies and then itself. Saved drawings stay. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (/^rexie-(valley|racer)/.test(k)) await caches.delete(k); await self.registration.unregister(); for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {}); })()));
