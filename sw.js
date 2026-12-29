/* เนโกะเซนเซ offline support: network first (so updates arrive at once), cache as fallback when offline */
const CACHE = "neko-v4";
const CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png",
  "genome/", "genome/manifest.webmanifest", "hismed/", "digital/data/index.json", "digital/data/voice.json", "hismed/data/index.json", "hismed/data/voice.json", "data/index.json", "data/graph.json", "data/oldstats_public.json"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    try {
      const idx = await (await fetch("data/index.json", { cache: "reload" })).json();
      await Promise.all((idx.files || []).map(f => c.add(new Request("data/" + f, { cache: "reload" })).catch(() => {})));
      for (const s of ["digital", "hismed"]) {
        const ix = await (await fetch(s + "/data/index.json", { cache: "reload" })).json();
        await Promise.all(ix.lectures.filter(l => l.file).map(l => c.add(new Request(s + "/data/" + l.file, { cache: "reload" })).catch(() => {})));
      }
    } catch (err) { /* offline at install: pages get cached as they load */ }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return; // Google Forms and others go straight to the network
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (font) { // fonts never change: cache first
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r); c.put(r, res.clone()).catch(() => {}); return res;
    }
    try {
      const res = await fetch(r);
      if (res.ok) c.put(r, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === "navigate" ? await c.match((/\b(genome|digital|hismed|neoplasia|microbe)\//.exec(u.pathname) || ["index.html"])[0]) : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
