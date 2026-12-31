"use strict";
// Tam Yarı · örnek oynama (demo): SAF senaryo. DOM ve rastgelelik YOK; elle yazılmış üç sabit şekil.
// tik(D, dt) durumu dt saniye ilerletir; görünümü ogretici.js çizer. Sayılar gerçek motordan gelir (TY.kesKayan / TY.kesSerbest);
// senaryo dokunuş ANLARINI sabitler, sayıları değil. Hiçbir kayda yazmaz, çekirdeğe olay göndermez.
(function (kok) {
  const TY = kok.TY || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const SINIR = 60, BITIS = 31, PI2 = Math.PI * 2, y3 = x => Math.round(x * 1000) / 1000 + 0;
  // yarıçap listesi (eşit açılı köşeler) → ağırlık merkezi orijinde, en uzak köşe 28 birim, 0,001'e yuvarlı halka
  function geo(yaricap, esneme) {
    let h = yaricap.map((r, i) => { const a = i * PI2 / yaricap.length; return [r * Math.cos(a) * (esneme || 1), r * Math.sin(a)]; });
    const m = TY.merkez([h]); h = h.map(p => [p[0] - m[0], p[1] - m[1]]);
    let uzak = 0; for (const p of h) uzak = Math.max(uzak, Math.hypot(p[0], p[1]));
    h = h.map(p => [y3(p[0] * TY.RB / uzak), y3(p[1] * TY.RB / uzak)]);
    let mn = Infinity, mx = -Infinity; for (const p of h) { if (p[0] < mn) mn = p[0]; if (p[0] > mx) mx = p[0]; }
    return { halkalar: [h], A: TY.alan(h), xmin: mn, xmax: mx };
  }
  const G1 = geo([1, .92, 1.08, .86, .97, 1.1, .9, 1.02, .84, .98], 1.1);
  const G2 = geo([1.05, .82, .96, 1.1, .88, .8, 1, 1.12, .9, .84, 1.04, .94], 1);
  const G3 = geo([.95, 1.1, .85, 1, 1.12, .9, .82, 1.06, .96, .88, 1.08], 1.05);
  const H12 = { pay: 1, payda: 2, p: .5, binde: 500, yuzde: false }, H13 = { pay: 1, payda: 3, p: 1 / 3, binde: 333, yuzde: false };
  const IST = { centik: 0, delik: 0 };
  const kayan = (i, g, h) => TY.sekilTopla(i, "kayan", false, h, g, TY.hareketKur(g, h.p, { pencere: 90, tur: "dogrusal", a: 1, donme: 0, dy: 0 }), 0, 0, false, IST);
  const S1 = kayan(0, G1, H12), S2 = kayan(2, G2, H13), S3 = TY.sekilTopla(3, "serbest", false, H12, G3, null, 0, 0, false, IST);
  const PLAN = { v: 1, u: TY.URETIM_SURUM, mod: "demo", no: 0, tohum: 0, kip: "demo", havuz0: 300, tavan: 150, korumali: false, sekiller: [S1, Object.assign({}, S1, { i: 1 }), S2, S3] };
  // dokunuş anları (şekil saatine göre ms) ve senaryo zamanları (sn)
  const ERKEN = 170, TK1 = y3(S1.ideal.t - ERKEN), TK2 = y3(S1.ideal.t + 14), TK3 = y3(S2.ideal.t - 10);
  const A1 = 1, C1 = y3(A1 + TK1 / 1000), A2 = 10.5, C2 = y3(A2 + TK2 / 1000), A3 = 16, C3 = y3(A3 + TK3 / 1000), A4 = 21.5, P0 = 22.2, C4 = 24.8, SON = 28;
  // serbest kesik: 20° eğik, ideal doğrunun 0,25 birim yanından
  const FA = 20 * Math.PI / 180, FN = [Math.cos(FA), Math.sin(FA)], FD = y3(TY.idealSerbest(S3, FN[0], FN[1]) + .25);
  const P1 = [y3(TY.CIZGI_X + FN[0] * FD + FN[1] * 40), y3(TY.MERKEZ_Y + FN[1] * FD - FN[0] * 40)], P2 = [y3(TY.CIZGI_X + FN[0] * FD - FN[1] * 40), y3(TY.MERKEZ_Y + FN[1] * FD + FN[0] * 40)];

  function yeni() {
    return { t: 0, yazi: "d1", i: 0, faz: "kayma", tk: 0, son: null, e: 0, parmak: null, surukle: null, havuz: PLAN.havuz0, havuz0: PLAN.havuz0, seri: 0, puan: 0,
      sonuclar: [], kayit: [], bitti: false, _e: 0, K: TY.turYeni(PLAN, { hiz: 100, kip: "demo" }) };
  }
  function olay(D, an, r, ad) { D.sonuclar.push(r); D.havuz = r.havuz; D.seri = r.seri; D.puan = D.K.puan; D.kayit.push({ t: an, olay: ad, sapma: r.sapmaOnda, sinif: r.sinif, havuz: r.havuz, seri: r.seri }); }
  const ara = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
  // sürekli alanlar t'den türer; olaylar eşiği geçince tek sefer işlenir (adım boyundan bağımsız)
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.round((D.t + Math.max(0, dt || 0)) * 1e6) / 1e6;
    const t = D.t;
    if (D._e < 1 && t >= C1) { D._e = 1; olay(D, C1, TY.kesKayan(D.K, TK1), "erken"); }
    if (D._e < 2 && t >= C2) { D._e = 2; olay(D, C2, TY.kesKayan(D.K, TK2), "kusursuz"); }
    if (D._e < 3 && t >= C3) { D._e = 3; olay(D, C3, TY.kesKayan(D.K, TK3), "kesir"); }
    if (D._e < 4 && t >= C4) { D._e = 4; olay(D, C4, TY.kesSerbest(D.K, P1[0], P1[1], P2[0], P2[1]), "serbest"); }
    D.yazi = t < 2.2 ? "d1" : t < C1 ? "d2" : t < C1 + 3 ? "d3" : t < A2 ? "d4" : t < A3 ? "d5" : t < A4 ? "d6" : t < C4 ? "d7" : t < SON ? "d8" : "d9";
    D.parmak = null; D.surukle = null; D.son = null; D.e = 0;
    const kayma = (i, A, C) => { D.i = i; D.faz = "kayma"; D.tk = Math.max(0, (t - A) * 1000); if (C - t < 1.2) D.parmak = { x: 50, y: ara(99, 88, 1 - (C - t) / 1.2), bas: false }; };
    const sonuc = (i, C, n) => { D.i = i; D.faz = "son"; D.son = D.sonuclar[n]; D.e = (t - C) * 1000; if (t - C < .35) D.parmak = { x: 50, y: 88, bas: true }; };
    if (t < C1) kayma(0, A1, C1); else if (t < A2) sonuc(0, C1, 0);
    else if (t < C2) kayma(1, A2, C2); else if (t < A3) sonuc(1, C2, 1);
    else if (t < C3) kayma(2, A3, C3); else if (t < A4) sonuc(2, C3, 2);
    else if (t < C4) {
      D.i = 3; D.faz = "serbest"; D.tk = (t - A4) * 1000;
      const u = (t - P0) / (C4 - P0 - .2), x = ara(P1[0], P2[0], u), y = ara(P1[1], P2[1], u);
      D.parmak = { x, y, bas: t >= P0 }; if (t >= P0) D.surukle = { p1: { x: P1[0], y: P1[1] }, p2: { x, y } };
    } else sonuc(3, C4, 3);
    if (t >= BITIS) { D.bitti = true; D.kayit.push({ t: BITIS, olay: "bitti", havuz: D.havuz, seri: D.seri }); }
    return D;
  }
  // öğretici figürleri için motorun verdiği hazır sonuçlar (her çağrıda taze tur)
  function ornek(ad) {
    const K = TY.turYeni({ v: 1, u: 1, mod: "demo", no: 0, tohum: 0, kip: "demo", havuz0: 300, tavan: 150, korumali: false, sekiller: [ad === "serbest" ? S3 : S1] }, { hiz: 100, kip: "demo" });
    return ad === "serbest" ? TY.kesSerbest(K, P1[0], P1[1], P2[0], P2[1]) : TY.kesKayan(K, ad === "erken" ? TK1 : TK2);
  }
  const TYDEMO = { SINIR, BITIS, S1, S2, S3, PLAN, TK1, TK2, TK3, A1, C1, A2, C2, A3, C3, A4, P0, C4, SON, P1, P2, ERKEN, yeni, tik, ornek };
  if (typeof module !== "undefined" && module.exports) module.exports = TYDEMO;
  kok.TYDEMO = TYDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
