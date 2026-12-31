"use strict";
// Bukalemun · tuval çizimi (BKCIZ). Durumdan resme: kayıt, dil, DOM bilmez; tuvalde yalnız rakam ve simge çizer (çeviri metni yok).
// Oyun, öğretici ve örnek oynama aynı sahne() işlevini kullanır. yerlesim() saftır (test ve ölçüm okur).
const BKCIZ = (() => {
  const PAL = ["#e5484d", "#f5c518", "#2fb344", "#3b82f6", "#a855f7", "#fb923c"];
  const PAL_KORU = ["#d55e00", "#f0e442", "#009e73", "#0072b2", "#cc79a7", "#e69f00"];
  const SIMGE = ["▲", "●", "■", "◆", "★", "✚"];
  const UST_ORAN = .70, GEC_PAY = 60;
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const mod = (a, n) => ((a % n) + n) % n;
  const renkOf = (i, koru) => (koru ? PAL_KORU : PAL)[i] || "#888";

  function yerlesim(w, h, plan) {
    const cizgiY = h * UST_ORAN, gorus = (plan && plan.gorus) || 60, pxBirim = (h * UST_ORAN) / gorus;
    const d = Math.max(52, Math.min(Math.max(88, Math.min(Math.min(w * .30, h * .26), h * .30 - 12)), h * (1 - UST_ORAN) - 10));   // çark tuvalin altından taşmaz (kısa örnek-oynama tuvali)
    const bh = sinir(h * .13, 48, 84), bw = Math.max(44, bh * .85);
    return { cizgiY, pxBirim, cark: { x: w * .72, y: cizgiY + 6 + d / 2, r: d / 2 },
      bukalemun: { x: w * .34 - bw / 2, y: cizgiY - bh / 2, w: bw, h: bh }, rozetX: w * .07, bayrakX: w * .92 };
  }

  // ---------- desen karoları (renk körü kanalı: her renk kendi desenini taşır) ----------
  const karolar = {};
  function karo(ctx, i, kalin) {
    const ad = i + "|" + (kalin ? 1 : 0);
    if (karolar[ad] !== undefined) return karolar[ad];
    let p = null;
    try {
      const B = 16, c = document.createElement("canvas"); c.width = c.height = B * 2;
      const x = c.getContext("2d"); x.scale(2, 2);
      const mur = "rgba(0,0,0," + (kalin ? .42 : .2) + ")", kl = kalin ? 3 : 2;
      x.strokeStyle = mur; x.fillStyle = mur; x.lineWidth = kl; x.lineCap = "square";
      if (i === 0) { x.beginPath(); for (let k = -B; k <= B * 2; k += 8) { x.moveTo(k, B); x.lineTo(k + B, 0); } x.stroke(); }
      else if (i === 1) { [[4, 4], [12, 12]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, kalin ? 2.6 : 2, 0, 7); x.fill(); }); }
      else if (i === 2) { x.fillRect(0, 0, 8, 8); x.fillRect(8, 8, 8, 8); x.clearRect(1.5, 1.5, 5, 5); x.clearRect(9.5, 9.5, 5, 5); if (kalin) { x.globalAlpha = .5; x.fillRect(1.5, 1.5, 5, 5); x.fillRect(9.5, 9.5, 5, 5); } }
      else if (i === 4) { x.beginPath(); x.moveTo(0, 4); x.lineTo(4, 0); x.lineTo(8, 4); x.lineTo(12, 0); x.lineTo(16, 4); x.moveTo(0, 12); x.lineTo(4, 8); x.lineTo(8, 12); x.lineTo(12, 8); x.lineTo(16, 12); x.stroke(); }
      else if (i === 5) { x.beginPath(); x.arc(8, 8, 4.5, 0, 7); x.stroke(); }
      if (i !== 3) { p = ctx.createPattern(c, "repeat"); if (p && p.setTransform && typeof DOMMatrix !== "undefined") p.setTransform(new DOMMatrix().scale(.5)); }
    } catch (e) { p = null; }
    karolar[ad] = p;
    return p;
  }
  function dolgu(ctx, i, koru, x, y, w, h) {
    ctx.fillStyle = renkOf(i, koru); ctx.fillRect(x, y, w, h);
    const p = karo(ctx, i, koru);
    if (p) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = p; ctx.fillRect(0, 0, w, h); ctx.restore(); }
  }
  function yazi(ctx, s, x, y, px, renk, kenar) {
    ctx.font = "800 " + Math.round(px) + "px system-ui, 'Segoe UI', 'Noto Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (kenar) { ctx.lineWidth = Math.max(2, px * .16); ctx.strokeStyle = kenar; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
    ctx.fillStyle = renk; ctx.fillText(s, x, y);
  }

  // dünya konumu: karar anında şerit sınırı tam karar çizgisindedir
  function konum(plan, t, ipucu) {
    const S = plan.serit, tt = t - GEC_PAY;
    let k = sinir(ipucu || 0, 0, S.length - 1);
    while (k > 0 && S[k].t0 > tt) k--;
    while (k + 1 < S.length && S[k + 1].t0 <= tt) k++;
    const s = S[k];
    return { k, yw: s.y0 + s.boy * sinir((tt - s.t0) / s.sure, -2, 1) };
  }

  function seritCiz(ctx, w, s, i, ust, alt, G, Y) {
    const koru = G.ayar.renkKoru, hgt = alt - ust;
    dolgu(ctx, s.renk, koru, 0, ust, w, hgt);
    ctx.fillStyle = "rgba(0,0,0," + (G.ayar.karsitlik ? .9 : .45) + ")"; ctx.fillRect(0, alt - (G.ayar.karsitlik ? 3 : 1.5), w, G.ayar.karsitlik ? 3 : 1.5);
    if (s.altin) {
      ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; ctx.strokeRect(2.5, ust + 2.5, w - 5, hgt - 5);
      ctx.strokeStyle = "#7a5200"; ctx.lineWidth = 1; ctx.strokeRect(5, ust + 5, w - 10, hgt - 10);
      yazi(ctx, "✦", w - 20, ust + Math.min(18, hgt / 2), 18, "#fff3b0", "#7a5200");
    }
    if (s.ters) yazi(ctx, "↺", w * .5, ust + hgt / 2, Math.min(30, hgt * .62), "#fff", "#111");
    if (s.bitis && G.plan.kip !== "egitim" && G.plan.kip !== "demo") {
      const kb = 8; for (let x = 0, q = 0; x < w; x += kb, q++) { ctx.fillStyle = q % 2 ? "#111" : "#fff"; ctx.fillRect(x, alt - kb, kb, kb); ctx.fillStyle = q % 2 ? "#fff" : "#111"; ctx.fillRect(x, alt - kb * 2, kb, kb); }
      ctx.strokeStyle = "#5b3a1a"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(w * .12, ust + hgt * .5); ctx.quadraticCurveTo(w * .4, ust + hgt * .3, w * .7, ust + hgt * .45); ctx.stroke();
      [[.3, .36], [.48, .33], [.62, .4]].forEach(([a, b]) => { ctx.fillStyle = "#3fa34d"; ctx.beginPath(); ctx.ellipse(w * a, ust + hgt * b - 6, 7, 3.5, -.6, 0, 7); ctx.fill(); });
    }
    if (koru && hgt > 20) yazi(ctx, SIMGE[s.renk], w * .52, ust + hgt / 2, Math.min(20, hgt * .5), "#fff", "#111");
  }
  function rozet(ctx, x, y, r, renk, koru) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); dolgu(ctx, renk, koru, x - r, y - r, r * 2, r * 2); ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, r + 1.8, 0, 7); ctx.stroke();
    if (koru) yazi(ctx, SIMGE[renk], x, y + .5, r * 1.1, "#fff", "#111");
  }

  // bukalemun: üstten görünüş, yukarı yürür. Deri = şimdiki rengin dolgusu + deseni; kenar çizgisi ve gözler hep tam görünür.
  function bukalemunCiz(ctx, b, G, yw) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, koru = G.ayar.renkKoru, az = G.ayar.az, simdi = G.simdi || 0;
    const zp = az ? 1 : sinir((simdi - (G.ziplaT || -1e9)) / 90, 0, 1), olcek = 1 + (zp < 1 ? .16 * Math.sin(Math.PI * zp) : 0);
    const isabetP = sinir((simdi - (G.isabetT || -1e9)) / 160, 0, 1), iskaP = sinir((simdi - (G.iskaT || -1e9)) / 220, 0, 1);
    const adimF = az ? 0 : Math.sin(yw * .9), W = b.w, H = b.h;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(olcek, olcek);
    const govde = () => {
      ctx.beginPath();
      ctx.ellipse(0, H * .05, W * .30, H * .30, 0, 0, 7);
      ctx.moveTo(W * .2, -H * .30); ctx.ellipse(0, -H * .30, W * .2, H * .17, 0, 0, 7);
    };
    // kuyruk + bacaklar (kenar rengi)
    ctx.strokeStyle = "#0b1d10"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(5, W * .13);
    ctx.beginPath(); ctx.moveTo(0, H * .3); ctx.quadraticCurveTo(W * .05, H * .48, W * .16, H * .44); ctx.quadraticCurveTo(W * .26, H * .38, W * .16, H * .34); ctx.stroke();
    const bacak = (sx, sy, d) => { ctx.beginPath(); ctx.moveTo(sx * W * .22, sy); ctx.lineTo(sx * W * .46, sy - H * .07 + d * H * .05); ctx.stroke(); };
    bacak(-1, -H * .08, adimF); bacak(1, -H * .08, -adimF); bacak(-1, H * .2, -adimF); bacak(1, H * .2, adimF);
    ctx.strokeStyle = renkOf(G.renk, koru); ctx.lineWidth = Math.max(2.5, W * .07);
    ctx.beginPath(); ctx.moveTo(0, H * .3); ctx.quadraticCurveTo(W * .05, H * .48, W * .16, H * .44); ctx.quadraticCurveTo(W * .26, H * .38, W * .16, H * .34); ctx.stroke();
    bacak(-1, -H * .08, adimF); bacak(1, -H * .08, -adimF); bacak(-1, H * .2, -adimF); bacak(1, H * .2, adimF);
    // gövde dolgusu: isabette 160 ms zemine karışır (dolgu alfa .15), ıskada beyaz parlar
    ctx.save(); govde(); ctx.clip();
    ctx.globalAlpha = isabetP < 1 && !az ? .15 + .85 * isabetP : 1;
    ctx.fillStyle = renkOf(G.renk, koru); ctx.fillRect(-W, -H, W * 2, H * 2);
    ctx.globalAlpha = 1;
    const p = karo(ctx, G.renk, true);
    if (p) { ctx.fillStyle = p; ctx.fillRect(-W, -H, W * 2, H * 2); }
    if (iskaP < 1) { ctx.globalAlpha = .85 * (1 - iskaP); ctx.fillStyle = "#fff"; ctx.fillRect(-W, -H, W * 2, H * 2); ctx.globalAlpha = 1; }
    ctx.restore();
    govde(); ctx.lineWidth = G.ayar.karsitlik ? 4 : 3; ctx.strokeStyle = "#0b1d10"; ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.ellipse(0, H * .05, W * .30 - 3, H * .30 - 3, 0, 0, 7); ctx.stroke();
    // gözler
    const gr = W * .11 * (iskaP < 1 ? 1.35 : 1);
    [-1, 1].forEach(s => {
      ctx.beginPath(); ctx.arc(s * W * .2, -H * .33, gr, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#0b1d10"; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * W * .2, -H * .33 - gr * .3, gr * .45, 0, 7); ctx.fillStyle = "#111"; ctx.fill();
    });
    if (koru) yazi(ctx, SIMGE[G.renk], 0, H * .06, W * .3, "#fff", "#111");
    if (G.sus) {
      if (G.sus.boyun) yazi(ctx, G.sus.boyun, 0, -H * .14, W * .34, "#fff");
      if (G.sus.yuz) yazi(ctx, G.sus.yuz, 0, -H * .34, W * .36, "#fff");
      if (G.sus.bas) yazi(ctx, G.sus.bas, 0, -H * .5, W * .36, "#fff");
    }
    ctx.restore();
  }

  // çark: dişli/mandal görünümü. Şimdiki renk mandalın (▶) önünde; sıradaki renge yön boyunca yay + boncuk.
  function carkCiz(ctx, Y, G) {
    const { x: cx, y: cy, r } = Y.cark, n = G.n, koru = G.ayar.renkKoru, simdi = G.simdi || 0, adim = Math.PI * 2 / n;
    const dp = G.ayar.az ? 1 : sinir((simdi - (G.ziplaT || -1e9)) / 90, 0, 1), kay = G.sonYon ? G.sonYon * (1 - dp) : 0;
    const ac = d => Math.PI + (d - kay) * adim;     // d: şimdiki renkten çark sırasıyla uzaklık (dilim)
    const ro = r * .86, ri = r * .40, rm = (ro + ri) / 2;
    // dişli
    ctx.fillStyle = "#0b1d10"; ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, 7); ctx.fill();
    ctx.strokeStyle = "#0b1d10"; ctx.lineWidth = 5; ctx.lineCap = "butt"; ctx.beginPath();
    const dis = n * 4;
    for (let q = 0; q < dis; q++) { const a = ac(0) + q * Math.PI * 2 / dis; ctx.moveTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5)); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    ctx.stroke();
    const dilim = d => { const a0 = ac(d) - adim / 2, a1 = ac(d) + adim / 2; ctx.beginPath(); ctx.arc(cx, cy, ro, a0, a1); ctx.arc(cx, cy, ri, a1, a0, true); ctx.closePath(); };
    for (let d = 0; d < n; d++) {
      const i = mod(G.renk + d, n);
      ctx.save(); dilim(d); ctx.clip(); dolgu(ctx, i, koru, cx - r, cy - r, r * 2, r * 2); ctx.restore();
      dilim(d); ctx.lineWidth = 1.5; ctx.strokeStyle = "#0b1d10"; ctx.stroke();
      if (koru) yazi(ctx, SIMGE[i], cx + Math.cos(ac(d)) * rm, cy + Math.sin(ac(d)) * rm, r * .2, "#fff", "#111");
    }
    // şimdiki renk: kalın beyaz halka (hiç sönmez) + mandal
    dilim(0); ctx.lineWidth = G.ayar.karsitlik ? 6 : 4.5; ctx.strokeStyle = "#111"; ctx.stroke(); dilim(0); ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
    const mx = cx - r - 3;
    ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(mx - 10, cy - 7); ctx.lineTo(mx - 10, cy + 7); ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#111"; ctx.stroke();
    // göbek / mil
    ctx.beginPath(); ctx.arc(cx, cy, ri - 1, 0, 7); ctx.fillStyle = "#12341f"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#0b1d10"; ctx.stroke();
    // sıradaki şeride yay
    const S = G.plan.serit, sr = S[G.i + 1], ipucu = G.ayar.ipucu;
    let kalan = 0;
    if (sr && !G.bos && !G.bitti) kalan = mod((sr.renk - G.renk) * G.yon, n);
    const iskaYas = G.sonIska ? simdi - G.sonIska.t : 1e9;
    if (kalan > 0) {
      const a0 = ac(0), a1 = ac(G.yon * kalan), ters = G.yon < 0;
      ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.beginPath(); ctx.arc(cx, cy, rm, a0, a1, ters); ctx.stroke();
      ctx.lineWidth = 3.5; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, rm, a0, a1, ters); ctx.stroke();
      const boncuk = ipucu === "rakam" || ipucu === "boncuk" || (ipucu === "boncuk3" && sr.k >= 3);
      if (boncuk) for (let m = 1; m < kalan; m++) { const a = ac(G.yon * m); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rm, cy + Math.sin(a) * rm, 4.5, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#111"; ctx.stroke(); }
      const hx = cx + Math.cos(a1) * rm, hy = cy + Math.sin(a1) * rm;
      ctx.beginPath(); ctx.arc(hx, hy, 7.5, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = "#111"; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#fff"; ctx.stroke();
      if (boncuk) { ctx.beginPath(); ctx.arc(hx, hy, 3, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); }
    }
    // ıska yayı (900 ms): eksik → gerçek renkten hedefe; fazla → hedeften gerçek renge
    if (iskaYas < 900) {
      const s = G.sonIska.sayi, eks = G.sonIska.etiket === "eksik", y = G.sonIska.yon || 1;
      const a0 = eks ? ac(-y * s) : ac(0), a1 = eks ? ac(0) : ac(y * s);
      ctx.lineCap = "round"; ctx.lineWidth = 9; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, ro + 1, a0, a1, y < 0); ctx.stroke();
      ctx.lineWidth = 6; ctx.strokeStyle = "#e11d2e"; ctx.beginPath(); ctx.arc(cx, cy, ro + 1, a0, a1, y < 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, ri - 1, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
      yazi(ctx, (eks ? "−" : "+") + s, cx, cy + 1, ri * 1.05, "#c21224");
    } else if (ipucu === "rakam" && !G.bos && !G.bitti && sr) {
      if (kalan > 0) yazi(ctx, String(kalan), cx, cy + 1, ri * 1.2, "#fff", "#0b1d10");
      else yazi(ctx, "✓", cx, cy + 1, ri * 1.1, "#7dffa0", "#0b1d10");
    } else { ctx.beginPath(); ctx.arc(cx, cy, r * .09, 0, 7); ctx.fillStyle = "#c9d6cd"; ctx.fill(); }
    if (G.yonOku) yazi(ctx, G.yon > 0 ? "↻" : "↺", cx - r - 12, cy - Math.min(r - 8, 30), 20, G.yon > 0 ? "#fff" : "#ffd23f", "#111");
  }

  function sahne(ctx, w, h, G) {
    const plan = G.plan, S = plan.serit, Y = yerlesim(w, h, plan), px = Y.pxBirim, simdi = G.simdi || 0, az = G.ayar.az;
    ctx.fillStyle = "#0b2a17"; ctx.fillRect(0, 0, w, h);
    const kn = konum(plan, G.t, G.i), yw = kn.yw;
    const ustY = s => Y.cizgiY - (s.y0 + s.boy - yw) * px, altY = s => Y.cizgiY - (s.y0 - yw) * px;
    let ilk = kn.k; while (ilk > 0 && ustY(S[ilk]) < h) ilk--;
    let son = kn.k; while (son + 1 < S.length && altY(S[son]) > 0) son++;
    for (let i = ilk; i <= son; i++) { const s = S[i], u = ustY(s), a = altY(s); if (a < 0 || u > h) continue; seritCiz(ctx, w, s, i, u, a, G, Y); }
    // son şeridin ötesi (yol bitti)
    if (son === S.length - 1 && ustY(S[son]) > 0) { ctx.fillStyle = "#0b2a17"; ctx.fillRect(0, 0, w, ustY(S[son])); }
    // isabet dalgası / az harekette kenar çizgisi
    const isabetYas = simdi - (G.isabetT || -1e9);
    if (isabetYas < (az ? 120 : 320) && S[G.i]) {
      const s = S[G.i], u = Math.max(0, ustY(s)), a = Math.min(h, altY(s));
      if (az) { ctx.fillStyle = "#fff"; ctx.fillRect(0, a - 4, w, 4); }
      else { const p = isabetYas / 320, gx = w * .34 + (p * w); ctx.fillStyle = "rgba(255,255,255," + (.35 * (1 - p)).toFixed(3) + ")"; ctx.fillRect(0, u, w, a - u); ctx.fillStyle = "rgba(255,255,255," + (.6 * (1 - p)).toFixed(3) + ")"; ctx.fillRect(gx - 10, u, 20, a - u); ctx.fillRect(w * .68 - gx, u, 20, a - u); }
    }
    // karar çizgisinin altı: geçilmiş yol kararır, çark bandı
    ctx.fillStyle = "rgba(6,22,12,.62)"; ctx.fillRect(0, Y.cizgiY, w, h - Y.cizgiY);
    ctx.fillStyle = "rgba(255,255,255,.85)"; for (let x = 0; x < w; x += 12) ctx.fillRect(x, Y.cizgiY - 1, 7, 2);
    // ön görünüm rozetleri (sıradaki iki şerit, sol kenar)
    if (!G.bos) for (let q = 1; q <= 2; q++) {
      const s = S[G.i + q]; if (!s) break;
      const u = ustY(s), a = Math.min(altY(s), Y.cizgiY), orta = (Math.max(u, 0) + a) / 2;
      if (a - Math.max(u, 0) >= 22) rozet(ctx, Y.rozetX + 6, orta, 10, s.renk, G.ayar.renkKoru);
    }
    // bayraklar
    (G.bayrak || []).forEach(b => {
      const s = S[b.i]; if (!s) return;
      const y = altY(s); if (y < 14 || y > Y.cizgiY + 4) return;
      ctx.fillStyle = "#111"; ctx.fillRect(Y.bayrakX - 1, y - 22, 2.5, 22);
      yazi(ctx, b.tip === "esik" ? "★" : "🚩", Y.bayrakX + (b.tip === "esik" ? 0 : 7), y - 24, b.tip === "esik" ? 20 : 17, b.tip === "esik" ? "#ffd23f" : "#fff", b.tip === "esik" ? "#111" : null);
      if (b.kalan) yazi(ctx, String(b.kalan), Y.bayrakX - 16, y - 24, 15, "#fff", "#111");
    });
    bukalemunCiz(ctx, Y.bukalemun, G, yw);
    carkCiz(ctx, Y, G);
    // efektler
    const bx = Y.bukalemun.x + Y.bukalemun.w / 2, by = Y.cizgiY;
    (G.efektler || []).forEach(e => {
      const yas = simdi - e.t0, p = yas / e.sure; if (p < 0 || p >= 1) return;
      if (e.tur === "yazi") yazi(ctx, e.metin, bx + (e.dx || 0), by - Y.bukalemun.h * .7 - p * 34, e.px || 18, e.renk || "#fff", "rgba(0,0,0," + (1 - p).toFixed(2) + ")");
      else if (e.tur === "halka") { ctx.beginPath(); ctx.arc(e.cark ? Y.cark.x - Y.cark.r : bx, e.cark ? Y.cark.y : by, 10 + p * (e.cark ? 16 : 34), 0, 7); ctx.lineWidth = 3 * (1 - p); ctx.strokeStyle = e.renk || "#fff"; ctx.stroke(); }
      else if (e.tur === "parca") { for (let q = 0; q < e.adet; q++) { const a = q * 2.399 + e.t0 % 7, d = (18 + (q % 3) * 9) * p * 2.2; ctx.globalAlpha = 1 - p; ctx.fillStyle = e.renk || "#fff"; ctx.fillRect(bx + Math.cos(a) * d - 2, by + Math.sin(a) * d - 2 - p * 8, 4, 4); } ctx.globalAlpha = 1; }
      else if (e.tur === "yaprak") { ctx.save(); ctx.translate(w * .14 + Math.sin(p * 9) * 16, 8 + p * (Y.cizgiY - 8)); ctx.rotate(p * 9); ctx.globalAlpha = 1 - p * p; yazi(ctx, "🍂", 0, 0, 22, "#fff"); ctx.restore(); ctx.globalAlpha = 1; }
      else if (e.tur === "isilti") { for (let q = 0; q < 6; q++) { const a = q * 1.047 + p * 2; yazi(ctx, "✦", bx + Math.cos(a) * (20 + p * 30), by + Math.sin(a) * (20 + p * 30), 14 * (1 - p) + 4, "#ffe680"); } }
      else if (e.tur === "cerceve") { ctx.strokeStyle = e.renk || "#e11d2e"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6); }
      else if (e.tur === "parmak") { const zx = Y.cark.x - 4, zy = Y.cark.y + Y.cark.r * .2 + Math.sin(simdi / 160) * 5; yazi(ctx, "👆", zx, zy, 34, "#fff"); }
    });
    if (G.parmak) { const zy = Y.cark.y + Y.cark.r * .55 + (az ? 0 : Math.sin(simdi / 170) * 5); yazi(ctx, "👆", Y.cark.x + Y.cark.r * .1, zy, 32, "#fff"); }
    return Y;
  }

  return { PAL, PAL_KORU, SIMGE, yerlesim, sahne, konum, renkOf };
})();
if (typeof module !== "undefined" && module.exports) module.exports = BKCIZ;
