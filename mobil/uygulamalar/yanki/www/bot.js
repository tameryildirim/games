"use strict";
// Yankı · SAF botlar: çözüm ve demo senaryoları. Arama yok; yalnız planın iki doğrulanmış yolunu okur (deterministik).
// senaryo(plan, profil) → [{ a, d, oran, gec }]: aralık a'nın PENCERESİNİN `oran` kesrinde d yönüne dokun.
//   usta   → güvenli yol (2★)      isikci → ışık yolu (3★)      gec → ışık yolu, her komut hoşgörüde ({ gec:true })
//   acemi  → yalnız demoPlan("hata") için elle yazılmış sabit dizi (bir aralık geç dokunur)
const YKBOT = (() => {
  const MT = typeof YKMANTIK !== "undefined" ? YKMANTIK : require("./mantik.js");
  const ACEMI = [{ a: 4, d: 1, oran: 0.3 }];
  const PROFILLER = ["usta", "isikci", "gec", "acemi"];
  function senaryo(plan, profil) {
    if (profil === "acemi") return ACEMI.map(x => ({ a: x.a, d: x.d, oran: x.oran, gec: false }));
    const c = MT.cozumKomutlari(plan, profil === "usta" ? "guvenli" : "isik"), l = [], gec = profil === "gec";
    for (let a = 1; a < c.length; a++) if (c[a]) l.push({ a, d: c[a], oran: gec ? 1.1 : 0.45, gec });
    return l;
  }
  // Senaryoyu motorun kendi komut/vurus ikilisiyle oynatır. `gec` komutları vuruş a atıldıktan SONRA, hoşgörü kuralıyla verilir.
  function oyna(plan, profil, opt) {
    const S = MT.yeni(plan, opt), h = {};
    senaryo(plan, profil).forEach(x => { h[x.a] = x; });
    while (S.faz === "oyun" && S.k < plan.yol.length - 1) {
      const x = h[S.k + 1];
      if (x && !(x.gec && S.k + 1 > S.bas)) MT.komut(S, x.d, null);
      MT.vurus(S);
      const g = h[S.k];
      if (g && g.gec && S.k > S.bas && S.faz === "oyun") MT.komut(S, g.d, { gec: true });
    }
    return S;
  }
  return { PROFILLER, senaryo, oyna };
})();
if (typeof module !== "undefined") module.exports = YKBOT;
