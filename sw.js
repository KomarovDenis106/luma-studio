const files=["icon-1024.png","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","mark.svg","NOTICE.txt","portrait.bin","ridge.svg","assets/faces.worker-CFjIOBu-.js","assets/index-B5w8-uWf.css","assets/index-B_H5DRsP.js","assets/pixels.worker-kBf6WuIp.js"],build="cfbc695c80779567";
const root = self.registration.scope,
  prefix = "studio:" + root + ":",
  key = prefix + build;
const urls = files.map((f) => new URL(f, root).href);
async function prepare() {
  const cache = await caches.open(key);
  const missing = [];
  for (const url of urls)
    if (!(await cache.match(url)))
      missing.push(new Request(url, { cache: "reload" }));
  if (missing.length) await cache.addAll(missing);
  for (const url of urls) if (!(await cache.match(url))) throw Error("cache");
}
self.addEventListener("install", (e) => e.waitUntil(prepare()));
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const old of await caches.keys())
        if (old.startsWith(prefix) && old !== key) await caches.delete(old);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "apply") e.waitUntil(self.skipWaiting());
  if (e.data === "check")
    e.waitUntil(
      prepare().then(
        () => e.ports[0].postMessage(true),
        () => e.ports[0].postMessage(false),
      ),
    );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const target =
    url.origin + url.pathname === root ? root + "index.html" : url.href;
  if (urls.includes(target))
    e.respondWith(
      caches
        .open(key)
        .then(async (c) => (await c.match(target)) || fetch(e.request)),
    );
});
