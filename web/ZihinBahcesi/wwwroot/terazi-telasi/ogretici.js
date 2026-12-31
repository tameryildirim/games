"use strict";
// Terazi Telaşı · "Nasıl oynanır?" (7 adım, canlı mini tuval figürleri), mekanik tanıtım figürleri ve "Örnek oynamayı izle" sürücüsü.
// Oyuncu kaydına yazmaz (yalnız ogr=1 bayrağı game.js'te); demo çekirdeğe olay göndermez.
(function () {
  const IC = window.TT, TTM = window.TTM, DEMO = window.TTDEMO;
  if (!IC || !TTM) return;
  const $ = id => document.getElementById(id), t = (k, p) => TTDil.t(k, p), esc = IC.esc, katman = $("katman");
  const FIG = ["terazi", "yon", "kilit", "fark", "tam", "zincir", "raf"];

  // ---------- canlı figür döngüsü ----------
  let figRaf = 0, figCv = null, figAd = "", figT0 = 0;
  function figDur() { cancelAnimationFrame(figRaf); figRaf = 0; figCv = null; }
  function figCiz(ts) {
    figRaf = 0;
    if (!figCv || !figCv.isConnected) { figCv = null; return; }
    try {
      window.TTCiz.figur(figCv, figAd, { font: IC.fontAilesi(), zaman: IC.azHareket() ? 0 : ts - figT0, azHareket: IC.azHareket(), renkKoru: IC.renkKoru(),
        metin: { siradaki: t("hud.siradaki"), sinir: t("hud.sinir", { n: 6 }), fark: t("hud.fark"), sol: t("yan.solB"), sag: t("yan.sagB") } });
    } catch (e) {}
    if (!IC.azHareket()) figRaf = requestAnimationFrame(figCiz);
  }
  function figur(cv, ad) { figDur(); if (!cv) return; figCv = cv; figAd = ad; figT0 = performance.now(); figRaf = requestAnimationFrame(figCiz); }

  // ---------- Nasıl oynanır? ----------
  let nasilAktif = false, nasilKapanis = null, kisaMod = false;
  function nasil(adim, kapaninca, sec) {
    kisaMod = !!(sec && sec.kisa); const n = kisaMod ? 4 : 7;
    adim = Math.max(0, Math.min(n - 1, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || nasilKapanis;
    const dg = []; for (let i = 0; i < n; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '" style="display:inline-block;width:8px;height:8px;margin:0 2px;border-radius:50%;background:' + (i <= adim ? "var(--vurgu)" : "#4a3a1c") + '"></b>');
    const son = adim === n - 1, izle = !kisaMod && [1, 2, 4].indexOf(adim) >= 0;
    IC.panel('<div class="nasil2"><p class="adimlar">' + esc(t("ogr.adim", { a: adim + 1, b: n })) + ' <span aria-hidden="true" dir="' + (TTDil.rtl() ? "rtl" : "ltr") + '">' + dg.join("") + "</span></p>" +
      '<canvas class="fig" id="n-fig" aria-hidden="true"></canvas><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + "</h2><p>" + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">' + (TTDil.rtl() ? '▶ ' : '◀ ') + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + (TTDil.rtl() ? " ◀" : " ▶")) + "</button></div>" +
      (izle ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("ogr.izle")) + "</button>" : "") +
      '<button class="dugme ikinci kucuk" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button></div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figur($("n-fig"), FIG[adim]);
  }
  function nasilKapat(tamam) {
    figDur(); nasilAktif = false; const f = nasilKapanis; nasilKapanis = null; IC.panelKapat();
    if (tamam) IC.ogrBitti();
    if (f) f();
  }

  // ---------- Örnek oynama ----------
  let demoSon = null, demoDonus = null, demoAktif = false;
  function demoDur() { demoAktif = false; IC.parmakKoy(null); IC.altyaziYaz(""); }
  function demo(donus) {
    if (!DEMO) { if (donus) donus(); return; }
    figDur(); nasilAktif = false; demoDonus = donus || null; demoSon = null; demoAktif = true;
    const sen = DEMO.senaryo; let j = 0, acc = 0, parmakBit = 0, parmakYan = 0;
    const surucu = (K, dt) => {
      const out = []; acc += dt;
      while (acc >= TTM.PARAM.ADIM && K.faz !== "bitti") {
        acc -= TTM.PARAM.ADIM; Array.prototype.push.apply(out, TTM.adim(K, TTM.PARAM.ADIM));
        while (j < sen.length && sen[j].tik <= K.tikTop) {
          const c = sen[j++];
          if (c.yazi) IC.altyaziYaz(t(c.yazi));
          if (c.yan === "hizli") Array.prototype.push.apply(out, TTM.hizliBirak(K)); else { Array.prototype.push.apply(out, TTM.yonVer(K, c.yan)); parmakYan = c.yan; parmakBit = K.tikTop + 25; }
        }
      }
      if (parmakBit > K.tikTop) { const W = $("alan").clientWidth, Y = IC._test.yerlesim(); IC.parmakKoy({ x: parmakYan > 0 ? W * .25 : W * .75, y: Y ? Y.serit.y + Y.serit.h * .55 : 200 }); } else IC.parmakKoy(null);
      return out;
    };
    IC.demoKos(DEMO.plan, surucu, () => demoBitti());
  }
  function demoBitti() {
    demoDur(); const f = demoDonus; demoSon = f || (() => IC.menu());
    IC.SFX.bitis();
    IC.demoFaz(false); IC.demoFaz(true);
    IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d8")) + '</p><button class="dugme" type="button" data-n="dOyna">▶ ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }
  function demoAtla() { const f = demoDonus; demoDur(); IC.demoFaz(false); IC.panelKapat(); if (f) f(); else IC.menu(); }

  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b) return; IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis, { kisa: kisaMod });
      else if (a === "bitir" || a === "atla") nasilKapat(true);
      else if (a === "demo") { const f = nasilKapanis; nasilKapanis = null; IC.ogrBitti(); demo(f); }
    } else if (demoSon) {
      const f = demoSon; demoSon = null;
      if (a === "dOyna") { IC.demoFaz(false); IC.panelKapat(); IC.bolumAc(IC.S().max, {}); }
      else if (a === "dTekrar") { IC.panelKapat(); demo(demoDonus); }
      else if (a === "dMenu") { IC.demoFaz(false); IC.panelKapat(); f(); }
    }
  });
  document.addEventListener("keydown", e => {
    if (nasilAktif) {
      if (e.key === "Escape") { nasilKapat(true); e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const ileri = (e.key === "ArrowRight") !== TTDil.rtl(), d = katman.querySelector(ileri ? '[data-n="ileri"],[data-n="bitir"]' : '[data-n="geri"]');
        if (d) { d.click(); e.preventDefault(); }
      }
    } else if (demoAktif && e.key === "Escape") { demoAtla(); e.preventDefault(); }
  });

  window.TTOG = { nasil, demo, demoAtla, figur, dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; } };
})();
