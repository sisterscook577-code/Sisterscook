/* Service worker de l'espace admin Sisterscook : notifications de nouvelles commandes. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = { titre: "Sisterscook", corps: "Nouvelle commande", url: "/admin" };
  try {
    d = { ...d, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(d.titre, {
      body: d.corps,
      icon: "/icons/icone-192.png",
      badge: "/icons/icone-192.png",
      data: { url: d.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((liste) => {
      for (const c of liste) {
        if (c.url.includes("/admin") && "focus" in c) {
          c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
