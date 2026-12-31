// Fener Adası · çevrimdışı önbellek. Dosya eklenince/değişince sürümü artır.
const ONBELLEK = "fener-adasi-v15";
const DOSYALAR = [
  "./",
  "index.html",
  "/cekicilik/cekicilik.css",
  "style.css",
  "manifest.webmanifest",
  "ikon.svg",
  "dil/dil.js",
  "dil/tr.js", "dil/en.js", "dil/de.js", "dil/fr.js", "dil/it.js", "dil/es.js", "dil/pt.js", "dil/nl.js",
  "dil/pl.js", "dil/ru.js", "dil/zh.js", "dil/ja.js", "dil/ko.js", "dil/ar.js", "dil/hi.js", "dil/id.js",
  "dil/ek.js",
  "dil/cekim.js",
  "dil/gunluk.js",
  "dil/bilgi.js",
  "dil/karakter.js",
  "yag.js",
  "mantik.js",
  "ada.js",
  "zorluk.js",
  "/cekicilik/cekicilik.js",
  "game.js",
  "bilgi.js",
  "karakter.js",
  "cekim.js",
  "gunluk.js",
  "egitim/ornek-oynanis.js",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a.startsWith("fener-adasi-") && a !== ONBELLEK).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

// Önce önbellek, yoksa ağ; başarılı ağ yanıtları önbelleğe eklenir
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(var_ => var_ || fetch(e.request).then(y => {
      if (y && y.ok) { const kopya = y.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, kopya)); }
      return y;
    }).catch(() => caches.match("index.html")))
  );
});
