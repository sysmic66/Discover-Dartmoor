
const CACHE_NAME = "discover-dartmoor-v74";

const FILES_TO_CACHE = [
    "./offline-map.svg",
    "./lydford-railway-path-map.svg",
    "./shipley-bridge-avon-dam-map.svg",
    "./burrator-arboretum-map.svg",
    "./okehampton-military-ring-road-map.svg",
    "./haytor-audio-offline-map.svg",
    "./haytor-audio-map.html",
    "./bellever-tor-audio-map.html",
    "./bellever-rights-of-way.geojson",
    "./haytor-public-rights-of-way.geojson",
    "./haytor-quarry-map.svg",
    "./haytor-houndtor-map.svg",
    "./bellever-tor-map.svg",
    "./haytor-emsworthy-map.svg",

    "./",
    "./index.html",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE).then(() => Promise.all([
                cache.add("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js").catch(() => null),
                cache.add("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css").catch(() => null)
            ]));
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    if (event.request.mode === "navigate") {
        event.respondWith(
            caches.match(event.request).then(cached => {
                return cached || caches.match("./index.html").then(home => home || fetch(event.request));
            })
        );
        return;
    }

    const requestUrl = new URL(event.request.url);
    // Let the browser's HTTP cache honour OpenStreetMap tile expiry headers.
    if (requestUrl.hostname === "tile.openstreetmap.org" || requestUrl.hostname.endsWith("opentopomap.org") || requestUrl.hostname === "server.arcgisonline.com") return;

    if (event.request.destination === "image" ||
        event.request.destination === "script" ||
        event.request.destination === "style") {
        event.respondWith(
            caches.match(event.request).then(cached => {
                if (cached) return cached;
                return fetch(event.request).then(response => {
                    if (response.ok || response.type === "opaque") {
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
                    }
                    return response;
                }).catch(() => caches.match(event.request));
            })
        );
    }
});
