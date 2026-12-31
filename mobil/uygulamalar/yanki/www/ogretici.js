"use strict";
// Yankı · öğretici: "Nasıl oynanır" sayfaları (6), isteğe bağlı kendi kendine oynayan demolar (3), rehberli ilk tur girişi, balonlar.
// Demolar gerçek motoru (YKMANTIK) + YKBOT senaryosunu kullanır; saf ve deterministiktir; kayda YAZMAZ. İlk açılışta soru penceresi / demo zinciri YOKTUR.
const YKOgretici = (() => {
  const MT = YKMANTIK, Y = window.YANKI, t = (k, p) => YKDil.t(k, p);
  const SAYFA = ["amac", "pul", "hayalet", "carpma", "isik", "kontrol"];
  const DEMOLAR = { gecikme: { plan: "gecikme", profil: "usta", yazi: [[0, "g1"], [3, "g2"], [5, "g3"]] }, hata: { plan: "hata", profil: "acemi", yazi: [[3, "h1"]] }, usta: { plan: "usta", profil: "isikci", yazi: [[0, "u1"], [8, "u2"], [16, "u3"]] } };
  const SAYFA_DEMO = { pul: "gecikme", carpma: "hata", isik: "usta" };
  const SINIR = 40000;
  let hiz = 1, nesil = 0, D = null;

  // ---- sabit örnek sahneler (her sayfada bir tane)
  function sahne(ad) {
    const ileri = (S, n) => { for (let i = 0; i < n; i++) MT.vurus(S); return S; };
    if (ad === "amac") return { S: ileri(MT.yeni(MT.demoPlan("rehber")), 1), o: { frac: .3, sade: true, hayaletZorla: "tam" } };
    if (ad === "pul") { const S = ileri(MT.yeni(MT.demoPlan("rehber")), 1); MT.komut(S, 1, null); return { S, o: { frac: .55, hayaletZorla: "tam" } }; }
    if (ad === "hayalet") { const S = ileri(MT.yeni(MT.demoPlan("usta")), 3); MT.komut(S, 1, null); return { S, o: { frac: .5, hayaletZorla: "tam" } }; }
    if (ad === "carpma") { const S = MT.yeni(MT.demoPlan("hata")); ileri(S, 3); MT.komut(S, 1, null); ileri(S, 1); const c = S.carpmalar[0]; return { S, o: { frac: 0, sahne: c ? { geri: 0, vurgu: true, suclu: c.suclu, etiket: t("suc.once", { n: c.suclu.vurusOnce }), kirik: { r: c.r, serit: c.serit } } : null } }; }
    if (ad === "isik") return { S: ileri(MT.yeni(MT.demoPlan("usta")), 5), o: { frac: .2, hayaletZorla: "tam" } };
    return { S: ileri(MT.yeni(MT.demoPlan("rehber")), 1), o: { frac: .6, sade: true, hayaletZorla: "tam", imlec: { yan: 1, p: .35 } } };
  }
  function sahneCiz(cv, ad) { try { const s = sahne(ad); s.o.az = true; YKCIZ.ciz(cv, YKCIZ.gorunum(s.S, s.o)); } catch (e) {} }

  function ac(i) {
    demoDur();
    i = Math.max(0, Math.min(SAYFA.length - 1, i | 0)); const ad = SAYFA[i], h = Y.h, n = i + 1;
    const cv = h("canvas", { class: "ogr-cv", "aria-hidden": "true" });
    const ic = [h("div", { class: "adim", text: t("ogr.adim", { a: n, b: SAYFA.length }) }), h("h2", { text: t("ogr.b" + n) }), h("div", { class: "ogr-kap", dir: "ltr" }, cv), h("p", { class: "ogr-metin", text: t("ogr.t" + n) })];
    if (SAYFA_DEMO[ad]) ic.push(Y.dugme("▶ " + t("ogr.izle"), () => demoCal(SAYFA_DEMO[ad], () => ac(i)), "", { id: "ogr-izle" }));
    const dg = h("div", { class: "dugmeler yan" });
    dg.appendChild(Y.dugme("◀ " + t("ogr.geri"), () => (i === 0 ? Y.menu() : ac(i - 1)), ""));
    dg.appendChild(i === SAYFA.length - 1 ? Y.dugme(t("ogr.bitir") + " ✓", () => Y.menu(), "birincil", { "data-odak": true }) : Y.dugme(t("ogr.ileri") + " ▶", () => ac(i + 1), "birincil", { "data-odak": true }));
    ic.push(dg);
    Y.panel(ic, "ogr"); Y.panelEsc(() => Y.menu());
    sahneCiz(cv, ad);
    return ad;
  }

  // ---- kendi kendine oynayan demo
  function demoDur() { nesil++; if (D && D.kapaninca) { const f = D.kapaninca; D.kapaninca = null; D = null; return f; } D = null; return null; }
  function demoCal(tip, kapaninca) {
    const tanim = DEMOLAR[tip]; if (!tanim) return false;
    demoDur(); const benim = ++nesil, h = Y.h;
    const cv = h("canvas", { class: "demo-cv", "aria-hidden": "true" }), yazi = h("p", { class: "demo-yazi", role: "status", "aria-live": "polite" });
    const dg = h("div", { class: "dugmeler yan" });
    const kapat = () => { const f = demoDur(); if (f) f(); else if (kapaninca) kapaninca(); };
    const atla = Y.dugme(t("ogr.atla"), kapat, "", { "data-odak": true, id: "demo-atla" });
    dg.appendChild(atla);
    Y.panel([h("div", { class: "adim", text: t("ogr.demo") }), h("div", { class: "demo-kap", dir: "ltr" }, cv), yazi, dg], "ogr demo"); Y.panelEsc(kapat);
    const plan = MT.demoPlan(tanim.plan), S = MT.yeni(plan), sen = {};
    YKBOT.senaryo(plan, tanim.profil).forEach(x => { sen[x.a] = x; });
    D = { tip, S, acc: 0, sure: 0, bitti: false, imlec: null, sahne: null, yaziAd: "", kapaninca: kapaninca || null, izA: null, dalga: 0, parcacik: [], cv, yazi };
    const yaz = ad => { if (D && D.yaziAd !== ad) { D.yaziAd = ad; yazi.textContent = t("demo." + ad); } };
    const bitir = () => {
      if (!D || D.bitti) return; D.bitti = true; yaz("son");
      dg.textContent = ""; dg.appendChild(Y.dugme("↻ " + t("ogr.tekrar"), () => demoCal(tip, kapaninca), "")); dg.appendChild(Y.dugme(t("ogr.bitir") + " ✓", kapat, "birincil", { "data-odak": true }));
      const o = dg.querySelector("[data-odak]"); if (o) { try { o.focus({ preventScroll: true }); } catch (e) {} }
    };
    D.adim = dt => {
      if (!D || D.bitti) return;
      dt *= hiz; D.sure += dt; if (D.sure > SINIR) return bitir();
      if (D.imlec) { D.imlec.p += dt / 420; if (D.imlec.p >= 1) D.imlec = null; }
      if (D.dalga > 0) D.dalga = Math.max(0, D.dalga - dt / 600);
      if (D.sahne) {
        const s = D.sahne; s.t += dt;
        if (s.t >= 700) yaz(tip === "hata" ? "h2" : D.yaziAd);
        if (s.t >= 1300) { D.sahne = null; D.acc = 0; if (tip === "hata") yaz("h3"); }
        return;
      }
      D.acc += dt;
      let g = 0;
      while (D && !D.bitti && !D.sahne && g++ < 6) {
        const B = MT.tempoAt(plan, Math.min(S.k + 1, plan.yol.length - 1)), gp = MT.gecP(B), x = sen[S.k + 1];
        if (x && !x.yapildi && D.acc >= Math.min(B - 1, gp + x.oran * (B - gp))) { x.yapildi = true; const r = MT.komut(S, x.d, null); D.izA = r.a; D.imlec = { yan: x.d, p: 0 }; try { Y.SFX.pul(x.d); } catch (e) {} if (tip === "gecikme" && !D.ilkDokunus) { D.ilkDokunus = true; yaz("g1"); } }
        if (D.acc < B) break;
        D.acc -= B;
        const ev = MT.vurus(S);
        for (const e of ev) {
          if (e.tip === "isik") { try { Y.SFX.isik(e.nota); } catch (x2) {} if (e.tam) D.dalga = 1; }
          else if (e.tip === "uygula") { try { Y.SFX.yanki(e.d); } catch (x2) {} }
          else if (e.tip === "carpma") { try { Y.SFX.carpma(); } catch (x2) {} D.sahne = { t: 0, suclu: e.suclu, r: e.r, serit: e.serit }; }
          else if (e.tip === "bitti") { bitir(); }
        }
        if (D.bitti) break;   // bitir() kapanış yazısını yazdı: ilk yazı döngüsü onu ezmesin
        for (const [k, ad] of tanim.yazi) if (S.k >= k && (tip !== "gecikme" || k > 0)) { const sira = tanim.yazi.findIndex(z => z[1] === ad), simdiki = tanim.yazi.findIndex(z => z[1] === D.yaziAd); if (sira > simdiki && D.yaziAd !== "h2" && D.yaziAd !== "h3") yaz(ad); }
        if (S.k >= plan.yol.length - 1) bitir();
      }
    };
    D.ciz = () => {
      if (!D) return;
      const B = MT.tempoAt(plan, Math.min(S.k + 1, plan.yol.length - 1)); let sh = null;
      if (D.sahne) { const s = D.sahne, az = Y.az(), q = Math.max(0, Math.min(1, (s.t - 220) / 480)); sh = { geri: az ? 0 : Math.min(s.suclu.vurusOnce, 3) * q * q * (3 - 2 * q), vurgu: az || s.t >= 700, suclu: s.suclu, etiket: t("suc.once", { n: s.suclu.vurusOnce }), kirik: { r: s.r, serit: s.serit } }; }
      try { YKCIZ.ciz(cv, YKCIZ.gorunum(S, { frac: D.bitti ? 0 : D.acc / B, az: Y.az(), t: performance.now(), izA: D.izA, hayaletZorla: "tam", sahne: sh, imlec: D.imlec, dalga: D.dalga })); } catch (e) {}
    };
    if (tip !== "gecikme") yaz(tanim.yazi[0][1]); else yazi.textContent = "";
    if (tip === "usta") yaz("u1");
    let son = 0;
    const dongu = an => { if (benim !== nesil || !D) return; if (son && !D.elle) D.adim(Math.min(100, an - son)); son = an; D.ciz(); requestAnimationFrame(dongu); };
    requestAnimationFrame(dongu); D.ciz();
    return true;
  }
  return {
    ac, demoCal, demoDur, SAYFA, DEMOLAR, SINIR,
    rehber: () => Y.macKur("rehber"),
    balon: tip => Y.balon(tip), balonKapat: () => Y.balonKapat(),
    get hiz() { return hiz; }, set hiz(v) { hiz = Math.max(.25, Math.min(8, Number(v) || 1)); },
    demo: () => D, sahne,
    demoIleri(ms) { if (!D) return null; D.elle = true; let k = Math.max(0, ms); while (D && k > 0) { const a = Math.min(20, k); k -= a; D.adim(a / hiz); } if (D) D.ciz(); return D ? { k: D.S.k, bitti: D.bitti, yazi: D.yaziAd, carpma: D.S.carpma, isik: D.S.isik } : null; }
  };
})();
