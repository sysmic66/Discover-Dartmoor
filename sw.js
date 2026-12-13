const CACHE_NAME = "discover-dartmoor-v77";
const FILES_TO_CACHE = [
  "./offline-map.svg","./lydford-railway-path-map.svg","./shipley-bridge-avon-dam-map.svg",
  "./burrator-arboretum-map.svg","./okehampton-military-ring-road-map.svg","./haytor-audio-offline-map.svg",
  "./haytor-audio-map.html","./bellever-tor-audio-map.html?v=20261213d","./bellever-rights-of-way.geojson",
  "./haytor-public-rights-of-way.geojson","./haytor-quarry-map.svg","./haytor-houndtor-map.svg",
  "./bellever-tor-map.svg","./haytor-emsworthy-map.svg","./","./index.html","./manifest.json",
  "./icon-192.png","./icon-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await Promise.allSettled(FILES_TO_CACHE.map(url=>cache.add(url)));
    await Promise.allSettled([
      cache.add("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"),
      cache.add("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css")
    ]);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if(event.request.method!=="GET") return;
  const url=new URL(event.request.url);
  if(url.hostname==="tile.openstreetmap.org"||url.hostname.endsWith("opentopomap.org")||url.hostname==="server.arcgisonline.com") return;
  if(event.request.mode==="navigate"){
    event.respondWith((async()=>{
      const cached=await caches.match(event.request);
      if(cached) return cached;
      try{return await fetch(event.request);}catch(e){
        if(url.pathname.endsWith("/bellever-tor-audio-map.html")) {
          const map=await caches.match("./bellever-tor-audio-map.html?v=20261213b");
          if(map) return map;
        }
        return (await caches.match("./index.html"))||Response.error();
      }
    })());
    return;
  }
  if(event.request.destination==="image"||event.request.destination==="script"||event.request.destination==="style"){
    event.respondWith((async()=>{
      const cached=await caches.match(event.request);
      if(cached)return cached;
      try{
        const response=await fetch(event.request);
        if(response.ok||response.type==="opaque"){
          const copy=response.clone(); caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));
        }
        return response;
      }catch(e){return (await caches.match(event.request))||Response.error();}
    })());
  }
});
