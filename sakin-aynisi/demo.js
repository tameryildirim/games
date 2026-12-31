"use strict";
// Sakın Aynısı · örnek oynama (demo): SAF senaryo. DOM ve rastgelelik YOK; sabit 3×2 tahta (= yedek tahta).
// tik(D, dt) durumu dt kadar ilerletir; görünümü ogretici.js çizer. Hiçbir kayda yazmaz, çekirdeğe olay göndermez.
// Taşlar: A turuncu daire · B mavi kare · C turuncu kare / D mavi üçgen · E pembe daire · F turuncu üçgen.
(function (kok) {
  const SA = (kok && kok.SA) || (typeof require !== "undefined" ? require("./mantik.js") : null);
  const TUTUN = 2, SINIR = 30, BITIS = 21;
  const TAHTA = Object.assign(SA.yedekTahta(), { yedek: false });
  const A = 0, B = 1, C = 2, D_ = 3, E = 4, F = 5;
  const KOTU = [A, B, E, C, D_], IYI = [A, B, F, E, C, D_];
  const KOTU_T = [1, 4, 5, 6, 7], IYI_T = [11, 12, 13, 14.5, 15.5, 16.5];
  const YAZI = [[0, "d1"], [2.2, "d2"], [7, "d3"], [9, "d4"], [11, "d5"], [13, "d6"], [17, "d7"], [19.5, "d8"]];
  // olay çizelgesi (zaman sıralı): eşik geçilince tek sefer işlenir
  const OLAY = [];
  KOTU.forEach((i, k) => OLAY.push({ t: KOTU_T[k], olay: "topla", tas: i, k, n: 6 }));
  OLAY.push({ t: 7, olay: "cikmaz", kalan: 1 }, { t: 9, olay: "geriSar", k: 2 }, { t: 11, olay: "yeniden" });
  IYI.forEach((i, k) => OLAY.push({ t: IYI_T[k], olay: "topla", tas: i, k, n: 6 }));
  OLAY.push({ t: 16.5, olay: "kazandi" }, { t: BITIS, olay: "bitti" });
  OLAY.sort((a, b) => a.t - b.t);

  function yeni() {
    return { t: 0, yazi: "d1", sira: [], son: -1, yasak: [], parmak: -1, bas: false, cikmaz: false, kalanTas: -1, geri: -1, kazandi: false, zincir: false, tur: 1, kayit: [], bitti: false, _e: 0 };
  }
  // sürekli alanlar t'den türer; olaylar eşiği geçince tek sefer kayda yazılır (küçük ve büyük dt aynı son durumu verir)
  function tik(D, dt) {
    if (D.bitti) return D;
    D.t = Math.min(BITIS, Math.round((D.t + Math.max(0, dt || 0)) * 1e6) / 1e6);
    const t = D.t, ikinci = t >= 11, liste = ikinci ? IYI : KOTU, zaman = ikinci ? IYI_T : KOTU_T;
    D.tur = ikinci ? 2 : 1;
    for (let i = 0; i < YAZI.length; i++) if (t >= YAZI[i][0]) D.yazi = YAZI[i][1];
    D.sira = []; D.parmak = -1; D.bas = false;
    for (let k = 0; k < liste.length; k++) {
      if (t >= zaman[k]) D.sira.push(liste[k]);
      else { if (t >= zaman[k] - .8) D.parmak = liste[k]; break; }
    }
    if (D.sira.length && t - zaman[D.sira.length - 1] < .25) { D.parmak = D.sira[D.sira.length - 1]; D.bas = true; }
    D.son = D.sira.length ? D.sira[D.sira.length - 1] : -1;
    D.yasak = [];
    if (D.son >= 0 && t >= 2.2) for (let i = 0; i < TAHTA.n; i++) if (D.sira.indexOf(i) < 0 && !SA.uyum(TAHTA.tas[D.son], TAHTA.tas[i], 0)) D.yasak.push(i);
    D.cikmaz = t >= 7 && t < 11; D.kalanTas = D.cikmaz ? F : -1;
    D.geri = t >= 9 && t < 11 ? 2 : -1;
    D.kazandi = t >= 16.5; D.zincir = t >= 17;
    while (D._e < OLAY.length && t >= OLAY[D._e].t) { D.kayit.push(Object.assign({}, OLAY[D._e])); D._e++; }
    if (t >= BITIS) D.bitti = true;
    return D;
  }
  const SADEMO = { TUTUN, SINIR, BITIS, TAHTA, KOTU, IYI, yeni, tik };
  if (typeof module !== "undefined" && module.exports) module.exports = SADEMO;
  if (kok) kok.SADEMO = SADEMO;
})(typeof window !== "undefined" ? window : null);
