"use strict";
// Kör Tünel · "Örnek oynamayı izle" senaryosu. SAF: DOM yok, gerçek saate bağlı değil (sanal saat; tik eşikleri bir kez işler → deterministik).
// İki BAŞARILI isabet gösterir. Puan/sınıf KT.dokun ile aynı işlevlerden hesaplanır (test: demo kaydı = mantığın sonucu).
// Çizimi ogretici.js yapar (KTCiz ile); burada yalnız "şu an ekranda ne var" durumu tutulur.
(function (kok) {
  const KT = kok.KT || (typeof require === "function" ? require("./mantik.js") : null);
  // D1: ön yol 3 kare, 5 kare düz, vuruş 500, hedef 3. karede (t = 3000, gizli 1500)
  const D1 = KT.ozelTunel({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 50]], hedefler: [[0, 30]] });
  // D2: 2 kare düz + 3 kare buz + 1 kare düz; hedef 4. karede, buzun içinde (t = 1500 + 1000 + 500 = 3000)
  const D2 = KT.ozelTunel({ on: 30, L: 60, adim: 50, parcalar: [["duz", 0, 20], ["buz", 20, 50], ["duz", 50, 60]], hedefler: [[0, 40]] });
  const DOKUN1 = 3018, DOKUN2 = 2990, YANLIS2 = 3500;   // YANLIS2: buz düz gibi sayılsaydı basılacak an (d8'deki soluk hayalet)
  // zaman çizelgesi (sn): [an, işlem]
  const SINIR = [
    [0, "d1"], [2, "git1"], [3.5, "d3"], [2 + DOKUN1 / 1000, "dokun1"], [6.5, "d5"], [7.3, "v1"], [8.1, "v2"], [9, "git2"], [10.5, "d6b"],
    [9 + DOKUN2 / 1000, "dokun2"], [13.5, "d8"], [15.5, "d9"], [16.5, "bitti"]
  ];
  const BITIS = 16.5;

  function yeni() {
    return { t: 0, adim: 0, tunelNo: 1, tunel: D1, K: null, bas: null, tMs: null, acik: false, sonuc: [], yazi: "d1", vurgu: "hedef", parmak: false, bas2: false, ekHayalet: null,
      puan: 0, seri: 0, kayit: [], bitti: false };
  }
  function kosu(D, T) { D.K = KT.kosuYeni({ mod: "alistirma", tuneller: [T] }); D.tunel = T; D.acik = false; D.sonuc = []; D.tMs = null; D.bas = null; D.ekHayalet = null; }
  function dokun(D, tMs) {
    const r = KT.dokun(D.K, tMs);
    D.tMs = tMs; D.acik = true; D.sonuc = D.K.sonuc.slice(); D.parmak = true; D.bas2 = true; D.bas = null;
    if (r && r.sinif) { D.puan += r.puan; D.seri = D.kayit.filter(k => k.sinif === "tam" || k.sinif === "iyi").length + 1; D.kayit.push({ tunel: D.tunelNo, sinif: r.sinif, sapma: r.sapma, yon: r.yon, puan: r.puan }); }
  }
  function isle(D, ad) {
    if (ad === "d1") { D.tunelNo = 1; kosu(D, D1); D.yazi = "d1"; D.vurgu = "hedef"; }
    else if (ad === "git1") { KT.tunelBaslat(D.K); D.bas = 2; D.yazi = "d2"; D.vurgu = null; }
    else if (ad === "d3") { D.yazi = "d3"; D.parmak = true; D.bas2 = false; }
    else if (ad === "dokun1") { dokun(D, DOKUN1); D.yazi = "d4"; }
    else if (ad === "d5") { D.tunelNo = 2; kosu(D, D2); D.parmak = false; D.bas2 = false; D.yazi = "d5"; D.vurgu = 0; }
    else if (ad === "v1") D.vurgu = 1;
    else if (ad === "v2") D.vurgu = "hedef";
    else if (ad === "git2") { KT.tunelBaslat(D.K); D.bas = 9; D.yazi = "d6"; D.vurgu = null; }
    else if (ad === "d6b") { D.parmak = true; D.bas2 = false; }
    else if (ad === "dokun2") { dokun(D, DOKUN2); D.yazi = "d7"; }
    else if (ad === "d8") { D.yazi = "d8"; D.bas2 = false; D.parmak = false; D.ekHayalet = { x: KT.topKonum(D2, 0, YANLIS2), ms: YANLIS2 - D2.hedefler[0].t }; }
    else if (ad === "d9") { D.yazi = "d9"; D.ekHayalet = null; }
    else if (ad === "bitti") D.bitti = true;
  }
  // dt saniye ilerletir; adım büyüklüğünden bağımsız aynı son durumu verir
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.min(BITIS, D.t + Math.max(0, Number(dt) || 0));
    while (D.adim < SINIR.length && D.t >= SINIR[D.adim][0] - 1e-9) { isle(D, SINIR[D.adim][1]); D.adim++; }
    if (D.bas != null && !D.acik) D.tMs = Math.max(0, Math.round((D.t - D.bas) * 1000));
    return D;
  }
  // tünelin içindeki vuruş sayacı (0 = henüz girmedi): arayüzdeki "1 2 3" noktaları
  function vurusNo(D) {
    if (D.tMs == null) return 0;
    const gir = KT.tKonum(D.tunel, 0, 0), v = 10 * D.tunel.toplar[0].adim;
    return D.tMs < gir ? 0 : Math.min(3, Math.floor((D.tMs - gir) / v + 1e-9));
  }
  const KTDEMO = { SINIR, BITIS, D1, D2, DOKUN1, DOKUN2, yeni, tik, vurusNo };
  if (typeof module !== "undefined" && module.exports) module.exports = KTDEMO;
  kok.KTDEMO = KTDEMO;
})(typeof window !== "undefined" ? window : globalThis);
