"use strict";
// Terazi Telaşı · örnek oynama verisi (SAF). Sabit plan + tik damgalı komut/alt yazı senaryosu. Global TTDEMO + module.exports.
// Senaryo gerçek motorda (TTM.kosuYeni + TTM.adim) yürütülür; komut tikleri her yükün hızlı korumasından sonra ve kilidinden önce seçilir.
(function (kok) {
  const TTM = kok.TTM || (typeof require === "function" ? require("./mantik.js") : null);
  // değerler ve senaryo seçimleri (+1 = sol, −1 = sağ); yan0'lar senaryoya TERS seçilir ki sanal parmak her seferinde gerçekten dokunsun
  const DEGER = [3, 2, 1, 4, 4, 5, 1, 6, 2, 2], SECIM = [1, -1, -1, 1, -1, 1, 1, -1, 1, -1], HIZLI = 8;
  const YAZI = { 0: "demo.d1", 1: "demo.d2", 2: "demo.d3", 3: "demo.d4", 5: "demo.d5", 7: "demo.d6", 8: "demo.d7", 9: "demo.d8" };
  const dizi = DEGER.map((v, i) => Object.freeze({ tip: "agirlik", e: v, a: 0, b: 0, yan0: -SECIM[i], ref: SECIM[i] }));
  const plan = Object.freeze({ v: 1, us: TTM.URETIM_SURUM, mod: "demo", no: 0, tohum: 0, sinir: 6, vmax: 6, onizleme: 2, gizli: false, dusme: 2200,
    etkin: Object.freeze([]), yeni: null, kurgu: null, sabit: false, onKarar: false, n: dizi.length, dizi: Object.freeze(dizi), deneme: 0 });
  const KOMUT_TIK = 36, HIZLI_TIK = 54;   // yük doğduktan sonraki tik (720 ms / 1080 ms): koruma 10 tik, kilit 86. tik
  // senaryo: motoru komutsuz ilerletip her doğuşun tikTop değerini okur → [{ tik, yan | "hizli", yazi }]
  function senaryoKur() {
    const K = TTM.kosuYeni(plan, {}), s = [];
    let guard = 0;
    while (K.faz !== "bitti" && guard++ < 100000) {
      const ol = TTM.adim(K, TTM.PARAM.ADIM);
      for (const o of ol) if (o.tur === "dogdu") {
        s.push({ tik: K.tikTop + KOMUT_TIK, yan: SECIM[o.i], yazi: YAZI[o.i] || null, i: o.i });
        if (o.i === HIZLI) s.push({ tik: K.tikTop + HIZLI_TIK, yan: "hizli", yazi: null, i: o.i });
      }
      // senaryodaki komutları uygula (zaman çizelgesi hızlı bırakmayla kısalır)
      for (const c of s) if (!c.ok && c.tik === K.tikTop) { c.ok = 1; if (c.yan === "hizli") TTM.hizliBirak(K); else TTM.yonVer(K, c.yan); }
    }
    return s.map(c => Object.freeze({ tik: c.tik, yan: c.yan, yazi: c.yazi, i: c.i }));
  }
  const senaryo = Object.freeze(senaryoKur());
  // senaryoyu gerçek motorda tik tik yürütür → { secimler, hizlilar, ozet }
  function motorda(dt) {
    const K = TTM.kosuYeni(plan, {}); let j = 0, guard = 0;
    while (K.faz !== "bitti" && guard++ < 200000) {
      TTM.adim(K, dt || TTM.PARAM.ADIM);
      while (j < senaryo.length && senaryo[j].tik <= K.tikTop) { const c = senaryo[j++]; if (c.yan === "hizli") TTM.hizliBirak(K); else TTM.yonVer(K, c.yan); }
    }
    return { secimler: K.secimler.slice(), hizlilar: K.hizlilar.slice(), ozet: TTM.ozet(K), izler: K.izler.slice() };
  }
  function dogrula() {
    const hizlilar = DEGER.map((v, i) => i === HIZLI);
    const r = TTM.oyna(plan, SECIM, hizlilar), m = motorda();
    const bek = [3, 1, 0, 4, 0, 5, 6, 0, 2, 0];
    const tamam = !r.devrildi && r.tam === 4 && r.enZincir === 5 && r.sonTam && r.izler.join() === bek.join() && m.secimler.join() === SECIM.join() && m.hizlilar[HIZLI] === true && m.ozet.basari;
    return { tamam, izler: r.izler, tam: r.tam, enZincir: r.enZincir, devrildi: r.devrildi, basari: !r.devrildi, sonTam: r.sonTam, secimler: m.secimler, hizlilar: m.hizlilar };
  }
  const TTDEMO = { plan, senaryo, SECIM, DEGER, HIZLI, dogrula, motorda };
  kok.TTDEMO = TTDEMO;
  if (typeof module !== "undefined" && module.exports) module.exports = TTDEMO;
})(typeof window !== "undefined" ? window : globalThis);
