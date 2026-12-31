"use strict";
// Fener Adası · ada sahnesi
// Gökyüzü ve deniz oyuncunun GERÇEK yerel saatine göre (şafak, gündüz, gün batımı, gece) renklenir.
// Ada, kurtarılan gemilerin bıraktığı hediyelerle büyür. Bütün çizimler tuvalde elle yapılır; dış görsel yok.
// Test için adres çubuğuna ?saat=21.5 yazılırsa o saat varsayılır.

const yumusak = x => x * x * (3 - 2 * x);
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- gerçek saate göre gün ışığı ----------
const SAAT_ZORLA = (() => { const m = /[?&]saat=([\d.]+)/.exec(location.search); return m ? (+m[1]) % 24 : null; })();
function saatSimdi() { if (SAAT_ZORLA != null) return SAAT_ZORLA; const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function gunDurumu(zorla) {   // zorla: saat (0–24) verilirse o saat varsayılır (süs önizlemesi: gece süsleri)
  const s = zorla != null ? zorla : saatSimdi();
  let gece;
  if (s < 5) gece = 1; else if (s < 7) gece = 1 - (s - 5) / 2; else if (s < 18.5) gece = 0; else if (s < 20.5) gece = (s - 18.5) / 2; else gece = 1;
  const sicak = Math.max(0, 1 - Math.abs(s - 6.3) / 1.3) + Math.max(0, 1 - Math.abs(s - 19.4) / 1.4);
  return { saat: s, gece: yumusak(gece), sicak: Math.min(1, sicak) };
}
const RENK = {
  gokUst: [[92, 172, 226], [9, 16, 40], [96, 80, 150]],
  gokAlt: [[200, 234, 247], [32, 46, 90], [252, 168, 118]],
  deniz: [[52, 146, 190], [14, 32, 64], [92, 96, 150]],
  denizAlt: [[30, 104, 150], [7, 20, 44], [60, 62, 112]],
  su1: [[46, 140, 178], [13, 38, 72], [64, 92, 140]],
  su2: [[22, 92, 134], [6, 20, 44], [40, 56, 104]],
};
function renkKaris(l, g) {
  const [gun, gece, sicak] = l, s = g.sicak * .65;
  return gun.map((v, i) => Math.round((v + (gece[i] - v) * g.gece) * (1 - s) + sicak[i] * s));
}
function palet(zorla) {
  const g = gunDurumu(zorla), p = { g };
  Object.keys(RENK).forEach(k => p[k] = renkKaris(RENK[k], g));
  return p;
}
const rgb = (a, al) => al == null ? `rgb(${a[0]},${a[1]},${a[2]})` : `rgba(${a[0]},${a[1]},${a[2]},${al})`;

// ---------- hediyeler (adaya düşen süsler) ----------
// her biri: e = metin ikonu, b = bina mı (daha büyük), ciz(c, x, y, s, z, ip, v) — (x,y) taban ortası, s birim boy,
// z zaman, ip(x, y, r, renk) gece ışığı ekler, v 0..1 çeşitlilik
function cizgi(c, w, renk, ...p) { c.strokeStyle = renk; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
function daire(c, x, y, r, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 6.283); c.fill(); }
let adaMevsim = null;   // adaCiz çizerken mevsim (gunluk.js gorunumMevsim); dışarıda null: albüm simgeleri mevsimsiz
const HEDIYE = {
  sandik: { e: "📦", ciz(c, x, y, s) {
    c.fillStyle = "#6e4122"; c.fillRect(x - s * .5, y - s * .5, s, s * .5);
    c.fillStyle = "#87552c"; c.beginPath(); c.moveTo(x - s * .5, y - s * .5); c.quadraticCurveTo(x, y - s * .95, x + s * .5, y - s * .5); c.fill();
    c.fillStyle = "#e8b949"; c.fillRect(x - s * .36, y - s * .78, s * .1, s * .78); c.fillRect(x + s * .26, y - s * .78, s * .1, s * .78);
    c.fillRect(x - s * .07, y - s * .6, s * .14, s * .18);
    c.fillStyle = "rgba(255,240,180,.5)"; c.fillRect(x - s * .48, y - s * .52, s * .96, s * .05);
  } },
  kedi: { e: "🐈", ciz(c, x, y, s, z, ip, v) {
    const renk = ["#e08a3c", "#8d929c", "#2c2b33", "#f1ece2"][(v * 4) | 0], koyu = "rgba(0,0,0,.25)";
    const k = Math.sin(z * 2 + v * 9) * .25;
    c.strokeStyle = renk; c.lineWidth = s * .12; c.lineCap = "round";
    c.beginPath(); c.moveTo(x + s * .22, y - s * .08); c.quadraticCurveTo(x + s * .62, y - s * .1, x + s * .5 + k * s, y - s * .5); c.stroke();
    c.fillStyle = renk; c.beginPath(); c.ellipse(x, y - s * .28, s * .28, s * .3, 0, 0, 6.283); c.fill();
    daire(c, x - s * .05, y - s * .66, s * .2, renk);
    c.beginPath(); c.moveTo(x - s * .22, y - s * .74); c.lineTo(x - s * .19, y - s * .98); c.lineTo(x - s * .04, y - s * .82); c.fill();
    c.beginPath(); c.moveTo(x + s * .12, y - s * .74); c.lineTo(x + s * .12, y - s * .98); c.lineTo(x - s * .02, y - s * .84); c.fill();
    daire(c, x - s * .12, y - s * .67, s * .035, koyu); daire(c, x + s * .03, y - s * .67, s * .035, koyu);
  } },
  cicek: { e: "🌼", ciz(c, x, y, s, z, ip, v) {
    const renkler = [["#ff6f91", "#ffd166", "#f8f4ff"], ["#ffb703", "#fb8500", "#ffe8a3"], ["#c77dff", "#ff9ecd", "#ffffff"]][(v * 3) | 0];
    [[-.28, .62], [0, .82], [.27, .58]].forEach(([dx, h], i) => {
      const sx = x + dx * s, sy = y - h * s, sal = Math.sin(z * 1.6 + i + v * 5) * s * .04;
      cizgi(c, s * .07, "#4c8f3c", x + dx * s * .6, y, sx + sal, sy);
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; daire(c, sx + sal + Math.cos(a) * s * .1, sy + Math.sin(a) * s * .1, s * .09, renkler[i]); }
      daire(c, sx + sal, sy, s * .07, "#ffe066");
    });
  } },
  agac: { e: "🌳", ciz(c, x, y, s, z, ip, v) {
    const mv = adaMevsim;   // mevsim (yalnız adaCiz içinde dolu): kışın kar şapkası, baharda pembe çiçek, sonbaharda turuncu-kızıl yaprak
    c.fillStyle = "#6b4426"; c.fillRect(x - s * .08, y - s * .6, s * .16, s * .6);
    const g = mv && mv.ad === "sonbahar" ? ["#d9822b", "#c8552d", "#e0a33a"][(v * 3) | 0] : ["#3f8f46", "#4f9f3f", "#2f7d52"][(v * 3) | 0], sal = Math.sin(z * 1.2 + v * 7) * s * .03;
    daire(c, x - s * .28 + sal, y - s * .72, s * .3, g); daire(c, x + s * .28 + sal, y - s * .74, s * .3, g);
    daire(c, x + sal, y - s * 1.02, s * .38, g);
    daire(c, x - s * .1 + sal, y - s * 1.12, s * .14, "rgba(255,255,220,.18)");
    if (v > .6 && !(mv && mv.ad === "sonbahar")) { daire(c, x + s * .2 + sal, y - s * .9, s * .06, "#e63946"); daire(c, x - s * .25 + sal, y - s * .75, s * .06, "#e63946"); }
    if (mv && mv.ad === "kis") [[-.28, -.72, .3], [.28, -.74, .3], [0, -1.02, .38]].forEach(([dx, dy, r]) => {
      c.fillStyle = "#f6fafe"; c.beginPath(); c.ellipse(x + dx * s + sal, y + dy * s - r * s * .55, r * s * .82, r * s * .42, 0, Math.PI, 0); c.fill();
    });
    else if (mv && mv.ad === "ilkbahar") [[-.3, -.8], [.12, -1.15], [.3, -.7], [-.08, -.95], [.22, -1.0]].forEach(([dx, dy]) => daire(c, x + dx * s + sal, y + dy * s, s * .055, "#ffb3cf"));
  } },
  palmiye: { e: "🌴", ciz(c, x, y, s, z, ip, v) {
    const egim = (v - .5) * .5, ux = x + egim * s, uy = y - s * 1.2, sal = Math.sin(z * 1.4 + v * 6) * s * .05, kis = adaMevsim && adaMevsim.ad === "kis";
    c.strokeStyle = "#8a6038"; c.lineWidth = s * .13; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + egim * s * .2, y - s * .7, ux, uy); c.stroke();
    c.strokeStyle = adaMevsim && adaMevsim.ad === "sonbahar" ? "#8fa33e" : "#3e9a4c"; c.lineWidth = s * .1;
    [-2.6, -2.0, -1.2, -.6, .1].forEach((a, i) => {
      const ex = ux + Math.cos(a) * s * .62 + sal, ey = uy + Math.sin(a) * s * .3 + s * .22;
      c.beginPath(); c.moveTo(ux, uy); c.quadraticCurveTo(ux + Math.cos(a) * s * .35 + sal, uy + Math.sin(a) * s * .4 - s * .05, ex, ey); c.stroke();
      if (kis) daire(c, ex, ey, s * .065, "#f6fafe");   // kış: yaprak uçları beyaz
    });
    daire(c, ux, uy + s * .04, s * .07, "#6b4a2a");
  } },
  lamba: { e: "🏮", ciz(c, x, y, s, z, ip) {
    c.fillStyle = "#2f3340"; c.fillRect(x - s * .04, y - s * 1.1, s * .08, s * 1.1); c.fillRect(x - s * .14, y - s * .06, s * .28, s * .06);
    c.fillStyle = "#3b4050"; c.fillRect(x - s * .12, y - s * 1.32, s * .24, s * .06);
    c.fillStyle = "#ffe29a"; c.fillRect(x - s * .09, y - s * 1.26, s * .18, s * .17);
    c.fillStyle = "#2f3340"; c.beginPath(); c.moveTo(x - s * .15, y - s * 1.32); c.lineTo(x, y - s * 1.45); c.lineTo(x + s * .15, y - s * 1.32); c.fill();
    ip(x, y - s * 1.18, s * 1.3, [255, 210, 120]);
  } },
  bayrak: { e: "🚩", ciz(c, x, y, s, z, ip, v) {
    cizgi(c, s * .06, "#d8d2c4", x, y, x, y - s * 1.3);
    const renk = ["#e63946", "#2a6fdb", "#f4a261", "#2a9d8f"][(v * 4) | 0];
    c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - s * 1.28);
    for (let i = 0; i <= 6; i++) { const u = i / 6; c.lineTo(x + u * s * .62, y - s * 1.28 + Math.sin(z * 4 + u * 4 + v * 8) * s * .05 * u); }
    for (let i = 6; i >= 0; i--) { const u = i / 6; c.lineTo(x + u * s * .62, y - s * .9 + Math.sin(z * 4 + u * 4 + v * 8) * s * .05 * u); }
    c.fill();
    daire(c, x, y - s * 1.32, s * .05, "#f2c94c");
  } },
  bank: { e: "🪑", ciz(c, x, y, s) {
    c.fillStyle = "#3a3f4b"; c.fillRect(x - s * .42, y - s * .3, s * .06, s * .3); c.fillRect(x + s * .36, y - s * .3, s * .06, s * .3);
    c.fillStyle = "#a8683a"; c.fillRect(x - s * .5, y - s * .36, s, s * .09); c.fillRect(x - s * .5, y - s * .62, s, s * .08); c.fillRect(x - s * .5, y - s * .5, s, s * .07);
    c.fillStyle = "#3a3f4b"; c.fillRect(x - s * .44, y - s * .66, s * .05, s * .32); c.fillRect(x + s * .39, y - s * .66, s * .05, s * .32);
  } },
  ev: { e: "🏠", b: 1, ciz(c, x, y, s, z, ip, v, ozel) {
    const duvar = ["#f3e6cc", "#e9d2b5", "#f7efe1"][(v * 3) | 0], cati = ozel ? "#3d8b5a" : ["#c2483d", "#8e5b3e", "#4a6fa5"][(v * 3) | 0];
    c.fillStyle = duvar; c.fillRect(x - s * .5, y - s * .62, s, s * .62);
    c.fillStyle = cati; c.beginPath(); c.moveTo(x - s * .62, y - s * .6); c.lineTo(x, y - s * 1.08); c.lineTo(x + s * .62, y - s * .6); c.fill();
    c.fillStyle = "#6b4426"; c.fillRect(x + s * .12, y - s * .36, s * .2, s * .36);
    c.fillStyle = "#a9c7e0"; c.fillRect(x - s * .34, y - s * .44, s * .24, s * .2);
    c.fillStyle = "#7a5b3e"; c.fillRect(x + s * .25, y - s * 1.0, s * .12, s * .25);
    ip(x - s * .22, y - s * .34, s * .7, ozel ? [120, 255, 150] : [255, 200, 110]);
    if (ozel) ip(x - s * .22, y - s * .34, s * 1.2, [90, 240, 130]);
  } },
  degirmen: { e: "🌬️", b: 1, ciz(c, x, y, s, z, ip, v) {
    c.fillStyle = "#efe4cf"; c.beginPath(); c.moveTo(x - s * .32, y); c.lineTo(x - s * .2, y - s * .95); c.lineTo(x + s * .2, y - s * .95); c.lineTo(x + s * .32, y); c.fill();
    c.fillStyle = "#9b4a3a"; c.beginPath(); c.moveTo(x - s * .26, y - s * .93); c.lineTo(x, y - s * 1.2); c.lineTo(x + s * .26, y - s * .93); c.fill();
    c.fillStyle = "#6b4426"; c.fillRect(x - s * .07, y - s * .3, s * .14, s * .3);
    const hx = x, hy = y - s * .98, a0 = z * 1.3 + v * 3;
    c.strokeStyle = "#5b4636"; c.lineWidth = s * .05;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * 1.5708, ex = hx + Math.cos(a) * s * .62, ey = hy + Math.sin(a) * s * .62;
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = "rgba(250,246,236,.9)"; c.beginPath();
      c.moveTo(hx + Math.cos(a) * s * .18, hy + Math.sin(a) * s * .18); c.lineTo(ex, ey);
      c.lineTo(ex + Math.cos(a + 1.5708) * s * .14, ey + Math.sin(a + 1.5708) * s * .14);
      c.lineTo(hx + Math.cos(a) * s * .18 + Math.cos(a + 1.5708) * s * .14, hy + Math.sin(a) * s * .18 + Math.sin(a + 1.5708) * s * .14); c.fill();
    }
    daire(c, hx, hy, s * .06, "#3a2c22");
    ip(x - s * .0, y - s * .55, s * .5, [255, 200, 110]);
  } },
  kuyu: { e: "⛲", b: 1, ciz(c, x, y, s) {
    c.fillStyle = "#8f949c"; c.fillRect(x - s * .36, y - s * .38, s * .72, s * .38);
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = s * .03;
    for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x - s * .36, y - s * .13 * i); c.lineTo(x + s * .36, y - s * .13 * i); c.stroke(); }
    c.fillStyle = "#6b4426"; c.fillRect(x - s * .32, y - s * .95, s * .06, s * .58); c.fillRect(x + s * .26, y - s * .95, s * .06, s * .58);
    c.fillStyle = "#a0523d"; c.beginPath(); c.moveTo(x - s * .46, y - s * .9); c.lineTo(x, y - s * 1.18); c.lineTo(x + s * .46, y - s * .9); c.fill();
    cizgi(c, s * .025, "#3a2c22", x, y - s * .92, x, y - s * .62);
    c.fillStyle = "#7d5634"; c.fillRect(x - s * .08, y - s * .64, s * .16, s * .12);
  } },
  sandal: { e: "🛶", ciz(c, x, y, s, z, ip, v) {
    const renk = ["#2a6fdb", "#e63946", "#2a9d8f"][(v * 3) | 0];
    c.fillStyle = renk; c.beginPath(); c.moveTo(x - s * .6, y - s * .32); c.lineTo(x + s * .6, y - s * .32); c.quadraticCurveTo(x + s * .45, y, x, y); c.quadraticCurveTo(x - s * .45, y, x - s * .6, y - s * .32); c.fill();
    c.fillStyle = "#f4ede0"; c.fillRect(x - s * .58, y - s * .34, s * 1.16, s * .06);
    cizgi(c, s * .05, "#8a6038", x - s * .1, y - s * .3, x - s * .55, y - s * .62);
    cizgi(c, s * .05, "#8a6038", x + s * .1, y - s * .3, x + s * .5, y - s * .58);
  } },
  mektup: { e: "✉️", ciz(c, x, y, s) {   // şişede mektup (yalnız simge olarak)
    c.save(); c.translate(x, y - s * .45); c.rotate(-.5);
    c.fillStyle = "rgba(170,225,210,.75)"; c.beginPath(); c.ellipse(0, 0, s * .45, s * .2, 0, 0, 6.283); c.fill();
    c.fillRect(s * .38, -s * .08, s * .2, s * .16);
    c.fillStyle = "#8a6038"; c.fillRect(s * .55, -s * .07, s * .1, s * .14);
    c.fillStyle = "#f6ecd2"; c.fillRect(-s * .25, -s * .08, s * .45, s * .16);
    c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(-s * .35, -s * .15, s * .5, s * .04);
    c.restore();
  } },
};
const HEDIYE_SIRA = ["sandik", "kedi", "cicek", "agac", "palmiye", "lamba", "bayrak", "bank", "ev", "degirmen", "kuyu", "sandal"];

// Bölüm sonunda gemilerin bıraktığı hediyeler (bölüm no ve gemi sırasına göre hep aynı)
function hediyeSec(no, i) {
  if (i === 0 && no % 10 === 0) return "degirmen";
  if (i === 0 && no % 5 === 0) return "ev";
  if (i === 0 && no % 7 === 0) return "kuyu";
  let a = (no * 2654435761 + i * 40503 + 977) >>> 0;
  a = Math.imul(a ^ (a >>> 15), 2246822519) >>> 0; a = (a ^ (a >>> 13)) >>> 0;
  const havuz = [["cicek", 4], ["agac", 3], ["kedi", 2], ["sandik", 2.4], ["palmiye", 2], ["lamba", 2], ["bayrak", 1.6], ["bank", 1.6], ["sandal", 1.2]];
  let x = (a / 4294967296) * havuz.reduce((s, h) => s + h[1], 0);
  for (const [ad, w] of havuz) { if ((x -= w) <= 0) return ad; }
  return "cicek";
}
const cesit = (no, k) => (((no * 7919 + k * 104729) >>> 0) % 997) / 997;

// Hediyeyi küçük bir tuvale çizer (kart ve albüm listeleri için)
function hediyeIkon(tur, boy) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5), k = document.createElement("canvas");
  k.width = k.height = Math.round(boy * dpr); k.style.width = k.style.height = boy + "px"; k.className = "hediye-ikon";
  const c = k.getContext("2d"); c.scale(dpr, dpr);
  const h = HEDIYE[tur] || HEDIYE.cicek, s = boy * (h.b ? .62 : .56);
  h.ciz(c, boy / 2 - (tur === "kedi" ? s * .1 : 0), boy * .86, s, 0, () => {}, .2);
  return k;
}

// ---------- ada geometrisi ----------
// n: görünen hediye sayısı (büyüme için kesirli olabilir)
const ADA_GORUNUR = 40;   // ana adada SON 40 hediye görünür (k. hediye k % 40 yuvasına iner); eski hediyeler takımadada (aşama 1: anıtlar arka sırada)
function adaGeo(X, Y, W, H, n) {
  const b = Math.min(1, n / 46);
  const y0 = Y + H * .8, rx = W * (.2 + .2 * b), ry = H * (.24 + .1 * b), cx = X + W * .42;
  return { X, Y, W, H, y0, rx, ry, cx, U: Math.min(H * .14, W * .06) * (1 - .25 * b) };
}
function adaYuzey(g, u) { return g.y0 - g.ry * Math.pow(Math.max(0, 1 - u * u), .65); }
const FENER_U = -.42;
const YILBASI_AGAC_U = FENER_U - .27;   // yılbaşı çamının varsayılan yeri (fenerin solu)
// yılbaşı çamı hediyelerin (yel değirmeni, ev…) üstüne binmesin: ada yuvalarından en az örtüşen yer seçilir (belirlenimci)
function yilbasiAgacYeri(g, liste, bas, n) {
  const agacYari = .85 * g.U / g.rx, yer = [];
  for (let k = bas; k < n; k++) { const h = liste[k], d = h && HEDIYE[h.t]; if (d) yer.push([(adaYuvasi(g, k % ADA_GORUNUR).x - g.cx) / g.rx, (d.b ? .6 : .38) * g.U / g.rx, d.b ? 3 : 1]); }
  let en = YILBASI_AGAC_U, ensk = Infinity;
  for (let u0 = -.86; u0 <= .6; u0 += .04) {
    if (Math.abs(u0 - FENER_U) < .2) continue;   // feneri örtmesin
    let sk = Math.abs(u0 - YILBASI_AGAC_U) * .05;   // eşitlikte varsayılan yere yakın olan
    yer.forEach(([x, gy, w]) => { const ort = agacYari + gy - Math.abs(x - u0); if (ort > 0) sk += ort * w; });   // iri hediye (değirmen, ev) çamı daha çok örter
    if (sk < ensk - 1e-9) { ensk = sk; en = u0; }
  }
  return en;
}
// k. hediyenin yeri: önden arkaya üç sıra, deniz feneri çevresi boş
function adaYuvasi(g, k) {
  const ha = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  let u = ha(k + 1, 2) * 1.76 - .88;
  if (Math.abs(u - FENER_U) < .13) u = FENER_U + (u < FENER_U ? -.14 : .14);
  const v = ha(k + 1, 3);
  const ust = adaYuzey(g, u), x = g.cx + u * g.rx;
  const y = g.y0 - 3 - (g.y0 - ust - 5) * v * .82;
  return { x, y, s: g.U * (1 - v * .3), v };
}
function adaIskele(g) { return { x: g.cx + g.rx * .92 + g.W * .08, y: g.y0 - 2 }; }

// ---------- sahne ----------
const YILDIZ = Array.from({ length: 60 }, (_, i) => ({ x: ((i * 7919) % 1000) / 1000, y: ((i * 104729) % 1000) / 1000 * .62, r: .5 + ((i * 31) % 10) / 10, f: i * 1.7 }));
// o = { liste, n, zaman, gelen: [{x, y, a}], ucan: [{tur, k, p, v, ozel}], kart, fenerAci, ek: {anitlar, altinLamba, yavru, flama, final} (cekim.js) }
function adaCiz(c, X, Y, W, H, o) {
  const p = o.palet || palet(), g = p.g, z = o.zaman || 0;
  // mevsim (gunluk.js gorunumMevsim) ve takılı süsler (susVar): yalnız çizimi değiştirir; azaltılmış harekette parçacık yok
  const mv = typeof gorunumMevsim === "function" ? gorunumMevsim() : null, sus = id => typeof susVar === "function" && susVar(id);
  const az = typeof Cekicilik !== "undefined" && Cekicilik.azHareket ? Cekicilik.azHareket() : false, hareket = !az && !o.kart;
  const kis = !!mv && mv.ad === "kis", yilbasi = !!mv && mv.yilbasi;
  adaMevsim = mv;
  c.save();
  c.beginPath(); c.rect(X, Y, W, H); c.clip();
  // gökyüzü
  const geo = adaGeo(X, Y, W, H, o.n);
  const gk = c.createLinearGradient(0, Y, 0, geo.y0);
  gk.addColorStop(0, rgb(p.gokUst)); gk.addColorStop(1, rgb(p.gokAlt));
  c.fillStyle = gk; c.fillRect(X, Y, W, geo.y0 - Y + 1);
  if (g.gece > .05) YILDIZ.forEach(s => { daire(c, X + s.x * W, Y + s.y * (geo.y0 - Y), s.r * (o.kart ? 2.2 : 1), `rgba(255,252,235,${g.gece * (.45 + Math.sin(z * 1.8 + s.f) * .3)})`); });
  // süs: kuzey ışıkları (azaltılmış harekette sabit) ve kayan yıldız (azaltılmış harekette yok) — yalnız gece
  if (g.gece > .5 && sus("kuzeyIsigi")) kuzeyIsigiCiz(c, X, Y, W, geo.y0 - Y, hareket ? z : 0, (g.gece - .5) * 2);
  if (g.gece > .5 && hareket && sus("kayanYildiz")) kayanYildizCiz(c, X, Y, W, geo.y0 - Y, z, (g.gece - .5) * 2);
  // ilkbahar: gündüz ufukta soluk gökkuşağı
  if (mv && mv.ad === "ilkbahar" && g.gece < .5) gokkusagiCiz(c, X + W * .78, geo.y0, Math.min(W * .22, (geo.y0 - Y) * .8), .32 * (1 - g.gece * 2));
  // güneş ve ay (saate göre yay çizer)
  const sa = g.saat;
  if (g.gece < .9) {
    const u = sinirla((sa - 6) / 13, 0, 1), sx = X + W * (.12 + .76 * u), sy = Y + (geo.y0 - Y) * (.75 - Math.sin(u * Math.PI) * .55);
    const r = Math.max(6, H * .07);
    const hale = c.createRadialGradient(sx, sy, r * .3, sx, sy, r * 3.2);
    hale.addColorStop(0, `rgba(255,236,170,${.7 * (1 - g.gece)})`); hale.addColorStop(1, "rgba(255,236,170,0)");
    c.fillStyle = hale; c.fillRect(sx - r * 3.2, sy - r * 3.2, r * 6.4, r * 6.4);
    daire(c, sx, sy, r, g.sicak > .3 ? `rgba(255,190,120,${1 - g.gece})` : `rgba(255,246,200,${1 - g.gece})`);
  }
  if (g.gece > .1) {
    const u = sinirla(((sa + 24 - 19) % 24) / 11, 0, 1), mx = X + W * (.85 - .7 * u), my = Y + (geo.y0 - Y) * (.62 - Math.sin(u * Math.PI) * .42);
    const r = Math.max(5, H * .055);
    daire(c, mx, my, r * 2.6, `rgba(220,230,255,${.08 * g.gece})`);
    daire(c, mx, my, r, `rgba(250,246,226,${g.gece})`);
    daire(c, mx + r * .45, my - r * .25, r * .88, rgb(p.gokUst, g.gece));
  }
  // bulutlar
  for (let i = 0; i < 4; i++) {
    const bx = X + ((i * 0.29 + z * (.006 + i * .002)) % 1.3 - .15) * W, by = Y + (geo.y0 - Y) * (.18 + (i % 3) * .17), bs = H * (.06 + (i % 2) * .03);
    c.fillStyle = g.gece > .5 ? `rgba(120,135,180,${.25})` : `rgba(255,255,255,${.75 - g.sicak * .2})`;
    c.beginPath(); c.ellipse(bx, by, bs * 2.2, bs * .7, 0, 0, 6.283); c.ellipse(bx + bs * 1.1, by - bs * .4, bs * 1.2, bs * .7, 0, 0, 6.283); c.ellipse(bx - bs * .9, by - bs * .2, bs, bs * .55, 0, 0, 6.283); c.fill();
  }
  // deniz (kış: %12 gri-mavi karışım)
  const dz = c.createLinearGradient(0, geo.y0, 0, Y + H);
  dz.addColorStop(0, rgb(kis ? renkKarisim(p.deniz, [150, 172, 196], .12) : p.deniz)); dz.addColorStop(1, rgb(kis ? renkKarisim(p.denizAlt, [150, 172, 196], .12) : p.denizAlt));
  c.fillStyle = dz; c.fillRect(X, geo.y0, W, Y + H - geo.y0);
  c.strokeStyle = `rgba(255,255,255,${.18 - g.gece * .08})`; c.lineWidth = Math.max(1, H * .008);
  for (let i = 0; i < 9; i++) {
    const yy = geo.y0 + 4 + ((i * 37) % 100) / 100 * (Y + H - geo.y0 - 6), xx = X + (((i * 53) % 100) / 100 * 1.2 + z * .01 * (1 + i % 3)) % 1.2 * W - W * .1, l = W * (.04 + (i % 3) * .02);
    c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + l, yy); c.stroke();
  }
  // ada: kumsal + çimen
  const yol = (rx, ry, dy) => {
    c.beginPath(); c.moveTo(geo.cx - rx, geo.y0 + dy);
    for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; c.lineTo(geo.cx + u * rx, geo.y0 + dy - ry * Math.pow(Math.max(0, 1 - u * u), .65)); }
    c.closePath();
  };
  c.fillStyle = "#e7cf98"; yol(geo.rx * 1.1, geo.ry * .9, 3); c.fill();
  const cim = c.createLinearGradient(0, geo.y0 - geo.ry, 0, geo.y0);
  const bahar = !!mv && mv.ad === "ilkbahar";
  cim.addColorStop(0, bahar ? "#8fd16a" : "#73b957"); cim.addColorStop(1, bahar ? "#5fb04e" : "#4f9a45");
  c.fillStyle = cim; yol(geo.rx, geo.ry, -2); c.fill();
  // kış: çimenin üstünde düzensiz kenarlı kar örtüsü (alt kenarı tırtıklı, çimen altta görünür)
  if (kis) {
    const rx = geo.rx * .985, ry = geo.ry * .97, karUst = u => geo.y0 - 3 - ry * Math.pow(Math.max(0, 1 - u * u), .65);
    c.fillStyle = "#f4f8fc"; c.beginPath();
    for (let i = 0; i <= 32; i++) { const u = -1 + i / 16; c.lineTo(geo.cx + u * rx, karUst(u)); }
    for (let i = 32; i >= 0; i--) {
      const u = -1 + i / 16, tir = (i % 2 ? .5 : 1) * geo.ry * .07;
      c.lineTo(geo.cx + u * rx, Math.min(geo.y0 - 2, karUst(u) + geo.ry * .34 + tir + Math.sin(i * 1.7) * geo.ry * .05));
    }
    c.closePath(); c.fill();
    c.fillStyle = "rgba(170,200,230,.35)"; c.beginPath();   // kar örtüsünde hafif mavi gölge
    for (let i = 0; i <= 16; i++) { const u = .1 + i / 18; c.lineTo(geo.cx + u * rx, karUst(u) + geo.ry * .06); }
    for (let i = 16; i >= 0; i--) { const u = .1 + i / 18; c.lineTo(geo.cx + u * rx, karUst(u) + geo.ry * .2); }
    c.closePath(); c.fill();
  }
  c.strokeStyle = `rgba(255,255,255,${.55 + Math.sin(z * 2) * .15})`; c.lineWidth = Math.max(1.2, H * .012);
  c.beginPath(); c.moveTo(geo.cx - geo.rx * 1.12, geo.y0 + 3); c.lineTo(geo.cx + geo.rx * 1.12, geo.y0 + 3); c.stroke();
  // yaz: kumsalda şemsiye
  if (mv && mv.ad === "yaz") yazSemsiye(c, geo.cx - geo.rx * 1.02, geo.y0 + 2, geo.U * 1.1);
  // süs: çiçekli ada yolu (fener kapısından iskeleye kıvrılan patika)
  if (sus("cicekYol")) cicekYolCiz(c, geo, z);
  // iskele
  const isk = adaIskele(geo), ix0 = geo.cx + geo.rx * .8;
  c.fillStyle = "#6b4a2e";
  for (let x = ix0 + 6; x < isk.x + H * .05; x += Math.max(8, H * .07)) c.fillRect(x, geo.y0 - 2, Math.max(2, H * .015), H * .07);
  c.fillStyle = "#9a6b42"; c.fillRect(ix0, geo.y0 - 4, isk.x - ix0 + H * .06, Math.max(3, H * .025));
  if (kis) {   // iskele tahtasında ince kar çizgisi ve kenarında buz sarkıtları
    c.fillStyle = "#f4f8fc"; c.fillRect(ix0, geo.y0 - 4 - Math.max(1.5, H * .01), isk.x - ix0 + H * .06, Math.max(1.5, H * .01));
    c.fillStyle = "rgba(220,240,255,.92)";
    for (let x = ix0 + 4, i = 0; x < isk.x + H * .05; x += Math.max(6, H * .045), i++) {
      const L = H * (.025 + (i % 3) * .012), y = geo.y0 - 4 + Math.max(3, H * .025);
      c.beginPath(); c.moveTo(x - 1.6, y); c.lineTo(x + 1.6, y); c.lineTo(x, y + L); c.fill();
    }
  }

  // deniz feneri (yan görünüş)
  const isiklar = [];
  const ip = (x, y, r, renk) => isiklar.push([x, y, r, renk]);
  const fx = geo.cx + FENER_U * geo.rx, fy = adaYuzey(geo, FENER_U) + 3, fh = Math.min(H * .52, (fy - Y - H * .04) / 1.28), alt = fh * .14, ust = fh * .095;
  c.fillStyle = "#f6f1e7"; c.beginPath(); c.moveTo(fx - alt, fy); c.lineTo(fx - ust, fy - fh); c.lineTo(fx + ust, fy - fh); c.lineTo(fx + alt, fy); c.fill();
  c.fillStyle = sus("seritMavi") ? "#2a6fdb" : "#d1403a";   // süs: mavi şeritli fener
  for (let i = 0; i < 3; i++) {
    const a = .18 + i * .27, b2 = a + .12, wa = alt + (ust - alt) * a, wb = alt + (ust - alt) * b2;
    c.beginPath(); c.moveTo(fx - wa, fy - fh * a); c.lineTo(fx - wb, fy - fh * b2); c.lineTo(fx + wb, fy - fh * b2); c.lineTo(fx + wa, fy - fh * a); c.fill();
  }
  c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.moveTo(fx + alt * .2, fy); c.lineTo(fx + ust * .2, fy - fh); c.lineTo(fx + ust, fy - fh); c.lineTo(fx + alt, fy); c.fill();
  c.fillStyle = "#5a4636"; c.fillRect(fx - alt * .22, fy - fh * .1, alt * .44, fh * .1);
  c.fillStyle = "#2f3340"; c.fillRect(fx - ust * 1.5, fy - fh - fh * .03, ust * 3, fh * .035);
  const ly = fy - fh - fh * .1;
  c.fillStyle = "#ffe9a8"; c.fillRect(fx - ust * .95, ly - fh * .045, ust * 1.9, fh * .1);
  c.fillStyle = sus("kubbeYesil") ? "#3d8b5a" : "#d1403a";   // süs: yeşil fener kubbesi (Meltem'in rengi)
  c.beginPath(); c.moveTo(fx - ust * 1.25, ly - fh * .045); c.lineTo(fx, ly - fh * .15); c.lineTo(fx + ust * 1.25, ly - fh * .045); c.fill();
  daire(c, fx, ly - fh * .155, fh * .015, "#2f3340");
  if (kis) {   // kubbe ve galeride ince kar çizgisi
    c.strokeStyle = "#f4f8fc"; c.lineWidth = Math.max(1.2, fh * .018); c.lineCap = "round";
    c.beginPath(); c.moveTo(fx - ust * 1.05, ly - fh * .06); c.lineTo(fx, ly - fh * .145); c.lineTo(fx + ust * 1.05, ly - fh * .06); c.stroke();
    c.fillStyle = "#f4f8fc"; c.fillRect(fx - ust * 1.5, fy - fh - fh * .03 - Math.max(1, fh * .012), ust * 3, Math.max(1, fh * .012));
  }
  // yılbaşı: galeride renkli ampul dizisi (sırayla yanıp söner; azaltılmış harekette sabit) — ızgarada değil, adada
  if (yilbasi) {
    const RK = [[255, 90, 90], [255, 214, 90], [110, 210, 120], [110, 170, 255], [255, 140, 220]], n = 7, gy = fy - fh - fh * .012;
    c.strokeStyle = "rgba(40,40,50,.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - ust * 1.55, gy - fh * .01);
    c.quadraticCurveTo(fx, gy + fh * .035, fx + ust * 1.55, gy - fh * .01); c.stroke();
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), bx = fx - ust * 1.5 + ust * 3 * u, by = gy - fh * .01 + 4 * u * (1 - u) * fh * .022 + fh * .006;
      const yan = !hareket || ((Math.floor(z * 2.5) + i) % 3 !== 0), rk = RK[i % RK.length];
      daire(c, bx, by, Math.max(1.3, fh * .014), yan ? rgb(rk) : rgb(rk, .35));
      if (yan) ip(bx, by, fh * .07, rk);
    }
  }
  // süs: martı arkadaş — galeriye konar, arada süzülür (azaltılmış harekette konmuş hâlde)
  if (sus("marti")) martiAdaCiz(c, geo, fx, fy - fh - fh * .03, ust, fh, hareket ? z : 0, hareket);

  // bölge anıtları ve set ödülü süsleri (arka sıra; cekim.js)
  if (o.ek && typeof adaEkCiz === "function") adaEkCiz(c, geo, o.ek, z, ip, "arka");
  if (yilbasi) { const l0 = o.liste || [], n0 = Math.min(Math.floor(o.n), l0.length); yilbasiCamCiz(c, geo, z, ip, hareket, yilbasiAgacYeri(geo, l0, Math.max(0, n0 - ADA_GORUNUR), n0)); }   // yılbaşı çamı (üç üçgen + tepede yıldız; dini simge yok)
  // hediyeler (arkadan öne): son ADA_GORUNUR hediye, k. hediye k % ADA_GORUNUR yuvasında (renk çeşidi gerçek sıradan)
  const liste = o.liste || [], n = Math.min(Math.floor(o.n), liste.length), bas = Math.max(0, n - ADA_GORUNUR);
  const cizilecek = [];
  for (let k = bas; k < n; k++) cizilecek.push([k, adaYuvasi(geo, k % ADA_GORUNUR)]);
  cizilecek.sort((a, b) => a[1].y - b[1].y);
  cizilecek.forEach(([k, y]) => {
    const h = liste[k], d = HEDIYE[h.t]; if (!d) return;
    const s = y.s * (d.b ? 1.55 : 1);
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(y.x, y.y, s * .45, s * .08, 0, 0, 6.283); c.fill();
    d.ciz(c, y.x, y.y, s, z, ip, cesit(h.no, k), h.oz);
  });
  if (o.ek && typeof adaEkCiz === "function") adaEkCiz(c, geo, o.ek, z, ip, "on");
  // süs: iskele fener dizisi (5 kandil) · yılbaşı: iskele ucunda kandil
  if (sus("iskeleFener")) iskeleKandil(c, geo, z, ip, 5, hareket);
  else if (yilbasi) iskeleKandil(c, geo, z, ip, 1, hareket);
  // süs: Fitil'in fuları / kaptan şapkası — Fitil fenerin dibinde oturur
  const fitilSus = { fular: sus("fular"), sapka: sus("kaptanSapka") };
  if (typeof fitilSahneCiz === "function") fitilSahneCiz(c, geo, o, z, hareket, fitilSus);   // Fitil: karakter.js (iskelede bekler; süsleri takar)
  else if (fitilSus.fular || fitilSus.sapka) { const u = FENER_U + .12, s = geo.U * .9; fitilCiz(c, geo.cx + u * geo.rx, adaYuzey(geo, u) + s * .35, s, z, fitilSus); }
  // limana gelen gemiler
  (o.gelen || []).forEach(gm => gemiYan(c, gm.x, gm.y, H * .1, gm.a, z));
  // mevsim canlıları (yalnız ada şeridinde; azaltılmış harekette yok): kırlangıç · yunus · göçmen kuşlar ve yaprak
  if (mv && hareket) mevsimCanli(c, geo, X, Y, W, H, z, mv.ad, g.gece);
  // uçan hediyeler: iskeleden yuvaya yay çizerek
  (o.ucan || []).forEach(u => {
    const d = HEDIYE[u.tur]; if (!d) return;
    const hed = adaYuvasi(geo, u.k % ADA_GORUNUR), p2 = yumusak(sinirla(u.p, 0, 1));
    const x = isk.x + (hed.x - isk.x) * p2, y = isk.y + (hed.y - isk.y) * p2 - Math.sin(p2 * Math.PI) * H * .3;
    const s = hed.s * (d.b ? 1.55 : 1) * (.6 + .4 * p2);
    c.globalAlpha = sinirla(u.p * 4, 0, 1);
    d.ciz(c, x, y, s, z, () => {}, u.v, u.oz);
    c.globalAlpha = 1;
    if (u.p > .02) daire(c, x, y - s * .5, s * .7, `rgba(255,240,170,${.25 * (1 - p2)})`);
  });

  // gece: sahneyi karart, sonra ışıkları yak
  if (g.gece > .02) {
    c.globalCompositeOperation = "multiply";
    // gökyüzünde çizgi kalmasın diye karartma yukarı doğru yumuşakça söner
    const kr = `${Math.round(90 - 40 * g.gece)},${Math.round(100 - 40 * g.gece)},${Math.round(160 - 20 * g.gece)}`, ka = .65 * g.gece;
    const k0 = Math.max(Y, geo.y0 - geo.ry * 2.6), k1 = geo.y0 - geo.ry * 1.1;
    const kg = c.createLinearGradient(0, k0, 0, k1);
    kg.addColorStop(0, `rgba(${kr},0)`); kg.addColorStop(1, `rgba(${kr},${ka})`);
    c.fillStyle = kg; c.fillRect(X, k0, W, Y + H - k0);
    c.globalCompositeOperation = "source-over";
  }
  // kış: ada şeridinde kar yağışı (40 tane, yavaş ve salınımlı; ızgaranın üstüne yağmaz — çizim bu şeride kırpılı;
  // azaltılmış harekette yok; paylaşım resminde sabit taneler)
  if (kis && (hareket || o.kart)) karYagisi(c, X, Y, W, H, z, o.kart ? 26 : 40);
  c.globalCompositeOperation = "lighter";
  // yılbaşı gecesi (31 Aralık 18:00'den sonra): sessiz, yumuşak havai fişek (azaltılmış harekette yok)
  if (mv && mv.fisek && hareket && g.gece > .3) havaiFisek(c, X, Y, W, geo.y0 - Y, z, g.gece);
  const isikGuc = .25 + .75 * g.gece;
  isiklar.forEach(([x, y, r, renk]) => {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgb(renk, .55 * isikGuc)); gr.addColorStop(1, rgb(renk, 0));
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
  });
  // fener ışığı: dönen iki huzme (gece belirgin)
  const aci = (o.fenerAci != null ? o.fenerAci : z * .9);
  const L = W * .75, guc = .12 + .55 * g.gece;
  [0, Math.PI].forEach(ek => {
    const cs = Math.cos(aci + ek), uz = L * cs;
    if (Math.abs(cs) < .05) return;
    const yay = H * .07 * (1 + (1 - Math.abs(cs)) * 1.5);
    const gr = c.createLinearGradient(fx, ly, fx + uz, ly);
    gr.addColorStop(0, `rgba(255,236,170,${guc * Math.abs(cs)})`); gr.addColorStop(1, "rgba(255,236,170,0)");
    c.fillStyle = gr; c.beginPath(); c.moveTo(fx, ly - fh * .02); c.lineTo(fx + uz, ly - yay); c.lineTo(fx + uz, ly + yay); c.lineTo(fx, ly + fh * .02); c.fill();
  });
  const parla = Math.max(0, Math.sin(aci)) ** 8;
  const lr = fh * (.12 + parla * .35);
  const lg = c.createRadialGradient(fx, ly, 0, fx, ly, lr);
  lg.addColorStop(0, `rgba(255,240,190,${.5 + .5 * g.gece})`); lg.addColorStop(1, "rgba(255,240,190,0)");
  c.fillStyle = lg; c.fillRect(fx - lr, ly - lr, lr * 2, lr * 2);
  // gece denizde fener yansıması
  if (g.gece > .2) {
    const yg = c.createLinearGradient(0, geo.y0, 0, Y + H);
    yg.addColorStop(0, `rgba(255,220,150,${.18 * g.gece})`); yg.addColorStop(1, "rgba(255,220,150,0)");
    c.fillStyle = yg; c.fillRect(fx - H * .05, geo.y0, H * .1, Y + H - geo.y0);
  }
  c.globalCompositeOperation = "source-over";
  c.restore();
  adaMevsim = null;
  return geo;
}

// ---------- mevsim ve süs çizimleri (aşama 2) ----------
const renkKarisim = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
// kar yağışı: tohumlu taneler, zamana göre yavaş düşer ve salınır
function karYagisi(c, X, Y, W, H, z, n) {
  for (let i = 0; i < n; i++) {
    const h1 = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 1000) / 1000, hiz = .045 + h2 * .05, r = Math.max(1, H * (.007 + h1 * .009));
    const y = Y + (((h2 + z * hiz) % 1) + 1) % 1 * (H + 8) - 4, x = X + (((h1 + Math.sin(z * .7 + i) * .012) % 1) + 1) % 1 * W;
    daire(c, x, y, r, `rgba(255,255,255,${.7 + h1 * .3})`);
  }
}
// süs: kuzey ışıkları — iki yarı saydam yeşil-mor şerit (Bezier), yavaşça dalgalanır
function kuzeyIsigiCiz(c, X, Y, W, Hg, z, guc) {
  c.save(); c.globalCompositeOperation = "lighter";
  [[.22, [90, 255, 170], .3], [.36, [170, 110, 255], .22]].forEach(([yy, rk, al], j) => {
    const y0 = Y + Hg * yy, d = Math.sin(z * .35 + j * 2) * Hg * .08, k = Hg * .2;
    const gr = c.createLinearGradient(0, y0 - k, 0, y0 + k);
    gr.addColorStop(0, rgb(rk, 0)); gr.addColorStop(.5, rgb(rk, al * guc)); gr.addColorStop(1, rgb(rk, 0));
    c.fillStyle = gr; c.beginPath();
    c.moveTo(X, y0 - k * .3 + d);
    c.bezierCurveTo(X + W * .3, y0 - k * 1.2 - d, X + W * .6, y0 + k * .6 + d, X + W, y0 - k * .4 - d);
    c.lineTo(X + W, y0 + k * .5 - d);
    c.bezierCurveTo(X + W * .6, y0 + k * 1.4 + d, X + W * .3, y0 - k * .2 - d, X, y0 + k * .6 + d);
    c.closePath(); c.fill();
  });
  c.restore();
}
// süs: kayan yıldız — 26 saniyede bir, 1,1 saniyelik kısa ışık çizgisi
function kayanYildizCiz(c, X, Y, W, Hg, z, guc) {
  const D = 26, n = Math.floor(z / D), u = (z - n * D) / 1.1;
  if (u > 1) return;
  const h = ((n * 7919) % 1000) / 1000, x0 = X + W * (.15 + h * .6), y0 = Y + Hg * (.08 + h * .25), L = W * .18;
  const x = x0 + L * u, y = y0 + L * .35 * u, a = Math.sin(u * Math.PI) * guc;
  const gr = c.createLinearGradient(x - L * .4, y - L * .14, x, y);
  gr.addColorStop(0, "rgba(255,255,240,0)"); gr.addColorStop(1, `rgba(255,255,240,${a})`);
  c.strokeStyle = gr; c.lineWidth = Math.max(1.2, Hg * .012); c.lineCap = "round";
  c.beginPath(); c.moveTo(x - L * .4, y - L * .14); c.lineTo(x, y); c.stroke();
  daire(c, x, y, Math.max(1.2, Hg * .012), `rgba(255,255,240,${a})`);
}
function gokkusagiCiz(c, x, y, R, al) {
  if (al <= .01) return;
  c.save(); c.lineWidth = Math.max(1.5, R * .06);
  ["#ff6b6b", "#ffb347", "#ffe66d", "#7bd88f", "#6ab7ff", "#a78bfa"].forEach((r, i) => {
    c.strokeStyle = r; c.globalAlpha = al; c.beginPath(); c.arc(x, y, R - i * R * .06, Math.PI, Math.PI * 2); c.stroke();
  });
  c.restore();
}
function yazSemsiye(c, x, y, s) {
  cizgi(c, Math.max(1, s * .06), "#7a5a3a", x, y, x + s * .08, y - s * .95);
  c.save(); c.translate(x + s * .08, y - s * .95); c.rotate(-.12);
  ["#ff6b6b", "#fff4de", "#ff6b6b", "#fff4de"].forEach((r, i) => {
    c.fillStyle = r; c.beginPath(); c.moveTo(0, 0); c.arc(0, s * .05, s * .5, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.closePath(); c.fill();
  });
  c.restore();
}
// süs: çiçekli yol — fener kapısından iskeleye kıvrılan kum patika, iki yanında küçük çiçekler
function cicekYolCiz(c, geo, z) {
  const u0 = FENER_U + .02, u1 = .86, nokta = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14, u = u0 + (u1 - u0) * k, ust = adaYuzey(geo, u);
    nokta.push([geo.cx + u * geo.rx, ust + (geo.y0 - ust) * (.2 + .55 * Math.sin(k * Math.PI) * .8 + k * .25) - 2]);
  }
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "#d8bc84"; c.lineWidth = Math.max(2.5, geo.U * .3);
  c.beginPath(); nokta.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  c.strokeStyle = "#ead3a2"; c.lineWidth = Math.max(1.2, geo.U * .14); c.stroke();
  c.restore();
  const R = ["#ff6f91", "#ffd166", "#c77dff", "#ffffff"];
  nokta.forEach(([x, y], i) => {
    if (i === 0 || i === nokta.length - 1) return;
    [-1, 1].forEach((yon, j) => {
      const fx = x + (i % 2 ? 2 : -2), fy = y + yon * geo.U * .26, r = Math.max(1.1, geo.U * .07);
      for (let k = 0; k < 5; k++) { const a = k * 1.2566 + z * 0; daire(c, fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * .8, R[(i + j) % R.length]); }
      daire(c, fx, fy, r * .7, "#ffe066");
    });
  });
}
// süs: iskele kandilleri (n = 5) · yılbaşı: iskele ucunda tek kandil (n = 1)
function iskeleKandil(c, geo, z, ip, n, hareket) {
  const isk = adaIskele(geo), ix0 = geo.cx + geo.rx * .8, s = geo.U * .95;
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? isk.x + geo.H * .045 : ix0 + 6 + (isk.x + geo.H * .04 - ix0 - 6) * (i / (n - 1)), y = geo.y0 - 4;
    cizgi(c, Math.max(1, s * .07), "#4a3424", x, y, x, y - s * .9);
    c.fillStyle = "#2f3340"; c.fillRect(x - s * .13, y - s * 1.12, s * .26, s * .05);
    const tit = hareket ? .85 + .15 * Math.sin(z * 5 + i * 1.7) : 1;
    c.fillStyle = `rgba(255,${Math.round(214 * tit)},120,1)`; c.fillRect(x - s * .1, y - s * 1.07, s * .2, s * .17);
    poli4(c, "#2f3340", x - s * .14, y - s * 1.07, x, y - s * 1.2, x + s * .14, y - s * 1.07);
    ip(x, y - s * .98, s * (n > 1 ? .75 : 1.2), [255, 210, 120]);   // dizide ışıklar üst üste binip iskeleyi örtmesin
  }
}
function poli4(c, renk, ...p) { c.fillStyle = renk; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
// martı: kanat (0 konmuş, 1 açık), yön (1 sağa)
function martiCiz(c, x, y, s, kanat, yon) {
  c.save(); c.translate(x, y); c.scale(yon || 1, 1);
  if (kanat > 0) {   // uçan: iki kavisli kanat
    const a = kanat;
    c.strokeStyle = "#f4f4f4"; c.lineWidth = Math.max(1.2, s * .14); c.lineCap = "round";
    c.beginPath(); c.moveTo(-s * .7, -s * .2 * a); c.quadraticCurveTo(-s * .35, -s * .45 * a, 0, 0); c.quadraticCurveTo(s * .35, -s * .45 * a, s * .7, -s * .2 * a); c.stroke();
    c.strokeStyle = "#8a96a6"; c.lineWidth = Math.max(.8, s * .06);
    c.beginPath(); c.moveTo(-s * .7, -s * .2 * a); c.lineTo(-s * .55, -s * .28 * a); c.moveTo(s * .7, -s * .2 * a); c.lineTo(s * .55, -s * .28 * a); c.stroke();
    daire(c, s * .05, s * .02, s * .1, "#ffffff");
  } else {           // konmuş: gövde, gri kanat, sarı gaga
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, -s * .28, s * .32, s * .2, -.15, 0, 6.283); c.fill();
    c.fillStyle = "#9aa6b6"; c.beginPath(); c.ellipse(-s * .08, -s * .3, s * .22, s * .1, -.25, 0, 6.283); c.fill();
    daire(c, s * .26, -s * .48, s * .13, "#ffffff");
    poli4(c, "#f2b134", s * .37, -s * .5, s * .52, -s * .46, s * .37, -s * .43);
    daire(c, s * .29, -s * .51, s * .03, "#1d2430");
    cizgi(c, Math.max(.8, s * .05), "#f2b134", -s * .04, -s * .1, -s * .04, 0); cizgi(c, Math.max(.8, s * .05), "#f2b134", s * .08, -s * .1, s * .08, 0);
  }
  c.restore();
}
// martı arkadaş: 30 sn döngü — 18 sn konmuş, sonra üç yoldan birinde süzülüp geri döner
function martiAdaCiz(c, geo, fx, galeriY, ust, fh, z, hareket) {
  const s = Math.max(7, fh * .12), konX = fx + ust * 1.05, konY = galeriY;
  const D = 30, n = Math.floor(z / D), u = (z - n * D - 18) / 12;
  if (!hareket || u <= 0 || u >= 1) { martiCiz(c, konX, konY, s, 0, 1); return; }
  const yolNo = n % 3, R = [geo.W * .28, geo.W * .2, geo.W * .34][yolNo], yuk = [.5, .75, .35][yolNo] * (galeriY - geo.Y);
  const a = u * Math.PI * 2, x = konX + Math.sin(a) * R, y = konY - Math.sin(u * Math.PI) * yuk + Math.sin(a * 2) * fh * .05;
  martiCiz(c, x, y, s * 1.1, .35 + .65 * Math.abs(Math.sin(z * 6)), Math.cos(a) >= 0 ? 1 : -1);
}
// yılbaşı çamı: fenerin solunda, arka sırada
function yilbasiCamCiz(c, geo, z, ip, hareket, uAgac) {
  const u = uAgac == null ? YILBASI_AGAC_U : uAgac, x = geo.cx + u * geo.rx, y = adaYuzey(geo, u) + geo.U * .5, s = geo.U * 1.7;
  c.fillStyle = "#6b4426"; c.fillRect(x - s * .06, y - s * .22, s * .12, s * .22);
  [[.95, .5], [.7, .4], [.47, .3]].forEach(([yy, w], i) => poli4(c, ["#1f6b3a", "#25804a", "#2c9455"][i], x - s * w, y - s * (yy - .62), x, y - s * (yy + .02), x + s * w, y - s * (yy - .62)));
  [[-.22, -.42, [255, 90, 90]], [.2, -.5, [255, 214, 90]], [-.08, -.72, [110, 170, 255]], [.13, -.85, [255, 140, 220]], [-.28, -.18, [110, 210, 120]], [.3, -.2, [255, 214, 90]]].forEach(([dx, dy, rk], i) => {
    const yan = !hareket || ((Math.floor(z * 2) + i) % 4 !== 0);
    daire(c, x + dx * s, y + dy * s, Math.max(1.2, s * .045), yan ? rgb(rk) : rgb(rk, .4));
  });
  yildizBes(c, x, y - s * 1.0, s * .12, "#ffd84d");
  ip(x, y - s * 1.0, s * .9, [255, 220, 120]);
  if (adaMevsim && adaMevsim.ad === "kis") [[.5, .95], [.37, .7], [.25, .47]].forEach(([w, yy]) => {
    c.fillStyle = "rgba(246,250,254,.9)"; c.beginPath(); c.ellipse(x, y - s * (yy - .05), s * w * .7, s * .05, 0, Math.PI, 0); c.fill();
  });
}
function yildizBes(c, x, y, R, renk) {
  c.fillStyle = renk; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.closePath(); c.fill();
}
// Fitil (tekir kedi, altın çıngırak) — süslerle: kırmızı-beyaz denizci fuları, lacivert kaptan şapkası + altın çapa
function fitilCiz(c, x, y, s, z, d) {
  HEDIYE.kedi.ciz(c, x, y, s, z, () => {}, .1);
  c.strokeStyle = "rgba(140,70,20,.6)"; c.lineWidth = Math.max(1, s * .05); c.lineCap = "round";
  [[-.14, -.42], [0, -.44], [.13, -.4]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + dx * s, y + dy * s); c.lineTo(x + dx * s + s * .04, y + (dy + .16) * s); c.stroke(); });
  if (d && d.fular) {
    poli4(c, "#d93a3a", x - s * .25, y - s * .52, x + s * .16, y - s * .52, x - s * .05, y - s * .24);
    [[-.12, -.47], [.03, -.47], [-.05, -.36]].forEach(([dx, dy]) => daire(c, x + dx * s, y + dy * s, s * .028, "#ffffff"));
    daire(c, x - s * .05, y - s * .52, s * .06, "#b82c2c");
  } else { daire(c, x - s * .05, y - s * .47, s * .075, "#ffd36e"); daire(c, x - s * .05, y - s * .45, s * .022, "#7a5a1c"); }
  if (d && d.sapka) {
    const hx = x - s * .05, hy = y - s * .82;
    c.fillStyle = "#1f2f57"; c.beginPath(); c.ellipse(hx, hy, s * .29, s * .055, 0, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(hx - s * .2, hy); c.lineTo(hx - s * .17, hy - s * .17); c.quadraticCurveTo(hx, hy - s * .25, hx + s * .17, hy - s * .17); c.lineTo(hx + s * .2, hy); c.closePath(); c.fill();
    c.fillStyle = "#f4f1ea"; c.fillRect(hx - s * .19, hy - s * .06, s * .38, s * .045);
    c.strokeStyle = "#ffd36e"; c.lineWidth = Math.max(.8, s * .03);
    c.beginPath(); c.moveTo(hx, hy - s * .19); c.lineTo(hx, hy - s * .09); c.moveTo(hx - s * .045, hy - s * .16); c.lineTo(hx + s * .045, hy - s * .16); c.stroke();
    c.beginPath(); c.arc(hx, hy - s * .12, s * .045, .2, Math.PI - .2); c.stroke();
  }
}
// mevsim canlıları: ilkbahar kırlangıçları · yaz yunusu · sonbahar V biçiminde göçmen kuşlar ve uçuşan yapraklar
function mevsimCanli(c, geo, X, Y, W, H, z, ad, gece) {
  const gokH = geo.y0 - Y;
  if (ad === "ilkbahar" && gece < .7) {
    for (let i = 0; i < 3; i++) {
      const u = ((z * (.035 + i * .01) + i * .37) % 1.3) - .15, x = X + W * u, y = Y + gokH * (.25 + .12 * i) + Math.sin(z * 2 + i * 2) * gokH * .06, s = Math.max(4, H * .035);
      c.strokeStyle = "#2b2f3a"; c.lineWidth = Math.max(1, s * .22); c.lineCap = "round";
      const k = Math.sin(z * 9 + i) * s * .35;
      c.beginPath(); c.moveTo(x - s, y - k); c.quadraticCurveTo(x - s * .4, y - s * .1, x, y); c.quadraticCurveTo(x + s * .4, y - s * .1, x + s, y - k); c.stroke();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * .5, y + s * .35); c.moveTo(x, y); c.lineTo(x - s * .2, y + s * .45); c.stroke();
    }
  } else if (ad === "yaz") {
    const D = 14, n = Math.floor(z / D), u = (z - n * D) / 1.6;
    if (u > 0 && u < 1) {
      const h = ((n * 7919) % 1000) / 1000, x0 = X + W * (.55 + h * .35), y0 = geo.y0 + (Y + H - geo.y0) * .55, R = H * .12, a = Math.PI * (1 - u);
      const x = x0 + Math.cos(a) * R, y = y0 - Math.sin(a) * R * 1.1, don = -a + Math.PI / 2, s = H * .07;
      c.save(); c.translate(x, y); c.rotate(don);
      c.fillStyle = "#6f8fae"; c.beginPath(); c.ellipse(0, 0, s, s * .32, 0, 0, 6.283); c.fill();
      poli4(c, "#6f8fae", -s * .1, -s * .28, s * .15, -s * .62, s * .3, -s * .2);
      poli4(c, "#6f8fae", -s * .95, 0, -s * 1.25, -s * .28, -s * 1.2, s * .25);
      c.fillStyle = "#dfe8f2"; c.beginPath(); c.ellipse(s * .1, s * .12, s * .6, s * .14, 0, 0, Math.PI); c.fill();
      daire(c, s * .62, -s * .06, s * .05, "#1d2430");
      c.restore();
      if (u < .12 || u > .88) daire(c, x, y0 + 2, H * .03, "rgba(255,255,255,.6)");
    }
  } else if (ad === "sonbahar") {
    if (gece < .7) {
      const u = ((z * .025) % 1.4) - .2, x = X + W * u, y = Y + gokH * .22, s = Math.max(3.5, H * .03);
      c.strokeStyle = "#2b2f3a"; c.lineWidth = Math.max(1, s * .25); c.lineCap = "round";
      [[0, 0], [-1, -1], [-1, 1], [-2, -2], [-2, 2]].forEach(([dx, dy], i) => {
        const bx = x + dx * s * 2.2, by = y + dy * s * 1.4, k = Math.sin(z * 7 + i) * s * .4;
        c.beginPath(); c.moveTo(bx - s, by - k); c.quadraticCurveTo(bx - s * .3, by, bx, by + s * .1); c.quadraticCurveTo(bx + s * .3, by, bx + s, by - k); c.stroke();
      });
    }
    for (let i = 0; i < 8; i++) {
      const h1 = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 1000) / 1000;
      const y = Y + (((h2 + z * (.05 + h1 * .03)) % 1) + 1) % 1 * H, x = X + (((h1 - z * .02 + Math.sin(z + i) * .02) % 1) + 1) % 1 * W, s = Math.max(2.5, H * .02);
      c.save(); c.translate(x, y); c.rotate(z * 2 + i);
      c.fillStyle = ["#d9822b", "#c8552d", "#e0a33a"][i % 3]; c.beginPath(); c.ellipse(0, 0, s, s * .5, 0, 0, 6.283); c.fill();
      c.restore();
    }
  }
}
// yılbaşı gecesi havai fişekleri: sessiz, yumuşak; üç döngüde patlayan halkalar
function havaiFisek(c, X, Y, W, Hg, z, gece) {
  const RK = [[255, 120, 120], [255, 214, 110], [140, 220, 150], [130, 180, 255], [240, 150, 255]];
  for (let j = 0; j < 3; j++) {
    const D = 3.4 + j * .9, n = Math.floor((z + j * 1.3) / D), u = ((z + j * 1.3) - n * D) / 1.8;
    if (u > 1) continue;
    const h = (((n + j * 31) * 7919) % 1000) / 1000, x = X + W * (.12 + h * .76), y = Y + Hg * (.18 + ((n * 53 + j * 17) % 100) / 100 * .3), rk = RK[(n + j) % RK.length];
    const R = Hg * .22 * Math.sqrt(u), a = (1 - u) * gece;
    for (let k = 0; k < 14; k++) { const b = k / 14 * 6.283; daire(c, x + Math.cos(b) * R, y + Math.sin(b) * R + u * u * Hg * .05, Math.max(1, Hg * .012), rgb(rk, a)); }
    daire(c, x, y, Hg * .03 * (1 - u), rgb([255, 250, 230], a));
  }
}

// yan görünüş küçük yelkenli (limana gelen gemiler)
function gemiYan(c, x, y, s, a, z) {
  c.save(); c.globalAlpha = a == null ? 1 : a;
  const sal = Math.sin(z * 3 + x * .05) * s * .04;
  c.translate(x, y + sal);
  c.fillStyle = "#7a3b2e"; c.beginPath(); c.moveTo(-s * .55, -s * .18); c.lineTo(s * .62, -s * .18); c.lineTo(s * .4, s * .08); c.lineTo(-s * .42, s * .08); c.fill();
  c.fillStyle = "#f2e6c9"; c.fillRect(-s * .5, -s * .22, s * 1.08, s * .05);
  cizgi(c, Math.max(1, s * .05), "#4a3424", 0, -s * .2, 0, -s * 1.05);
  c.fillStyle = "#fbf7ee"; c.beginPath(); c.moveTo(s * .04, -s * 1.0); c.quadraticCurveTo(s * .55, -s * .6, s * .45, -s * .26); c.lineTo(s * .04, -s * .26); c.fill();
  c.beginPath(); c.moveTo(-s * .04, -s * .9); c.quadraticCurveTo(-s * .4, -s * .55, -s * .36, -s * .26); c.lineTo(-s * .04, -s * .26); c.fill();
  c.fillStyle = "#e63946"; c.beginPath(); c.moveTo(0, -s * 1.05); c.lineTo(s * .2, -s * .98); c.lineTo(0, -s * .92); c.fill();
  if (adaMevsim && adaMevsim.yilbasi) {   // yılbaşı: direkten pruvaya küçük fener dizisi
    const RK = ["#ff6b6b", "#ffd84d", "#7bd88f", "#6ab7ff"];
    c.strokeStyle = "rgba(60,40,30,.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -s * 1.02); c.lineTo(s * .6, -s * .2); c.stroke();
    for (let i = 0; i < 5; i++) { const u = (i + .5) / 5; daire(c, s * .6 * u, -s * 1.02 + s * .82 * u, Math.max(1, s * .045), RK[i % 4]); }
  }
  c.restore();
}

// ---------- paylaşım kartı (1080×1350) ----------
const KART_FONT = "'Segoe UI', system-ui, 'Noto Sans', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Yu Gothic', 'Malgun Gothic', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";
function sigdirYaz(c, metin, x, y, agirlik, boy, maxW) {
  let b = boy;
  do { c.font = agirlik + " " + b + "px " + KART_FONT; } while (c.measureText(metin).width > maxW && --b > 14);
  c.fillText(metin, x, y);
}
function paylasimKarti(d) {   // d = { liste, ad, no, yildiz }
  const KW = 1080, KH = 1350;
  const k = document.createElement("canvas"); k.width = KW; k.height = KH;
  const c = k.getContext("2d");
  const p = palet();
  c.fillStyle = rgb(p.denizAlt); c.fillRect(0, 0, KW, KH);
  // başlık için gökyüzü payı; ada sahnesi altında kalır (fener yazıyla çakışmasın)
  const UST = 240;
  c.fillStyle = rgb(p.gokUst); c.fillRect(0, 0, KW, UST + 2);
  if (p.g.gece > .05) YILDIZ.forEach(s => daire(c, s.x * KW, s.y * UST * 1.4, s.r * 2.2, `rgba(255,252,235,${p.g.gece * .6})`));
  adaCiz(c, 0, UST, KW, 1080 - UST, { liste: d.liste, n: d.liste.length, zaman: 2.4, kart: true, palet: p, fenerAci: .45, ek: typeof cekimAdaEk === "function" ? cekimAdaEk() : null });
  // üst yazılar (koyu şeritte)
  const ust = c.createLinearGradient(0, 0, 0, 330);
  ust.addColorStop(0, "rgba(8,14,32,.62)"); ust.addColorStop(1, "rgba(8,14,32,0)");
  c.fillStyle = ust; c.fillRect(0, 0, KW, 330);
  c.textAlign = "center"; c.fillStyle = "#fff4d6";
  c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 18;
  sigdirYaz(c, t("ui.baslik"), KW / 2, 118, "800", 92, KW - 100);
  c.fillStyle = "#ffe08a";
  sigdirYaz(c, "“" + (d.ad || t("ek.adsiz")) + "”", KW / 2, 196, "700", 58, KW - 120);
  c.shadowBlur = 0;
  // alt bilgi
  c.fillStyle = "rgba(6,12,28,.78)"; c.fillRect(0, 1080, KW, KH - 1080);
  c.font = "64px " + KART_FONT;   // son bölümün yıldızları
  for (let i = 0; i < 3; i++) { c.fillStyle = i < (d.son || 0) ? "#ffd45e" : "rgba(255,255,255,.22)"; c.fillText("★", KW / 2 + (i - 1) * 80, 1170); }
  c.fillStyle = "#f6ead8";
  sigdirYaz(c, t("ek.kartBolum", { n: d.no, h: d.liste.length, y: d.yildiz }), KW / 2, 1240, "700", 44, KW - 100);
  c.fillStyle = "rgba(246,234,216,.8)";
  sigdirYaz(c, t("ek.kartAlt"), KW / 2, 1305, "600", 36, KW - 100);
  return k;
}
