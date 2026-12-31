const ONBELLEK = "kok-v20";
const DILLER_ = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"].map(k => "./dil/" + k + ".js");
const DOSYALAR = ["./", "./index.html", "./style.css", "./dil/dil.js", ...DILLER_, "./dil/ek.js", "./dil/mantik.js", "./dil/cekim.js", "./dil/cekim2.js", "./dil/cekim3.js", "./dil/cekim4.js", "./zorluk.js", "./bulmaca.js", "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "./game.js", "./egitim/ornek-oynanis.js", "./album.js", "./mevsim.js", "./karakter.js", "./bilgi.js", "./cekim.js", "./manifest.webmanifest", "./ikon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== ONBELLEK).map(x => caches.delete(x))))));
self.addEventListener("fetch", e => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
