"use strict";
// Bukalemun · saf bot (BKBOT). Gerçek motoru (BKMANTIK.adim / komut) oynar; doğrulayıcı, zorluk ölçümü ve örnek oynama aynı botu kullanır.
const BKBOT = (() => {
  const M = typeof BKMANTIK !== "undefined" ? BKMANTIK : require("./mantik.js");
  const PROFIL = {
    sinir: { tepki: 300, aralik: 220, hiza: "bas" },      // dokunuşlar pencere BAŞINA hizalı
    gec: { tepki: 300, aralik: 220, hiza: "son" },        // dokunuşlar pencere SONUNA hizalı (son dokunuş karardan tam 220 ms önce)
    rahat: { tepki: 380, aralik: 260, hiza: "bas" },      // sığmazsa sınır değerlerine iner
    tepkisel: { tepki: 300, bak: 380 }                    // saymaz: dokunur, bakar, renk hedef değilse yine dokunur
  };
  // oyna(plan, { profil, hatalar: { şerit: "eksik" | "fazla" }, bas, son }) → { E, olaylar, ihlal, kayit }
  function oyna(plan, opt) {
    if (typeof opt === "string") opt = { profil: opt };
    opt = opt || {};
    const ad = PROFIL[opt.profil] ? opt.profil : "sinir", pr = PROFIL[ad], P = M.PARAM, S = plan.serit;
    const bas = Math.max(0, opt.bas || 0), son = opt.son == null ? S.length - 1 : Math.min(opt.son, S.length - 1);
    const hatalar = opt.hatalar || {};
    const E = M.yeni(plan, { bas }), olaylar = [], ihlal = [], kayit = [];
    const ekle = ev => { for (const o of ev) olaylar.push(o); };
    const git = T => { if (T > E.t) ekle(M.adim(E, T - E.t)); };
    const dokun = T => {
      T = Math.round(T / P.ADIM) * P.ADIM; git(T);
      if (E.faz !== "oyun") return;
      kayit.push({ t: Math.max(T, E.t), k: { t: "dokun" } }); ekle(M.komut(E, { t: "dokun" }));
    };
    for (let i = bas + 1; i <= son && E.faz === "oyun"; i++) {
      const s = S[i], ws = i === 1 ? 0 : M.kararAni(plan, i - 1), ka = M.kararAni(plan, i);
      if (pr.bak) {
        for (let T = ws + pr.tepki; T < ka; T += pr.bak) { git(T); if (E.faz !== "oyun" || E.i >= i) break; if (E.renk !== s.renk) dokun(T); }
      } else {
        let k = s.k; if (hatalar[i] === "eksik") k--; else if (hatalar[i] === "fazla") k++;
        let tep = pr.tepki, ar = pr.aralik;
        if (ad === "rahat" && ws + tep + (k - 1) * ar > ka - P.aralik) { tep = PROFIL.sinir.tepki; ar = PROFIL.sinir.aralik; }
        if (pr.hiza === "son") {
          const pencere = Math.min(ka - ws, S[i - 1].sure + (i === 1 ? P.gecPay : 0));
          if (k > 0 && k * ar + tep > pencere) ihlal.push(i);
          for (let m = 0; m < k; m++) dokun(Math.max(ws, ka - (k - m) * ar));
        } else for (let m = 0; m < k; m++) dokun(ws + tep + m * ar);
      }
      git(ka);
    }
    if (E.faz === "oyun") {
      if (plan.uzunluk != null && son === S.length - 1) { let g = 0; while (E.faz === "oyun" && !E.bekle && g++ < 200) ekle(M.adim(E, 1000)); }
      else git(M.kararAni(plan, son) + P.bagis + P.ADIM);
    }
    return { E, olaylar, ihlal, kayit };
  }
  const senaryo = (plan, opt) => oyna(plan, opt).kayit;
  return { PROFIL, oyna, senaryo };
})();
if (typeof module !== "undefined" && module.exports) module.exports = BKBOT;
