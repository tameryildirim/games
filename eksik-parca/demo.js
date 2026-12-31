"use strict";
// Eksik Parça · örnek oynama (demo): SAF senaryo. DOM ve rastgelelik YOK; yalnız elle yazılı iki sabit desen.
// tik(D, dt) durumu dt kadar ilerletir; görünümü ogretici.js çizer. Hiçbir kayda yazmaz, çekirdeğe olay göndermez.
(function (kok) {
  const EP = kok.EP || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const TUTUN = 2.7, SINIR = 60, BITIS = 31.8;
  const T = [0, 1, 2];
  const taban = { boyut: 1, adet: 0, doku: 0 };
  const hu = o => Object.assign({}, taban, o);
  const kopya = h => ({ renk: h.renk, sekil: h.sekil, boyut: h.boyut, adet: h.adet, doku: h.doku });

  // D1: renk = satır, şekil = sütun (boyut/adet/doku sabit). Doğru: yeşil üçgen (2,2).
  function d1() {
    const grid = T.map(r => T.map(c => hu({ renk: r, sekil: c })));
    const hedef = kopya(grid[2][2]); grid[2][2] = null;
    const secenek = [hu({ renk: 1, sekil: 2 }), hu({ renk: 2, sekil: 2 }), hu({ renk: 2, sekil: 0 }), hu({ renk: 0, sekil: 1 })];
    return { v: 1, no: 0, k: 2, tohum: 0, grid, hedef, secenek, dogru: 1, kural: { renk: { tur: "satir" }, sekil: { tur: "sutun" }, boyut: { tur: "sabit" }, adet: { tur: "sabit" }, doku: { tur: "sabit" } },
      aktif: ["renk", "sekil"], izin: ["satir", "sutun"], yeni: null, ince: 0, minFark: 1, deneme: 0 };
  }
  // D2: renk = Latin kare ((c+r)%3), şekil = yıldız sabit. Doğru: renk 1.
  function d2() {
    const grid = T.map(r => T.map(c => hu({ renk: (c + r) % 3, sekil: 3 })));
    const hedef = kopya(grid[2][2]); grid[2][2] = null;
    const b = { sekil: 3 };
    const secenek = [hu(Object.assign({ renk: 0 }, b)), hu(Object.assign({ renk: 1 }, b)), hu(Object.assign({ renk: 2 }, b)), hu({ renk: 1, sekil: 2 })];
    return { v: 1, no: 0, k: 1, tohum: 0, grid, hedef, secenek, dogru: 1, kural: { renk: { tur: "latin" }, sekil: { tur: "sabit" }, boyut: { tur: "sabit" }, adet: { tur: "sabit" }, doku: { tur: "sabit" } },
      aktif: ["renk"], izin: ["satir", "sutun", "latin"], yeni: null, ince: 0, minFark: 1, deneme: 0 };
  }
  const D1 = d1(), D2 = d2();

  function yeni() {
    return { t: 0, yazi: "d1", desen: 1, vurgu: null, parmak: null, ghost: false, sec: {}, cipler: false, titre: false, gecis: false, dolu: false,
      puan: 0, zincir: 0, can: 3, kayit: [], bitti: false, _e: 0 };
  }
  // sürekli alanlar t'den türer; olaylar (puan, zincir, can) eşiği geçince tek sefer işlenir
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.round((D.t + Math.max(0, dt || 0)) * 1e6) / 1e6;
    const t = D.t;
    D.yazi = t < 3 ? "d1" : t < 6 ? "d2" : t < 9 ? "d3" : t < 12 ? "d4" : t < 17 ? "d5" : t < 21.5 ? "d6" : t < 24.5 ? "d7" : t < 29 ? "d8" : "d9";
    D.desen = t < 16.5 ? 1 : 2;
    D.gecis = t >= 16.5 && t < 17;
    D.vurgu = null; D.parmak = null; D.ghost = false; D.cipler = false; D.titre = false; D.sec = {}; D.dolu = false;
    if (t >= 3 && t < 6) D.vurgu = { tur: "satir", i: Math.min(2, Math.floor(t - 3)) };
    else if (t >= 6 && t < 9) D.vurgu = { tur: "sutun", i: Math.min(2, Math.floor(t - 6)) };
    else if (t >= 9 && t < 12) { D.ghost = true; D.vurgu = { tur: "hedef", i: 0 }; }
    else if (t >= 17 && t < 20) D.vurgu = { tur: "cizgi", i: Math.min(2, Math.floor(t - 17)) };
    if (t >= 12 && t < 13.8) D.parmak = { secenek: 1, bas: t >= 13.5 };
    if (t >= 13.5 && t < 16.5) { D.dolu = true; D.sec = { 1: "dogru" }; }
    if (t >= 20 && t < 21.8) D.parmak = { secenek: 0, bas: t >= 21.5 };
    if (t >= 21.5 && t < 24.5) { D.sec = { 0: "yanlis" }; D.titre = true; }
    if (t >= 24.5) { D.sec = { 1: "dogru" }; D.vurgu = { tur: "hedef", i: 0 }; D.dolu = true; }
    if (t >= 24.5 && t < 29) D.cipler = true;
    if (D._e < 1 && t >= 13.5) { D._e = 1; D.zincir = 1; D.puan += EP.puanHesapla({ k: D1.k, zincir: 1, sn: 1.5 }); D.kayit.push({ t: 13.5, olay: "dogru", puan: D.puan, zincir: 1 }); }
    if (D._e < 2 && t >= 21.5) { D._e = 2; D.zincir = 0; D.can = 2; D.kayit.push({ t: 21.5, olay: "yanlis", puan: D.puan, zincir: 0 }); }
    if (t >= BITIS) { D.bitti = true; D.kayit.push({ t: BITIS, olay: "bitti", puan: D.puan, zincir: D.zincir }); }
    return D;
  }
  const EPDEMO = { TUTUN, SINIR, BITIS, D1, D2, yeni, tik };
  if (typeof module !== "undefined" && module.exports) module.exports = EPDEMO;
  kok.EPDEMO = EPDEMO;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
