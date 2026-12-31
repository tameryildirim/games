"use strict";
// Taş Tapınağı · öğretici: (1) adım adım animasyonlu "Nasıl oynanır?" ekranı, (2) kendi kendine oynayan örnek oynanış
// (parmak imleci + altyazı; Atla / Tekrar izle), (3) ilk karşılaşmada bağlama duyarlı balonlar game.js'tedir (ipucuSira).
// Örnek oynanış gerçek oyun fiziğiyle 1. bölümü çözen kayıtlı bir girdi dizisini sabit adımla (1/64 sn) oynatır.
// Kayda HİÇBİR ŞEY yazılmaz (yalnız "öneri görüldü" bayrağı ayrı anahtarda: tapinak-ek-v1). Bölüm 1'in üretimi numaradan türer, kayıt değişmez.
const TP_EGITIM = (() => {
  const IC = () => window.TP_IC, $ = id => document.getElementById(id);
  const tt = (k, v) => dilT(k, v);
  const SAYFA = 10;
  // girdi dizisi: [tekrar, maske] — maske bit 1 = sol, 2 = sağ, 4 = bu adımda zıpla düğmesine bas
  const IZ = [[2, 2], [1, 6], [36, 2], [1, 0], [1, 4], [36, 0], [16, 2], [1, 6], [78, 2], [19, 0], [32, 1], [1, 4], [33, 0], [12, 2]];
  const ADIM = 1 / 64;

  // ---------------------------------------------------------------- Nasıl oynanır: animasyonlu sahneler (112×60 piksel)
  const SW = 112, SH = 60, YER = 50;
  const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
  const kar = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  function zemin(c) {
    const { R } = IC();
    R(c, 0, 0, SW, SH, "#17343c");
    for (let i = 0; i < SW; i += 16) R(c, i, 0, 1, YER, "#1e4450");
    for (let j = 8; j < YER; j += 16) R(c, 0, j, SW, 1, "#1e4450");
    R(c, 0, YER, SW, SH - YER, "#7a5230"); R(c, 0, YER, SW, 2, "#6ccf3a"); R(c, 0, YER + 2, SW, 1, "#3f9a2a");
  }
  function plat(c, x, y, w, col) { const { R } = IC(); R(c, x, y, w, 2, col || "#6ccf3a"); R(c, x, y + 2, w, 1, "#3f9a2a"); R(c, x, y + 3, w, 4, "#7a5230"); R(c, x, y + 7, w, 1, "#5a3a1a"); }
  function kahraman(c, x, y, f, havada, kos, t) {
    const ic = IC(); ic.inp.l = kos && f < 0 ? 1 : 0; ic.inp.r = kos && f > 0 ? 1 : 0;
    ic.kahramanGovde(c, Math.round(x), Math.round(y), f, { on: havada ? null : true, vy: havada ? -50 : 0, anim: t }, false);
    ic.inp.l = ic.inp.r = 0;
  }
  function yildiz5(c, x, y, acik) {
    const { R } = IC(), s = ["00100", "00100", "11111", "01110", "01010", "10001"];
    s.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === "1") R(c, x + i * 2, y + j * 2, 2, 2, acik ? "#ffd56a" : "#4a463a"); });
  }
  function ok(c, x, y, tip, acik) {
    const { R } = IC(); R(c, x, y, 13, 13, acik ? "#ffd56a" : "#433f35"); R(c, x, y, 13, 1, "#000"); R(c, x, y + 12, 13, 1, "#000"); R(c, x, y, 1, 13, "#000"); R(c, x + 12, y, 1, 13, "#000");
    const col = acik ? "#2b1d05" : "#fff3d6";
    for (let i = 0; i < 5; i++) {
      if (tip === "l") R(c, x + 4 + i, y + 6 - i, 1, 1 + 2 * i, col);
      else if (tip === "r") R(c, x + 8 - i, y + 6 - i, 1, 1 + 2 * i, col);
      else R(c, x + 6 - i, y + 4 + i, 1 + 2 * i, 1, col);
    }
  }
  const SAHNE = [
    // 0 amaç
    (c, t) => {
      const ic = IC(), u = (t % 6) / 6, hx = lerp(10, 98, kar(u, 0, .8)), al = hx > 50;
      zemin(c); if (!al) ic.kristalIkon(c, 52, 44 + Math.round(Math.sin(t * 4)), 0);
      ic.kapiCiz(c, 100, YER, al); if (u < .85) kahraman(c, hx, YER, 1, false, u < .8, t);
    },
    // 1 kontroller
    (c, t) => {
      const u = (t % 6) / 6; let x, y = YER, hv = false, f = 1, kos = true, l = 0, r = 0, z = 0;
      if (u < .3) { x = lerp(14, 56, u / .3); r = 1; }
      else if (u < .45) { const v = (u - .3) / .15; x = lerp(56, 70, v); y = YER - 4 * 14 * v * (1 - v); hv = true; r = 1; z = 1; }
      else if (u < .8) { x = lerp(70, 28, (u - .45) / .35); f = -1; l = 1; } else { x = 28; kos = false; }
      zemin(c); kahraman(c, x, y, f, hv, kos && !hv, t); ok(c, 4, 4, "l", l); ok(c, 19, 4, "r", r); ok(c, 94, 4, "z", z);
    },
    // 2 kristal + kapı
    (c, t) => {
      const ic = IC(), u = (t % 7) / 7, hx = lerp(8, 100, kar(u, 0, .85)), cx = [30, 55, 80], hepsi = hx > 82;
      zemin(c); cx.forEach(x => { if (hx < x - 2) ic.kristalIkon(c, x, 44 + Math.round(Math.sin(t * 4 + x)), 0); });
      ic.kapiCiz(c, 102, YER, hepsi); if (u < .92) kahraman(c, hx, YER, 1, false, u < .85, t);
    },
    // 3 kol
    (c, t) => {
      const ic = IC(), u = (t % 6) / 6, s = u > .35 && u < .85 ? 1 : 0;
      zemin(c); ic.leverCiz(c, { x: 24, y: YER, s });
      const k = (on, col) => { if (on) plat(c, 56, 34, 40, col); else { for (let i = 0; i < 40; i += 4) { ic.R(c, 56 + i, 34, 2, 1, col); ic.R(c, 56 + i, 41, 2, 1, col); } } };
      k(s === 1, "#e8a02a"); k(s === 0 && false, "#58d6c9");
      kahraman(c, u < .3 ? lerp(8, 24, u / .3) : 24, YER, 1, false, u < .3, t);
    },
    // 4 hareketli platform
    (c, t) => {
      const ic = IC(), tt_ = t % 8, px = 56 - 22 * Math.cos(2 * Math.PI * tt_ / 8);
      zemin(c); plat(c, 0, 34, 24, "#6ccf3a"); plat(c, 88, 34, 24, "#6ccf3a");
      const pl = (x) => { const R = ic.R; R(c, x, 34, 24, 3, "#d8c9a2"); R(c, x, 37, 24, 5, "#7a6a58"); R(c, x, 37, 2, 5, "#d9a441"); R(c, x + 22, 37, 2, 5, "#d9a441"); };
      pl(Math.round(px - 12));
      let x, y = 34, hv = false;
      if (tt_ < .5) { const v = tt_ / .5; x = lerp(18, px, v); y = 34 - 4 * 10 * v * (1 - v); hv = v < 1; }
      else if (tt_ < 3.5) { x = px; }
      else if (tt_ < 4.2) { const v = (tt_ - 3.5) / .7; x = lerp(px, 94, v); y = 34 - 4 * 10 * v * (1 - v); hv = v < 1; }
      else { x = 94; }
      if (tt_ < 7.3) kahraman(c, x, y, 1, hv, false, t);
    },
    // 5 dikenler
    (c, t) => {
      const ic = IC(), u = (t % 5) / 5; let x = lerp(8, 100, kar(u, 0, .85)), y = YER, hv = false;
      if (u > .3 && u < .55) { const v = (u - .3) / .25; y = YER - 4 * 14 * v * (1 - v); hv = true; x = lerp(26, 80, v); }
      else if (u >= .55) x = lerp(80, 100, kar(u, .55, .85));
      zemin(c); ic.diken(c, 42, 24, YER); if (u < .9) kahraman(c, x, y, 1, hv, !hv, t);
    },
    // 6 böcek
    (c, t) => {
      const ic = IC(), u = (t % 6) / 6, bx = 60 + 24 * Math.sin(t * 1.6);
      zemin(c);
      if (u < .5) { ic.bocekCiz(c, { x: bx, y: YER, dir: Math.cos(t * 1.6) > 0 ? 1 : -1 }); }
      else if (u < .6) { ic.R(c, bx - 5, YER - 2, 10, 2, "#2e8c8a"); }
      let x = lerp(8, 56, kar(u, 0, .35)), y = YER, hv = false;
      if (u > .35 && u < .55) { const v = (u - .35) / .2; x = lerp(56, bx, v); y = YER - 4 * 14 * v * (1 - v) - (v > .8 ? 0 : 0); hv = true; }
      else if (u >= .55) { const v = (u - .55) / .3; x = lerp(bx, bx + 22, v); y = YER - 4 * 10 * Math.min(1, v) * (1 - Math.min(1, v)); hv = v < 1; }
      if (u < .92) kahraman(c, x, y, 1, hv, !hv && u < .35, t);
    },
    // 7 blok
    (c, t) => {
      const ic = IC(), u = (t % 7) / 7; zemin(c); plat(c, 74, 30, 38, "#6ccf3a");
      const bx = lerp(34, 56, kar(u, .1, .4)); ic.blokCiz(c, { x: bx, y: YER - 10 });
      let x, y = YER, hv = false;
      if (u < .1) x = lerp(8, 20, u / .1); else if (u < .4) x = lerp(20, bx - 8, kar(u, .1, .4)); else if (u < .5) { x = bx - 8; }
      else if (u < .62) { const v = (u - .5) / .12; x = lerp(bx - 8, bx, v); y = lerp(YER, YER - 10, v) - 4 * 5 * v * (1 - v); hv = v < 1; }
      else if (u < .78) { const v = (u - .62) / .16; x = lerp(bx, 82, v); y = lerp(YER - 10, 30, v) - 4 * 12 * v * (1 - v); hv = v < 1; }
      else { x = lerp(82, 96, kar(u, .78, .95)); y = 30; }
      if (u < .96) kahraman(c, x, y, 1, hv, u < .4 || u > .78, t);
    },
    // 8 yıldızlar
    (c, t) => {
      const ic = IC(), u = (t % 6) / 6; zemin(c);
      for (let i = 0; i < 3; i++) yildiz5(c, 30 + i * 18, 10 + (i === 1 ? -3 : 0), u > .12 + i * .22);
      for (let i = 0; i < 3; i++) ic.kalpIkon(c, 42 + i * 9, 38, "#ff5f7a");
      ic.kristalIkon(c, 18, 46, 0); ic.kapiCiz(c, 96, YER, true);
    },
    // 9 ipuçları: çukurdan atla
    (c, t) => {
      const ic = IC(), u = (t % 5) / 5; zemin(c);
      ic.R(c, 38, YER, 36, SH - YER, "#2a8fd0"); for (let i = 0; i < 36; i += 4) ic.R(c, 38 + i, YER + ((Math.sin(t * 4 + i) > 0) ? 0 : 1), 3, 1, "#8fe3f0");
      let x = lerp(8, 100, kar(u, 0, .85)), y = YER, hv = false;
      if (u > .28 && u < .52) { const v = (u - .28) / .24; y = YER - 4 * 14 * v * (1 - v); hv = true; x = lerp(26, 86, v); }
      else if (u >= .52) x = lerp(86, 100, kar(u, .52, .85));
      if (u < .92) kahraman(c, x, y, 1, hv, !hv, t);
    },
  ];

  let nz = { s: 0, raf: 0 };
  function nasil(s) {
    const ic = IC(); if (!ic) return;
    nz.s = Math.max(0, Math.min(SAYFA - 1, s | 0));
    ic.E.nasil = 1; ic.ekKaydet();
    ic.panel(`<h2>❓ ${tt("nasil")}</h2><canvas id="nz-tuval" class="nz-tuval" width="${SW}" height="${SH}"></canvas>
      <h3 class="nz-baslik">${tt("nz" + (nz.s + 1) + "b")}</h3><p class="nz-metin">${tt("nz" + (nz.s + 1) + "m")}</p>
      <div class="nz-gezin"><button class="dugme ikinci" data-nz="geri" ${nz.s === 0 ? "disabled" : ""} aria-label="${tt("geri")}">${document.documentElement.dir === "rtl" ? "▶" : "◀"}</button><span>${nz.s + 1}/${SAYFA}</span><button class="dugme ikinci" data-nz="ileri" ${nz.s === SAYFA - 1 ? "disabled" : ""} aria-label="${tt("ileri")}">${document.documentElement.dir === "rtl" ? "◀" : "▶"}</button></div>
      <button class="dugme ikinci" data-nz="demo">▶ ${tt("demoBtn")}</button><button class="dugme" data-nz="kapat">${tt("kapat")}</button>`);
    cancelAnimationFrame(nz.raf);
    const cv = $("nz-tuval"); if (!cv) return; const c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
    const t0 = performance.now(), az = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dong = () => { if (!cv.isConnected) return; const t = az ? 1.2 : (performance.now() - t0) / 1000; try { SAHNE[nz.s](c, t); } catch (e) {} if (!az) nz.raf = requestAnimationFrame(dong); };
    dong();
  }
  function nzKapat() { cancelAnimationFrame(nz.raf); }

  // ---------------------------------------------------------------- örnek oynanış
  let D = null;
  function demoUi() {
    let el = $("demo"); if (el) el.remove();
    el = document.createElement("div"); el.id = "demo";
    el.innerHTML = `<div id="dm-yazi" role="status" aria-live="polite"></div><div id="dm-pad" aria-hidden="true"><span id="dm-l">◀</span><span id="dm-r">▶</span><span id="dm-z">▲</span><span id="dm-p">👆</span></div><button id="dm-atla" type="button">⏭ ${tt("atla")}</button>`;
    $("alan").appendChild(el);
    $("dm-atla").onclick = () => bitir(true);
    return el;
  }
  function yazi(k) { const e = $("dm-yazi"); if (e && D && D.k !== k) { D.k = k; e.textContent = tt(k); } }
  function parmak(m) {
    const p = $("dm-p"); if (!p) return;
    const hedef = m & 4 ? "dm-z" : m & 1 ? "dm-l" : m & 2 ? "dm-r" : null;
    ["dm-l", "dm-r", "dm-z"].forEach(i => $(i).classList.toggle("bas", i === hedef));
    if (hedef) { const e = $(hedef); p.style.transform = `translate(${e.offsetLeft + e.offsetWidth / 2 - 8}px, ${e.offsetTop + e.offsetHeight / 2 - 4}px)`; p.classList.add("bas"); }
    else p.classList.remove("bas");
  }
  function demo() {
    const ic = IC(); if (!ic) return;
    nzKapat(); ic.panelKapat(); ic.E.demo = 1; ic.ekKaydet();
    ic.seviyeKur(1); ic.durum("demo"); ic.muzikAyarla(); ic.inp.l = ic.inp.r = 0;
    D = { acc: 0, i: 0, n: 0, tick: 0, bekle: 120, k: "", hepsi: false, son: 0, say: 0, toplam: 0 };
    document.body.classList.add("demo-acik");
    demoUi(); yazi("dm1"); parmak(0);
    addEventListener("keydown", demoTus, true);
  }
  function demoTus(e) { if (!D) return; if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); bitir(true); } }
  function adim(dt) {
    if (!D) return;
    const ic = IC(), L = ic.L(), P = ic.P();
    D.acc += Math.min(.1, dt);
    while (D.acc >= ADIM) {
      D.acc -= ADIM; D.toplam++;
      if (D.toplam > 3000) { bitir(false); return; }
      if (D.son) { ic.inp.l = ic.inp.r = 0; if (--D.son <= 0) { bitir(false); return; } ic.guncelle(ADIM); continue; }
      if (D.bekle > 0) { D.bekle--; ic.inp.l = ic.inp.r = 0; ic.guncelle(ADIM); continue; }
      if (L.demoTamam) { ic.inp.l = ic.inp.r = 0; yazi("dm4"); parmak(0); D.son = 150; continue; }
      if (L.demoOldu) { bitir(false); return; }
      if (D.i >= IZ.length) { ic.inp.l = ic.inp.r = 0; ic.guncelle(ADIM); continue; }
      const m = IZ[D.i][1];
      ic.inp.l = m & 1 ? 1 : 0; ic.inp.r = m & 2 ? 1 : 0; if (m & 4) P.buf = .12;
      parmak(m); if (D.tick > 6) yazi(D.hepsi ? "dm3" : "dm2");
      ic.guncelle(ADIM); D.tick++;
      if (++D.n >= IZ[D.i][0]) { D.i++; D.n = 0; }
      if (!D.hepsi && L.cry.every(q => q.got)) { D.hepsi = true; yazi("dm3"); D.bekle = 80; }
    }
  }
  function bitir(oynat) {
    if (!D) return;
    D = null; removeEventListener("keydown", demoTus, true);
    document.body.classList.remove("demo-acik"); const el = $("demo"); if (el) el.remove();
    const ic = IC(); ic.inp.l = ic.inp.r = 0;
    if (!oynat) { sonPanel(); return; }
    ic.menuAc();
  }
  function sonPanel() {
    const ic = IC(); ic.durum("menu");
    ic.panel(`<h2>🎬 ${tt("demoBtn")}</h2><p>${tt("dm5")}</p>
      <button class="dugme" data-nz="oyna">▶ ${tt("oyna")}</button><button class="dugme ikinci" data-nz="demo">↻ ${tt("tekrarIzle")}</button><button class="dugme ikinci" data-nz="kapat">${tt("menu")}</button>`);
  }
  function oner() {
    const ic = IC(); if (!ic || ic.durum() !== "menu") return;
    ic.E.demo = 1; ic.ekKaydet();
    ic.panel(`<h2>🎬 ${tt("demoBtn")}</h2><p>${tt("dm1")}</p>
      <button class="dugme" data-nz="demo">▶ ${tt("demoBtn")}</button><button class="dugme ikinci" data-nz="nasil">❓ ${tt("nasil")}</button><button class="dugme ikinci" data-nz="kapat">${tt("atla")}</button>`);
  }

  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-nz]"); if (!b) return;
    const a = b.dataset.nz, ic = IC();
    if (a === "geri") nasil(nz.s - 1); else if (a === "ileri") nasil(nz.s + 1);
    else if (a === "demo") demo(); else if (a === "nasil") nasil(0);
    else if (a === "kapat") { nzKapat(); ic.menuAc(); }
    else if (a === "oyna") { ic.oyna(Math.min(ic.S().max, 1000)); }
  });
  return { nasil, demo, adim, oner, get acik() { return !!D; } };
})();
window.TP_EGITIM = TP_EGITIM;
