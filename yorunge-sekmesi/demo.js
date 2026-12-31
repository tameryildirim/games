"use strict";
// Yörünge Sekmesi · örnek oynama (demo): SAF senaryo. DOM, saat ve rastgelelik YOK.
// Elle yazılmış sabit 8 gezegenli rota (her gezegen T, pen, hiz, yakit, esik, q alanlarını AÇIKÇA taşır; YS.dogrula'dan geçer).
// Fırlatma anları YS.pencere açılarından türetilir; tik(D, dtMs) GERÇEK motoru ilerletir. Kayda yazmaz, çekirdeğe olay göndermez.
(function (kok) {
  const YS = kok.YS || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const TAU = Math.PI * 2, TUTUN = 1400, SINIR = 75;
  // [x, y, Rh, q (girişte ipek oranı), tip, pen (çıkış penceresi ms)] — rg 6, ro 10, T 2400, hiz 100, yakit 6000, esik 300
  const TABLO = [[50, 0, 20, 0, 0, 403], [40, 48, 24, .3, 1, 357], [60, 94, 22, .3, 2, 369], [44, 140, 22, .3, 3, 374], [58, 186, 22, .3, 4, 369], [42, 232, 22, .3, 5, 374], [56, 278, 22, .3, 0, 384], [46, 324, 22, .3, 1, 388], [54, 370, 22, .3, 2, 388]];
  const gez = (p, i) => ({ i, x: p[0], y: p[1], rg: 6, ro: 10, Rh: p[2], q: p[3], tip: p[4], T: 2400, pen: p[5], hiz: 100, yakit: 6000, esik: 300 });
  const ROTA = TABLO.slice(0, 8).map(gez);
  function rota() {   // her çağrıda taze kopya (motor Z'yi değiştirmez ama paylaşım olmasın)
    return { v: 1, mod: "demo", no: 0, tohum: 0, z0: 0, motif: "S", n: 7, l: TABLO.slice(0, 8).map(gez), gizli: gez(TABLO[8], 8), yedek: 0, gevsek: 0, deneme: 0, cagri: 0, serbest: true };
  }
  const mod2 = a => ((a % TAU) + TAU) % TAU;
  // hedef açı: pencere (w) ve yön (s) → yörünge açısı
  const HEDEF = {
    orta: (w, s) => w.fi - s * (w.a0 + w.a1) / 2,
    erkenNormal: (w, s) => w.fi - s * (w.aie + w.ac) / 2,          // ipek kuşağının içi, yön eşiğinden önce: aynı yöne döner
    ipekGec: (w, s) => w.fi - s * (w.aig + w.a1) / 2,
    ipekErken: (w, s) => w.fi - s * (w.a0 + w.aie) / 2,
    iskaErken: (w, s) => w.fi - s * (w.a0 + .3),
    kilPayi: (w, s, A, B) => w.fi - s * Math.acos((A.ro - B.Rh - 3) / w.L)
  };
  // senaryo: yazi = adım başında altyazı · min = yörüngede en az bekleme (ms) · hedef · sonra = fırlatınca altyazı · yakitBekle = %50 yakıt olayını bekle
  const SENARYO = [
    { yazi: "d1", min: 2200, hedef: "orta", sonra: "d2" },
    { min: 500, hedef: "erkenNormal", sonra: "d3" },
    { min: 900, hedef: "ipekGec", sonra: "d4" },
    { min: 300, hedef: "ipekErken" },
    { min: 300, hedef: "ipekGec", kalkan: "d5" },
    { min: 1500, hedef: "iskaErken", iska: "d6" },
    { min: 400, yakitBekle: true, yakitYazi: "d7", hedef: "kilPayi", iska: "d8" },
    { yeniden: true, yazi: "d9", min: 900, hedef: "orta" }
  ];
  // yıldız, adı verilen hedef açıya bir motor adımı içinde ulaşıyor mu (fırlatma anı)
  function hedefte(S, ad) {
    const l = S.Z.l, Ag = l[S.i], Bg = l[S.i + 1]; if (!Bg || S.faz !== "yorunge" || !HEDEF[ad]) return false;
    const w = YS.pencere(Ag, Bg), hedef = HEDEF[ad](w, S.yon, Ag, Bg);
    return mod2(S.yon * (hedef - YS.konum(S).th)) < S.om * YS.ADIM * 1.01;
  }
  function yeni() {
    const Z = rota();
    return { Z, S: YS.yeni(Z, { hedef: 0, ilkBekle: 700 }), adim: 0, yazi: "d1", t: 0, fazT: 0, yakitGordu: false, bitti: false, olaylar: [], parmakT: -1e9, olumT: -1, sonT: -1, yenilendi: false };
  }
  function tik(D, dtMs) {
    const A4 = YS.ADIM, n = Math.max(0, Math.round(dtMs / A4)), cikti = [];
    for (let k = 0; k < n && !D.bitti; k++) {
      const S = D.S, ad = SENARYO[D.adim];
      D.t += A4;
      if (D.t > SINIR * 1000) { D.bitti = true; break; }
      if (S.faz === "bitti") {   // ıska sonrası: kısa bekleme, sonra AYNI rota yeniden
        if (D.olumT < 0) D.olumT = D.t;
        if (ad && ad.yeniden && D.t - D.olumT >= 2600) { D.S = YS.yeni(D.Z, { hedef: 0, ilkBekle: 500 }); D.yazi = ad.yazi; D.fazT = 0; D.yenilendi = true; D.olumT = -1; cikti.push({ t: "yeniden" }); }
        continue;
      }
      if (D.sonT >= 0) { if (D.t - D.sonT >= TUTUN) { D.bitti = true; break; } }
      else if (S.faz === "yorunge" && ad && !(ad.yeniden && !D.yenilendi)) {
        D.fazT += A4;
        if (S.Z.l[S.i + 1] && D.fazT >= ad.min && (!ad.yakitBekle || D.yakitGordu)) {
          if (hedefte(S, ad.hedef)) { YS.komut(S, { t: "firlat" }); D.parmakT = D.t; if (ad.sonra) D.yazi = ad.sonra; }
        }
      }
      const o = YS.adim(D.S, A4);
      for (let q = 0; q < o.length; q++) {
        const e = o[q]; cikti.push(e);
        if (e.t === "otur" || e.t === "dondu") { D.fazT = 0; if (e.t === "otur") { D.adim++; D.yakitGordu = false; if (D.yenilendi) D.sonT = D.t; } else { D.adim++; D.yakitGordu = false; } }
        else if (e.t === "kalkanKazan" && ad && ad.kalkan) D.yazi = ad.kalkan;
        else if ((e.t === "kalkan" || e.t === "kacti" || e.t === "carp") && ad && ad.iska) { D.yazi = ad.iska; if (e.t !== "kalkan") D.adim++; }
        else if (e.t === "yakit" && e.oran === .5 && ad && ad.yakitBekle) { D.yakitGordu = true; D.yazi = ad.yakitYazi; }
      }
    }
    D.olaylar = cikti;
    return cikti;
  }
  // toplam süre (ms): senaryo bir kez baştan sona koşturularak ölçülür (belirlenimci)
  let bitis = -1;
  const YSDEMO = { TUTUN, SINIR, ROTA, SENARYO, HEDEF, hedefte, rota, yeni, tik,
    get BITIS() { if (bitis < 0) { const D = yeni(); let g = 0; while (!D.bitti && g++ < 400) tik(D, 400); bitis = D.t; } return bitis; } };
  if (typeof module !== "undefined" && module.exports) module.exports = YSDEMO;
  kok.YSDEMO = YSDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
