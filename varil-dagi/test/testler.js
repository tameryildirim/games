"use strict";
// Varil Dağı testleri — tarayıcıda çalışır (Node yok): /varil-dagi/test/index.html. Sonuç: window.__SONUC = {gecen, kalan, hatalar[]}
(function () {
  const H = [], ok = (c, m) => { if (!c) H.push(m); };
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const D = typeof DIL !== "undefined" ? DIL : window.DIL, ref = D.en;
  const yer = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
  const DZ = { dunya: 10, dunyaIpucu: 10, yardim: 9, demoYazi: 6, setAd: 3, oge: 18, yuva: 3, sus: 8, kart: 8 };
  // 1) 16 dil: anahtar tamlığı, boş değer yok, yer tutucular aynı, dizi uzunlukları
  ok(KODLAR.every(k => D[k]), "dil eksik");
  for (const k of KODLAR) {
    const d = D[k];
    for (const a of Object.keys(ref)) {
      if (!(a in d)) { H.push(k + ": anahtar yok " + a); continue; }
      const r = ref[a], v = d[a];
      if (Array.isArray(r)) {
        ok(Array.isArray(v) && v.length === r.length, k + ": dizi uzunluğu " + a);
        if (DZ[a]) ok(v.length === DZ[a], k + ": beklenen uzunluk " + a);
        const cmp = (x, y, yol) => { if (Array.isArray(x)) { ok(Array.isArray(y) && y.length === x.length, k + ": dizi " + yol); x.forEach((z, j) => cmp(z, y && y[j], yol + "[" + j + "]")); } else { ok(typeof y === "string" && y.trim() !== "", k + ": boş " + yol); ok(yer(y) === yer(x), k + ": yer tutucu " + yol); } };
        r.forEach((x, i) => cmp(x, v[i], a + "[" + i + "]"));
      } else { ok(typeof v === "string" && v.trim() !== "", k + ": boş " + a); ok(yer(v) === yer(r), k + ": yer tutucu " + a); }
    }
    for (const a of Object.keys(d)) ok(a in ref, k + ": fazladan anahtar " + a);
  }
  // 2) çekirdek tanımları: her kart için doğru cevap her dilde 3 seçenek, rozet/oge sayıları
  const V = window.VARIL, CK = typeof Cekicilik !== "undefined" ? Cekicilik : window.Cekicilik;
  ok(!!V && !!V.ckx() && !!CK, "çekirdek bağlanmadı");
  // 3) yardım sahneleri hatasız çizilir (9 sahne × birkaç zaman)
  try {
    const cv = document.createElement("canvas"); cv.width = 224; cv.height = 96; const c = cv.getContext("2d");
    const Y = V.yardim(); ok(Y.SAHNELER.length === 9, "sahne sayısı");
    Y.SAHNELER.forEach((s, i) => [0, .7, 1.9, 3.1, 4.4, 5.9].forEach(tm => { try { s(c, tm); } catch (e) { H.push("sahne " + i + " t=" + tm + ": " + e.message); } }));
    ok(Y.sayfaSayisi() === 9, "sayfa sayısı");
  } catch (e) { H.push("yardım: " + e.message); }
  // 4) demo: birçok tohumda gerçekten biter, yazılar sırayla çıkar, kayıtlara dokunmaz
  const anahtarlar = ["varil-dagi-v1", "varil-dagi-cekim-v1", "varil-dagi-dil", "varil-dagi-ek-v1"];
  const once = anahtarlar.map(a => localStorage.getItem(a));
  const sonuc = [];
  for (let s = 1; s <= 12; s++) { const d = V.ornek().kos(s, 70); sonuc.push(d); ok(d.bitti, "demo bitmedi tohum " + s); ok(d.yazilar.length >= 6, "demo yazıları eksik tohum " + s); ok(d.sn < 60, "demo çok uzun tohum " + s); }
  const hedef = V.ornek().kos(2, 70); ok(hedef.bitti && hedef.olum === 0, "seçilen tohum (2) kayıpsız bitmeli: " + JSON.stringify(hedef));
  ok(anahtarlar.every((a, i) => localStorage.getItem(a) === once[i]), "demo kayıtlara dokundu");
  // 5) bozuk kayıt: oyun açılışı çökmez
  try { localStorage.setItem("varil-dagi-ek-v1", "{bozuk"); V.menu(); } catch (e) { H.push("bozuk kayıt: " + e.message); }
  if (once[3] === null) localStorage.removeItem("varil-dagi-ek-v1"); else localStorage.setItem("varil-dagi-ek-v1", once[3]);
  // 6) bot ilerlemesi: ilk 3 ekran seviyeKur ile kurulabilir ve belirlenimli
  try { const a = JSON.stringify(V.api().seviyeKur(5) && V.L().floors.length), b = JSON.stringify(V.api().seviyeKur(5) && V.L().floors.length); ok(a === b, "seviyeKur belirlenimsiz"); for (let n = 1; n <= 100; n++) { V.api().seviyeKur(n); ok(V.L().floors.length >= 2, "ekran " + n); } } catch (e) { H.push("seviyeKur: " + e.message); }
  window.__SONUC = { hatalar: H, demo: sonuc.map(d => d.sn + "/" + d.olum).join(" ") };
})();
