// network first, cached copy when offline
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  e.respondWith(fetch(req).then(res => {
    const copy = res.clone()
    if (res.ok) caches.open('tasks-v1').then(c => c.put(req, copy))
    return res
  }).catch(() => caches.match(req).then(hit => hit || caches.match('/'))))
})
