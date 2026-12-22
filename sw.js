const files=["icon-1024.png","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","mark.svg","NOTICE.txt","portrait.bin","ridge.svg","assets/analyze.worker-DSpE1mbN.js","assets/index-C9SCbKX6.js","assets/index-D4CIBYfo.css","assets/pixels.worker-tU8gLRK7.js","vision/tfjs-backend-wasm-simd.wasm","vision/tfjs-backend-wasm.wasm","vision/detect/group1-shard1of1.bin","vision/detect/model.json","vision/mesh/group1-shard1of1.bin","vision/mesh/model.json","vision/person/group1-shard1of1.bin","vision/person/model.json","vision/pose/group1-shard1of2.bin","vision/pose/group1-shard2of2.bin","vision/pose/model.json"],build="82c18c67a53f070a";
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
