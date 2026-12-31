// Sakın Aynısı · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "sakin-aynisi-v3";
const DOSYALAR = ["./", "./index.html", "./style.css", "./mantik.js", "./ciz.js", "./dil.js", "./dil/tr.js", "./dil/en.js", "./dil/de.js", "./dil/fr.js", "./dil/it.js", "./dil/es.js", "./dil/pt.js", "./dil/nl.js", "./dil/pl.js", "./dil/ru.js", "./dil/zh.js", "./dil/ja.js", "./dil/ko.js", "./dil/ar.js", "./dil/hi.js", "./dil/id.js", "./game.js", "./cekim.js", "./demo.js", "./ogretici.js", "./manifest.webmanifest", "./ikon.svg", "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "/ortak/seri.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => Promise.all(DOSYALAR.map(u => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK && /^sakin-aynisi-/.test(x)).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
// Önce ağ (güncel dosya), ağ yoksa önbellek: çevrimdışı da tam çalışır.
// Ağ ve önbellek ikisi de boşsa index.html yedeği YALNIZ sayfa gezinmesinde döner; betik/biçem isteğine HTML dönmez.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok && r.status === 200) {   // arama kısmı (?gun=, ?bolum=) atılır: bağlantı başına ayrı kayıt birikmez
      const k = r.clone(), u = new URL(e.request.url); u.search = ""; e.waitUntil(caches.open(ONBELLEK).then(c => c.put(u.href, k)).catch(() => {}));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" ? caches.match("./index.html").then(x => x || Response.error()) : Response.error()))));
});
