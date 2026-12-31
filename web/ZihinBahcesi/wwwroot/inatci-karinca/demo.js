"use strict";
// İnatçı Karınca · örnek oynama (demo): SAF senaryo. DOM ve rastgelelik YOK; taş hamleleri GERÇEK IK.dokun ile yapılır.
// tik(D, dt) durumu dt kadar ilerletir; görünümü ogretici.js çizer. Hiçbir kayda yazmaz, çekirdeğe olay göndermez.
(function (kok) {
  const IK = kok.IK || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const TUTUN = 2.7, SINIR = 60, BITIS = 28.3;
  // D1: yalnız hücre 0 kaya; karınca sol alt (0,5), şeker sağ üst (4,0), kırıntı (2,2). par 1, tek çözüm [6].
  const D1 = IK.elBolum({ w: 5, h: 6, z: [1].concat(new Array(29).fill(0)), a: 25, s: 4, k: [12], y: [] }, { hak: 3, sure: 0, no: 0 });

  function yeni() {
    const O = IK.oyunYeni(D1, { mod: "demo", sureli: false });
    return { t: 0, yazi: "d1", O, parmak: null, pusula: false, kirintiVurgu: false, titre: false, yuru: null, yakin: O.yakin.slice(), puan: 0, yildiz: 0, kayit: [], bitti: false, _e: 0, _isir: false };
  }
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.round((D.t + Math.max(0, dt || 0)) * 1e6) / 1e6;
    const t = D.t;
    D.yazi = t < 3 ? "d1" : t < 6 ? "d2" : t < 9 ? "d3" : t < 13.5 ? (t < 10.5 ? "d3" : "d4") : t < 19.5 ? (t < 15 ? "d4" : "d5") : t < 22.5 ? "d6" : t < 25.5 ? "d7" : "d8";
    D.pusula = t >= 3 && t < 6;
    D.kirintiVurgu = t >= 6 && t < 9;
    D.titre = t >= 10.5 && t < 13.5;
    D.parmak = null;
    if (t >= 9 && t < 11) D.parmak = { c: 20, bas: t >= 10.5 };
    else if (t >= 13.5 && t < 15.5) D.parmak = { c: 20, bas: t >= 15 };
    else if (t >= 18 && t < 20) D.parmak = { c: 6, bas: t >= 19.5 };
    // olaylar eşikte TEK sefer
    if (D._e < 1 && t >= 10.5) { D._e = 1; const r = IK.dokun(D.O, 20); D.yakin = D.O.yakin.slice(); D.kayit.push({ t: 10.5, olay: "tas", c: 20, yeniYakin: r.yeniYakin.slice() }); }
    if (D._e < 2 && t >= 15) { D._e = 2; IK.dokun(D.O, 20); D.yakin = D.O.yakin.slice(); D.kayit.push({ t: 15, olay: "kalk", c: 20 }); }
    if (D._e < 3 && t >= 19.5) { D._e = 3; const r = IK.dokun(D.O, 6); D.yakin = D.O.yakin.slice(); D.kayit.push({ t: 19.5, olay: "tas", c: 6, kazandi: r.kazandi }); }
    D.yuru = t >= 19.5 && t < 22.5 ? (t - 19.5) / 3 : (t >= 22.5 ? 1 : null);
    if (!D._isir && D.yuru != null && D.yuru >= 0.55) { D._isir = true; D.kayit.push({ t: Math.round((19.5 + 3 * 0.55) * 100) / 100, olay: "isir", c: 12 }); }
    if (D._e < 4 && t >= 22.5) {
      D._e = 4; D.yildiz = D.O.yildiz;
      D.puan = IK.puanHesapla({ yildiz: D.yildiz, kalan: 0, ilkDeneme: true, seri: 1, tekSefer: false });
      D.kayit.push({ t: 22.5, olay: "yildiz", yildiz: D.yildiz, puan: D.puan });
    }
    if (t >= BITIS) { D.bitti = true; D.kayit.push({ t: BITIS, olay: "bitti" }); }
    return D;
  }
  const IKDEMO = { TUTUN, SINIR, BITIS, D1, yeni, tik };
  if (typeof module !== "undefined" && module.exports) module.exports = IKDEMO;
  kok.IKDEMO = IKDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
