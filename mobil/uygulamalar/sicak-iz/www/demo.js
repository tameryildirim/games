"use strict";
// Sıcak İz · örnek oynama (demo): SAF senaryo. DOM ve rastgelelik YOK; elle yazılmış sabit 9 düğümlü ağ (üretici çağrılmaz).
// tik(D, dt) durumu dt kadar ilerletir; görünümü ogretici.js çizer. Hiçbir kayda yazmaz, çekirdeğe olay göndermez.
// Senaryodaki her dokunuş hedef garantisini korur (parKorur): 4 → "2" (3 aday), 5 → "1" (tek aday), 2 → "0".
(function (kok) {
  const SI = kok.SI || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const TUTUN = 2.7, SINIR = 60, BITIS = 31.5;
  const KONUM = [[.05, .06], [1.02, -.04], [1.96, .08], [-.04, 1.03], [1, .97], [2.04, 1.05], [.06, 1.98], [.97, 2.05], [1.95, 1.94]];
  const AG = { n: 9, sat: 3, dug: KONUM.map((p, i) => ({ x: p[0], y: p[1], gx: i % 3, gy: Math.floor(i / 3) })), kenar: [[0, 1], [0, 3], [1, 2], [1, 4], [2, 5], [3, 4], [3, 6], [5, 8], [6, 7]] };
  const HAZINE = 2, DOKUNUS = [4, 5, 2], ZAMAN = [5, 13, 20], HAK = 3;
  const U = SI.uzakliklar(AG), COZ = SI.cozucu(U, AG.n), HEDEF = COZ.D(COZ.TUM);
  const tanim = () => ({ ag: AG, U, coz: COZ, hazine: HAZINE, hak: HAK, D: HEDEF, gece: false, izin: COZ.TUM, on: -1 });
  const ENIYI = COZ.enIyiDokunus(COZ.TUM, HEDEF, HAK, 0);

  function yeni() {
    return { t: 0, yazi: "d1", acik: [], aday: COZ.TUM, parmak: null, dalga: null, tek: -1, iz: false, yildiz: 0, oneri: -1, kalan: HAK, hazineAcik: false, bitti: false, kayit: [], _e: 0, _ad: [COZ.TUM], _T: SI.turYeni(tanim()) };
  }
  // sürekli alanlar t'den türer; olaylar (dokunuşlar) eşik geçilince bir kez işlenir → küçük ve büyük dt aynı son durumu verir
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.round((D.t + Math.max(0, dt || 0)) * 1e6) / 1e6;
    const t = D.t;
    for (let i = D._e; i < DOKUNUS.length && t >= ZAMAN[i]; i++) {
      const r = SI.dokun(D._T, DOKUNUS[i]); D._e = i + 1; D._ad.push(D._T.aday);
      D.kayit.push({ t: ZAMAN[i], olay: "dokun", v: DOKUNUS[i], d: r.d, aday: SI.bitSay(D._T.aday), temiz: !D._T.kirik });
    }
    D.acik = D._T.acik.map(a => ({ v: a.v, d: a.d })); D.kalan = D._T.kalan;
    D.yazi = t < 3 ? "d1" : t < 6.5 ? "d2" : t < 11 ? "d3" : t < 15 ? "d4" : t < 18.5 ? "d5" : t < 22 ? "d6" : t < 25.5 ? "d7" : t < 29 ? "d8" : "d9";
    D.parmak = t >= 3.3 && t < 5.6 ? { v: 4, bas: t >= 5 } : t >= 11.3 && t < 13.6 ? { v: 5, bas: t >= 13 } : t >= 18.8 && t < 20.6 ? { v: 2, bas: t >= 20 } : null;
    D.dalga = t >= 6.5 && t < 7.7 ? { v: 4, d: 2, k: t < 7.1 ? 1 : 2 } : t >= 13.3 && t < 14.2 ? { v: 5, d: 1, k: 1 } : null;
    D.aday = t < 7.7 ? D._ad[0] : t < 14.2 ? D._ad[Math.min(1, D._ad.length - 1)] : t < 20 ? D._ad[Math.min(2, D._ad.length - 1)] : D._ad[D._ad.length - 1];   // eleme, dalgadan sonra görünür
    D.tek = t >= 15 && t < 20 ? HAZINE : -1;
    D.hazineAcik = t >= 20; D.iz = t >= 20.2;
    D.yildiz = t >= 22 ? Math.min(SI.yildizHesapla({ kazandi: D._T.durum === "kazandi", dokunus: D._T.acik.length, D: HEDEF, temiz: !D._T.kirik, ipucu: 0 }), 1 + Math.floor((t - 22) / .6)) : 0;
    D.oneri = t >= 25.5 && t < 29 ? ENIYI : -1;
    if (t >= BITIS) { D.bitti = true; D.kayit.push({ t: BITIS, olay: "bitti", durum: D._T.durum }); }
    return D;
  }
  const SIDEMO = { TUTUN, SINIR, BITIS, AG, U, HAZINE, DOKUNUS, ZAMAN, HAK, HEDEF, ENIYI, yeni, tik };
  if (typeof module !== "undefined" && module.exports) module.exports = SIDEMO;
  kok.SIDEMO = SIDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
