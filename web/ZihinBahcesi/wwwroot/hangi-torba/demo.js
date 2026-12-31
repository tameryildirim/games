"use strict";
// Hangi Torba · örnek oynama senaryosu: SAF (DOM yok, rastgelelik yok, tüm zaman tam sayı ms). Oynatıcı ogretici.js içindedir.
// D alanları: { t, yazi, soru, cekilen, cubuk, vurgu, parmak, acik, sars, gecis, bayrak, isaret, soluk, puan, seri, can, kayit, bitti, _e }
(function (kok) {
  const HT = kok.HT || (typeof require === "function" ? require("./mantik.js") : null);
  const TUTUN = 2700, SINIR = 60000, BITIS = 36000;
  const D1 = { torbalar: [[8, 2], [2, 8]], gizli: 0, dizi: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1], iadesiz: false, nIdeal: 2 };
  const D2 = { torbalar: [[8, 2], [4, 6]], gizli: 1, dizi: [0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1], iadesiz: false, nIdeal: 6 };
  // güven yüzdeleri (n bilyeden sonra); HT varsa motorun kendi tam sayı hesabından, yoksa elle doğrulanmış tablodan
  const TABLO = { 1: [[50, 50], [80, 20], [94, 6]], 2: [[50, 50], [67, 33], [80, 20], [57, 43], [31, 69], [13, 87], [5, 95]] };
  function cubuk(soru, n) {
    const q = soru === 1 ? D1 : D2;
    if (n <= 0) return [50, 50];
    if (HT && HT.egri && HT.yuzdeler) { try { const e = HT.egri(q.torbalar, q.dizi, q.iadesiz); if (e && e[n - 1]) return HT.yuzdeler(e[n - 1]); } catch (x) {} }
    const l = TABLO[soru]; return l[Math.min(n, l.length - 1)];
  }
  const yeni = () => ({ t: 0, yazi: "d1", soru: 1, cekilen: 0, cubuk: null, vurgu: -1, parmak: null, acik: false, sars: false, gecis: false, bayrak: 0, isaret: 0, soluk: 0, puan: 0, seri: 0, can: 3, kayit: [], bitti: false, _e: 0 });
  const YAZI = [[0, "d1"], [3000, "d2"], [6000, "d3"], [8500, "d4"], [11000, "d5"], [13500, "d6"], [17000, "d7"], [19500, "d8"], [23000, "d9"], [28000, "d10"], [33000, "d11"]];
  function tik(D, dtMs) {
    if (!D || D.bitti) return D;
    const dt = Math.floor(Number(dtMs)); if (!(dt > 0)) return D;
    D.t = Math.min(SINIR, D.t + dt);
    const t = D.t;
    for (let i = 0; i < YAZI.length; i++) if (t >= YAZI[i][0]) D.yazi = YAZI[i][1];
    if (t < 16500) {   // ---- soru 1 ----
      D.soru = 1; D.gecis = false;
      D.vurgu = t < 1500 ? 0 : t < 3000 ? 1 : t < 4500 ? 0 : t < 6000 ? 1 : -1;
      D.cekilen = t >= 9000 ? 2 : t >= 6500 ? 1 : 0;
      D.cubuk = t >= 6000 ? cubuk(1, D.cekilen) : null;
      D.parmak = t >= 11000 && t < 13500 ? { torba: 0, bas: t >= 12500 } : null;
      if (t >= 12500 && D._e < 1) {
        D._e = 1; D.seri = 1;
        D.puan += HT && HT.puanHesapla ? HT.puanHesapla({ g: 0, seriSonra: 1, tavan: 5, final: false }) : 100;
        D.kayit.push({ dogru: true, g: 0, oran: 100 });
      }
      D.acik = t >= 12500; D.sars = false;
      D.bayrak = t >= 13500 ? 2 : 0; D.isaret = t >= 13500 ? 2 : 0; D.soluk = 0;
    } else if (t < 17000) {   // ---- geçiş ----
      D.soru = 2; D.gecis = true; D.cekilen = 0; D.cubuk = null; D.vurgu = -1; D.parmak = null; D.acik = false; D.sars = false; D.bayrak = 0; D.isaret = 0; D.soluk = 0;
    } else {   // ---- soru 2 ----
      D.soru = 2; D.gecis = false; D.vurgu = -1;
      D.cekilen = t >= 21200 ? 2 : t >= 20000 ? 1 : 0;
      D.soluk = t >= 30200 ? 4 : t >= 29600 ? 3 : t >= 29000 ? 2 : t >= 28400 ? 1 : 0;   // geri sarım: 3 … 6. bilye soluk gelir
      D.cubuk = t >= 19500 ? cubuk(2, D.cekilen + D.soluk) : null;
      D.parmak = t >= 21600 && t < 23000 ? { torba: 0, bas: t >= 22500 } : null;
      if (t >= 22500 && D._e < 2) { D._e = 2; D.can = 2; D.seri = 0; D.kayit.push({ dogru: false, g: -4, oran: 0, tuzak: true }); }
      D.acik = t >= 22500; D.sars = t >= 22500 && t < 23100;
      D.isaret = t >= 23000 ? 2 : 0; D.bayrak = t >= 30200 ? 6 : 0;
    }
    if (t >= BITIS) D.bitti = true;
    return D;
  }
  const HTDEMO = { TUTUN, SINIR, BITIS, D1, D2, yeni, tik, cubuk };
  if (typeof module !== "undefined" && module.exports) module.exports = HTDEMO;
  kok.HTDEMO = HTDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
