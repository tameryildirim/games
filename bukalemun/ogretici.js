"use strict";
// Bukalemun · "Nasıl oynanır?" sayfaları, elle öğretici girişi ve kendi kendine oynayan örnek oynama.
// Örnek oynama gerçek motoru (BKMANTIK), bot kaydını (BKBOT.senaryo) ve aynı çizimi (BKCIZ.sahne) kullanır; hiçbir kayda/çekirdeğe yazmaz (yalnız gor.demo).
(function () {
  const IC = window.BUKA;
  if (!IC) return;
  const B = IC.B, BOT = IC.BOT, CIZ = IC.CIZ, t = IC.t, esc = IC.esc, kat = document.getElementById("katman");
  const SAYFA = [["🦎", null], ["🎡", "temel"], ["➡️", "ucAdim"], ["🍃", "hata"], ["🔥", "seri"], ["👆", null]];
  let sayfa = 0, D = null;      // D: çalan demo durumu

  function sayfaCiz() {
    demoDur();
    const s = SAYFA[sayfa], son = sayfa === SAYFA.length - 1, rtl = document.documentElement.dir === "rtl";
    IC.panel(`<h2>❓ ${esc(t("ogr.baslik"))}</h2>` +
      `<div class="ogr-sayfa"><div class="ogr-simge" aria-hidden="true">${s[0]}</div><h3>${esc(t("ogr.s." + sayfa + ".b"))}</h3><p>${esc(t("ogr.s." + sayfa + ".m"))}</p></div>` +
      (s[1] ? `<button class="dugme ikinci" type="button" data-o="izle">▶ ${esc(t("ogr.izle"))}</button>` : "") +
      `<p class="ogr-nokta" aria-label="${esc(t("ogr.adim", { a: sayfa + 1, b: SAYFA.length }))}">${SAYFA.map((_, i) => `<i class="${i === sayfa ? "on" : ""}"></i>`).join("")}</p>` +
      `<div class="ogr-dugme"><button class="dugme ikinci" type="button" data-o="geri"${sayfa === 0 ? " disabled" : ""}>${rtl ? "→" : "←"} ${esc(t("ogr.geri"))}</button>` +
      `<button class="dugme" type="button" data-o="${son ? "bitir" : "ileri"}" data-odak>${esc(son ? t("ogr.bitir") : t("ogr.ileri"))}${son ? "" : rtl ? " ←" : " →"}</button></div>` +
      `<button class="dugme ikinci ince" type="button" data-o="kapat">${esc(t("ogr.atla"))}</button>`, "menu", "ogr");
  }
  function ac() { sayfa = 0; sayfaCiz(); }
  function elle() { demoDur(); IC.macKur("egitim"); }

  // ---------- örnek oynama ----------
  function demoKur(ad) {
    const plan = B.demoPlan(ad), kayit = BOT.senaryo(plan, { profil: "rahat", hatalar: plan.hatalar || {} });
    D.ad = ad; D.plan = plan; D.kayit = kayit; D.ki = 0; D.E = B.yeni(plan); D.g = IC.gYeni(plan, "rakam"); D.g.ayar = IC.ayarOku("rakam");
    D.son = 0; D.bitT = 0; D.gorulen = {};
    altyazi("d1");
  }
  function altyazi(k) { if (!D) return; D.yaziI = D.E ? D.E.i : 0; if (D.yazi === k) return; D.yazi = k; const e = document.getElementById("demo-yazi"); if (e) e.textContent = k ? t("demo." + k) : ""; }
  function demoOlay(ev, now) {
    for (const o of ev) {
      IC.gorselOlay(D.g, o, now);
      if (o.tur === "dokun") { BKSES.cal("dokun", D.E.seri, o.sayi); D.g.efektler.push({ tur: "parmak", t0: now, sure: 260 }); }
      else if (o.tur === "isabet") {
        BKSES.cal("isabet", o.seri);
        if (o.altin) { BKSES.cal("altin"); altyazi("d8"); }
        else if (D.ad === "temel" && o.i === 1) altyazi("d2");
      } else if (o.tur === "iska") { BKSES.cal("iska"); if (D.ad === "hata") altyazi(o.etiket === "eksik" ? "d5" : "d6"); }
      else if (o.tur === "carpan" && D.ad === "seri" && o.carpan >= 2 && D.yazi !== "d8") altyazi("d7");
      else if (o.tur === "yaprak") BKSES.cal("yaprakGeri");
    }
    const sr = D.plan.serit[D.E.i + 1];
    if (sr && D.E.faz === "oyun") {
      if (D.ad === "temel" && sr.k === 2 && !D.gorulen.d3 && D.E.i >= 2) { D.gorulen.d3 = 1; altyazi("d3"); }
      if (D.ad === "ucAdim" && sr.k === 3 && !D.gorulen.d4) { D.gorulen.d4 = 1; altyazi("d4"); }
    }
  }
  function demoKare(now) {
    if (!D) return;
    const c = document.getElementById("demo-tuval");
    if (!c || !c.isConnected) { D = null; return; }
    D.raf = requestAnimationFrame(demoKare);
    const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const x = c.getContext("2d"); x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    let dt = D.son ? now - D.son : 0; D.son = now; if (dt > 250) dt = 0; dt = Math.min(100, dt);
    const E = D.E;
    if (E.faz === "oyun" && !D.bitti) {
      D.birikim = (D.birikim || 0) + dt;
      while (D.birikim >= 10 && E.faz === "oyun") {
        while (D.ki < D.kayit.length && D.kayit[D.ki].t <= E.t && E.faz === "oyun") { D.ki++; demoOlay(B.komut(E, { t: "dokun" }), now); }
        if (E.faz !== "oyun") break;
        demoOlay(B.adim(E, 10), now); D.birikim -= 10;
      }
      if (E.faz !== "oyun") { D.bitT = now + 900; D.birikim = 0; }
    } else if (!D.bitti && now >= D.bitT) {
      if (D.sira.length) demoKur(D.sira.shift());
      else { D.bitti = true; demoBitti(); }
    }
    if (D.yazi && D.E.faz === "oyun" && D.E.i > (D.yaziI || 0) + 2) altyazi("");   // renge bağlı altyazı bayatlamasın
    IC.gEsle(D.g, D.E, D.E.t + (D.E.faz === "oyun" ? D.birikim || 0 : 0), now);
    CIZ.sahne(x, w, h, D.g);
  }
  function demoBitti() {
    const S = IC.S(); if (!S.gor.demo) { S.gor.demo = true; IC.kaydet(); }
    const d = document.getElementById("demo-dugme");
    if (d) d.innerHTML = `<button class="dugme ikinci" type="button" data-o="demoTekrar">↻ ${esc(t("demo.tekrar"))}</button><button class="dugme" type="button" data-o="demoOyna" data-odak>▶ ${esc(t("demo.oyna"))}</button>`;
    const o = d && d.querySelector("[data-odak]"); if (o) { try { o.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
  }
  function demoCal(adlar, donus) {
    demoDur();
    const liste = (Array.isArray(adlar) ? adlar : [adlar || "temel"]).filter(a => B.DEMO[a]);
    if (!liste.length) liste.push("temel");
    IC.panel(`<h2>🎬 ${esc(t("demo.baslik"))}</h2><canvas id="demo-tuval" aria-hidden="true"></canvas><p id="demo-yazi" role="status" aria-live="polite"></p>` +
      `<div id="demo-dugme" class="ogr-dugme"><button class="dugme ikinci" type="button" data-o="demoAtla" data-odak>${esc(t("demo.atla"))} ⏭</button></div>`, "menu", "demo");
    D = { sira: liste.slice(), liste, donus: donus != null ? donus : null, bitti: false, yazi: "", birikim: 0 };
    demoKur(D.sira.shift());
    D.raf = requestAnimationFrame(demoKare);
  }
  function demoDur() { if (D) { try { cancelAnimationFrame(D.raf); } catch (e) { /* yok */ } D = null; } }
  function balon(tip) { IC.durumYaz(t("yeni." + tip), "uyari", 2600); }

  kat.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-o]");
    if (!b || b.disabled) return;
    const a = b.dataset.o;
    BKSES.izinVer(); BKSES.cal("tik");
    if (a === "ileri") { sayfa = Math.min(SAYFA.length - 1, sayfa + 1); sayfaCiz(); }
    else if (a === "geri") { sayfa = Math.max(0, sayfa - 1); sayfaCiz(); }
    else if (a === "izle") demoCal([SAYFA[sayfa][1]], sayfa);
    else if (a === "bitir" || a === "kapat") { demoDur(); IC.menu(); }
    else if (a === "demoAtla") { const d = D && D.donus; demoDur(); if (d != null) { sayfa = d; sayfaCiz(); } else IC.menu(); }
    else if (a === "demoTekrar") { const l = D ? D.liste : ["temel"], d = D ? D.donus : null; demoCal(l, d); }
    else if (a === "demoOyna") { const S = IC.S(); demoDur(); if (!S.gor.tut) elle(); else IC.macKur("bolum", { no: Math.min(IC.TOPLAM, S.kamp.s) }); }
  });
  window.BKOgretici = { ac, elle, demoCal, balon, demoDur, durum: () => D };
})();
