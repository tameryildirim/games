"use strict";
// Çift Parmak · SAF insan-modelli bot (DOM/Math.random/Date yok). Tarayıcıda global CPBOT, Node'da module.exports.
// Gerçek motoru (CPMANTIK.adim/komut) uçtan uca oynar. Profiller: bot (demo + doğrulama) · klavye (8 yön, girdi) · yavas (garanti sınırı).
// Dikenli bölümde bir halkaya giderken ilk güvenli başlangıcı, motorun klonunda deneyerek seçer (kayıt + doğrulama aynı koşuyu paylaşır).
const CPBOT = (function () {
  const M = typeof CPMANTIK !== "undefined" ? CPMANTIK : require("./mantik.js");
  const P = M.PARAM;
  const PROFIL = {
    bot: { hiz: P.botHiz, tepki: P.tepki, aralik: P.dokunAralik, mod: "komut" },
    klavye: { hiz: P.klavyeHiz, tepki: P.tepki, aralik: P.dokunAralik, mod: "girdi" },
    yavas: { hiz: P.gerekliHiz, tepki: 600, aralik: P.dokunAralik, mod: "komut" }
  };
  const HATA = { kacti: 1, tuzakDokun: 1, uzunErken: 1, dikenVurdu: 1 };

  const yeniC = profil => ({ p: PROFIL[profil] || PROFIL.bot, serbest: 0, bekle: 0, planHi: -1 });

  // Bir adımlık karar: iki el. Pad için girdi (klavye) döndürür; komutları doğrudan motora verir ve kayda yazar.
  function karar(S, C, kayit) {
    if (S.faz !== "oyun") return null;
    const t = S.t, pl = S.plan, p = C.p, ol = pl.sag.olaylar;
    if (!S.tut && t >= C.serbest) {
      let best = -1, bd = Infinity;
      for (const i of S.akt) { const e = ol[i]; if (e.tip === "tuzak" || t < e.t + p.tepki) continue; const dl = e.t + e.omur; if (dl < bd) { bd = dl; best = i; } }
      if (best >= 0) {
        const e = ol[best];
        kayit.push({ t, yan: "sag", tur: "bas", hedef: { hucre: e.hucre }, k: { t: "bas", hucre: e.hucre } });
        M.komut(S, { t: "bas", hucre: e.hucre });
        C.serbest = t + p.aralik + (e.tip === "uzun" ? P.uzunSure : 0);
      }
    }
    const r = pl.sol[S.hi];
    if (!r || t < r.t0 + p.tepki || t < C.bekle) return null;
    const q = M.konumT(r, t), pad = S.pad, dx = q.x - pad.x, dy = q.y - pad.y, d = Math.hypot(dx, dy);
    if (p.mod === "girdi") {
      if (d <= r.r * .35) return { vx: 0, vy: 0 };
      const ax = Math.abs(dx), ay = Math.abs(dy);
      const g = { vx: ax > .38 * ay ? Math.sign(dx) : 0, vy: ay > .38 * ax ? Math.sign(dy) : 0 };
      kayit.push({ t, yan: "sol", tur: "hareket", hedef: { x: q.x, y: q.y }, k: { t: "girdi", vx: g.vx, vy: g.vy } });
      return g;
    }
    if (d < 1e-6) return null;
    const a = Math.min(d, p.hiz * P.ADIM / 1000), mx = dx / d * a, my = dy / d * a;
    M.komut(S, { t: "surukle", dx: mx, dy: my });
    kayit.push({ t, yan: "sol", tur: "hareket", hedef: { x: pad.x, y: pad.y }, k: { t: "surukle", dx: mx, dy: my } });
    return null;
  }

  function planGerekli(S, C) {
    const pl = S.plan;
    if (!pl.diken.length || S.faz !== "oyun" || S.hi >= pl.sol.length || C.planHi === S.hi) return false;
    return S.t >= pl.sol[S.hi].t0 + C.p.tepki;
  }
  // Dikenli halkada: bekleme süresini (100 ms adımla) motorun klonunda dene; hatasız teslim eden ilkini benimse.
  function planla(S, C, kayit) {
    const r = S.plan.sol[S.hi], hs = S.hi, can = S.can, t = S.t;
    C.planHi = hs;
    for (let w = 0; t + w < r.t1 - 300; w += 100) {
      const S2 = M.klon(S), C2 = Object.assign({}, C, { planHi: hs, bekle: t + w }), k2 = [];
      while (S2.faz === "oyun" && S2.hi === hs && S2.can === can && S2.t <= r.t1 + 40) { const g = karar(S2, C2, k2); M.adim(S2, P.ADIM, g); }
      if (S2.hi > hs && S2.can === can) { Object.assign(S, S2); Object.assign(C, C2); for (const x of k2) kayit.push(x); return true; }
    }
    return false;
  }

  // oyna(plan, {profil}) → { S, olaylar, hatalar, kayit, sure }
  function oyna(plan, opt) {
    opt = opt || {};
    const S = M.yeni(plan, { kayit: true }), C = yeniC(opt.profil || "bot"), kayit = [];
    const limit = Math.ceil(plan.sure * 1000 / P.ADIM) * 2 + 100;
    for (let n = 0; S.faz !== "bitti" && n < limit; n++) {
      if (S.faz === "hazir") { M.adim(S, P.ADIM, null); continue; }
      if (planGerekli(S, C) && planla(S, C, kayit)) continue;
      const g = karar(S, C, kayit);
      M.adim(S, P.ADIM, g);
    }
    const hatalar = S.olaylar.filter(e => HATA[e.tur]).map(e => ({ tip: e.tur, id: e.id, t: e.t }));
    return { S, olaylar: S.olaylar, hatalar, kayit, sure: S.t };
  }
  // demo: zaman damgalı komut listesi (motora aynen uygulanınca oyna() ile aynı sonuç çıkar)
  function senaryo(plan, profil) { return oyna(plan, { profil: profil || "bot" }).kayit; }

  return { PROFIL, oyna, senaryo, karar, yeniC };
})();
if (typeof module !== "undefined") module.exports = CPBOT;
