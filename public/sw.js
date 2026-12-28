const CACHE = 'tasks-v3'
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
  const taskId = e.notification.data && e.notification.data.taskId, action = e.action
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => {
    const what = action || 'open'
    if (w.length) { if (taskId) w[0].postMessage({ action: what, taskId }); return w[0].focus() }
    return self.clients.openWindow(taskId ? `./?action=${what}&task=${taskId}` : './')
  }))
})
self.addEventListener('push', e => {
  const d = e.data.json()
  // the task id is also in the tag ("due:<id>:<time>"), for servers that do not send it separately
  const [kind, id] = (d.tag || '').split(':')
  d.taskId = d.taskId || (['due', 'reminded', 'snoozed'].includes(kind) ? id : undefined)
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, tag: d.tag, icon: './icon-192.png', data: { taskId: d.taskId },
    actions: d.taskId ? [{ action: 'done', title: 'Mark complete' }, { action: 'snooze', title: 'Snooze 10 min' }] : [] }))
})
