/* Prosper Movies service worker: mtandao kwanza, akiba kama hakuna intaneti */
const VER = "pm-v10";
const SHELL = ["./", "index.html", "style.css?v=5", "manifest.json", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VER).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;       // Firebase, fonts, matangazo: acha
  if (url.pathname.endsWith("/ad.html")) return;     // matangazo: usiweke akiba

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VER).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html")))
  );
});

/* ---- Arifa: kubonyeza arifa kunafungua app ---- */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./index.html#inbox";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ("focus" in c) {
          if (c.navigate) c.navigate(url).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

/* ---- Arifa za push (tayari kwa huduma ya push ukiiunganisha baadaye) ---- */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; }
  catch (x) { d = { title: "Prosper Movies", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(
    self.registration.showNotification(d.title || "Prosper Movies", {
      body: d.body || "",
      icon: "icons/icon-192.png",
      badge: "icons/favicon-48.png",
      data: { url: d.url || "./index.html#inbox" }
    })
  );
});
