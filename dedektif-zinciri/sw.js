"use strict";
// Ağ öncelikli: çevrimiçiyken hep en yeni dosya, çevrimdışıyken önbellek.
const ONBELLEK = "dedektif-zinciri-v4";
const DOSYALAR = ["./", "index.html", "style.css", "motor.js", "vakalar.js", "dil.js", "dil/yeni.js", "dil/de.js", "dil/fr.js", "dil/it.js", "dil/es.js", "dil/pt.js", "dil/nl.js", "dil/pl.js", "dil/ru.js", "dil/zh.js", "dil/ja.js", "dil/ko.js", "dil/ar.js", "dil/hi.js", "dil/id.js", "hikaye/de.js", "hikaye/fr.js", "hikaye/it.js", "hikaye/es.js", "hikaye/pt.js", "hikaye/nl.js", "hikaye/pl.js", "hikaye/ru.js", "hikaye/zh.js", "hikaye/ja.js", "hikaye/ko.js", "hikaye/ar.js", "hikaye/hi.js", "hikaye/id.js", "kur.js", "ilerleme.js", "cizim.js", "cekim.js", "egitim.js", "game.js", "/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "manifest.webmanifest", "ikon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()).catch(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("dedektif-zinciri-") === 0 && k !== ONBELLEK).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res && res.ok) { const k = res.clone(); caches.open(ONBELLEK).then(c => c.put(r, k)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
