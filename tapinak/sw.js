// Taş Tapınağı · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "tapinak-v3";
const DILLER = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"].map(k => "./dil/" + k + ".js");
const DOSYALAR = ["./", "./index.html", "./style.css", "./zorluk.js", "./dil.js", "./cekim.js", "./egitim.js", "./game.js", "./manifest.webmanifest", "./ikon.svg",
  "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "/ortak/seri.js"].concat(DILLER);
// tek tek eklenir: bir dosya yoksa (ör. seri.js) kurulum bütünüyle başarısız olmasın
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => Promise.all(DOSYALAR.map(d => c.add(d).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK && /^tapinak-/.test(x)).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
// Önce ağ (güncel dosya), ağ yoksa önbellek: çevrimdışı da tam çalışır.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) { const k = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
