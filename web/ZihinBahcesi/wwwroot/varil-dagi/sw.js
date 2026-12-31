// Varil Dağı · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "varil-dagi-v4";
const DOSYALAR = ["./", "./index.html", "./style.css", "./game.js", "./cekim.js", "./yardim.js", "./ornek.js",
  "./dil/dil.js", "./dil/tr.js", "./dil/en.js", "./dil/de.js", "./dil/fr.js", "./dil/it.js", "./dil/es.js", "./dil/pt.js", "./dil/nl.js",
  "./dil/pl.js", "./dil/ru.js", "./dil/zh.js", "./dil/ja.js", "./dil/ko.js", "./dil/ar.js", "./dil/hi.js", "./dil/id.js",
  "/cekicilik/cekicilik.js", "/cekicilik/cekicilik.css", "./manifest.webmanifest", "./ikon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) { const k = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
