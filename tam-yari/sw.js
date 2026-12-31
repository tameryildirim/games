// Tam Yarı · çevrimdışı önbellek. Sürüm her dosya değişikliğinde artırılır.
const ONBELLEK = "tam-yari-v4";
const DOSYALAR = ["./", "./index.html", "./style.css", "./mantik.js", "./ciz.js", "./dil.js", "./dil/tr.js", "./dil/en.js", "./dil/de.js", "./dil/fr.js", "./dil/it.js", "./dil/es.js", "./dil/pt.js", "./dil/nl.js", "./dil/pl.js", "./dil/ru.js", "./dil/zh.js", "./dil/ja.js", "./dil/ko.js", "./dil/ar.js", "./dil/hi.js", "./dil/id.js", "./game.js", "./cekim.js", "./demo.js", "./ogretici.js", "./manifest.webmanifest", "./ikon.svg", "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "/ortak/seri.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x !== ONBELLEK && /^tam-yari-/.test(x)).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
// Önce ağ (güncel dosya), ağ yoksa önbellek: çevrimdışı da tam çalışır.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const onbellek = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")).then(r => r || fetch(e.request));
  // ağ 4 sn içinde yanıt vermezse (zayıf bağlantı) önbellekten aç; önbellekte yoksa ağı beklemeye devam
  const zamanAsimi = new Promise((_, red) => setTimeout(() => red(new Error("zaman")), 4000));
  const ag = fetch(e.request).then(r => {
    if (r && r.ok) { const k = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, k)); }
    return r;
  });
  ag.catch(() => {});   // zaman aşımından sonra gelen hata yutulur; yanıt gelirse önbellek yine tazelenir
  e.respondWith(Promise.race([ag, zamanAsimi]).catch(onbellek));
});
