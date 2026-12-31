"use strict";
// Yörünge Sekmesi · SAF bot. Gerçek motoru uçtan uca oynar; fırlatma anını motorun klonunda ileri sararak bulur,
// sonra gerçek durumu tek büyük dt ile o ana taşır. Profiller pencere açıldıktan sonraki ADIM sayısıyla tanımlıdır.
(function (kok) {
  const YS = kok.YS || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const PROFILLER = ["orta", "erken", "gec", "insan"];
  // plan: { bekle: fırlatmaya kadar ms, ac, ic } — S yörüngede olmalı
  function plan(S, profil, r, atla) {
    const A = YS.ADIM, K = YS.klon(S); K.yakitDur = true;
    let n = 0, ac = -1, ic = 0, tur = atla | 0, sinir = 6000;
    // şu an pencere içindeysek ve atlama istenmiyorsa bu pencereyi kullan
    if (YS.pencerede(K) && tur === 0 && profil !== "erken" && profil !== "gec") ac = 0;   // ipek profilleri yarım pencereyi kullanmaz: tam pencereyi bekler
    while (ac < 0 && n < sinir) {
      const once = YS.pencerede(K); YS.adim(K, A); n++; const sonra = YS.pencerede(K);
      if (!once && sonra) { if (tur > 0) { tur--; } else ac = n; }
    }
    if (ac < 0) return null;
    while (YS.pencerede(K) && ic < sinir) { YS.adim(K, A); ic++; }   // ic = pencere içinde kalınan adım sayısı (ağır çekim dâhil)
    let k;
    if (profil === "erken") k = Math.min(3, ic - 1);
    else if (profil === "gec") k = Math.max(0, ic - 3);
    else if (profil === "insan") { const g = Math.max(0, ic * A / 2 - 24), sap = ((r ? r() : .5) * 2 - 1) * g; k = Math.round((ic * A / 2 + sap) / A); }
    else if (typeof profil === "number") k = Math.round(profil / A);          // pencere açılışından ms (negatif = erken ıska)
    else k = Math.round(ic / 2);
    if (typeof profil !== "number") k = Math.max(0, Math.min(ic - 1, k));
    return { bekle: Math.max(0, (ac + k)) * A, ac: ac * A, ic: ic * A };
  }
  function yorungeyeGel(S, ol) {
    let n = 0;
    while (S.faz !== "yorunge" && S.faz !== "bitti" && n++ < 2000) { const o = YS.adim(S, YS.ADIM); if (ol && o.length) ol.push.apply(ol, o); }
    return S.faz === "yorunge";
  }
  // Rotayı baştan oynar. o: { profil, tohum, hedef, rekor, sinir (en çok sıçrama) }
  function oyna(Z, o) {
    o = o || {};
    const S = YS.yeni(Z, { hedef: o.hedef, rekor: o.rekor, bas: o.bas }), r = YS.rastgele((o.tohum == null ? 7 : o.tohum) >>> 0), olaylar = [];
    let guv = 0; const sinir = o.sinir || 100000;
    while (S.faz !== "bitti" && guv++ < 5000 && S.sayi - S.bas < sinir) {
      if (!yorungeyeGel(S, olaylar)) break;
      const p = plan(S, o.profil || "orta", r); if (!p) break;
      if (p.bekle > 0) { const e = YS.adim(S, p.bekle); if (e.length) olaylar.push.apply(olaylar, e); }
      if (S.faz === "yorunge") YS.komut(S, { t: "firlat" });
    }
    return { S, olaylar, ozet: YS.ozet(S) };
  }
  const YSBOT = { PROFILLER, plan, oyna, yorungeyeGel };
  if (typeof module !== "undefined" && module.exports) module.exports = YSBOT;
  kok.YSBOT = YSBOT;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
