
const CACHE_NAME = "discover-dartmoor-v71";

const FILES_TO_CACHE = [
    "./offline-map.svg",
    "./lydford-railway-path-map.svg",
    "./shipley-bridge-avon-dam-map.svg",
    "./burrator-arboretum-map.svg",
    "./okehampton-military-ring-road-map.svg",
    "./haytor-audio-offline-map.svg",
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
            return cache.addAll(FILES_TO_CACHE);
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
        caches.match("./index.html").then(cached => {
            return cached || fetch(event.request);
        })
    );
    return;
}

if (event.request.destination === "image") {
        event.respondWith(
            caches.match(event.request).then(cached => {
                if (cached) return cached;

                return fetch(event.request).then(response => {
                    if (response.ok || response.type === "opaque") {
                        const responseToCache = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, responseToCache);
                        });
                    }

                    return response;
                });
            })
        );
    }
});
