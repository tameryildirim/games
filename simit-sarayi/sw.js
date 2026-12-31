"use strict";
// Simit Sarayı · çevrimdışı oynamak için bütün dosyaları sürüm adlı önbellekte tutar (önce önbellek, sonra ağ).
// Dosya değişince ONBELLEK sürümünü artır: eski önbellek etkinleşmede silinir.
const ONBELLEK = "simit-sarayi-v11";
const DOSYALAR = ["./", "./index.html", "/cekicilik/cekicilik.css", "./style.css", "./dil/dil.js", "./dil/isimler.js", "./veri.js",
  "./dil/tr.js", "./dil/en.js", "./dil/de.js", "./dil/fr.js", "./dil/it.js", "./dil/es.js", "./dil/pt.js", "./dil/nl.js",
  "./dil/pl.js", "./dil/ru.js", "./dil/zh.js", "./dil/ja.js", "./dil/ko.js", "./dil/ar.js", "./dil/hi.js", "./dil/id.js",
  "./dil/ek.js", "./dil/mantik.js", "./dil/cekim.js", "./dil/cekim2.js", "./dil/cekim3.js", "./dil/cekim4.js", "./hak.js", "./hava.js", "./zorluk.js", "/cekicilik/cekicilik.js", "./game.js", "./usta.js", "./ayarlar.js", "./cekim-sus.js", "./cekim-egitim.js", "./cekim.js",
  "./egitim/ornek-oynanis.js", "./manifest.webmanifest", "./ikon.svg"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== ONBELLEK).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;   // hava durumu istekleri önbelleğe girmez
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
});
