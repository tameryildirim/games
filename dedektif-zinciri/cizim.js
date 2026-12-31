"use strict";
// Dedektif Zinciri · çizim (pixel art, yalnız canvas dikdörtgenleriyle). Sahne 224×104.
const DZC = (() => {
  const W = 224, H = 104, FLOOR = 94;
  let ctx = null;
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const rng = x => DZM.rng(x);
  const bagla = c => { ctx = c; };

  // ---------- sahne verisi (vaka numarasından) ----------
  function hazirla(cs) {
    const r = rng(DZM.hash(cs.id, 5)), sil = [], damla = [], yild = [], tepe = [], agac = [], direk = [];
    for (let x = 4, i = 0; x < 214; i++) { const bw = 8 + Math.floor(r() * 12), bh = 10 + Math.floor(r() * 26), pen = []; for (let wy = 0; wy < bh - 3; wy += 4) for (let wx = 2; wx < bw - 2; wx += 4) if (r() < .35) pen.push([wx, wy]); sil.push({ x, bw, bh, pen }); x += bw + 1 + Math.floor(r() * 3); }
    for (let i = 0; i < 46; i++) damla.push({ x: r() * 210, y0: r() * 56, v: 38 + r() * 34 });
    for (let i = 0; i < 60; i++) yild.push({ x: r() * 210, y: r() * 44, f: r() * 6 });
    for (let x = 0; x < 212; x += 4) tepe.push(Math.round(14 + Math.sin(x / 23) * 6 + Math.sin(x / 9 + cs.id) * 3));
    for (let i = 0; i < 16; i++) agac.push({ x: 6 + r() * 200, h: 8 + r() * 10 });
    for (let i = 0; i < 4; i++) direk.push(i * 56);
    return { sil, damla, yild, tepe, agac, direk };
  }

  // ---------- pencere (yer paletinden) ----------
  function pencere(P, V, T, az, kazandi, polisT) {
    const x0 = 6, y0 = 4, w = 212, h = 56;
    R(x0 - 2, y0 - 2, w + 4, h + 4, "#2a2f40"); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    P.gok.forEach((c, i) => R(x0, y0 + i * 14, w, 14, c));
    const m = P.manzara;
    if (m === 0) {
      V.sil.forEach(b => { R(b.x, y0 + h - b.bh, b.bw, b.bh, "#0a0e1e"); b.pen.forEach(p => R(b.x + p[0], y0 + h - b.bh + 3 + p[1], 2, 2, "#f2c14e")); });
      const neon = az || Math.floor(T * 2) % 7 !== 0; if (neon) { R(176, 30, 22, 7, "#3a0e12"); R(177, 31, 20, 5, "#e0484a"); R(179, 33, 4, 1, "#ffd0d0"); R(185, 33, 8, 1, "#ffd0d0"); }
    } else if (m === 1) {
      R(x0, y0 + h - 12, w, 12, "#0a1a30"); for (let i = 0; i < 14; i++) { const sx = (i * 17 + (az ? 0 : T * 6)) % w; R(x0 + sx, y0 + h - 9 + (i % 3) * 3, 8, 1, "rgba(120,170,230,.35)"); }
      [[20, 30], [48, 24], [150, 34], [180, 28]].forEach(([x, hh]) => { R(x, y0 + h - 12 - hh, 1, hh, "#06101e"); R(x - 5, y0 + h - 12 - hh + 6, 11, 1, "#06101e"); R(x - 3, y0 + h - 12 - hh + 12, 7, 1, "#06101e"); });
      R(104, y0 + h - 36, 6, 24, "#d8d2c4"); R(104, y0 + h - 30, 6, 4, "#b8453a"); R(103, y0 + h - 40, 8, 4, "#1a1a22"); R(105, y0 + h - 41, 4, 2, "#ffe08a");
      if (az || Math.floor(T * 1.2) % 2 === 0) { ctx.fillStyle = "rgba(255,230,140,.16)"; ctx.beginPath(); ctx.moveTo(107, y0 + h - 40); ctx.lineTo(x0 + w, y0 + h - 52); ctx.lineTo(x0 + w, y0 + h - 22); ctx.closePath(); ctx.fill(); }
    } else if (m === 2) {
      ctx.fillStyle = "#0a1814"; for (let i = 0; i < V.tepe.length; i++) ctx.fillRect(x0 + i * 4, y0 + h - V.tepe[i] - 8, 4, V.tepe[i] + 8);
      V.agac.forEach(a => { R(a.x, y0 + h - a.h - 4, 3, a.h, "#06110e"); R(a.x - 3, y0 + h - a.h - 4, 9, 4, "#06110e"); });
      R(168, y0 + 8, 10, 10, "#e8e4c8"); R(170, y0 + 6, 6, 14, "#e8e4c8");
    } else if (m === 3) {
      R(x0, y0 + h - 8, w, 8, "#0a0e16"); V.direk.forEach(d => { const px = ((d - (az ? 0 : T * 50)) % 224 + 224) % 224; R(x0 + px, y0 + 8, 2, h - 14, "#06080e"); R(x0 + px - 8, y0 + 12, 18, 1, "#06080e"); });
      R(x0, y0 + h - 8, w, 1, "#1b2438");
    } else {
      V.yild.forEach(s => { const tw = az ? 1 : Math.floor(T * 2 + s.f) % 3 !== 0; if (tw) R(x0 + s.x, y0 + s.y, 1, 1, "#fff6dc"); });
      R(170, y0 + 6, 12, 12, "#e8e4c8"); R(173, y0 + 6, 9, 12, P.gok[0]); R(171, y0 + 7, 8, 10, "#e8e4c8");
      R(60, y0 + h - 22, 70, 22, "#070a18"); R(70, y0 + h - 30, 50, 10, "#070a18"); R(86, y0 + h - 36, 18, 8, "#070a18");
    }
    if (m <= 2 && !az) { ctx.fillStyle = "rgba(160,190,230,.5)"; V.damla.forEach(d => { const yy = (d.y0 + T * d.v) % (h + 6); ctx.fillRect(Math.round(x0 + d.x + yy * .12), Math.round(y0 + yy - 4), 1, 4); }); }
    if (!az && m <= 2 && (T % 13) < .12) { ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x0, y0, w, h); }
    if (kazandi) { const on = az ? 0 : Math.floor(polisT * 4) % 2; ctx.fillStyle = on ? "rgba(220,50,50,.28)" : "rgba(60,100,230,.28)"; ctx.fillRect(x0, y0, w, h); }
    ctx.restore();
    for (let y = y0; y < y0 + 12; y += 3) R(x0, y, w, 2, "#0a0c14");
    R(x0, y0 + 12, w, 1, "#1d2235"); R(x0 - 2, y0 + h, w + 4, 3, "#1c2132");
  }
  function oda(P) {
    R(0, 0, W, H, "#121826");
    R(0, 63, W, FLOOR - 63, P.duvar);
    for (let i = 0; i < 6; i++) R(0, FLOOR - 8 * i - 6, W, 1, "rgba(255,255,255,.05)");
    R(0, FLOOR - 4, W, 1, "rgba(255,255,255,.12)");
    R(0, FLOOR, W, H - FLOOR, P.zemin); for (let x = 0; x < W; x += 14) R(x, FLOOR, 1, H - FLOOR, "rgba(0,0,0,.3)"); R(0, FLOOR, W, 1, "rgba(255,255,255,.1)");
  }
  // yere özgü sahne eşyaları (duvar önü; kişilerin arkasında kalacak biçimde kenarlarda)
  function esya(yer, T, az) {
    const y = FLOOR;
    switch (yer) {
      case "liman": R(4, y - 14, 18, 14, "#6b4a28"); R(4, y - 14, 18, 2, "#8a6234"); R(8, y - 24, 14, 10, "#7a5430"); R(196, y - 10, 24, 10, "#6b4a28"); R(210, y - 20, 2, 10, "#8a8e98"); R(206, y - 22, 10, 2, "#8a8e98"); break;
      case "otel": R(2, 66, 18, 22, "#3a2a1a"); R(4, 68, 14, 18, "#5a7a9a"); R(200, y - 22, 14, 22, "#2a5a3a"); R(204, y - 12, 6, 12, "#6b4a28"); R(204, y - 26, 6, 6, "#3a8a4a"); break;
      case "tiyatro": R(0, 62, 14, 34, "#7a1d2a"); R(14, 62, 3, 34, "#4a1018"); R(210, 62, 14, 34, "#7a1d2a"); R(207, 62, 3, 34, "#4a1018"); R(0, 62, W, 3, "#4a1018"); break;
      case "muze": R(6, 66, 18, 24, "#2a2218"); R(8, 68, 14, 20, "#6a8aaa"); R(200, y - 16, 12, 16, "#cfd2d8"); R(198, y - 18, 16, 3, "#9a9ea8"); R(203, y - 28, 6, 12, "#dcdfe6"); break;
      case "tren": R(2, 66, 26, 22, "#1a1410"); R(4, 68, 22, 18, "#0a1020"); R(196, 66, 26, 22, "#1a1410"); R(198, 68, 22, 18, "#0a1020"); R(0, 64, W, 2, "#6b4a28"); break;
      case "konak": R(0, 60, 30, 36, "#2a1a10"); for (let i = 0; i < 4; i++) R(2, 64 + i * 8, 26, 1, "#5a3a20"); R(3, 66, 4, 6, "#a02a2a"); R(9, 65, 3, 7, "#2a4a9a"); R(14, 66, 4, 6, "#2a8a4a"); R(200, 62, 18, 30, "#241810"); break;
      case "hastane": R(0, 74, 36, 12, "#c8d4d8"); R(0, 70, 36, 4, "#9aaab0"); R(204, 66, 14, 26, "#b8c4c8"); R(208, 72, 6, 2, "#a02a2a"); R(210, 70, 2, 6, "#a02a2a"); break;
      case "kabare": R(0, 64, 40, 3, "#6b4a28"); for (let i = 0; i < 6; i++) R(4 + i * 6, 56, 3, 8, ["#2a8a4a", "#a02a2a", "#c9a24a"][i % 3]); R(0, y - 20, 40, 20, "#3a2418"); R(190, 64, 28, 10, "#3a0e1a"); if (az || Math.floor(T * 3) % 5) R(192, 66, 24, 6, "#e0484a"); break;
      case "rasat": R(4, y - 6, 20, 6, "#2a2a34"); R(14, y - 36, 4, 30, "#4a4a58"); R(8, y - 44, 22, 6, "#6a6a7a"); R(196, 64, 22, 26, "#1a1a28"); R(200, 68, 14, 18, "#2a3a6a"); break;
      case "gemi": R(8, 66, 22, 22, "#8a8e98"); R(11, 69, 16, 16, "#0a1a30"); R(198, y - 18, 18, 18, "#b8453a"); R(203, y - 13, 8, 8, "#e0dcd0"); break;
      case "carsi": for (let i = 0; i < 3; i++) { R(30 + i * 70, 62, 1, 8, "#6b4a28"); R(26 + i * 70, 70, 9, 8, "#c9742a"); R(28 + i * 70, 72, 5, 4, "#ffd890"); } R(0, y - 20, 22, 20, "#5a3a20"); break;
      case "gazete": R(0, 68, 30, 22, "#3a3a44"); R(3, 71, 11, 8, "#e0dcd0"); R(16, 71, 11, 8, "#e0dcd0"); R(200, y - 14, 20, 14, "#4a3a28"); R(202, y - 20, 12, 6, "#2a2a34"); break;
    }
  }
  function lamba(lx) {
    const cx = Math.round(lx);
    R(cx, 0, 1, 7, "#444a5c"); R(cx - 5, 7, 11, 2, "#c9a24a"); R(cx - 4, 5, 9, 2, "#a8832f"); R(cx - 2, 3, 5, 2, "#8a6a22");
    ctx.fillStyle = "rgba(255,222,140,.11)"; ctx.beginPath(); ctx.moveTo(cx - 5, 9); ctx.lineTo(cx + 6, 9); ctx.lineTo(cx + 26, FLOOR); ctx.lineTo(cx - 25, FLOOR); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,222,140,.12)"; ctx.beginPath(); ctx.moveTo(cx - 3, 9); ctx.lineTo(cx + 4, 9); ctx.lineTo(cx + 14, FLOOR); ctx.lineTo(cx - 13, FLOOR); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,222,140,.26)"; ctx.beginPath(); ctx.ellipse(cx, FLOOR + 3, 22, 4, 0, 0, 7); ctx.fill();
  }

  // ---------- kişi ----------
  // s: görünüm; o: {sel, masum, konus, bob, kelepce, isaret(0..3), vurgu, ipucuRenk, sira}
  function kisi(s, cx, o) {
    const y0 = FLOOR + 1, yy = y0 - (o.bob || 0);
    ctx.save(); if (o.masum) ctx.globalAlpha = .5;
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(cx, y0, 10, 2, 0, 0, 7); ctx.fill();
    R(cx - 5, yy - 12, 4, 11, "#1b1d28"); R(cx + 1, yy - 12, 4, 11, "#1b1d28"); R(cx - 6, yy - 2, 5, 2, "#0d0d10"); R(cx + 1, yy - 2, 5, 2, "#0d0d10");
    R(cx - 7, yy - 32, 14, 21, s.gomlek); R(cx - 7, yy - 32, 14, 2, "rgba(255,255,255,.16)"); R(cx + 3, yy - 30, 4, 19, "rgba(0,0,0,.18)");
    R(cx - 10, yy - 31, 3, 17, s.gomlek); R(cx + 7, yy - 31, 3, 17, s.gomlek); R(cx - 10, yy - 15, 3, 3, s.ten); R(cx + 7, yy - 15, 3, 3, s.ten);
    R(cx - 3, yy - 32, 6, 7, "#e8e4da"); R(cx - 1, yy - 29, 2, 9, s.kravat);
    if (s.atki) R(cx - 6, yy - 33, 12, 3, "#b8453a");
    R(cx - 2, yy - 34, 4, 3, s.ten); R(cx - 5, yy - 44, 10, 11, s.ten);
    const sh = s.sapka;
    if (sh === 0) { R(cx - 5, yy - 46, 10, 3, s.sac); R(cx - 5, yy - 44, 2, 3, s.sac); }
    else if (sh === 1) { R(cx - 8, yy - 46, 16, 2, "#2a2a36"); R(cx - 5, yy - 51, 10, 5, "#363644"); R(cx - 5, yy - 47, 10, 1, "#a8832f"); }
    else if (sh === 2) { R(cx - 5, yy - 48, 10, 4, "#4a5a7a"); R(cx - 8, yy - 45, 7, 1, "#4a5a7a"); }
    else if (sh === 3) { R(cx - 6, yy - 48, 12, 3, "#8a2a3a"); R(cx - 2, yy - 50, 3, 2, "#8a2a3a"); }
    else if (sh === 4) { R(cx - 6, yy - 47, 12, 5, s.sac); R(cx - 6, yy - 43, 2, 12, s.sac); R(cx + 4, yy - 43, 2, 12, s.sac); }
    else { R(cx - 5, yy - 46, 10, 3, s.sac); R(cx - 2, yy - 50, 5, 4, s.sac); }
    R(cx - 3, yy - 40, 1, 2, "#161616"); R(cx + 2, yy - 40, 1, 2, "#161616");
    if (s.gozluk) { R(cx - 4, yy - 41, 3, 1, "#101010"); R(cx - 4, yy - 38, 3, 1, "#101010"); R(cx - 4, yy - 41, 1, 4, "#101010"); R(cx - 2, yy - 41, 1, 4, "#101010"); R(cx + 1, yy - 41, 4, 1, "#101010"); R(cx + 1, yy - 38, 4, 1, "#101010"); R(cx + 1, yy - 41, 1, 4, "#101010"); R(cx + 4, yy - 41, 1, 4, "#101010"); }
    if (s.biyik) R(cx - 3, yy - 37, 6, 1, s.sac);
    if (o.konus) R(cx - 1, yy - 36, 3, 2, "#4a1a14"); else R(cx - 1, yy - 36, 3, 1, "#7a3b2e");
    if (s.sigara) { R(cx + 3, yy - 35, 5, 1, "#e0dcd0"); R(cx + 8, yy - 35, 1, 1, "#ff6a2a"); if (!o.az) { const u = (o.T * 6 + (o.idx || 0)) % 6; R(cx + 8 + Math.round(u / 3), yy - 37 - Math.floor(u), 1, 1, "rgba(200,200,210,.5)"); } }
    if (o.kelepce) { R(cx - 10, yy - 16, 3, 2, "#cfd2d8"); R(cx + 7, yy - 16, 3, 2, "#cfd2d8"); R(cx - 7, yy - 16, 14, 1, "#8a8e98"); }
    ctx.restore();
    if (!o.sel && !o.duz) { ctx.fillStyle = "rgba(6,9,18,.32)"; ctx.fillRect(cx - 12, yy - 52, 24, 54); }
    if (o.isaret === 2) { R(cx - 12, yy - 28, 3, 3, "#ff9a4a"); R(cx - 11, yy - 27, 1, 1, "#111"); }
    if (o.isaret === 3) { R(cx - 12, yy - 28, 3, 3, "#bde6ff"); }
    if (o.masum) { [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0], [5, -1]].forEach(q => R(cx + 5 + q[0], yy - 52 + q[1] + 1, 1, 2, "#5fcf8a")); }
    if (o.vurgu) { const k = o.az ? 0 : Math.floor(o.T * 3) % 2; R(cx - 1, yy - 64 - k, 3, 6, "#ffd23f"); R(cx - 1, yy - 56 - k, 3, 2, "#ffd23f"); }
    if (o.sel && !o.duz) { const k = o.az ? 0 : Math.floor(o.T * 4) % 2; R(cx - 3, yy - 57 + k, 7, 1, "#e8b04a"); R(cx - 2, yy - 56 + k, 5, 1, "#e8b04a"); R(cx - 1, yy - 55 + k, 3, 1, "#e8b04a"); R(cx, yy - 54 + k, 1, 1, "#e8b04a"); }
  }

  // ---------- vaka sahnesi ----------
  function sahne(st) {
    const cs = st.cs, P = YER[cs.yer], V = st.V, n = cs.n, cx = i => Math.round((i + .5) * W / n);
    oda(P); pencere(P, V, st.T, st.az, st.kazandi, st.polisT); esya(cs.yer, st.T, st.az);
    const hedef = st.sec >= 0 ? cx(st.sec) : W / 2; st.lambaX = st.az ? hedef : st.lambaX + (hedef - st.lambaX) * .18; lamba(st.lambaX);
    for (let i = 0; i < n; i++) {
      const sel = i === st.sec, masum = st.masum[i];
      kisi(cs.sup[i], cx(i), { sel, masum, konus: st.konus === i && st.konusT > 0 && !st.az && Math.floor(st.T * 10) % 2, bob: sel && !st.az ? Math.floor(st.T * 3) % 2 : 0, kelepce: st.kazandi && i === cs.c, isaret: st.isaret[i], vurgu: st.vurgu === i, T: st.T, az: st.az, idx: i });
    }
  }

  // ---------- ofis (menü) ----------
  function ofis(st) {
    const P = { gok: ["#0a1022", "#0e1830", "#142240", "#1b2d52"], manzara: 0, duvar: "#241c26", zemin: "#2a1c14" }, V = st.V;
    oda(P); pencere(P, V, st.T, st.az, false, 0);
    const r = st.rutbe, y = FLOOR;
    if (r >= 3) { R(8, 66, 38, 26, "#3a2a1a"); R(10, 68, 34, 22, "#6a5238"); [[14, 72], [26, 76], [36, 71], [18, 82], [32, 84]].forEach(p => R(p[0], p[1], 6, 5, "#e0dcd0")); ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(17, 75); ctx.lineTo(29, 79); ctx.lineTo(39, 74); ctx.moveTo(21, 85); ctx.lineTo(29, 79); ctx.stroke(); }
    if (r >= 2) { R(190, y - 18, 12, 14, "#6b4a28"); R(192, y - 28, 8, 10, "#3a8a4a"); R(188, y - 24, 6, 8, "#2a7a3a"); R(198, y - 25, 6, 8, "#2a7a3a"); }
    if (r >= 5) { R(160, y - 20, 18, 14, "#4a3220"); R(163, y - 30, 12, 10, "#c9a24a"); R(158, y - 6, 22, 6, "#3a2818"); }
    kisi({ gomlek: "#6a5a3a", ten: "#e0b894", sac: "#2a1a10", sapka: 1, gozluk: false, biyik: false, sigara: false, atki: false, kravat: "#a02a2a" }, 112, { duz: true, sel: true, T: st.T, az: st.az });
    R(62, y - 14, 100, 6, "#5a3a20"); R(62, y - 14, 100, 1, "#7a5230"); R(66, y - 8, 6, 10, "#3a2414"); R(152, y - 8, 6, 10, "#3a2414");
    if (r >= 1) { R(74, y - 18, 1, 4, "#444a5c"); R(70, y - 22, 9, 4, "#c9a24a"); ctx.fillStyle = "rgba(255,222,140,.22)"; ctx.beginPath(); ctx.ellipse(76, y - 12, 18, 4, 0, 0, 7); ctx.fill(); }
    if (r >= 6) { R(130, y - 22, 4, 8, "#e8b04a"); R(128, y - 24, 8, 3, "#e8b04a"); R(129, y - 15, 6, 1, "#a8832f"); R(142, y - 18, 8, 4, "#c9a24a"); R(143, y - 20, 6, 2, "#ffd23f"); }
    if (r >= 4) { const k = st.az ? 0 : Math.floor(st.T * 1.5) % 2; R(100, y - 20 + k, 16, 6, "#e8923a"); R(100, y - 22 + k, 6, 3, "#e8923a"); R(100, y - 23 + k, 2, 2, "#e8923a"); R(104, y - 23 + k, 2, 2, "#e8923a"); R(114, y - 17, 6, 2, "#e8923a"); }
    ctx.fillStyle = "rgba(6,9,18,.2)"; ctx.fillRect(0, 0, W, H);
  }

  // ---------- Sırdaş portresi + mozaik ----------
  const MOZ_SIRA = DZM.shuffle(DZM.rng(2026), Array.from({ length: 60 }, (_, i) => i));
  function portre(x, y, k) {
    const P = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * k, y + py * k, w * k, h * k); };
    for (let i = 0; i < 12; i++) P(0, i * 4, 80, 4, ["#0b1430", "#0c1634", "#0e1a3a", "#101e40", "#122246", "#14264c", "#162a52", "#182e56", "#1a325a", "#1c365e", "#1e3a62", "#203e66"][i]);
    P(60, 4, 2, 8, "#1f4a8a"); P(57, 7, 8, 2, "#1f4a8a"); P(58, 12, 6, 2, "#1f4a8a"); P(59, 10, 4, 2, "#1f4a8a");
    P(14, 38, 52, 10, "#18223e"); P(20, 36, 40, 4, "#18223e"); P(30, 38, 7, 10, "#223056"); P(43, 38, 7, 10, "#223056");
    P(34, 34, 12, 6, "#e8e4da"); P(36, 31, 8, 6, "#d8a47c");
    P(20, 12, 40, 26, "#1b1022"); P(22, 8, 36, 8, "#1b1022"); P(24, 6, 32, 4, "#1b1022");
    P(28, 12, 24, 20, "#e0b48c"); P(27, 14, 26, 16, "#e0b48c"); P(29, 31, 22, 1, "#d2a47c");
    P(27, 10, 26, 6, "#1b1022"); P(27, 12, 5, 6, "#1b1022"); P(48, 12, 5, 6, "#1b1022");
    P(32, 18, 5, 1, "#15101a"); P(43, 18, 5, 1, "#15101a");
    P(33, 21, 3, 2, "#15101a"); P(44, 21, 3, 2, "#15101a");
    [[31, 19], [42, 19]].forEach(([gx, gy]) => { P(gx, gy, 7, 1, "#c9a24a"); P(gx, gy + 5, 7, 1, "#c9a24a"); P(gx, gy, 1, 6, "#c9a24a"); P(gx + 6, gy, 1, 6, "#c9a24a"); P(gx + 1, gy + 1, 1, 1, "#e8f2ff"); });
    P(38, 21, 4, 1, "#c9a24a"); P(40, 25, 1, 2, "#b98a68");
    P(31, 26, 3, 2, "#e8a89a"); P(46, 26, 3, 2, "#e8a89a");
    P(37, 28, 6, 1, "#a8483e"); P(36, 27, 1, 1, "#a8483e"); P(43, 27, 1, 1, "#a8483e");
    P(53, 38, 2, 5, "#4aa0ff"); P(52, 39, 4, 1, "#4aa0ff"); P(51, 41, 6, 1, "#4aa0ff");
  }
  function mozaik(x, y, k, acik, yeni, T, az) {
    portre(x, y, k);
    const tw = 8 * k;
    for (let i = 0; i < 60; i++) {
      const sira = MOZ_SIRA.indexOf(i), a = sira < acik, col = i % 10, row = Math.floor(i / 10), tx = x + col * tw, ty = y + row * tw;
      if (!a) { ctx.fillStyle = "#060a16"; ctx.fillRect(tx, ty, tw, tw); ctx.fillStyle = "#0e1630"; ctx.fillRect(tx + k, ty + k, tw - 2 * k, tw - 2 * k); ctx.fillStyle = "#16224a"; ctx.fillRect(tx + 3 * k, ty + 2 * k, 2 * k, 2 * k); ctx.fillRect(tx + 3 * k, ty + 5 * k, 2 * k, k); }
      else if (sira === yeni) { const pulse = az ? .6 : (Math.sin(T * 6) + 1) / 2; ctx.strokeStyle = "rgba(255,210,63," + (0.4 + pulse * .6) + ")"; ctx.lineWidth = Math.max(1, k); ctx.strokeRect(tx + k / 2, ty + k / 2, tw - k, tw - k); }
    }
  }
  const ikonCache = {};
  function ikon(tip) {
    if (ikonCache[tip]) return ikonCache[tip];
    const c = document.createElement("canvas"); c.width = 16; c.height = 16; const x = c.getContext("2d"), r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    if (tip === "nesne") { r(3, 3, 7, 7, "#e8b04a"); r(4, 4, 5, 5, "#0b0f1a"); r(5, 5, 2, 2, "#8fd0ff"); r(10, 10, 2, 2, "#e8b04a"); r(11, 11, 2, 2, "#e8b04a"); r(12, 12, 2, 2, "#e8b04a"); }
    else if (tip === "mekan") { r(5, 2, 6, 6, "#e0484a"); r(4, 4, 8, 2, "#e0484a"); r(6, 8, 4, 3, "#e0484a"); r(7, 11, 2, 3, "#e0484a"); r(7, 4, 2, 2, "#0b0f1a"); }
    else { r(3, 3, 10, 10, "#e8b04a"); r(4, 4, 8, 8, "#0b0f1a"); r(7, 5, 2, 4, "#e8b04a"); r(7, 8, 4, 2, "#e8b04a"); }
    return (ikonCache[tip] = c.toDataURL());
  }
  return { W, H, bagla, hazirla, sahne, ofis, mozaik, ikon, MOZ_SIRA };
})();
