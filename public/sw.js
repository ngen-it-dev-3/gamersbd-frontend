const CACHE_NAME = "gamersbd-static-v1";
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/gamersbd-192.png",
  "/icons/gamersbd-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("gamersbd-static-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/dashboard") ||
    url.pathname.startsWith("/checkout") ||
    url.pathname.startsWith("/cart") ||
    url.pathname.startsWith("/auth") ||
    url.pathname.startsWith("/account") ||
    url.pathname.startsWith("/orders")
  ) {
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/favicon.png" ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then(async (cache) => {
                await cache.put(request, copy);
                const keys = await cache.keys();
                await Promise.all(
                  keys.slice(100).map((key) => cache.delete(key)),
                );
              });
            }
            return response;
          }),
      ),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const offline = await caches.match(OFFLINE_URL);
        return offline || Response.error();
      }),
    );
  }
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const title = typeof payload.title === "string" ? payload.title : "GamersBD";
  const options = {
    body: typeof payload.body === "string" ? payload.body : "You have a new update.",
    icon: "/icons/gamersbd-192.png",
    badge: "/favicon.png",
    data: {
      url: typeof payload.url === "string" ? payload.url : "/",
      unsubscribeUrl:
        typeof payload.unsubscribeUrl === "string"
          ? payload.unsubscribeUrl
          : undefined,
    },
    actions:
      typeof payload.unsubscribeUrl === "string"
        ? [{ action: "unsubscribe", title: "Unsubscribe" }]
        : [],
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const destination =
    event.action === "unsubscribe" && event.notification.data?.unsubscribeUrl
      ? event.notification.data.unsubscribeUrl
      : event.notification.data?.url;
  let target;
  try {
    target = new URL(destination || "/", self.location.origin);
  } catch {
    target = new URL("/", self.location.origin);
  }
  if (
    target.origin !== self.location.origin &&
    event.action !== "unsubscribe"
  ) {
    target = new URL("/", self.location.origin);
  }
  event.waitUntil(self.clients.openWindow(target.toString()));
});
