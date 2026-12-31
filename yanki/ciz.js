"use strict";
// Yankı · canvas çizimi. Durum tutmaz: verilen görünüm nesnesini çizer (oyun, öğretici ve demo ortak kullanır).
// Renk dışı kanallar: engel = koyu blok + çapraz tarama + ✖ · ışık = elmas + halka · karakter = DOLU disk · hayalet = KESİKLİ boş disk
// · rota = noktalı çizgi · pul = disk içinde ok · kapalı pul = "?" · suçlu yuva = kalın çerçeve + "!" · kalkan = kesikli halka.
// Başarım: dpr ≤ 2, yalnız görünür satırlar, shadowBlur/filter yok, parçacık ≤ 40.
const YKCIZ = (() => {
  const MT = YKMANTIK;
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const KENAR = ["#38bdf8", "#58c7c2", "#9ad27c", "#e2c84e", "#ffd166"];
  const TEMEL = { zemin: "#071a2b", yol: "#0e2a44", serit: "rgba(150,195,235,.20)", engel: "#03101c", engelKenar: "#8499ad", tarama: "rgba(205,220,235,.45)", isik: "#ffd166", isikIc: "#fff4c7",
    kar: "#38bdf8", karKoyu: "#0369a1", hayalet: "#eaf6ff", rota: "rgba(234,246,255,.8)", pul: "#38bdf8", pulYazi: "#04253b", kirmizi: "#ff5d5d", yuva: "rgba(150,195,235,.38)", saat: "#ffd166", sis: "rgba(205,225,245,.10)", kapali: "rgba(167,139,250,.16)", kalin: 2 };
  function palet() {
    const c = typeof document !== "undefined" ? document.documentElement.classList : null, p = Object.assign({}, TEMEL);
    if (c && c.contains("ck-renk-koru")) Object.assign(p, { isik: "#F0E442", isikIc: "#fffbd0", kar: "#56B4E9", karKoyu: "#0072B2", pul: "#56B4E9", kirmizi: "#D55E00", saat: "#F0E442", tarama: "rgba(255,255,255,.7)", kalin: 3 });
    if (c && c.contains("ck-yuksek-karsitlik")) Object.assign(p, { zemin: "#000", yol: "#000", serit: "#fff", engel: "#000", engelKenar: "#fff", tarama: "#fff", hayalet: "#fff", rota: "#fff", yuva: "#fff", kalin: 3 });
    return p;
  }
  // Yerleşim: hücre gereksinimden türetilir (ilerisinde TAM görünen ≥ 7 satır); yol yatayda ortalı; iki yanda 44 px.
  function olc(w, h) {
    const kar = h >= 420 ? 1.6 : 1.2, hucre = sinir(Math.floor(h / (4 + 3 + kar + 0.5)), 30, 72), serit = Math.max(40, Math.min(96, Math.floor((w - 88) / 3))), yolGen = serit * 3;
    return { w, h, kar, hucre, serit, yolGen, yolSol: Math.round((w - yolGen) / 2), kuyrukGen: 44, ileriSatir: Math.floor((h - kar * hucre) / hucre) };
  }
  function hazirla(cv) {
    const w = cv.clientWidth, h = cv.clientHeight; if (w < 2 || h < 2) return null;
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w, h, dpr };
  }
  // Motor durumundan görünüm: o = { frac (aralık içi 0..1), az, t, izA (son dokunuşun aralığı), sade, pulGizle, hayaletZorla }
  function gorunum(S, o) {
    o = o || {};
    const plan = S.plan, ust = plan.yol.length - 1, bitti = S.faz !== "oyun" || S.k >= ust;
    const B = MT.tempoAt(plan, Math.min(S.k + 1, ust)), gp = MT.gecP(B) / B, frac = bitti ? 0 : sinir(o.frac || 0, 0, 1);
    const gec = !bitti && frac < gp && S.k >= 1 && S.k > S.bas, a = gec ? S.k : S.k + 1, u = MT.uygulamaSatiri(plan, a);
    const acik = !bitti && (plan.sonsuz ? u <= ust : u <= plan.N) ? u : -1;
    const c = bitti ? 0 : (S.kuyruk[S.k + 1] | 0), hedef = S.serit + c, gecerli = c !== 0 && hedef >= 0 && hedef < 3;
    const ty = gecerli ? sinir((frac - gp) / (1 - gp), 0, 1) : 0, e = ty * ty * (3 - 2 * ty);
    const h = MT.hayalet(S, gec), kip = o.hayaletZorla || MT.hayaletKipi(plan, h.r);
    const adim = 120 / B;
    return { S, frac, gec, a, pos: S.k + (o.az ? sinir((frac - (1 - adim)) / adim, 0, 1) : frac), sx: S.serit + (gecerli ? c * e : 0), acik, pencere: sinir(gec ? frac + 1 - gp : frac - gp, 0, 1),
      hayalet: h, hayaletKipi: kip, hayaletGor: !bitti && (kip === "tam" || (kip === "iz" && o.izA != null && o.izA >= a)), sade: !!o.sade, pulGizle: !!o.pulGizle,
      kalkan: !bitti && S.kalkanSon > S.k, t: o.t || 0, az: !!o.az, carpan: S.carpan, parcacik: o.parcacik || null, sahne: o.sahne || null, sars: o.sars || null, rekorSatir: o.rekorSatir == null ? -1 : o.rekorSatir, imlec: o.imlec || null, dalga: o.dalga || 0 };
  }
  function yuvarlak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); }
  function ok(c, x, y, d, b) { c.beginPath(); c.moveTo(x + d * b, y); c.lineTo(x - d * b * .55, y - b * .9); c.lineTo(x - d * b * .55, y + b * .9); c.closePath(); c.fill(); }
  function engelCiz(c, P, x, y, w, h) {
    c.fillStyle = P.engel; yuvarlak(c, x, y, w, h, 6); c.fill();
    c.save(); yuvarlak(c, x, y, w, h, 6); c.clip();
    c.strokeStyle = P.tarama; c.lineWidth = P.kalin; c.beginPath();
    for (let i = -h; i < w; i += 11) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); }
    c.stroke(); c.restore();
    c.strokeStyle = P.engelKenar; c.lineWidth = P.kalin; yuvarlak(c, x, y, w, h, 6); c.stroke();
    const cx = x + w / 2, cy = y + h / 2, b = Math.min(w, h) * .17;
    c.fillStyle = P.engel; c.beginPath(); c.arc(cx, cy, b * 1.9, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - b, cy - b); c.lineTo(cx + b, cy + b); c.moveTo(cx + b, cy - b); c.lineTo(cx - b, cy + b); c.stroke(); c.lineCap = "butt";
  }
  function isikCiz(c, P, x, y, b, nabiz) {
    c.strokeStyle = P.isik; c.lineWidth = 2; c.globalAlpha = .55; c.beginPath(); c.arc(x, y, b * (1.55 + nabiz * .15), 0, 7); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = P.isik; c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + b * .8, y); c.lineTo(x, y + b); c.lineTo(x - b * .8, y); c.closePath(); c.fill();
    c.fillStyle = P.isikIc; c.beginPath(); c.moveTo(x, y - b * .45); c.lineTo(x + b * .36, y); c.lineTo(x, y + b * .45); c.lineTo(x - b * .36, y); c.closePath(); c.fill();
  }
  function pulCiz(c, P, x, y, r, d, o) {
    o = o || {};
    c.globalAlpha = o.soluk ? .5 : 1;
    c.fillStyle = o.kirmizi ? P.kirmizi : P.pul; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = o.kirmizi ? "#fff" : "#04253b"; c.lineWidth = o.soluk ? 1 : 2; c.stroke();
    c.fillStyle = o.kirmizi ? "#fff" : P.pulYazi;
    if (o.kapali) { c.font = "900 " + Math.round(r * 1.3) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", x, y + 1); }
    else if (d) ok(c, x, y, d, r * .55);
    c.globalAlpha = 1;
  }
  function karakterCiz(c, P, x, y, r, o) {
    o = o || {};
    if (o.kalkan) { c.save(); c.translate(x, y); if (!o.az) c.rotate((o.t || 0) / 500); c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.beginPath(); c.arc(0, 0, r + 6, 0, 7); c.stroke(); c.setLineDash([]); c.restore(); }
    if (o.kalkan && !o.az && Math.floor((o.t || 0) / 110) % 2) c.globalAlpha = .55;
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(x + 1.5, y + 3, r, 0, 7); c.fill();
    c.fillStyle = P.kar; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = P.karKoyu; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - r * .32, y - r * .36, r * .3, 0, 7); c.fill();
    c.fillStyle = "#04253b"; c.beginPath(); c.arc(x - r * .32, y - r * .1, r * .13, 0, 7); c.arc(x + r * .32, y - r * .1, r * .13, 0, 7); c.fill();
    c.strokeStyle = "#04253b"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath();
    if (o.uzgun) c.arc(x, y + r * .55, r * .3, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y + r * .15, r * .38, Math.PI * .2, Math.PI * .8);
    c.stroke(); c.lineCap = "butt"; c.globalAlpha = 1;
  }
  function hayaletCiz(c, P, x, y, r) {
    c.strokeStyle = P.hayalet; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = P.hayalet; c.globalAlpha = .7; c.beginPath(); c.arc(x - r * .32, y - r * .1, r * .1, 0, 7); c.arc(x + r * .32, y - r * .1, r * .1, 0, 7); c.fill(); c.globalAlpha = 1;
  }

  function ciz(cv, g) {
    const o = hazirla(cv); if (!o) return null;
    const c = o.c, w = o.w, h = o.h, m = olc(w, h), P = palet(), S = g.S, plan = S.plan, hc = m.hucre, sw = m.serit, x0 = m.yolSol, kx = x0 - 22;
    const sh = g.sahne, geriSar = sh && sh.geri ? sh.geri : 0, pos = g.pos - geriSar;
    const yM = h - (m.kar - .5) * hc, yc = r => yM - (r - pos) * hc, xc = s => x0 + (s + .5) * sw;
    const rK = Math.min(hc, sw) * .36, rP = Math.min(14, hc * .34);
    c.save();
    if (g.sars) c.translate(g.sars.x, g.sars.y);
    c.fillStyle = P.zemin; c.fillRect(-12, -12, w + 24, h + 24);
    c.fillStyle = P.yol; c.fillRect(x0, -12, m.yolGen, h + 24);
    c.fillStyle = KENAR[sinir((g.carpan || 1) - 1, 0, 4)]; c.fillRect(x0 - 4, -12, 4, h + 24); c.fillRect(x0 + m.yolGen, -12, 4, h + 24);
    if (g.dalga > 0) { c.fillStyle = P.isik; c.globalAlpha = g.dalga * .8; c.fillRect(x0 - 8, -12, 8, h + 24); c.fillRect(x0 + m.yolGen, -12, 8, h + 24); c.globalAlpha = 1; }
    const ilk = Math.max(0, Math.floor(pos - m.kar)), son = Math.min(plan.yol.length - 1, Math.ceil(pos + yM / hc + .6));
    // şerit çizgileri: yol akışını gösteren kısa çizgiler (satır hizalı)
    c.fillStyle = P.serit;
    for (let r = ilk; r <= son + 1; r++) { const y = yc(r) + hc / 2; c.fillRect(x0 + sw - 1, y - hc * .28, 2, hc * .56); c.fillRect(x0 + 2 * sw - 1, y - hc * .28, 2, hc * .56); }
    // bölüt örtüleri + işaretler + hücreler
    c.textAlign = "center"; c.textBaseline = "middle";
    for (let r = ilk; r <= son; r++) {
      const y = yc(r), sis = MT.gizliMi(plan, r, "sis"), kap = MT.gizliMi(plan, r, "kapali");
      if (sis) { c.fillStyle = P.sis; c.fillRect(x0, y - hc / 2, m.yolGen, hc); c.fillStyle = P.hayalet; for (let i = 0; i < 3; i++) { c.fillRect(x0 + 3, y - hc / 2 + 4 + i * hc / 3, 3, 3); c.fillRect(x0 + m.yolGen - 6, y - hc / 2 + 4 + i * hc / 3, 3, 3); } }
      if (kap && !g.sade) { c.fillStyle = P.kapali; c.fillRect(x0 - 44, y - hc / 2, 40, hc); }
      if (!plan.sonsuz && r === plan.N) { const b = Math.min(10, hc * .22); for (let i = 0; i < Math.ceil(m.yolGen / b); i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#fff" : "#0b0f14"; c.fillRect(x0 + i * b, y - b + j * b, Math.min(b, x0 + m.yolGen - (x0 + i * b)), b); } }
      if (r === g.rekorSatir) { c.fillStyle = P.isik; c.fillRect(x0, y - 2, m.yolGen, 4); c.font = Math.round(hc * .42) + "px system-ui, sans-serif"; c.fillText("🚩", x0 + m.yolGen + 20, y); }
    }
    for (let i = 1; i < plan.gecikme.length; i++) { const r = plan.gecikme[i].bas; if (r >= ilk && r <= son) { const y = yc(r); c.strokeStyle = "#a78bfa"; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + m.yolGen, y); c.stroke(); c.setLineDash([]); c.font = "700 " + Math.round(Math.min(15, hc * .34)) + "px system-ui, sans-serif"; c.fillStyle = "#e9defe"; c.fillText("⏳" + plan.gecikme[i].g, x0 + m.yolGen + 22, y); } }
    for (let i = 1; i < plan.tempo.length; i++) { const r = plan.tempo[i].bas; if (r >= ilk && r <= son) { const y = yc(r); c.strokeStyle = "#f59e0b"; c.lineWidth = 3; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + m.yolGen, y); c.stroke(); c.setLineDash([]); c.font = Math.round(Math.min(18, hc * .4)) + "px system-ui, sans-serif"; c.fillStyle = "#ffe2a8"; c.fillText("⏩", x0 + m.yolGen + 22, y); } }
    const nabiz = g.az ? 0 : Math.sin((g.t || 0) / 260);
    for (let r = ilk; r <= son; r++) {
      const y = yc(r), mk = plan.engel[r] | 0;
      if (mk) for (let s = 0; s < 3; s++) if ((mk >> s) & 1) {
        if (sh && sh.kirik && sh.kirik.r === r && sh.kirik.serit === s) c.globalAlpha = .45;
        engelCiz(c, P, x0 + s * sw + 5, y - hc / 2 + 3, sw - 10, hc - 6); c.globalAlpha = 1;
      }
      const l = plan.isik[r]; if (l != null && l >= 0 && r > S.k) isikCiz(c, P, xc(l), y, Math.min(hc, sw) * .2, nabiz);
    }
    // kuyruk şeridi
    const xK = x0 + (g.sx + .5) * sw;
    if (!g.sade) {
      c.fillStyle = "rgba(255,255,255,.04)"; c.fillRect(x0 - 44, -12, 40, h + 24);
      const yb = Math.min(15, hc * .36);
      for (let r = S.k + 1; r <= Math.min(son, Math.max(g.acik, S.k)); r++) { const y = yc(r); c.strokeStyle = P.yuva; c.lineWidth = r === g.acik ? 2 : 1.5; yuvarlak(c, kx - 17, y - yb - 2, 34, yb * 2 + 4, 8); c.stroke(); }
      if (g.acik >= 0 && g.acik <= son) { const y = yc(g.acik); c.strokeStyle = P.saat; c.lineWidth = 3.5; c.beginPath(); c.arc(kx, y, yb + 4.5, -Math.PI / 2, -Math.PI / 2 + (1 - g.pencere) * Math.PI * 2); c.stroke(); }
      for (let r = S.k + 1; r <= son; r++) {
        const d = S.kuyruk[r] | 0; if (!d) continue;
        const y = yc(r), kilitli = g.acik < 0 || r < g.acik, kapali = kilitli && (g.pulGizle || MT.gizliMi(plan, r, "kapali"));
        let x = kx, yy = y;
        if (r === S.k + 1 && g.frac > .55 && !sh) { const q = sinir((g.frac - .55) / .45, 0, 1); x = kx + (xK - kx) * q * q; yy = y + (yM - y) * q * q; if (!g.az) { c.fillStyle = "#fff"; c.globalAlpha = .35 * q; c.beginPath(); c.arc(x, yy, rP + 5, 0, 7); c.fill(); c.globalAlpha = 1; } }
        pulCiz(c, P, x, yy, rP, d, { soluk: g.acik >= 0 && r > g.acik, kapali });
      }
      c.font = "800 " + Math.round(Math.min(14, hc * .32)) + "px system-ui, sans-serif"; c.fillStyle = "#cfe6f8"; c.fillText("⏳" + MT.gecikmeAt(plan, Math.min(S.k + 1, plan.yol.length - 1)), kx, 12);
    }
    // rota çizgisi + hayalet
    if (g.hayaletGor && g.hayalet) {
      const hy = g.hayalet, pts = [[xK, yM]]; let os = S.serit;
      for (const p of hy.yol) { if (p.r === S.k + 1) { pts.push([xc(p.serit), yc(p.r)]); } else pts.push([xc(p.serit), yc(p.r)]); }
      if (pts.length > 1) { c.strokeStyle = P.rota; c.lineWidth = 3; c.lineCap = "round"; c.setLineDash([1, 8]); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); c.setLineDash([]); c.lineCap = "butt"; }
      for (const p of hy.yol) { const d = p.serit - os; if (d) { const x = (xc(os) + xc(p.serit)) / 2, y = yc(p.r) + hc * .5; c.fillStyle = "#04253b"; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.fillStyle = P.hayalet; ok(c, x, y, d, 6); } os = p.serit; }
      if (hy.r > S.k) { const gx = xc(hy.serit), gy = yc(hy.r); hayaletCiz(c, P, gx, gy, rK); if (g.sade && g.acik >= 0) { c.strokeStyle = P.saat; c.lineWidth = 3; c.beginPath(); c.arc(gx, gy, rK + 6, -Math.PI / 2, -Math.PI / 2 + (1 - g.pencere) * Math.PI * 2); c.stroke(); } }
    }
    // çarpma sahnesi: karakterin izi
    if (sh) {
      c.strokeStyle = P.kirmizi; c.lineWidth = 4; c.lineJoin = "round"; c.globalAlpha = .8; c.beginPath();
      for (let r = Math.max(S.bas, S.k - 6), i = 0; r <= S.k; r++, i++) { const x = xc(S.iz[r] == null ? 1 : S.iz[r]), y = yc(r); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke(); c.globalAlpha = 1;
    }
    // karakter (geri sarmada çarpma satırında kalır)
    const yKar = sh ? yc(S.k) : yM;
    karakterCiz(c, P, xK, yKar, rK, { kalkan: g.kalkan, az: g.az, t: g.t, uzgun: !!sh });
    if (sh) { c.strokeStyle = P.kirmizi; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; c.beginPath(); c.moveTo(xK + Math.cos(a) * (rK + 5), yKar + Math.sin(a) * (rK + 5)); c.lineTo(xK + Math.cos(a) * (rK + 13), yKar + Math.sin(a) * (rK + 13)); c.stroke(); } }
    // parçacıklar
    if (g.parcacik) for (const p of g.parcacik) { c.globalAlpha = sinir(p.omur / p.omur0, 0, 1); c.fillStyle = p.renk; if (p.halka) { c.strokeStyle = p.renk; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.boy * (1.6 - p.omur / p.omur0), 0, 7); c.stroke(); } else c.fillRect(p.x - p.boy / 2, p.y - p.boy / 2, p.boy, p.boy); }
    c.globalAlpha = 1;
    // suçlu yuva
    let sucluIsaretli = false;
    if (sh && sh.suclu && sh.vurgu) {
      const su = sh.suclu, yS = Math.min(yc(su.satir), yM), sal = g.az ? 0 : Math.sin((g.t || 0) / 40) * 2.5, xs = (g.sade ? x0 - 22 : kx) + sal;
      c.fillStyle = "rgba(255,93,93,.25)"; yuvarlak(c, xs - 19, yS - 19, 38, 38, 9); c.fill();
      c.strokeStyle = P.kirmizi; c.lineWidth = 4; yuvarlak(c, xs - 19, yS - 19, 38, 38, 9); c.stroke();
      if (su.verilen && !su.onerilen) { pulCiz(c, P, xs, yS, 12, su.verilen, { kirmizi: true }); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(xs - 13, yS + 13); c.lineTo(xs + 13, yS - 13); c.stroke(); }
      else if (su.onerilen) { c.fillStyle = "#fff"; ok(c, xs, yS, su.onerilen, 10); }
      c.fillStyle = P.kirmizi; c.beginPath(); c.arc(xs + 17, yS - 17, 9, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "900 13px system-ui, sans-serif"; c.fillText("!", xs + 17, yS - 16);
      if (sh.etiket) { c.font = "800 13px system-ui, sans-serif"; const tw = c.measureText(sh.etiket).width + 16, tx = sinir(x0 + 6 + tw / 2, tw / 2 + 2, w - tw / 2 - 2), ty = yS - 34 < 12 ? yS + 34 : yS - 34; c.fillStyle = P.kirmizi; yuvarlak(c, tx - tw / 2, ty - 12, tw, 24, 8); c.fill(); c.fillStyle = "#fff"; c.fillText(sh.etiket, tx, ty + 1); }
      sucluIsaretli = true;
    }
    if (sh) { c.strokeStyle = P.kirmizi; c.lineWidth = 6; c.globalAlpha = .7; c.strokeRect(3, 3, w - 6, h - 6); c.globalAlpha = 1; }
    // demo imleci
    if (g.imlec) { const ix = w / 2 + g.imlec.yan * (m.yolGen / 2 - sw / 2 + 4), iy = h - Math.max(34, m.kar * hc * .5), q = sinir(g.imlec.p, 0, 1); c.strokeStyle = "#fff"; c.lineWidth = 3; c.globalAlpha = 1 - q; c.beginPath(); c.arc(ix, iy - 12, 10 + q * 22, 0, 7); c.stroke(); c.globalAlpha = 1; c.font = "30px system-ui, sans-serif"; c.fillText("👆", ix, iy + 6 - (1 - q) * 6); }
    c.restore();
    return { hucre: hc, kar: m.kar, ileriSatir: m.ileriSatir, yolSol: x0, yolGen: m.yolGen, serit: sw, kuyrukGen: m.kuyrukGen, dpr: o.dpr, sucluIsaretli, w, h };
  }

  // Tekrar şeridi: çarpma çevresindeki 5 satır, karakter izi, kırmızı yuva, önerilen ok (sabit çizim; sonuç panelinde).
  function serit(cv, S, carp) {
    const o = hazirla(cv); if (!o || !carp) return false;
    const c = o.c, w = o.w, h = o.h, P = palet(), plan = S.plan, r1 = Math.min(plan.yol.length - 1, carp.r + 1), r0 = r1 - 4, hc = h / 5, sw = Math.min(56, (w - 60) / 3), x0 = Math.round((w - sw * 3) / 2) + 14;
    const yc = r => h - (r - r0 + .5) * hc, xc = s => x0 + (s + .5) * sw;
    c.fillStyle = P.zemin; c.fillRect(0, 0, w, h); c.fillStyle = P.yol; c.fillRect(x0, 0, sw * 3, h);
    c.fillStyle = P.serit; c.fillRect(x0 + sw - 1, 0, 2, h); c.fillRect(x0 + 2 * sw - 1, 0, 2, h);
    for (let r = Math.max(0, r0); r <= r1; r++) { const mk = plan.engel[r] | 0; for (let s = 0; s < 3; s++) if ((mk >> s) & 1) engelCiz(c, P, x0 + s * sw + 3, yc(r) - hc / 2 + 2, sw - 6, hc - 4); }
    c.strokeStyle = P.kirmizi; c.lineWidth = 3; c.lineJoin = "round"; c.beginPath(); let ilk = true;
    for (let r = Math.max(S.bas, r0 - 1); r <= carp.r; r++) { const x = xc(S.iz[r] == null ? 1 : S.iz[r]), y = yc(r); if (ilk) { c.moveTo(x, y); ilk = false; } else c.lineTo(x, y); }
    c.stroke();
    karakterCiz(c, P, xc(carp.serit), yc(carp.r), Math.min(hc, sw) * .32, { uzgun: true });
    const su = carp.suclu;
    if (su) {
      const ys = sinir(yc(su.satir), 14, h - 14), xs = x0 - 22;
      c.strokeStyle = P.kirmizi; c.lineWidth = 3; yuvarlak(c, xs - 14, ys - 13, 28, 26, 7); c.stroke();
      c.textAlign = "center"; c.textBaseline = "middle";
      if (su.onerilen) { c.fillStyle = "#fff"; ok(c, xs, ys, su.onerilen, 8); } else if (su.verilen) { pulCiz(c, P, xs, ys, 9, su.verilen, { kirmizi: true }); c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xs - 10, ys + 10); c.lineTo(xs + 10, ys - 10); c.stroke(); }
      c.fillStyle = P.kirmizi; c.beginPath(); c.arc(xs + 13, ys - 12, 7, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "900 11px system-ui, sans-serif"; c.fillText("!", xs + 13, ys - 11);
    }
    return true;
  }
  return { olc, palet, gorunum, ciz, serit, karakterCiz, hayaletCiz, pulCiz, engelCiz, isikCiz, KENAR };
})();
