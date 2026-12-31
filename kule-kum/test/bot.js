"use strict";
// Test botu: vinci bekler, hedefe yaklaşınca bırakır. beceri: tol (px) + gürültü; banka: stratejisi.
(function (kok) {
  const K = kok.KULE;
  function botOyna(seed, o) {
    o = o || {};
    const S = K.yeni({ seed, up: o.up, gunluk: !!o.gunluk }), rn = K.rng32(seed ^ 0xBEEF), dt = 1 / 60;
    const tol = o.tol == null ? 1.5 : o.tol, gur = o.gur || 0, bankaKat = o.bankaKat || 1e9, bankaOran = o.bankaOran == null ? -9 : o.bankaOran;
    let adim = 0, hedefGur = (rn() - .5) * 2 * gur;
    while (S.faz !== "bitti" && adim < 60 * 60 * 20) {
      adim++;
      if (S.faz === "hazir") {
        const ust = K.ustBlok(S), hedef = ust.x + hedefGur;
        const bx = K.tahminX(S);
        if (S.n >= bankaKat || (S.n >= 5 && S.oran < bankaOran)) { K.banka(S); }
        else if (Math.abs(bx - hedef) <= tol) { K.birak(S); hedefGur = (rn() - .5) * 2 * gur; }
      }
      K.adim(S, dt); S.olay.length = 0;
    }
    return S;
  }
  kok.KuleBot = { botOyna };
})(window);
