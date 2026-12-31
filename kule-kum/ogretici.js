"use strict";
// Kule Kum · ÖRNEK OYNANIŞ SENARYOSU (saf: DOM yok, Math.random yok). Gerçek oyun motoru (KULE) üzerinde kendi kendine oynar.
// game.js bu senaryoyu çizer: parmak imleci, altyazı, Atla / Tekrar izle. Testler aynı senaryoyu başsız çalıştırıp bittiğini doğrular.
(function (kok) {
  const K = kok.KULE;
  const SEED = 777;          // sabit tohum: her izlemede aynı kule
  const TUTUN = 2.7;         // her altyazı en az bu kadar sn ekranda kalır (okunsun)
  const HEDEF_KAT = 7;       // bankalamadan önce dizilecek blok
  const SINIR = 150;         // güvenlik: bu süreyi aşarsa senaryo zorla biter (test bunun YAŞANMADIĞINI doğrular)
  // Altyazı anahtarları (dil dosyalarında "d1" … "d9"):
  //  d1 tanıtım · d2 vinç · d3 bırak · d4 mükemmel/kombo · d5 iniş çizgisi · d6 ağırlık merkezi · d7 havuz · d8 banka · d9 bitiş
  function yeni() {
    const S = K.yeni({ seed: SEED, up: { temel: 0, vinc: 0, sigorta: 0, ruzgar: 0 } });
    return { S, t: 0, yaziT: 0, yazi: "d1", parmak: null, bas: 0, bitis: 0, bitti: false, zorla: false, birakilan: 0, acc: 0, ses: [] };
  }
  const yaziDegis = (D, y) => { if (D.yazi !== y) { D.yazi = y; D.yaziT = 0; } };
  // Bir mantık adımı (1/60 sn). Dönüş: D (alanlar: yazi, parmak "birak"|"banka"|null, bas>0: parmak basıyor, bitti)
  function tik(D) {
    const S = D.S, dt = 1 / 60;
    D.t += dt; D.yaziT += dt; if (D.bas > 0) D.bas -= dt;
    K.adim(S, dt);
    if (D.bitti) return D;
    if (D.t > SINIR && !D.zorla) { D.zorla = true; if (S.n >= 1 && S.faz !== "bitti") K.banka(S); }
    if (S.faz === "bitti") {
      D.parmak = null; yaziDegis(D, "d9"); D.bitis += dt;
      if (D.bitis > TUTUN + 0.6) D.bitti = true;
      return D;
    }
    // altyazı: durum → anahtar
    const n = S.n;
    let ist = n === 0 ? (D.t < 2.6 ? "d1" : D.t < 2.6 + TUTUN ? "d2" : "d3") : n === 1 ? "d4" : n === 2 ? "d5" : n < 5 ? "d6" : n < HEDEF_KAT - 1 ? "d7" : "d8";
    if (D.yaziT >= TUTUN || D.yazi === "d1" && D.t >= 2.6) yaziDegis(D, ist);
    D.parmak = n >= HEDEF_KAT - 1 && D.yazi === "d8" ? "banka" : (S.faz === "hazir" ? "birak" : D.parmak);
    if (D.yaziT < TUTUN || D.yazi !== ist) return D;   // altyazı okunana kadar (ve durumla uyuşana kadar) parmak bekler
    if (n >= HEDEF_KAT - 1 && D.yazi === "d8") {   // sıra bankada
      if (S.n >= 1 && S.faz === "hazir") { K.banka(S); D.bas = 0.3; D.ses.push("banka"); }
      return D;
    }
    if (S.faz === "hazir" && D.t > 2.6 + TUTUN) {
      const ust = K.ustBlok(S), kayma = n === 3 ? 6 : 0;   // 4. blok bilerek biraz kaydırılır (◆ gösterimi)
      if (Math.abs(K.tahminX(S) - (ust.x + kayma)) <= 1.3) { K.birak(S); D.bas = 0.3; D.birakilan++; D.ses.push("birak"); }
    }
    return D;
  }
  kok.KULEDEMO = { SEED, TUTUN, HEDEF_KAT, SINIR, yeni, tik };
  if (typeof module !== "undefined" && module.exports) module.exports = kok.KULEDEMO;
})(typeof window !== "undefined" ? window : globalThis);
