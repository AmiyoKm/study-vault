interface IPushAlert {
  title: string;
  body: string;
  url: string;
}

declare const self: ServiceWorkerGlobalScope;

self.addEventListener("push", (event) => {
  if (!event.data) {
    return;
  }
  const { title, body, url }: IPushAlert = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, { body, icon: "/icon-192.png", data: url }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data));
});
