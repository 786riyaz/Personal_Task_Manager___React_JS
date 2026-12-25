// PWA Service Worker
// Network first, cached copy when offline

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();

        if (response.ok) {
          caches.open("tasks-v1").then((cache) => {
            cache.put(request, copy);
          });
        }

        return response;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        // Return application shell for offline navigation
        if (request.mode === "navigate") {
          return caches.match(self.registration.scope);
        }

        return new Response("Offline - Resource unavailable", {
          status: 503,
          statusText: "Service Unavailable",
        });
      }),
  );
});

// Tapping a notification focuses the app, or opens it
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const app = clients.find((c) => c.url.startsWith(self.registration.scope));
      return app ? app.focus() : self.clients.openWindow(self.registration.scope);
    }),
  );
});
