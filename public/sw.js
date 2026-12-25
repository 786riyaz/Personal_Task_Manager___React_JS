const CACHE = 'tasks-v2'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())))
// network first, saved copy when offline; Supabase requests are left alone
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone()
    if (res.ok) caches.open(CACHE).then(c => c.put(e.request, copy))
    return res
  }).catch(() => caches.match(e.request, { ignoreSearch: true })))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')))
})
self.addEventListener('push', e => {
  const d = e.data.json()
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, tag: d.tag, icon: './icon-192.png' }))
})
