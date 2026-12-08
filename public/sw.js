self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", (event) => {
  const action = event.action;
  event.notification.close();

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            client.postMessage({
              type: "OPTICGUARD_NOTIFICATION_ACTION",
              action: action || "focus",
            });
            return;
          }
        }
        if (self.clients.openWindow) {
          const targetUrl =
            action === "start-break" ? "/monitor?break=1" : "/monitor";
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});
