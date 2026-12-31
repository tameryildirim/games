"use strict";
// Tam Yarı · "Nasıl oynanır?" (7 adım, canlı çizilen mini tuvaller) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Bağlamsal balonlar ve "yeni kavram" bantları game.js içindedir. Burada oyuncu kaydına hiçbir şey yazılmaz (yalnız ogr=1 bayrağı game.js'te).
(function () {
  const IC = window.TYIC, TY = window.TY, Ciz = window.TYCiz, DEMO = window.TYDEMO;
  if (!IC || !TY || !Ciz || !DEMO) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => TYDil.t(k, p), esc = IC.esc;
  const az = () => IC.azHareket();
  let raf = 0, bitince = null, demoKap = null, adimNo = 0;
  const S1 = DEMO.S1, S3 = DEMO.S3;
  const R = { erken: DEMO.ornek("erken"), kus: DEMO.ornek("kusursuz"), serbest: DEMO.ornek("serbest") };
  const bv = { erken: IC.buyutecVeri(S1, R.erken) };
  const ikili = r => IC.onda(r.aBinde) + " / " + IC.onda(r.bBinde);
  const hedefHtml = s => { const h = s.hedef, v = Ciz.hedefSvg(h.p, h.payda, { renkKoru: IC.renkKoru(), id: "g" + h.payda }); return v.pasta + v.cubuk + "<b>" + h.pay + "/" + h.payda + "</b>"; };
  function tuvalHazirla(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(100, Math.round((r.width || 200) * dpr));
    if (cv.width !== w) { cv.width = cv.height = w; }
    const c = cv.getContext("2d"); c.setTransform(w / 100, 0, 0, w / 100, 0, 0); return c;
  }
  function durdur() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  // ---------- 7 adımın sahneleri: f(ms) → { G, alt, hedef, ek(c) } ----------
  const sonG = (s, r, e, b) => ({ sek: s, seri: 0, son: { r, e, sure: 1000, tohum: 7, bv: b || null } });
  function sahne(i, ms) {
    const T1 = DEMO.TK2, T0 = DEMO.TK1;
    switch (i) {
      case 0: { const d = T1 + 1800, m = ms % d; return m < T1 ? { G: { sek: S1, tk: m, parmak: T1 - m < 900 ? { x: 50, y: 90 + (T1 - m) / 100, bas: false } : null }, hedef: S1 } : { G: Object.assign(sonG(S1, R.kus, m - T1), { parmak: m - T1 < 300 ? { x: 50, y: 90, bas: true } : null }), hedef: S1, alt: ikili(R.kus) }; }
      case 1: { const d = T1 + 1400, m = Math.min(ms % d, T1); return { G: { sek: S1, tk: m }, hedef: S1, alt: m >= T1 ? "= 1/2" : "" }; }
      case 2: { const d = T0 + 3600, m = ms % d; return m < T0 ? { G: { sek: S1, tk: m }, hedef: S1 } : { G: sonG(S1, R.erken, m - T0, bv.erken), hedef: S1, alt: ikili(R.erken) + " · " + t("yon.erken", { n: DEMO.ERKEN }) }; }
      case 3: {
        const m = ms % 5200, kotu = m < 2600, r = kotu ? R.erken : R.kus, e = kotu ? m : m - 2600, h0 = 300, h1 = 300 - R.erken.sapmaOnda * 3, h = kotu ? h0 + (h1 - h0) * Math.min(1, e / 500) : h1 + (h0 - h1) * Math.min(1, e / 500);
        return { G: sonG(S1, r, e + 400), alt: (kotu ? "− " : "+ ") + IC.onda(kotu ? R.erken.sapmaOnda : 20), ek: c => { c.fillStyle = "#000"; c.fillRect(8, 5, 84, 8); c.fillStyle = kotu ? "#dc2626" : "#ffd166"; c.fillRect(9, 6, 82 * h / h0, 6); } };
      }
      case 4: { const k = Math.floor(ms / 1300) % 4, e = ms % 1300; return { G: Object.assign(sonG(S1, R.kus, e), { seri: k * 3 }), alt: t("yakin.seriX", { n: [1, 2, 4, 8][k] }) }; }
      case 5: {
        const m = ms % 5200, P1 = DEMO.P1, P2 = DEMO.P2;
        if (m < 3000) { const u = Math.max(0, Math.min(1, (m - 600) / 2000)), x = P1[0] + (P2[0] - P1[0]) * u, y = P1[1] + (P2[1] - P1[1]) * u; return { G: { sek: S3, sb: { p1: m >= 600 ? { x: P1[0], y: P1[1] } : null, p2: { x, y }, oran: 1 - m / 7000 }, parmak: { x, y, bas: m >= 600 } }, hedef: S3 }; }
        return { G: sonG(S3, R.serbest, m - 3000), hedef: S3, alt: ikili(R.serbest) };
      }
      default: return { G: { sek: null }, ek: c => {
        const v = [42, 37, 39, 30, 26, 27, 21, 18], n = Math.min(v.length, 1 + Math.floor((ms % 4800) / 450));
        c.font = "9px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("📅", 16, 14); c.fillText("✂️", 30, 14);
        c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = .5; c.beginPath(); c.moveTo(8, 88); c.lineTo(94, 88); c.stroke();
        c.strokeStyle = "#ffd166"; c.lineWidth = 1.4; c.lineJoin = "round"; c.beginPath(); for (let j = 0; j < n; j++) { const x = 12 + j * 11, y = 90 - v[j] * 1.4; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
        c.fillStyle = "#ffd166"; for (let j = 0; j < n; j++) { c.beginPath(); c.arc(12 + j * 11, 90 - v[j] * 1.4, 1.6, 0, 7); c.fill(); }
        c.fillStyle = "#fff5ea"; c.font = "bold 5px sans-serif"; c.fillText(IC.onda(v[n - 1]), 12 + (n - 1) * 11, 90 - v[n - 1] * 1.4 - 5);
      }, alt: t("sonuc.dahaIyi") };
    }
  }
  function adimCiz(i) {
    const cv = $("og-cv"), hd = $("og-hedef"), alt = $("og-alt"); if (!cv) return;
    const bas = performance.now(); let sonHedef = null, sonAlt = null;
    const kare = () => {
      if (!cv.isConnected) { raf = 0; return; }
      const ms = az() ? [DEMO.TK2 + 900, DEMO.TK2 - 400, DEMO.TK1 + 900, 900, 900, 3900, 4400][i] : performance.now() - bas;
      const s = sahne(i, ms), c = tuvalHazirla(cv);
      IC.sahneCiz(c, s.G, az()); if (s.ek) s.ek(c);
      const hs = s.hedef || null; if (hs !== sonHedef) { sonHedef = hs; hd.innerHTML = hs ? hedefHtml(hs) : ""; hd.classList.toggle("gizli", !hs); }
      const a = s.alt || ""; if (a !== sonAlt) { sonAlt = a; alt.textContent = a; }
      raf = az() ? 0 : requestAnimationFrame(kare);
    };
    durdur(); kare();
  }
  function nasil(i, bitti, ilk) {
    durdur(); if (bitti) bitince = bitti;
    const d = TYDil.d().ogr || {}, n = 7; i = Math.max(0, Math.min(n - 1, i || 0)); adimNo = i;
    const s = t("ogr.s." + i + ".b"), m = t("ogr.s." + i + ".m");
    let nok = ""; for (let j = 0; j < n; j++) nok += '<b class="' + (j === i ? "s" : j < i ? "g" : "") + '"></b>';
    IC.panel('<div class="ad-sira"><span>' + esc(t("ogr.adim", { a: i + 1, b: n })) + '</span><i class="ad-nokta" aria-hidden="true">' + nok + "</i></div>" +
      '<h2 id="og-b">' + esc(s) + '</h2><div class="resim"><canvas id="og-cv" aria-hidden="true"></canvas><div class="r-hedef gizli" id="og-hedef"></div><div class="r-alt" id="og-alt" dir="ltr"></div></div>' +
      '<p class="ad-metin">' + esc(m) + "</p>" +
      '<div class="sira2">' + (i > 0 ? '<button class="dugme ikinci kucuk" data-og="geri" type="button">' + TYDil.ok("geri") + " " + esc(t("ogr.geri")) + "</button>" : '<button class="dugme ikinci kucuk" data-og="atla" type="button">' + esc(t("ogr.atla")) + "</button>") +
      '<button class="dugme kucuk" data-og="' + (i === n - 1 ? "bitir" : "ileri") + '" type="button">' + esc(i === n - 1 ? t("ogr.bitir") : t("ogr.ileri")) + " " + TYDil.ok("ileri") + "</button></div>" +
      (i > 0 && i < n - 1 ? '<button class="mini-atla" data-og="atla" type="button">' + esc(t("ogr.atla")) + "</button>" : ""), '[data-og="' + (i === n - 1 ? "bitir" : "ileri") + '"]', "nasil2");
    void d; void ilk;
    adimCiz(i);
  }
  function nasilBitir() { durdur(); IC.ogrBitti(); const b = bitince; bitince = null; if (b) b(); else IC.menu(); }

  // ---------- örnek oynama ----------
  function demo(bitti) {
    dur(); bitince = bitti || null;
    IC.panelKapat(); IC.demoFaz(true);
    demoKap = document.createElement("div"); demoKap.id = "demo-kap";
    demoKap.innerHTML = '<div id="demo-ust"><span id="demo-et">🎬 ' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " " + TYDil.ok("ileri") + "</button></div>" +
      '<div id="demo-hud"><span>' + esc(t("hud.havuz")) + ' <b id="d-havuz"></b></span><span>' + esc(t("hud.seri")) + ' <b id="d-seri"></b></span><span>' + esc(t("hud.puan")) + ' <b id="d-puan"></b></span></div>' +
      '<div id="demo-sahne"><canvas id="d-cv" aria-hidden="true"></canvas><div class="r-hedef" id="d-hedef"></div><div class="r-alt" id="d-alt"></div></div>' +
      '<div id="demo-alt"><div id="altyazi" role="status" aria-live="polite"></div></div>';
    $("alan").appendChild(demoKap);
    $("demo-atla").addEventListener("click", () => demoSon(true));
    const D = DEMO.yeni(), cv = $("d-cv"); let once = performance.now(), sonYazi = "", sonI = -1, sonAlt = null;
    const kare = () => {
      if (!demoKap || !cv.isConnected) { raf = 0; return; }
      const sim = performance.now(), dt = Math.min(.1, (sim - once) / 1000); once = sim;
      DEMO.tik(D, document.hidden ? 0 : dt);
      const s = DEMO.PLAN.sekiller[D.i], G = { sek: s, seri: D.seri, parmak: D.parmak };
      if (D.faz === "son" && D.son) G.son = { r: D.son, e: D.e, sure: 1000, tohum: 11 + D.i, bv: !D.son.kusursuz ? IC.buyutecVeri(s, D.son) : null };
      else if (D.faz === "serbest") G.sb = { p1: D.surukle ? D.surukle.p1 : null, p2: D.surukle ? D.surukle.p2 : null, oran: 1 - D.tk / s.sureMs };
      else G.tk = D.tk;
      IC.sahneCiz(tuvalHazirla(cv), G, az());
      if (D.i !== sonI) { sonI = D.i; $("d-hedef").innerHTML = hedefHtml(s); }
      const r = D.son, alt = D.faz === "son" && r ? t("sinif." + r.sinif) + " " + ikili(r) : "";
      if (alt !== sonAlt) { sonAlt = alt; $("d-alt").textContent = alt; }
      $("d-havuz").textContent = IC.onda(D.havuz); $("d-seri").textContent = "×" + TY.carpan(D.seri); $("d-puan").textContent = IC.tamSayi(D.puan);
      if (D.yazi !== sonYazi) {
        sonYazi = D.yazi; const r0 = D.sonuclar[0], r3 = D.sonuclar[3];
        $("altyazi").textContent = t("demo." + D.yazi, { n: r0 ? IC.onda(r0.sapmaOnda) : "", a: r3 ? IC.onda(r3.aBinde) : "", b: r3 ? IC.onda(r3.bBinde) : "" });
      }
      if (D.bitti) { raf = 0; demoSon(false); return; }
      raf = requestAnimationFrame(kare);
    };
    raf = requestAnimationFrame(kare);
  }
  function demoSon(atla) {
    durdur();
    if (atla) { const b = bitince; dur(); if (b) b(); else IC.menu(); return; }
    IC.panel("<h2>🎬 " + esc(t("demo.d9")) + '</h2><button class="dugme" data-og="demoOyna" type="button">' + TYDil.ok("ileri", true) + ' ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" data-og="demoTekrar" type="button">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" data-og="demoMenu" type="button">' + esc(t("sonuc.menu")) + "</button>", '[data-og="demoOyna"]');
  }
  function dur() {
    durdur();
    if (demoKap) { demoKap.remove(); demoKap = null; if (IC.faz() === "demo") IC.demoFaz(false); }
    bitince = null;
  }
  $("katman").addEventListener("click", e => {
    const b = e.target.closest("[data-og]"); if (!b) return; IC.audio(); IC.SFX.tik(); const a = b.dataset.og;
    if (a === "ileri") nasil(adimNo + 1); else if (a === "geri") nasil(adimNo - 1); else if (a === "atla" || a === "bitir") nasilBitir();
    else if (a === "demoTekrar") { const bb = bitince; demo(bb); }
    else if (a === "demoOyna") { dur(); IC.bolumAc(1, {}); }
    else if (a === "demoMenu") { const bb = bitince; dur(); if (bb) bb(); else IC.menu(); }
  });
  window.TYOG = { nasil, demo, dur };
})();
