// Uykucu · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "uykucu-v16";
const DILLER_ = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"].map(k => "./dil/" + k + ".js");
const RUYALAR_ = ["arac", "yun", "yercekimi", "golge", "kutular", "kanepe", "balik", "yastik", "tektas", "mobilya", "sifre"].map(k => "./ruya/" + k + ".js");
const DOSYALAR = ["./", "./index.html", "/cekicilik/cekicilik.css", "./style.css", "./dil/dil.js", ...DILLER_, "./dil/ek.js", "./dil/mantik.js", "./dil/cekim.js", "./dil/egitim.js", "./dil/karakter.js", "./can.js", "./zorluk.js", "/cekicilik/cekicilik.js", ...RUYALAR_,
  "./hava.js", "./oda.js", "./album.js", "./cekim.js", "./game.js", "./ayarlar.js", "./egitim/ornek-oynanis.js", "./manifest.webmanifest", "./ikon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
// Önce ağ (güncel dosya), ağ yoksa önbellek: çevrimdışı da tam çalışır.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) { const k = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
