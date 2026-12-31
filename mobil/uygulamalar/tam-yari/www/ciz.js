"use strict";
// Tam Yarı · tuval çizimi. Durum tutmaz; ctx 100 × 100 mantıksal birime ölçeklenmiş gelir (setTransform(W/100, 0, 0, H/100, 0, 0)).
// Rastgelelik yok: kıvılcım parçacıkları tohumludur. Oyun (game.js) ve öğretici (ogretici.js) aynı işlevleri kullanır.
(function (kok) {
  const RENK = { zemin: "#1a0d0e", zemin2: "#2a1416", sag: "rgba(220,38,38,.09)", cizgi: "#ffe9e6", govde: "#f6e7c8", kenar: "#2b0d0f", gecen: "#dc2626", gecenKoyu: "#8f1414",
    altin: "#ffd166", hayalet: "rgba(255,255,255,.75)", sicak: "#ff9a3c", dilim: "#ffd166", cam: "#120708", yazi: "#fff5ea" };
  const KARSIT = { zemin: "#000", zemin2: "#000", sag: "rgba(255,230,0,.14)", cizgi: "#fff", govde: "#fff", kenar: "#000", gecen: "#ff3b3b", gecenKoyu: "#a00000",
    altin: "#ffe600", hayalet: "#fff", sicak: "#ffb000", dilim: "#ffe600", cam: "#000", yazi: "#fff" };
  const q4 = a => Math.round(a * 1e4) / 1e4;
  function rng(t) { let a = t >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function yol(c, hs) { c.beginPath(); for (const h of hs) { for (let i = 0; i < h.length; i++) { if (i) c.lineTo(h[i][0], h[i][1]); else c.moveTo(h[0][0], h[0][1]); } c.closePath(); } }
  // tarama deseni: bir kez üretilir (boyut değişince yenilenir). olcek = tuval pikseli / birim.
  function desenUret(c, olcek, renk) {
    try {
      const t = document.createElement("canvas"), b = 8; t.width = t.height = b; const x = t.getContext("2d");
      x.strokeStyle = renk || "#fff"; x.lineWidth = 2; x.beginPath(); x.moveTo(-2, b + 2); x.lineTo(b + 2, -2); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(b - 2, b + 2); x.lineTo(b + 2, b - 2); x.stroke();
      const p = c.createPattern(t, "repeat"); if (p && p.setTransform && typeof DOMMatrix !== "undefined") p.setTransform(new DOMMatrix().scale(1 / (olcek || 1)));
      return p;
    } catch (e) { return null; }
  }
  function noktaDesen(c, olcek, renk) {
    try {
      const t = document.createElement("canvas"), b = 12; t.width = t.height = b; const x = t.getContext("2d");
      x.fillStyle = renk || "#fff"; x.beginPath(); x.arc(b / 2, b / 2, 1.3, 0, 7); x.fill();
      const p = c.createPattern(t, "repeat"); if (p && p.setTransform && typeof DOMMatrix !== "undefined") p.setTransform(new DOMMatrix().scale(1 / (olcek || 1)));
      return p;
    } catch (e) { return null; }
  }
  // o: { renk, renkKoru, nokta (desen), serbest, seri, kalin, altinCerceve, cizgiGizle }
  function zemin(c, o) {
    const R = o.renk || RENK;
    const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, R.zemin2); g.addColorStop(1, R.zemin);
    c.fillStyle = g; c.fillRect(0, 0, 100, 100);
    if (!o.serbest) {
      c.fillStyle = R.sag; c.fillRect(50, 0, 50, 100);
      if (o.renkKoru && o.nokta) { c.save(); c.globalAlpha = .35; c.fillStyle = o.nokta; c.fillRect(50, 0, 50, 100); c.restore(); }
    }
    const seri = o.seri || 0;
    if (seri >= 2 || o.altinCerceve) { c.strokeStyle = o.altinCerceve ? R.altin : R.sicak; c.lineWidth = o.altinCerceve ? 1.6 : .9; c.globalAlpha = o.altinCerceve ? 1 : Math.min(1, .35 + .12 * seri); c.strokeRect(.6, .6, 98.8, 98.8); c.globalAlpha = 1; }
    if (!o.serbest && !o.cizgiGizle) kesimCizgisi(c, o);
  }
  function kesimCizgisi(c, o) {
    const R = o.renk || RENK, seri = o.seri || 0, k = o.kalin ? 1.5 : 1;
    if (seri >= 5) { c.strokeStyle = R.sicak; c.globalAlpha = .28; c.lineWidth = 3.2 * k; c.beginPath(); c.moveTo(50, 15); c.lineTo(50, 97); c.stroke(); c.globalAlpha = 1; }
    c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(50, 15); c.lineTo(50, 97); c.stroke();
    c.strokeStyle = seri >= 8 ? R.altin : R.cizgi; c.lineWidth = .7 * k; c.beginPath(); c.moveTo(50, 15); c.lineTo(50, 97); c.stroke();
    c.fillStyle = seri >= 8 ? R.altin : R.cizgi; c.beginPath(); c.moveTo(50, 17.5); c.lineTo(48.2, 14); c.lineTo(51.8, 14); c.closePath(); c.fill();
  }
  function govde(c, hs, o, gecen) {
    const R = o.renk || RENK;
    yol(c, hs); c.fillStyle = gecen ? R.gecen : R.govde; c.fill("evenodd");
    if (gecen && o.renkKoru && o.desen) { c.fillStyle = o.desen; c.fill("evenodd"); }
    c.lineJoin = "round"; c.lineWidth = (gecen && o.renkKoru ? 1.1 : .7) * (o.kalin ? 1.5 : 1); c.strokeStyle = o.final ? R.altin : (gecen ? R.gecenKoyu : R.kenar); c.stroke();
  }
  function yarim(c, n, d, yan) {   // çeviri çerçevesinde yarı düzlem kırpma yolu: yan < 0 → n·x ≤ d, yan > 0 → n·x ≥ d
    const px = n.nx * d, py = n.ny * d, tx = -n.ny, ty = n.nx, B = 300, s = yan < 0 ? -1 : 1;
    c.beginPath(); c.moveTo(px + tx * B, py + ty * B); c.lineTo(px - tx * B, py - ty * B); c.lineTo(px - tx * B + s * n.nx * B, py - ty * B + s * n.ny * B); c.lineTo(px + tx * B + s * n.nx * B, py + ty * B + s * n.ny * B); c.closePath();
  }
  // Kayan şekil: çizgiyi (x = 50) geçmiş kısım vurgu rengiyle boyanır. o: { renk, renkKoru, desen, final, kalin, alfa, boyama (false → tek renk) }
  function sekil(c, hs, cx, cy, aci, o) {
    o = o || {}; const a = q4(aci || 0);
    c.save(); if (o.alfa != null) c.globalAlpha = o.alfa;
    c.save(); c.translate(cx, cy); if (a) c.rotate(a); govde(c, hs, o, false); c.restore();
    if (o.boyama !== false) { c.save(); c.beginPath(); c.rect(50, -50, 200, 300); c.clip(); c.translate(cx, cy); if (a) c.rotate(a); govde(c, hs, o, true); c.restore(); }
    c.restore();
  }
  // Kesilmiş iki parça. kes: { nx, ny, d } (şekil merkezli, dönmemiş çerçeve); ayr: iki yana açılma (birim); egim: derece; vurguYan: +1 | -1 | 0
  function parcalar(c, hs, cx, cy, aci, kes, ayr, egim, vurguYan, o) {
    o = o || {}; const a = q4(aci || 0), eg = (egim || 0) * Math.PI / 180;
    for (const yan of [-1, 1]) {
      c.save(); if (o.alfa != null) c.globalAlpha = o.alfa;
      c.translate(cx + yan * kes.nx * ayr, cy + yan * kes.ny * ayr); if (eg) c.rotate(yan * eg);
      yarim(c, kes, kes.d, yan); c.clip(); if (a) c.rotate(a);
      govde(c, hs, o, vurguYan === yan);
      c.restore();
    }
  }
  function duz(c, x1, y1, x2, y2, renk, kalin, kesik) {
    c.save(); c.strokeStyle = renk; c.lineWidth = kalin || .6; c.lineCap = "round"; if (kesik) c.setLineDash(kesik); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  }
  // doğru (çeviri çerçevesinde n·x = d) sahne kenarına kadar uzatılarak çizilir
  function dogru(c, cx, cy, n, d, renk, kalin, kesik, boy) {
    const px = cx + n.nx * d, py = cy + n.ny * d, tx = -n.ny, ty = n.nx, B = boy || 160;
    duz(c, px - tx * B, py - ty * B, px + tx * B, py + ty * B, renk, kalin, kesik);
  }
  // Büyüteç: o: { x, y, boy, hs, aci, kes, ideal, m, mx, my, renk, renkKoru, desen, ok }
  function buyutec(c, o) {
    const R = o.renk || RENK, x = o.x, y = o.y, b = o.boy || 26, a = q4(o.aci || 0);
    c.save();
    c.beginPath(); c.rect(x, y, b, b); c.clip();
    c.fillStyle = R.cam; c.fillRect(x, y, b, b);
    c.translate(x + b / 2, y + b / 2); c.scale(o.m, o.m); c.translate(-o.mx, -o.my);
    c.save(); if (a) c.rotate(a); yol(c, o.hs); c.fillStyle = R.govde; c.fill("evenodd"); c.restore();
    // aradaki dilim
    const lo = Math.min(o.kes.d, o.ideal.d), hi = Math.max(o.kes.d, o.ideal.d), n = o.kes;
    c.save(); yarim(c, n, lo, 1); c.clip(); yarim(c, n, hi, -1); c.clip(); if (a) c.rotate(a); yol(c, o.hs); c.fillStyle = R.dilim; c.fill("evenodd");
    if (o.renkKoru && o.desen) { c.fillStyle = o.desen; c.fill("evenodd"); }
    c.restore();
    c.save(); if (a) c.rotate(a); yol(c, o.hs); c.lineWidth = .7 / o.m * 1.4; c.strokeStyle = R.kenar; c.stroke(); c.restore();
    const lw = .9 / o.m;
    dogru(c, 0, 0, n, o.kes.d, R.gecen, lw * 1.3, null, 60);
    dogru(c, 0, 0, n, o.ideal.d, R.hayalet, lw, [1.6 / o.m, 1.3 / o.m], 60);
    c.restore();
    c.save(); c.strokeStyle = R.altin; c.lineWidth = .9; c.strokeRect(x, y, b, b);
    c.fillStyle = R.altin; c.font = "5px sans-serif"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("🔍", x + .6, y + .6);
    if (o.ok) { c.font = "bold 6px sans-serif"; c.textAlign = "center"; c.textBaseline = "bottom"; c.fillStyle = R.yazi; c.fillText(o.ok, x + b / 2, y + b - .6); }
    c.restore();
  }
  // kıvılcım: t 0→1; (x, y0)…(x, y1) boyunca ya da verilen doğru boyunca tohumlu parçacıklar
  function kivilcim(c, tohum, t, p1, p2, renk, adet) {
    if (!(t >= 0 && t < 1)) return;
    const r = rng(tohum), n = adet || 14, dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    c.save(); c.fillStyle = renk || RENK.altin;
    for (let i = 0; i < n; i++) {
      const u = r(), hz = 6 + 16 * r(), yn = r() < .5 ? -1 : 1, sap = (r() - .5) * 10, by = .5 + .9 * r();
      const x = p1[0] + dx * u + nx * yn * hz * t + (dx / l) * sap * t, y = p1[1] + dy * u + ny * yn * hz * t + (dy / l) * sap * t + 6 * t * t;
      c.globalAlpha = Math.max(0, 1 - t); c.beginPath(); c.arc(x, y, by * (1 - .5 * t), 0, 7); c.fill();
    }
    c.restore();
  }
  function simge(c, metin, x, y, boy, alfa) {
    c.save(); if (alfa != null) c.globalAlpha = alfa; c.font = (boy || 8) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(metin, x, y); c.restore();
  }
  function halka(c, x, y, r, oran, renk, zeminRenk) {
    c.save(); c.lineWidth = 1.4; c.strokeStyle = zeminRenk || "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = renk || RENK.altin; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, oran))); c.stroke(); c.restore();
  }
  // hedef simgesi (pasta + hedef çubuğu) SVG metni. p: oran; payda: dilim çizgisi sayısı (0 → yok)
  function hedefSvg(p, payda, o) {
    o = o || {}; const R = 16, cx = 18, cy = 18, a = p * Math.PI * 2, x = cx + R * Math.sin(a), y = cy - R * Math.cos(a), buyuk = p > .5 ? 1 : 0, id = o.id || "h";
    let d = "";
    if (payda > 1 && payda <= 12) for (let i = 0; i < payda; i++) { const b = i * Math.PI * 2 / payda; d += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.sin(b)).toFixed(2) + '" y2="' + (cy - R * Math.cos(b)).toFixed(2) + '" stroke="#2b0d0f" stroke-width="1.2"/>'; }
    const tarama = o.renkKoru ? '<defs><pattern id="tr-' + id + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#dc2626"/><rect width="2" height="5" fill="#fff"/></pattern></defs>' : "";
    const dolgu = o.renkKoru ? "url(#tr-" + id + ")" : "#dc2626";
    const pasta = '<svg class="h-pasta" viewBox="0 0 36 36" aria-hidden="true">' + tarama + '<circle cx="18" cy="18" r="16" fill="#f6e7c8" stroke="#2b0d0f" stroke-width="2"/>' +
      '<path d="M18 18 L18 2 A16 16 0 ' + buyuk + " 1 " + x.toFixed(2) + " " + y.toFixed(2) + ' Z" fill="' + dolgu + '" stroke="#2b0d0f" stroke-width="1.2"/>' + d + "</svg>";
    const w = 64, c = (1 - p) * w;
    const cubuk = '<svg class="h-cubuk" viewBox="0 0 68 16" aria-hidden="true"><rect x="2" y="2" width="64" height="12" rx="2" fill="#f6e7c8" stroke="#2b0d0f" stroke-width="2"/>' +
      '<rect x="' + (2 + c).toFixed(2) + '" y="2" width="' + (w - c).toFixed(2) + '" height="12" fill="' + dolgu + '"/><rect x="2" y="2" width="64" height="12" rx="2" fill="none" stroke="#2b0d0f" stroke-width="2"/>' +
      '<line x1="' + (2 + c).toFixed(2) + '" y1="0" x2="' + (2 + c).toFixed(2) + '" y2="16" stroke="#fff" stroke-width="2"/><line x1="' + (2 + c).toFixed(2) + '" y1="0" x2="' + (2 + c).toFixed(2) + '" y2="16" stroke="#2b0d0f" stroke-width=".8"/></svg>';
    return { pasta, cubuk };
  }
  const TYCiz = { RENK, KARSIT, yol, desenUret, noktaDesen, zemin, kesimCizgisi, sekil, parcalar, duz, dogru, buyutec, kivilcim, simge, halka, hedefSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = TYCiz;
  kok.TYCiz = TYCiz;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
