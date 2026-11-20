/* Trippo service worker.
 *
 * Caching policy (prices must never go stale silently):
 * - /api/*, search result pages and RSC payloads: network only. Never cached here.
 * - /_next/static/*, /icons/*: cache first. File names are content-hashed or versioned.
 * - Other page navigations (home): network first, cached copy only when offline.
 * - Offline with no cached copy: /offline.html.
 *
 * Bump VERSION to drop every old cache on the next activation.
 */
const VERSION = "v1";
const STATIC_CACHE = `trippo-static-${VERSION}`;
const PAGE_CACHE = `trippo-pages-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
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
            .filter((key) => key.startsWith("trippo-") && key !== STATIC_CACHE && key !== PAGE_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isPriceData(url, request) {
  return (
    url.pathname.startsWith("/api/") ||
    /^\/[a-z]{2}\/search/.test(url.pathname) ||
    url.searchParams.has("_rsc") ||
    request.headers.get("RSC") === "1"
  );
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(PAGE_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return (await caches.match(request)) ?? (await caches.match(OFFLINE_URL));
  }
}

async function networkOnlyPage(request) {
  try {
    return await fetch(request);
  } catch {
    return caches.match(OFFLINE_URL);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isPriceData(url, request)) {
    // Let price pages fail visibly offline rather than show old numbers.
    if (request.mode === "navigate") event.respondWith(networkOnlyPage(request));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  }
});
