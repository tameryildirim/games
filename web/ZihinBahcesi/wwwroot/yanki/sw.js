// Yankı · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "yanki-v5";
const DOSYALAR = ["./", "./index.html", "./style.css", "./zorluk.js", "./mantik.js", "./bot.js", "./ciz.js", "./dil.js", "./dil/tr.js", "./dil/en.js", "./dil/de.js", "./dil/fr.js", "./dil/it.js", "./dil/es.js", "./dil/pt.js", "./dil/nl.js", "./dil/pl.js", "./dil/ru.js", "./dil/zh.js", "./dil/ja.js", "./dil/ko.js", "./dil/ar.js", "./dil/hi.js", "./dil/id.js", "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "./game.js", "./cekim.js", "./ogretici.js", "./manifest.webmanifest", "./ikon.svg", "/ortak/seri.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK && /^yanki-/.test(x)).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
// Önce ağ (güncel dosya), ağ yoksa önbellek: çevrimdışı da tam çalışır.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Çok yavaş ama kopmayan ağda (lie-fi) 4 sn sonra önbelleğe düşülür.
  const dene = () => { const ac = new AbortController(), z = setTimeout(() => ac.abort(), 4000); return fetch(e.request, { signal: ac.signal }).finally(() => clearTimeout(z)); };
  e.respondWith(dene().then(r => {
    if (r && r.ok) { const k = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")).then(r => r || fetch(e.request))));
});
