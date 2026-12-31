"use strict";
// Taş Tapınağı — tek ekranlık pixel platform bulmacası. Bütün görseller canvas dikdörtgenleriyle çizilir (dış dosya yok).
// Amaç: bütün kristalleri topla, açılan kapıya ulaş. 1000 bölüm; her bölüm numarasından deterministik üretilir ve çözülebilir:
// platformlar zıplama menzili kuralıyla bağlanır (erisir), kol/grup durumları ayrıca gezilir (gezi), kurallar gerçek fizikle sınanır (testErisim).
(() => {
  const W = 224, H = 288, PX0 = 16, PX1 = 208, BANT = 20, YER = 248, SU = 256, ALT = 272;
  const HIZ = 70, ZIP = 248, YERC = 700, KOYOT = .09, TAMPON = .12, MAXR = 34, KATSAYI = .8;
  const MEK = ["kol", "hareketli", "diken", "devriye", "blok"];
  const KEY = "tapinak-v1";
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ───────────── kayıt + dil ─────────────
  let S = { max: 1, yildiz: {}, ses: true, muz: true };
  try { const k = JSON.parse(localStorage.getItem(KEY)); if (k && typeof k === "object") S = Object.assign(S, k); } catch (e) {}
  if (!S.yildiz || typeof S.yildiz !== "object") S.yildiz = {};
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  S.max = clamp(Math.floor(Number(S.max)) || 1, 1, 1000); S.ses = S.ses !== false; S.muz = S.muz !== false;
  for (const k of Object.keys(S.yildiz)) { const v = Math.floor(Number(S.yildiz[k])); if (!(v >= 1 && v <= 3)) delete S.yildiz[k]; else S.yildiz[k] = v; }
  // yeni veri (öğretici görülenler) eski kayda dokunmadan ayrı anahtarda
  const EKA = "tapinak-ek-v1";
  let E = { gor: {}, demo: 0, nasil: 0 };
  try { const k = JSON.parse(localStorage.getItem(EKA)); if (k && typeof k === "object") { if (k.gor && typeof k.gor === "object") for (const a of Object.keys(k.gor)) if (/^[a-z0-9]{1,12}$/.test(a)) E.gor[a] = 1; E.demo = k.demo ? 1 : 0; E.nasil = k.nasil ? 1 : 0; } } catch (e) {}
  const ekKaydet = () => { try { localStorage.setItem(EKA, JSON.stringify(E)); } catch (e) {} };
  const dil = () => DIL_KOD;
  const t = (k, v) => dilT(k, v);

  // ───────────── ses (Web Audio chiptune) ─────────────
  let ac = null, master = null;
  function audio() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  }
  function ton(f, d, tip = "square", v = .1, f2 = null, gec = 0) {
    if (!S.ses || !audio()) return;
    try {
      if (ac.state === "suspended") ac.resume();
      const t0 = ac.currentTime + gec, o = ac.createOscillator(), g = ac.createGain();
      o.type = tip; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .02);
    } catch (e) {}
  }
  const SFX = {
    zipla: () => ton(300, .15, "square", .08, 640),
    kristal: () => { ton(988, .07, "square", .09); ton(1480, .12, "square", .09, null, .07); },
    olum: () => { ton(420, .5, "sawtooth", .1, 70); },
    ez: () => { ton(200, .1, "square", .1, 520); },
    kol: () => { ton(160, .07, "square", .1); ton(300, .1, "triangle", .1, null, .06); },
    kapi: () => { [523, 659, 784, 1046].forEach((f, i) => ton(f, .12, "square", .08, null, i * .07)); },
    zafer: () => { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => ton(f, .16, "square", .09, null, i * .1)); },
    adim: () => ton(110, .03, "triangle", .04),
    tik: () => ton(700, .05, "square", .05),
  };
  const LEAD = [0, 523, 0, 659, 784, 0, 659, 0, 587, 0, 523, 0, 440, 0, 523, 0, 0, 523, 0, 659, 784, 0, 880, 0, 784, 0, 659, 0, 587, 0, 523, 0];
  const BAS = [131, 0, 131, 0, 196, 0, 196, 0, 147, 0, 147, 0, 110, 0, 110, 0, 131, 0, 131, 0, 196, 0, 196, 0, 175, 0, 175, 0, 196, 0, 196, 0];
  let muzT = null, muzI = 0;
  function muzikAyarla() {
    const ac_ = S.muz && S.ses && durum === "oyun";
    if (ac_ && !muzT) { muzT = setInterval(() => { if (!audio()) return; const i = muzI++ % 32; if (LEAD[i]) ton(LEAD[i], .1, "square", .03); if (BAS[i]) ton(BAS[i], .13, "triangle", .06); }, 135); }
    else if (!ac_ && muzT) { clearInterval(muzT); muzT = null; }
  }

  // ───────────── 3x5 bitmap font (HUD + başlık) ─────────────
  const FONT = {};
  const gl = (s, rows) => { FONT[s] = rows.replace(/ /g, ""); };
  gl("0", "111 101 101 101 111"); gl("1", "010 110 010 010 111"); gl("2", "111 001 111 100 111"); gl("3", "111 001 111 001 111"); gl("4", "101 101 111 001 001");
  gl("5", "111 100 111 001 111"); gl("6", "111 100 111 101 111"); gl("7", "111 001 001 001 001"); gl("8", "111 101 111 101 111"); gl("9", "111 101 111 001 111");
  gl("A", "010 101 111 101 101"); gl("B", "110 101 110 101 110"); gl("C", "011 100 100 100 011"); gl("D", "110 101 101 101 110"); gl("E", "111 100 110 100 111");
  gl("F", "111 100 110 100 100"); gl("G", "011 100 101 101 011"); gl("H", "101 101 111 101 101"); gl("I", "111 010 010 010 111"); gl("J", "001 001 001 101 010");
  gl("K", "101 101 110 101 101"); gl("L", "100 100 100 100 111"); gl("M", "101 111 111 101 101"); gl("N", "110 101 101 101 101"); gl("O", "010 101 101 101 010");
  gl("P", "110 101 110 100 100"); gl("Q", "010 101 101 111 011"); gl("R", "110 101 110 101 101"); gl("S", "011 100 010 001 110"); gl("T", "111 010 010 010 010");
  gl("U", "101 101 101 101 111"); gl("V", "101 101 101 101 010"); gl("W", "101 101 111 111 101"); gl("X", "101 101 010 101 101"); gl("Y", "101 101 010 010 010");
  gl("Z", "111 001 010 100 111"); gl(":", "000 010 000 010 000"); gl("/", "001 001 010 100 100"); gl("-", "000 000 111 000 000"); gl(".", "000 000 000 000 010");
  const EK = { "Ş": ["S", [1, 5]], "Ç": ["C", [1, 5]], "Ğ": ["G", [1, -1]], "İ": ["I", [1, -1]], "Ü": ["U", [0, -1, 2, -1]], "Ö": ["O", [0, -1, 2, -1]] };
  function yaz(c, s, x, y, renk, sc = 1) {
    c.fillStyle = renk;
    for (const ch of String(s).toUpperCase()) {
      let g = FONT[ch], ek = null;
      if (!g && EK[ch]) { g = FONT[EK[ch][0]]; ek = EK[ch][1]; }
      if (g) {
        for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(x + (i % 3) * sc, y + ((i / 3) | 0) * sc, sc, sc);
        if (ek) for (let i = 0; i < ek.length; i += 2) c.fillRect(x + ek[i] * sc, y + ek[i + 1] * sc, sc, sc);
      }
      x += 4 * sc;
    }
  }
  const yazGen = (s, sc = 1) => String(s).length * 4 * sc - sc;
  const yazOrt = (c, s, cx, y, renk, sc = 1) => yaz(c, s, Math.round(cx - yazGen(s, sc) / 2), y, renk, sc);

  // ───────────── zıplama menzili kuralı ─────────────
  // Merkezin gidebileceği aralık: [x+2, x+w-2]. Kalkış-iniş yükseklik farkı r; yukarı çıkış zor yönüdür, kural iki yönde de bu sınırla geçerlidir.
  const tUc = r => { const d = ZIP * ZIP - 2 * YERC * r; return d < 0 ? 0 : (ZIP + Math.sqrt(d)) / YERC; };
  const maxdx = r => KATSAYI * HIZ * tUc(r) - 4;
  function ornek(nd) {
    if (!nd.mov) return [{ x: nd.x, y: nd.y }];
    const m = nd.mov, a = [];
    for (let i = 0; i < 5; i++) { const u = i / 4; a.push({ x: m.x0 + (m.x1 - m.x0) * u, y: m.y0 + (m.y1 - m.y0) * u }); }
    return a;
  }
  function erisir(A, B) {   // A ile B (ya da hareketli ise bir konumu) arasında iki yönlü geçiş var mı? Varsa {a,b} ornek çifti.
    const SA = ornek(A), SB = ornek(B);
    for (const a of SA) for (const b of SB) {
      const r = Math.abs(a.y - b.y); if (r > MAXR) continue;
      const aL = a.x + 2, aR = a.x + A.w - 2, bL = b.x + 2, bR = b.x + B.w - 2;
      const gap = Math.max(0, bL - aR, aL - bR);
      if (gap === 0 && r > 0) {   // üst üste biniyorlar: alttaki bir kenardan >=4 taşmalı (üstten yürüyerek inilebilsin)
        const alt = a.y > b.y ? { x: a.x, w: A.w } : { x: b.x, w: B.w }, ust = a.y > b.y ? { x: b.x, w: B.w } : { x: a.x, w: A.w };
        if (!((alt.x + alt.w >= ust.x + ust.w + 4 && ust.x + ust.w <= PX1 - 7) || (alt.x <= ust.x - 4 && ust.x >= PX0 + 7))) continue;
      }
      if (gap <= maxdx(r)) return { a, b };
    }
    return null;
  }
  function kutu(nd) {
    if (!nd.mov) return { x0: nd.x, x1: nd.x + nd.w, y0: nd.y, y1: nd.y };
    const m = nd.mov; return { x0: Math.min(m.x0, m.x1), x1: Math.max(m.x0, m.x1) + nd.w, y0: Math.min(m.y0, m.y1), y1: Math.max(m.y0, m.y1) };
  }
  function cakisir(a, list) {
    const A = kutu(a);
    for (const o of list) { if (o === a) continue; const B = kutu(o); if (A.x0 < B.x1 && A.x1 > B.x0 && A.y0 - 26 < B.y1 && A.y1 + 26 > B.y0) return true; }
    return false;
  }
  // kol durumlarıyla gezi: (düğüm, durum) çiftleri. Bütün kenarlar iki yönlü, kol tekrar çekilerek geri alınır → ulaşılan küme birbirine bağlıdır.
  function gezi(nodes, levNode) {
    const N = nodes.length, adj = Array.from({ length: N }, () => []);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (erisir(nodes[i], nodes[j])) { adj[i].push(j); adj[j].push(i); }
    const act = (i, s) => nodes[i].grp < 0 || nodes[i].grp === s;
    const vis = new Set(["0:0"]), q = [[0, 0]];
    while (q.length) {
      const [i, s] = q.pop();
      for (const j of adj[i]) if (act(j, s) && !vis.has(j + ":" + s)) { vis.add(j + ":" + s); q.push([j, s]); }
      if (i === levNode) { const s2 = 1 - s; if (!vis.has(i + ":" + s2)) { vis.add(i + ":" + s2); q.push([i, s2]); } }
    }
    return { vis, adj };
  }

  // ───────────── bölüm üretimi ─────────────
  function uret(n) {
    const b = ZORLUK.bilgi(n, MEK), z = b.z, r = b.r, mek = new Set(ZORLUK.sec(b, 3));
    const ri = (a, c) => a + Math.floor(r() * (c - a + 1));
    const nodes = []; let id = 0;
    // zemin: 0-2 çukur (su), her çukur kolayca zıplanır
    const pit = z < .22 ? 0 : z < .55 ? 1 : 2, pw = [];
    for (let i = 0; i < pit; i++) pw.push(ri(20, 28));
    const ns = pit + 1; let kalan = (PX1 - PX0) - pw.reduce((a, c) => a + c, 0);
    const uz = [];
    for (let i = 0; i < ns; i++) { const ort = Math.floor(kalan / (ns - i)); const l = i === ns - 1 ? kalan : clamp(ort + ri(-8, 8), 40, kalan - 40 * (ns - 1 - i)); uz.push(l); kalan -= l; }
    let gx = PX0;
    for (let i = 0; i < ns; i++) { nodes.push({ id: id++, x: gx, y: YER, w: uz[i], h: 14, ground: true, grp: -1, mov: null }); gx += uz[i]; if (i < pit) gx += pw[i]; }
    // yüzen platformlar: her yenisi mevcut birine zıplama menzilinde bağlanır
    const hedef = 4 + Math.round(z * 7);
    const ustSay = () => nodes.filter(q => !q.ground).length;
    for (let deneme = 0; ustSay() < hedef && deneme < 800; deneme++) {
      const stat = nodes.filter(q => !q.mov);
      const P = r() < .6 ? stat[Math.max(0, stat.length - 1 - ri(0, 3))] : stat[ri(0, stat.length - 1)];
      const w = z < .3 ? ri(40, 64) : ri(28, 60);
      let nx, ny;
      if (r() < .7) {
        const dy = ri(-24, 34); ny = P.y - dy; const mg = Math.floor(maxdx(Math.abs(dy))); if (mg < 9) continue;
        const gap = ri(8, mg - 1); nx = r() < .5 ? P.x + P.w + gap : P.x - gap - w;
      } else {
        const dy = (r() < .75 ? 1 : -1) * ri(26, 34); ny = P.y - dy; nx = ri(P.x - w + 14, P.x + P.w - 14);
      }
      if (ny < 58 || ny > 222 || nx < PX0 + 2 || nx + w > PX1 - 2) continue;
      const q = { id: 0, x: nx, y: ny, w, h: 8, ground: false, grp: -1, mov: null };
      if (cakisir(q, nodes) || !erisir(P, q)) continue;
      q.id = id++; nodes.push(q);
    }
    // hareketli platformlar (taşıyıcı + onunla ulaşılan platform)
    function hareketliEkle() {
      for (let tr = 0; tr < 80; tr++) {
        const stat = nodes.filter(q => !q.mov), P = stat[ri(0, stat.length - 1)];
        const yatay = r() < .6, yon = r() < .5 ? -1 : 1, mw = 28, per = 4 + r() * 2, ph = r();
        let M, C;
        if (yatay) {
          const my = P.y - ri(-8, 16); if (my < 64 || my > 220) continue;
          const g0 = ri(6, 14), ax = yon > 0 ? P.x + P.w + g0 : P.x - g0 - mw, bx = ax + yon * ri(38, 64);
          if (Math.min(ax, bx) < PX0 + 2 || Math.max(ax, bx) + mw > PX1 - 2) continue;
          M = { id: 0, x: ax, y: my, w: mw, h: 8, ground: false, grp: -1, mov: { x0: ax, y0: my, x1: bx, y1: my, per, ph } };
          const cw = ri(32, 54), cy = my - ri(-10, 24), g2 = ri(8, 16); if (cy < 58 || cy > 222) continue;
          const cx = yon > 0 ? bx + mw + g2 : bx - g2 - cw; if (cx < PX0 + 2 || cx + cw > PX1 - 2) continue;
          C = { id: 0, x: cx, y: cy, w: cw, h: 8, ground: false, grp: -1, mov: null };
        } else {
          const y0 = P.y - ri(0, 6), y1 = y0 - ri(52, 84); if (y1 < 66) continue;
          const g0 = ri(6, 14), ax = yon > 0 ? P.x + P.w + g0 : P.x - g0 - mw; if (ax < PX0 + 2 || ax + mw > PX1 - 2) continue;
          M = { id: 0, x: ax, y: y0, w: mw, h: 8, ground: false, grp: -1, mov: { x0: ax, y0, x1: ax, y1, per, ph } };
          const cw = ri(32, 54), cy = y1 - ri(0, 20), g2 = ri(6, 12); if (cy < 58) continue;
          const cx = yon > 0 ? ax + mw + g2 : ax - g2 - cw; if (cx < PX0 + 2 || cx + cw > PX1 - 2) continue;
          C = { id: 0, x: cx, y: cy, w: cw, h: 8, ground: false, grp: -1, mov: null };
        }
        if (cakisir(M, nodes) || cakisir(C, nodes.concat([M]))) continue;
        if (!erisir(P, M) || !erisir(M, C) || erisir(P, C)) continue;
        M.id = id++; C.id = id++; nodes.push(M, C); return true;
      }
      return false;
    }
    if (mek.has("hareketli")) { hareketliEkle(); if (z > .55) hareketliEkle(); }

    // derinlik (BFS) → kristal ve kapı yerleşimi
    const N = nodes.length, adj = Array.from({ length: N }, () => []);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (erisir(nodes[i], nodes[j])) { adj[i].push(j); adj[j].push(i); }
    const dist = new Array(N).fill(-1); dist[0] = 0; { const q = [0]; while (q.length) { const i = q.shift(); for (const j of adj[i]) if (dist[j] < 0) { dist[j] = dist[i] + 1; q.push(j); } } }
    const sirali = nodes.filter(q => !q.mov).map(q => ({ q, d: dist[q.id], k: r() })).sort((a, c) => (c.d - a.d) || (a.k - c.k)).map(o => o.q);
    const exitNode = sirali.find(q => q.id !== 0) || sirali[0];
    const exit = { x: exitNode.x + exitNode.w - 12, y: exitNode.y, node: exitNode.id };
    // dikenler
    const spikes = [];
    if (mek.has("diken")) {
      const aday = sirali.filter(q => q.w >= 48 && q.id !== 0 && q !== exitNode);
      const say = Math.min(aday.length, 1 + Math.round(z * 3));
      for (let i = 0; i < say; i++) {
        const q = aday[i], sw = r() < .5 ? 8 : 12, sx = ri(q.x + 14, q.x + q.w - 14 - sw);
        spikes.push({ x: sx, w: sw, node: q.id });
      }
    }
    // kristaller
    const K = clamp(3 + Math.round(z * 4), 3, 7), cry = [];
    const yerler = []; sirali.forEach(q => { yerler.push(q); });
    const sayac = {};
    function kristalYeri(q, tur) {
      for (let k = 0; k < 14; k++) {
        const x = ri(q.x + 8, q.x + q.w - 8);
        if (spikes.some(s => s.node === q.id && x > s.x - 6 && x < s.x + s.w + 6)) continue;
        if (q === exitNode && Math.abs(x - exit.x) < 22) continue;
        if (cry.some(c => c.node === q.id && Math.abs(c.x - x) < 16)) continue;
        return x;
      }
      return null;
    }
    for (let tur = 0; tur < 2 && cry.length < K; tur++) for (const q of yerler) {
      if (cry.length >= K) break;
      if (tur === 1 && q.w < 56) continue;
      if (q === exitNode && q.w < 56) continue;
      if ((sayac[q.id] || 0) > tur) continue;
      const x = kristalYeri(q, tur); if (x == null) continue;
      cry.push({ x, y: q.y - 10, node: q.id, got: false, ph: r() * 6 }); sayac[q.id] = (sayac[q.id] || 0) + 1;
    }
    while (cry.length < 3) { const q = yerler[cry.length % yerler.length]; cry.push({ x: q.x + q.w / 2 + cry.length * 3, y: q.y - 10, node: q.id, got: false, ph: 0 }); }
    // devriye böcekleri
    const enem = [];
    if (mek.has("devriye")) {
      const aday = sirali.filter(q => q.w >= 52 && q.id !== 0 && q !== exitNode && !spikes.some(s => s.node === q.id));
      const say = Math.min(aday.length, 1 + Math.round(z * 2));
      for (let i = 0; i < say; i++) { const q = aday[aday.length - 1 - i]; enem.push({ x: q.x + q.w / 2, y: q.y, node: q.id, dir: r() < .5 ? -1 : 1, hiz: 14 + z * 16, alive: true, x0: q.x + 6, x1: q.x + q.w - 6 }); }
    }
    // taş bloklar
    const blocks = [];
    if (mek.has("blok")) {
      const aday = sirali.filter(q => q.w >= 56 && !spikes.some(s => s.node === q.id) && !enem.some(e => e.node === q.id));
      const say = Math.min(aday.length, 1 + (z > .6 ? 1 : 0));
      for (let i = 0; i < say; i++) { const q = aday[i % aday.length]; blocks.push({ blok: true, x: q.x + q.w * (.5 + .15 * (i ? -1 : 1)), y: q.y - 10, vy: 0, on: null, alive: true, ilk: q.id }); }
    }
    // kol + renkli platform grupları (grup 0 ya da 1; kol ikisini birden çevirir). Çözülemezse hiç kol koyma.
    let lever = null;
    if (mek.has("kol")) {
      const aday = nodes.filter(q => !q.mov && !q.ground && q !== exitNode && !spikes.some(s => s.node === q.id) && !enem.some(e => e.node === q.id) && !blocks.some(bl => bl.ilk === q.id));
      const k = (z < .5 ? 1 : 2) + (z > .85 ? 1 : 0);
      for (let dn = 0; dn < 60 && !lever && aday.length >= 2; dn++) {
        nodes.forEach(q => { q.grp = -1; });
        const karisik = aday.slice().sort(() => r() - .5), secilen = karisik.slice(0, Math.min(k, aday.length));
        secilen.forEach((q, i) => { q.grp = i === 0 ? 1 : (r() < .5 ? 0 : 1); });
        const levAday = nodes.filter(q => !q.mov && q.grp < 0 && q.w >= 28 && q !== exitNode && !spikes.some(s => s.node === q.id));
        if (!levAday.length) continue;
        const ln = levAday[ri(0, levAday.length - 1)], lx = ri(ln.x + 8, ln.x + ln.w - 8);
        if (cry.some(c => c.node === ln.id && Math.abs(c.x - lx) < 12) || (ln === exitNode && Math.abs(lx - exit.x) < 16)) continue;
        const g = gezi(nodes, ln.id), ok = i => g.vis.has(i + ":0") || g.vis.has(i + ":1");
        if (cry.every(c => ok(c.node)) && ok(exitNode.id) && nodes.every(q => ok(q.id))) lever = { x: lx, y: ln.y, node: ln.id, s: 0, cool: 0 };
      }
      if (!lever) nodes.forEach(q => { q.grp = -1; });
    }
    const par = Math.round(14 + cry.length * 6 + nodes.length * 2.5);
    return { n, b, z, mek, nodes, cry, exit, spikes, enem, blocks, lever, s: 0, par, start: { x: PX0 + 22, y: YER, node: 0 }, t: 0, sure: 0, olum: 0, yasam: 3 };
  }

  // ───────────── fizik ─────────────
  const aktif = (w, nd) => nd.grp < 0 || nd.grp === w.s;
  const ex = o => (o.blok ? { x0: o.x - 5, x1: o.x + 5 } : { x0: o.x, x1: o.x + o.w });
  function destek(p, o) { const e = ex(o); return p.x + 3 > e.x0 && p.x - 3 < e.x1; }
  function blokVar(w, bl, nx) { for (const o of w.blocks) if (o !== bl && o.alive && Math.abs(o.x - nx) < 10 && Math.abs(o.y - bl.y) < 9) return true; return false; }
  function fizik(w, p, inp, dt) {
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    if (p.on && ((!p.on.blok && !aktif(w, p.on)) || (p.on.blok && !p.on.alive) || !destek(p, p.on))) p.on = null;
    if (p.on) { p.coy = KOYOT; p.y = p.on.y; } else p.coy -= dt;
    let nx = p.x + dir * HIZ * dt; if (dir) p.face = dir;
    for (const bl of w.blocks) {
      if (!bl.alive || dir === 0) continue;
      if (!(p.y - 12 < bl.y + 10 - .01 && p.y > bl.y + .01)) continue;
      if (nx + 3.5 > bl.x - 5 && nx - 3.5 < bl.x + 5) {
        const it = dir * HIZ * .5 * dt, yeni = bl.x + it;
        if (yeni - 5 >= PX0 + 1 && yeni + 5 <= PX1 - 1 && !blokVar(w, bl, yeni)) { bl.x = yeni; nx = p.x + it; } else nx = p.x;
      }
    }
    p.x = clamp(nx, PX0 + 3.5, PX1 - 3.5);
    if (p.on && !destek(p, p.on)) p.on = null;
    if (p.buf > 0 && (p.on || p.coy > 0)) { p.vy = -ZIP; p.on = null; p.coy = 0; p.buf = 0; p.zipladi = true; }
    p.buf -= dt;
    if (!p.on) {
      p.vy += YERC * dt; const py = p.y; p.y += p.vy * dt;
      if (p.vy >= 0) {
        let best = null;
        for (const nd of w.nodes) if (aktif(w, nd) && p.x + 3 > nd.x && p.x - 3 < nd.x + nd.w && py <= nd.y + (nd.mov ? 3 : .001) && p.y >= nd.y && (!best || nd.y < best.y)) best = nd;
        for (const bl of w.blocks) if (bl.alive && p.x + 3 > bl.x - 5 && p.x - 3 < bl.x + 5 && py <= bl.y + .001 && p.y >= bl.y && (!best || bl.y < best.y)) best = bl;
        if (best) { p.y = best.y; p.vy = 0; p.on = best; p.coy = KOYOT; p.indi = true; }
      } else {
        for (const bl of w.blocks) if (bl.alive && p.x + 3.5 > bl.x - 5 && p.x - 3.5 < bl.x + 5 && py - 12 >= bl.y + 10 - .01 && p.y - 12 < bl.y + 10) { p.y = bl.y + 22; p.vy = 0; }
      }
    }
    if (dir && p.on) p.anim += dt; else if (!p.on) p.anim += dt * .5;
  }
  function blokAdim(w, dt) {
    for (const bl of w.blocks) {
      if (!bl.alive) continue;
      if (bl.on) { const o = bl.on; if (!aktif(w, o) || bl.x + 5 <= o.x || bl.x - 5 >= o.x + o.w) bl.on = null; else bl.y = o.y - 10; }
      if (!bl.on) {
        bl.vy += YERC * dt; const by = bl.y + 10; bl.y += bl.vy * dt; const nb = bl.y + 10;
        for (const nd of w.nodes) if (aktif(w, nd) && bl.x + 5 > nd.x && bl.x - 5 < nd.x + nd.w && by <= nd.y + (nd.mov ? 3 : .001) && nb >= nd.y) { bl.y = nd.y - 10; bl.vy = 0; bl.on = nd; break; }
        if (bl.y > SU + 6) bl.alive = false;
      }
    }
  }

  // ───────────── durum ─────────────
  let kip = "normal", gunBilgi = null, susTak = {}, L = null, P = null, durum = "menu", cur = 1, parc = [], tm = 0, bg = null, bgLvl = 0, K = 3, ctx = null, kpx = 1, tur = null, kayit_ = null;
  const inp = { l: 0, r: 0 };
  const cv = $("tuval"), dokunmatik = (window.matchMedia && matchMedia("(pointer: coarse)").matches) || "ontouchstart" in window;
  if (dokunmatik) document.body.classList.add("dokunmatik");

  function kahramanYeni() { return { x: L.start.x, y: L.start.y, vy: 0, on: L.nodes[0], face: 1, coy: KOYOT, buf: 0, anim: 0, dead: false, dt: 0, inv: 0, zipladi: false, indi: false }; }
  function seviyeKur(n) {
    L = uret(n); cur = n; P = kahramanYeni(); parc = []; bg = null; tur = null;
    L.blocks.forEach(bl => { bl.on = L.nodes.find(q => q.id === bl.ilk) || null; });
  }
  function nodeById(id) { return L.nodes[id]; }
  function parcacik(x, y, adet, renk, hiz = 50) { for (let i = 0; i < adet; i++) parc.push({ x, y, vx: (Math.random() - .5) * hiz * 2, vy: -Math.random() * hiz - 10, t: .5 + Math.random() * .4, c: renk }); }

  function dunyaAdim(dt, durmak) {
    L.t += dt;
    for (const nd of L.nodes) if (nd.mov) {
      const m = nd.mov, u = (1 - Math.cos(2 * Math.PI * (L.t / m.per + m.ph))) / 2;
      const nx = m.x0 + (m.x1 - m.x0) * u, ny = m.y0 + (m.y1 - m.y0) * u, dx = nx - nd.x, dy = ny - nd.y;
      nd.x = nx; nd.y = ny;
      if (!durmak && P && P.on === nd) { P.x += dx; P.y += dy; }
      for (const bl of L.blocks) if (bl.alive && bl.on === nd) { bl.x += dx; }
    }
  }
  function guncelle(dt) {
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (let i = 0; i < n; i++) {
      dunyaAdim(h, false);
      if ((durum === "oyun" || durum === "demo") && !P.dead) fizik(L, P, inp, h);
      blokAdim(L, h);
    }
    mantik(dt);
  }
  function mantik(dt) {
    tm += dt;
    for (const q of parc) { q.t -= dt; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    parc = parc.filter(q => q.t > 0);
    // böcekler
    for (const e of L.enem) if (e.alive) {
      const nd = nodeById(e.node); e.x += e.dir * e.hiz * dt; if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } else if (e.x > e.x1) { e.x = e.x1; e.dir = -1; } e.y = nd.y;
    }
    if (durum !== "oyun" && durum !== "demo") return;
    if (P.dead) {
      P.dt += dt;
      if (P.dt > 1.05) {
        if (L.yasam <= 0) { if (durum === "demo") L.demoOldu = true; else bitir(false); return; }
        const y = P; Object.assign(P, kahramanYeni()); P.inv = 1.6; y.dead = false;
      }
      return;
    }
    L.sure += dt; if (P.inv > 0) P.inv -= dt;
    if (P.zipladi) { P.zipladi = false; SFX.zipla(); }
    if (P.indi) { P.indi = false; }
    if (P.on && inp.l ^ inp.r && ((tm * 8) | 0) % 3 === 0 && (P.anim * 8 | 0) !== kayit_) { kayit_ = P.anim * 8 | 0; if (kayit_ % 2 === 0) SFX.adim(); }
    const px0 = P.x - 3.5, px1 = P.x + 3.5, py0 = P.y - 12, py1 = P.y;
    // kristaller
    for (const c of L.cry) if (!c.got && px1 > c.x - 4 && px0 < c.x + 4 && py1 > c.y - 5 && py0 < c.y + 5) { c.got = true; L.topKr = (L.topKr || 0) + 1; parcacik(c.x, c.y, 10, "#8ff3fa", 60); SFX.kristal(); }
    // kol
    if (L.lever) {
      const lv = L.lever; if (lv.cool > 0) lv.cool -= dt;
      const ust = nodeById(lv.node); lv.y = ust.y;
      if (lv.cool <= 0 && px1 > lv.x - 4 && px0 < lv.x + 4 && py1 > lv.y - 10 && py0 < lv.y) { lv.s = 1 - lv.s; L.s = lv.s; lv.cool = .7; L.kolSay = (L.kolSay || 0) + 1; SFX.kol(); parcacik(lv.x, lv.y - 8, 8, lv.s ? "#f0a24a" : "#58d6c9", 40); }
    }
    // dikenler
    for (const s of L.spikes) { const nd = nodeById(s.node); if (px1 > s.x + 1 && px0 < s.x + s.w - 1 && py1 > nd.y - 4 && py0 < nd.y) olum(); }
    // böcek çarpışması / ezme
    for (const e of L.enem) if (e.alive && px1 > e.x - 5 && px0 < e.x + 5 && py1 > e.y - 7 && py0 < e.y) {
      if (P.vy > 20 && P.y <= e.y - 3) { e.alive = false; L.ezSay = (L.ezSay || 0) + 1; P.vy = -150; P.on = null; P.coy = 0; SFX.ez(); parcacik(e.x, e.y - 3, 10, "#3fb4a8", 60); } else olum();
    }
    // su
    if (!P.on && P.y > SU + 2) { parcacik(P.x, SU, 12, "#8fe3f0", 70); olum(); }
    // kapı
    const hepsi = L.cry.every(c => c.got);
    if (hepsi && !L.kapiAcik) { L.kapiAcik = true; SFX.kapi(); if (durum === "oyun" && (!E.gor.kapi || L.n === 1)) { E.gor.kapi = 1; ekKaydet(); ipucuGoster(t("ipKapi"), 3); } }
    if (hepsi && Math.abs(P.x - L.exit.x) < 7 && py1 > L.exit.y - 22 && py0 < L.exit.y) { if (durum === "demo") L.demoTamam = true; else bitir(true); }
    else if (!hepsi && Math.abs(P.x - L.exit.x) < 7 && py1 > L.exit.y - 22 && py0 < L.exit.y && !(L.kapiIp > tm)) { L.kapiIp = tm + 3; ipucuGoster(t("kapiKapali"), 1.6); }
  }
  function olum() {
    if (P.dead || P.inv > 0) return;
    P.dead = true; P.dt = 0; P.vy = -140; L.yasam--; L.olum++; SFX.olum(); parcacik(P.x, P.y - 6, 14, "#ffd56a", 70);
  }
  function yildizHesap() {
    const bos = L.olum === 0;
    return bos && L.sure <= L.par ? 3 : (bos || L.sure <= L.par * 1.6) ? 2 : 1;
  }
  function bitir(kazandi) {
    durum = "bitti"; muzikAyarla();
    const ozel = kip === "misafir" || kip === "gunluk";
    if (kazandi) {
      SFX.zafer(); const y = yildizHesap(); L.yildiz = y;
      if (!ozel) {
        if (!S.yildiz[L.n] || S.yildiz[L.n] < y) S.yildiz[L.n] = y;
        if (L.n < 1000) S.max = Math.max(S.max, L.n + 1); else S.max = Math.max(S.max, 1000);
        kaydet();
      }
    }
    sonucPaneli(kazandi);
    try { if (window.TP_CK) TP_CK.bitti(kazandi, L, kip, gunBilgi, E, ekKaydet); } catch (e) {}
  }

  // ───────────── çizim ─────────────
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function tasDuvar(c, x0, y0, ci) {
    for (let y = y0, j = 0; y < ALT; y += 16, j++) {
      const h = Math.min(16, ALT - y);
      R(c, x0, y, 16, h, "#8a7a68"); R(c, x0, y, 16, 1, "#a8987f"); R(c, x0, y, 1, h, "#a8987f"); R(c, x0 + 15, y, 1, h, "#5d5144"); R(c, x0, y + h - 1, 16, 1, "#5d5144");
      const k = (j + ci) % 3;
      if (h < 16) continue;
      if (k === 0) { R(c, x0 + 4, y + 4, 8, 1, "#5d5144"); R(c, x0 + 4, y + 4, 1, 8, "#5d5144"); R(c, x0 + 4, y + 11, 8, 1, "#5d5144"); R(c, x0 + 11, y + 6, 1, 6, "#5d5144"); R(c, x0 + 7, y + 7, 3, 1, "#5d5144"); }
      else if (k === 1) { R(c, x0 + 3, y + 5, 10, 1, "#5d5144"); R(c, x0 + 3, y + 10, 10, 1, "#5d5144"); R(c, x0 + 7, y + 3, 2, 10, "#5d5144"); R(c, x0 + 6, y + 7, 4, 2, "#a8987f"); }
      else { R(c, x0 + 4, y + 4, 3, 3, "#5d5144"); R(c, x0 + 9, y + 4, 3, 3, "#5d5144"); R(c, x0 + 5, y + 10, 6, 2, "#5d5144"); R(c, x0 + 7, y + 7, 2, 3, "#a8987f"); }
    }
  }
  function kristalIkon(c, x, y, ph) {
    R(c, x - 1, y - 4, 2, 1, "#c9fbff"); R(c, x - 2, y - 3, 4, 1, "#52e0e8"); R(c, x - 3, y - 2, 6, 3, "#2ec4d8"); R(c, x - 2, y + 1, 4, 1, "#1a97ae"); R(c, x - 1, y + 2, 2, 1, "#1a97ae");
    R(c, x - 2, y - 2, 1, 2, "#c9fbff");
  }
  function kalpIkon(c, x, y, col) { R(c, x, y, 2, 1, col); R(c, x + 3, y, 2, 1, col); R(c, x, y + 1, 5, 2, col); R(c, x + 1, y + 3, 3, 1, col); R(c, x + 2, y + 4, 1, 1, col); }
  function totem(c, x, y) {
    R(c, x - 12, y - 8, 24, 8, "#7d5a3b"); R(c, x - 12, y - 8, 24, 1, "#a07a52"); R(c, x - 12, y - 1, 24, 1, "#4e3622");
    R(c, x - 9, y - 22, 18, 14, "#8f6a47"); R(c, x - 9, y - 22, 18, 1, "#b08a60"); R(c, x - 9, y - 9, 18, 1, "#4e3622");
    R(c, x - 6, y - 19, 4, 4, "#2b1d10"); R(c, x + 2, y - 19, 4, 4, "#2b1d10"); R(c, x - 5, y - 18, 2, 2, "#52e0e8"); R(c, x + 3, y - 18, 2, 2, "#52e0e8");
    R(c, x - 5, y - 12, 10, 2, "#2b1d10"); R(c, x - 4, y - 12, 2, 1, "#e8dcc0"); R(c, x + 2, y - 12, 2, 1, "#e8dcc0");
    R(c, x - 7, y - 36, 14, 14, "#7d5a3b"); R(c, x - 7, y - 36, 14, 1, "#a07a52"); R(c, x - 4, y - 32, 3, 3, "#2b1d10"); R(c, x + 1, y - 32, 3, 3, "#2b1d10"); R(c, x - 3, y - 26, 6, 2, "#2b1d10");
    R(c, x - 13, y - 30, 6, 4, "#7d5a3b"); R(c, x + 7, y - 30, 6, 4, "#7d5a3b");
    R(c, x - 6, y - 42, 12, 6, "#3f9a2a"); R(c, x - 3, y - 46, 6, 4, "#5cc43a"); R(c, x - 9, y - 40, 4, 3, "#2f7a20"); R(c, x + 5, y - 40, 4, 3, "#2f7a20");
  }
  function bgYap() {
    if (!bg) { bg = document.createElement("canvas"); bg.width = W; bg.height = H; }
    const c = bg.getContext("2d");
    for (let y = BANT; y < ALT; y += 8) for (let x = PX0; x < PX1; x += 8) R(c, x, y, 8, 8, ((x + y) >> 3) % 2 ? "#5aa6e8" : "#63ade9");
    tasDuvar(c, 0, BANT, 0); tasDuvar(c, PX1, BANT, 1);
    R(c, 0, 0, W, BANT, "#0a0f12"); R(c, 0, BANT - 1, W, 1, "#d9a441"); R(c, 0, BANT - 2, W, 1, "#7c520f");
    R(c, 0, ALT, W, H - ALT, "#0a0f12"); R(c, 0, ALT, W, 1, "#d9a441"); R(c, 0, ALT + 1, W, 1, "#7c520f");
    yazOrt(c, t("baslik"), W / 2 + 1, 6, "#3a2406", 2); yazOrt(c, t("baslik"), W / 2, 5, "#f0b840", 2);
    kristalIkon(c, 12, 10, 0); kristalIkon(c, W - 12, 10, 0);
    // zemin üstündeki süsler (totem ortada, çiçekler)
    const merkez = L.nodes.find(q => q.ground && 112 > q.x + 14 && 112 < q.x + q.w - 14);
    if (merkez) totem(c, 112, YER);
    let h = (L.n * 2654435761) >>> 0; const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
    for (const q of L.nodes) if (q.ground) for (let k = 0; k < Math.floor(q.w / 22); k++) {
      const fx = Math.floor(q.x + 6 + rnd() * (q.w - 12));
      if (merkez && Math.abs(fx - 112) < 18) continue;
      const col = ["#ff7fb0", "#ffd24a", "#ff8a5c", "#d7a6ff"][Math.floor(rnd() * 4)];
      R(c, fx, YER - 5, 1, 5, "#2f7a20"); R(c, fx - 1, YER - 3, 3, 1, "#3f9a2a"); R(c, fx - 1, YER - 8, 3, 3, col); R(c, fx, YER - 7, 1, 1, "#fff2a8");
      if (rnd() < .5) { R(c, fx + 5, YER - 3, 1, 3, "#3f9a2a"); R(c, fx + 4, YER - 4, 3, 1, "#5cc43a"); }
    }
    bgLvl = L.n;
  }
  function suCiz(c) {
    R(c, PX0, SU, PX1 - PX0, ALT - SU, "#2a8fa8");
    for (let y = 0, j = 0; y < ALT - SU; y += 4, j++) for (let x = PX0 - 8; x < PX1; x += 12) { const o = (Math.sin(tm * 1.6 + j * 1.3 + x * .1) * 3) | 0; const xx = x + (j % 2) * 6 + o; if (xx >= PX0 && xx + 6 <= PX1) R(c, xx, SU + y + 1, 6, 1, j ? "#4fc0d6" : "#8fe3f0"); }
    R(c, PX0, SU, PX1 - PX0, 1, "#b8f0f8");
  }
  const GRP = ["#58d6c9", "#f0a24a"];
  function platCiz(c, nd) {
    const x = Math.round(nd.x), y = Math.round(nd.y), w = nd.w;
    const act = aktif(L, nd);
    if (!act) {
      c.globalAlpha = .6; const col = GRP[nd.grp];
      for (let i = 0; i < w; i += 3) { R(c, x + i, y, 2, 1, col); R(c, x + i, y + 7, 2, 1, col); }
      for (let i = 0; i < 8; i += 3) { R(c, x, y + i, 1, 2, col); R(c, x + w - 1, y + i, 1, 2, col); }
      c.globalAlpha = 1; return;
    }
    if (nd.mov) {
      R(c, x, y, w, 3, "#d8c9a2"); R(c, x, y + 3, w, 5, "#7a6a58"); R(c, x, y + 3, 2, 5, "#d9a441"); R(c, x + w - 2, y + 3, 2, 5, "#d9a441");
      R(c, x + 4, y + 4, w - 8, 1, "#9a8a76"); R(c, x + 2, y + 8, w - 4, 1, "#4e4234"); R(c, x + 6, y + 9, w - 12, 1, "#4e4234");
      for (let i = 8; i < w - 8; i += 8) R(c, x + i, y + 5, 3, 2, "#d9a441");
      return;
    }
    const g = nd.grp < 0 ? "#6ccf3a" : GRP[nd.grp], gd = nd.grp < 0 ? "#3f9a2a" : (nd.grp ? "#c0781f" : "#2a9a90");
    const hh = nd.h;
    R(c, x, y, w, 2, g); R(c, x, y + 2, w, 1, gd); R(c, x, y + 3, w, hh - 3, "#7a5230");
    for (let i = 0; i < w; i += 5) { R(c, x + i, y - 1, 1, 1, g); if (i % 10 === 0) R(c, x + i + 2, y + 3, 2, 1, gd); }
    for (let i = 0; i < w; i += 7) { R(c, x + i + ((i * 13) % 5), y + 5 + ((i * 7) % Math.max(1, hh - 6)), 2, 1, "#5a3a1a"); R(c, x + i + 3, y + 4 + ((i * 3) % Math.max(1, hh - 6)), 1, 1, "#9a6a3d"); }
    if (!nd.ground) { R(c, x, y + 3, 1, hh - 3, "#5a3a1a"); R(c, x + w - 1, y + 3, 1, hh - 3, "#5a3a1a"); R(c, x + 2, y + hh, w - 4, 1, "#5a3a1a"); R(c, x + 5, y + hh + 1, w - 10, 1, "#5a3a1a"); }
    else { R(c, x, y + hh - 1, w, 1, "#4e3622"); R(c, x, y + 3, 1, hh - 3, "#5a3a1a"); R(c, x + w - 1, y + 3, 1, hh - 3, "#5a3a1a"); }
  }
  function diken(c, sx, sw, y) { for (let k = 0; k < sw; k += 4) { R(c, sx + k + 1, y - 5, 2, 2, "#e8edf5"); R(c, sx + k, y - 3, 4, 2, "#aab3c4"); R(c, sx + k, y - 1, 4, 1, "#6b7388"); } }
  function kapiCiz(c, x, y, acik) {
    R(c, x - 8, y - 22, 16, 22, "#6d6254"); R(c, x - 8, y - 22, 16, 1, "#9a8a76"); R(c, x - 8, y - 22, 1, 22, "#9a8a76"); R(c, x + 7, y - 22, 1, 22, "#4e4234");
    R(c, x - 5, y - 19, 10, 19, acik ? (((tm * 6) | 0) % 2 ? "#fff0b8" : "#ffe08a") : "#1a1410");
    R(c, x - 4, y - 20, 8, 1, acik ? "#ffe08a" : "#1a1410"); R(c, x - 6, y - 21, 12, 1, "#6d6254");
    if (!acik) { R(c, x - 1, y - 12, 2, 3, "#d9a441"); R(c, x - 2, y - 13, 4, 1, "#d9a441"); R(c, x - 4, y - 19, 1, 19, "#3a2e22"); R(c, x + 3, y - 19, 1, 19, "#3a2e22"); }
    else { R(c, x - 1, y - 14, 2, 2, "#fff"); R(c, x - 3, y - 8 + (((tm * 4) | 0) % 3), 1, 1, "#fff"); R(c, x + 2, y - 10, 1, 1, "#fff"); }
  }
  function bocekCiz(c, e) {
    const x = Math.round(e.x), y = Math.round(e.y), f = e.dir, a = ((tm * 8) | 0) % 2;
    R(c, x - 4, y - 2 + a, 1, 2 - a, "#1a4a48"); R(c, x - 1, y - 2 - a + 1, 1, 2, "#1a4a48"); R(c, x + 2, y - 2 + a, 1, 2 - a, "#1a4a48"); R(c, x + 4, y - 2, 1, 2, "#1a4a48");
    R(c, x - 5, y - 6, 10, 4, "#2e8c8a"); R(c, x - 4, y - 7, 8, 1, "#3fb4a8"); R(c, x - 3, y - 6, 3, 1, "#8ff3e8"); R(c, x - 1, y - 6, 1, 4, "#1d6462");
    R(c, f > 0 ? x + 3 : x - 5, y - 5, 2, 2, "#e04a3a"); R(c, f > 0 ? x + 4 : x - 5, y - 5, 1, 1, "#fff");
  }
  function blokCiz(c, bl) {
    const x = Math.round(bl.x) - 5, y = Math.round(bl.y);
    R(c, x, y, 10, 10, "#8a7a68"); R(c, x, y, 10, 1, "#b8a88f"); R(c, x, y, 1, 10, "#a8987f"); R(c, x + 9, y, 1, 10, "#5d5144"); R(c, x, y + 9, 10, 1, "#5d5144");
    R(c, x + 3, y + 3, 4, 4, "#6d6254"); R(c, x + 4, y + 4, 2, 2, "#d9a441");
  }
  function leverCiz(c, lv) {
    const x = Math.round(lv.x), y = Math.round(lv.y), s = lv.s;
    R(c, x - 4, y - 3, 8, 3, "#6d6254"); R(c, x - 4, y - 3, 8, 1, "#9a8a76"); R(c, x - 2, y - 4, 4, 1, "#4e4234");
    const pts = s ? [[1, -5], [2, -7], [3, -9], [4, -10]] : [[-2, -5], [-3, -7], [-4, -9], [-5, -10]];
    for (const [dx, dy] of pts) R(c, x + dx, y + dy, 2, 2, "#c9b68e");
    const k = pts[3]; R(c, x + k[0] - 1, y + k[1] - 2, 4, 4, GRP[s]); R(c, x + k[0], y + k[1] - 1, 1, 1, "#fff");
  }
  function kahramanCiz(c, p) {
    const x = Math.round(p.x), y = Math.round(p.y), f = p.face;
    if (p.dead) { // dönerek uçar
      const r = Math.floor(p.dt * 8) % 4; c.save(); c.translate(x, y - 6); c.rotate(r * Math.PI / 2); c.translate(-x, -(y - 6));
      kahramanGovde(c, x, y, f, p, true); c.restore(); return;
    }
    if (p.inv > 0 && ((p.inv * 14) | 0) % 2) return;
    kahramanGovde(c, x, y, f, p, false);
  }
  function kahramanGovde(c, x, y, f, p, olu) {
    const havada = !p.on, kos = p.on && (inp.l ^ inp.r) && !olu, kare = ((p.anim * 10) | 0) % 2;
    // jetpack (arkada)
    const bx = x - f * 5;
    R(c, bx - 2, y - 10, 4, 7, "#8e98ad"); R(c, bx - 2, y - 10, 4, 1, "#c3cada"); R(c, bx - 2, y - 4, 4, 1, "#5d667c"); R(c, bx - 1, y - 9, 1, 4, "#b8c0d2");
    if (havada && p.vy < 0 && !olu) { const fl = ((tm * 30) | 0) % 2; R(c, bx - 1, y - 3, 2, 2 + fl, "#ffb02e"); R(c, bx, y - 3, 1, 1 + fl, "#fff0a0"); }
    // bacaklar
    const bacak = "#5a3a1a";
    if (havada) { R(c, x - 3, y - 3, 2, 3 - ((p.vy < 0) ? 1 : 0), bacak); R(c, x + 1, y - 3, 2, 2, bacak); }
    else if (kos) { if (kare) { R(c, x - 3, y - 3, 2, 3, bacak); R(c, x + 1, y - 2, 2, 2, bacak); R(c, x + 1 + f, y - 2, 1, 1, bacak); } else { R(c, x - 3, y - 2, 2, 2, bacak); R(c, x + 1, y - 3, 2, 3, bacak); R(c, x - 3 - f, y - 2, 1, 1, bacak); } }
    else { R(c, x - 3, y - 3, 2, 3, bacak); R(c, x + 1, y - 3, 2, 3, bacak); }
    // gövde
    R(c, x - 3, y - 8, 6, 5, "#6a9f3b"); R(c, x - 3, y - 8, 6, 1, "#8bc15a"); R(c, x - 3, y - 5, 6, 1, "#5a3a1a"); R(c, x + (f > 0 ? 1 : -2), y - 7, 1, 2, "#e8dcc0");
    const kol = (havada || kos) && ((havada && p.vy < 0) || (kos && kare));
    R(c, x + (f > 0 ? 2 : -4), y - 7 - (kol ? 1 : 0), 2, 3, "#f2c08a");
    // baş + kask + gözlük
    R(c, x - 3, y - 12, 6, 4, "#f2c08a"); R(c, x - 4, y - 14, 8, 3, "#e8a02a"); R(c, x - 4, y - 14, 8, 1, "#ffd56a"); R(c, f > 0 ? x - 1 : x - 5, y - 12, 5, 1, "#b87a1a");
    R(c, f > 0 ? x : x - 3, y - 11, 3, 2, "#9fe8ff"); R(c, f > 0 ? x + 2 : x - 3, y - 11, 1, 2, "#2b3a4a"); R(c, f > 0 ? x : x - 3, y - 11, 1, 1, "#fff");
    susCiz(c, x, y, f, olu);
  }
  // takılı süsler (çekirdekteki Süsler ekranından): yalnız görünüm, kayda yazılmaz
  function susCiz(c, x, y, f, olu) {
    if (susTak.sapka === "s1") { R(c, x - 5, y - 15, 10, 1, "#7a4a1a"); R(c, x - 3, y - 17, 6, 2, "#9a6a2a"); R(c, x - 3, y - 15, 6, 1, "#c8323c"); }
    else if (susTak.sapka === "s2") { R(c, x - 4, y - 16, 8, 2, "#ffd56a"); R(c, x - 4, y - 18, 1, 2, "#ffd56a"); R(c, x - 1, y - 18, 2, 2, "#ffd56a"); R(c, x + 3, y - 18, 1, 2, "#ffd56a"); R(c, x - 1, y - 16, 2, 1, "#e0425a"); }
    if (susTak.boyun === "s3") { R(c, x - 3, y - 9, 6, 1, "#d8344a"); R(c, x + (f > 0 ? -4 : 3), y - 9, 1, 3, "#d8344a"); }
    else if (susTak.boyun === "s4") { R(c, x - 2, y - 9, 4, 1, "#d9b44a"); R(c, x - 1, y - 8, 2, 2, "#ffd56a"); R(c, x, y - 8, 1, 1, "#fff3d6"); }
    const mx = x + (f > 0 ? 4 : -6);
    if (susTak.el === "s5") { R(c, mx, y - 10, 2, 4, "#7a4a1a"); const fl = ((tm * 12) | 0) % 2; R(c, mx - 1, y - 13 - fl, 4, 3 + fl, "#ffb02e"); R(c, mx, y - 12 - fl, 2, 2, "#fff0a0"); }
    else if (susTak.el === "s6") { R(c, mx, y - 10, 2, 7, "#7a4a1a"); R(c, mx - 1, y - 13, 4, 3, "#52e0e8"); R(c, mx, y - 13, 1, 1, "#fff"); }
  }
  function ciz() {
    const c = ctx; c.setTransform(kpx, 0, 0, kpx, 0, 0); c.imageSmoothingEnabled = false;
    if (!L) return;
    if (!bg || bgLvl !== L.n) bgYap();
    c.drawImage(bg, 0, 0);
    suCiz(c);
    for (const nd of L.nodes) platCiz(c, nd);
    for (const s of L.spikes) diken(c, s.x, s.w, nodeById(s.node).y);
    if (L.lever) leverCiz(c, L.lever);
    kapiCiz(c, L.exit.x, nodeById(L.exit.node).y, L.cry.every(q => q.got));
    for (const q of L.cry) if (!q.got) { const bob = Math.sin(tm * 3 + q.ph) * 1.5; kristalIkon(c, Math.round(q.x), Math.round(q.y + bob), 0); if (((tm * 5 + q.ph) | 0) % 6 === 0) R(c, q.x + 3, q.y - 3 + bob, 1, 1, "#fff"); }
    for (const bl of L.blocks) if (bl.alive) blokCiz(c, bl);
    for (const e of L.enem) if (e.alive) bocekCiz(c, e);
    if (P && (durum === "oyun" || durum === "dur" || durum === "bitti" || durum === "demo")) kahramanCiz(c, P);
    for (const q of parc) R(c, q.x, q.y, 1, 1, q.c);
    // HUD (alt şerit)
    R(c, 0, ALT + 2, W, H - ALT - 2, "#0a0f12");
    const got = L.cry.filter(q => q.got).length;
    kristalIkon(c, 22, ALT + 9, 0); yaz(c, got + "/" + L.cry.length, 29, ALT + 6, "#fff3d6");
    yaz(c, "LV " + L.n, 70, ALT + 6, "#f0b840");
    for (let i = 0; i < 3; i++) kalpIkon(c, 110 + i * 7, ALT + 6, i < L.yasam ? "#ff5f7a" : "#3a2a30");
    const sn = Math.floor(L.sure); yaz(c, Math.floor(sn / 60) + ":" + String(sn % 60).padStart(2, "0"), 172, ALT + 6, "#fff3d6");
  }

  // ───────────── arayüz ─────────────
  function olcekle() {
    const a = $("alan"), dpr = window.devicePixelRatio || 1;
    const sd = Math.max(1, Math.min((a.clientWidth - 14) * dpr / W, (a.clientHeight - 14) * dpr / H));   // cihaz pikseli cinsinden sığan ölçek
    let k = Math.max(1, Math.floor(sd)); if (sd / k >= 1.2) k++;   // tam sayı kat; arada çok boşluk kalıyorsa bir üst kat, CSS ile hafifçe küçülür
    const cs = k > Math.floor(sd) ? sd : k;
    cv.width = W * k; cv.height = H * k; kpx = k;
    cv.style.width = (W * cs / dpr + 6) + "px"; cv.style.height = (H * cs / dpr + 6) + "px";
    ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  }
  function ipucuSira(l) { clearTimeout(ipucuSira.z); $("ipucu").classList.add("gizli"); if (!l.length) return; ipucuGoster(l[0], 4.5); if (l.length > 1) ipucuSira.z = setTimeout(() => { if (durum === "oyun") ipucuSira(l.slice(1)); }, 4800); }
  function ipucuGoster(m, sn = 4) { const e = $("ipucu"); e.textContent = m; const ar = $("alan").getBoundingClientRect(), cr = cv.getBoundingClientRect(); e.style.bottom = "auto"; e.style.top = Math.round(cr.top - ar.top + (cr.height * (BANT + 8) / H)) + "px"; e.classList.remove("gizli"); clearTimeout(ipucuGoster.z); ipucuGoster.z = setTimeout(() => e.classList.add("gizli"), sn * 1000); }
  const katman = $("katman");
  function panel(html) { $("ipucu").classList.add("gizli"); katman.innerHTML = '<div class="panel">' + html + "</div>"; katman.classList.remove("gizli"); }
  function panelKapat() { katman.classList.add("gizli"); katman.innerHTML = ""; }
  const yildizStr = n => '<span class="yildiz">' + [1, 2, 3].map(i => (i <= n ? "<b>★</b>" : "★")).join("") + "</span>";
  function metinlerYenile() {
    $("ust-baslik").textContent = t("baslik"); $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur"); document.documentElement.lang = dil(); document.documentElement.dir = dil() === "ar" ? "rtl" : "ltr"; document.title = t("ad");
    document.querySelectorAll("#kontrol [data-k]").forEach(b => { const a = t({ l: "sol", r: "sag", z: "zipla" }[b.dataset.k]); b.setAttribute("aria-label", a); b.title = a; });
    bg = null;
  }
  function menuAc() {
    durum = "menu"; kip = "normal"; gunBilgi = null; muzikAyarla(); seviyeKur(clamp(S.max, 1, 1000)); durum = "menu";
    panel(`<h1>${t("baslik")}</h1><p>${t("altyazi")}</p>
      <button class="dugme" data-a="oyna">▶ ${t("oyna")} · ${t("seviye", { n: Math.min(S.max, 1000) })}</button>
      <div class="ck-sira" id="ck-sira"><button type="button" class="ck-giris-dugme ck-etiketli ck-tp-dugme" data-a="sec"><span class="ck-giris-simge" aria-hidden="true">📋</span><span class="ck-giris-ad">${t("seviyeler")}</span></button></div>
      <div class="ikili"><button class="dugme ikinci" data-a="nasil">❓ ${t("nasil")}</button><button class="dugme ikinci" data-a="demo">▶ ${t("demoBtn")}</button></div>
      <div class="ikili"><button class="dugme ikinci" data-a="ayar">⚙ ${t("ayarlar")}</button><a class="dugme ikinci" href="/">🏠 ${t("ana")}</a></div>
      ${dokunmatik ? "" : `<p style="margin:6px 0 0;font-size:12px;color:#b9ac8c">${t("kisa")}</p>`}`);
    try { if (window.TP_CK) TP_CK.menuDugmeleri($("ck-sira")); } catch (e) {}
    if (!E.demo && !menuAc.ilk) { menuAc.ilk = 1; setTimeout(() => { if (durum === "menu" && window.TP_EGITIM && !E.demo) TP_EGITIM.oner(); }, 700); }
  }
  function oyna(n, k, bilgi) {
    if (!(n >= 1 && n <= 1000)) return;
    kip = k || "normal"; gunBilgi = bilgi || null;
    audio(); seviyeKur(n); durum = "oyun"; panelKapat(); inp.l = inp.r = 0; muzikAyarla(); metinlerYenile();
    const l = [];
    if (kip === "misafir") l.push(t("misafirNot"));
    if (n === 1 && !E.gor.ip0) { E.gor.ip0 = 1; l.push(t("ip0")); }
    else if (n === 1 && E.gor.ip0 && !E.gor.kapi) l.push(t("ip0"));
    for (const m of MEK) if (L.mek.has(m) && !E.gor[m] && L.b.acik.includes(m)) { E.gor[m] = 1; l.push(t("ip" + m)); }
    ekKaydet();
    ipucuSira(l);
  }
  function secAc(sayfa) {
    durum = "sec"; const top = 34; sayfa = clamp(sayfa == null ? Math.floor((Math.min(S.max, 1000) - 1) / 30) : sayfa, 0, top - 1);
    let h = "", i0 = sayfa * 30 + 1;
    for (let i = 0; i < 30; i++) {
      const n = i0 + i; if (n > 1000) break;
      const acik = n <= S.max, y = S.yildiz[n] || 0;
      h += `<button class="hucre${n === S.max ? " sira" : ""}" data-n="${n}" ${acik ? "" : "disabled"} aria-label="${t("seviye", { n })}">${n}<small>${acik ? (y ? "★".repeat(y) : "·") : "🔒"}</small></button>`;
    }
    panel(`<h2>${t("seviyeler")}</h2><div class="izgara">${h}</div>
      <div class="sayfalar"><button data-p="${sayfa - 1}" ${sayfa <= 0 ? "disabled" : ""} aria-label="◀">◀</button><span>${t("sayfa", { a: sayfa + 1, b: top })}</span><button data-p="${sayfa + 1}" ${sayfa >= top - 1 ? "disabled" : ""} aria-label="▶">▶</button></div>
      <button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
  }
  function ayarAc(geri) {
    panel(`<h2>⚙ ${t("ayarlar")}</h2>
      <div class="satir"><span>${t("ses")}</span><button class="dugme ikinci" data-a="ses">${S.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("muzik")}</span><button class="dugme ikinci" data-a="muz">${S.muz ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("dil")}</span><button class="dugme ikinci" data-a="dil">🌐 ${DIL_ADLARI[dil()]}</button></div>
      <button class="dugme ikinci" data-a="erisim">♿ ${t("erisim")}</button>
      <button class="dugme" data-a="${geri || "menu"}">${geri === "dur" ? t("devam") : t("kapat")}</button>`);
  }
  function dilAc(geri) {
    panel(`<h2>🌐 ${t("dil")}</h2><div class="dil-liste">${DIL_SIRA.map(k => `<button class="dugme ikinci${k === dil() ? " secili" : ""}" data-dil="${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}">${DIL_ADLARI[k]}</button>`).join("")}</div>
      <button class="dugme" data-a="${geri === "dur" ? "ayarD" : "ayar"}">${t("kapat")}</button>`);
  }
  function durAc() {
    if (durum !== "oyun") return;
    durum = "dur"; muzikAyarla(); inp.l = inp.r = 0;
    panel(`<h2>${t("duraklatildi")}</h2><button class="dugme" data-a="devam">▶ ${t("devam")}</button><button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button>
      <button class="dugme ikinci" data-a="ayarD">⚙ ${t("ayarlar")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>
      <a class="dugme ikinci" href="/">🏠 ${t("ana")}</a>`);
  }
  function devam() { if (durum !== "dur") return; panelKapat(); durum = "oyun"; muzikAyarla(); }
  function sonucPaneli(kazandi) {
    const sn = Math.floor(L.sure), zs = Math.floor(sn / 60) + ":" + String(sn % 60).padStart(2, "0");
    if (kazandi) {
      panel(`<h2>${t("tamam")}</h2><div class="buyuk-yildiz">${yildizStr(L.yildiz)}</div>
        <div class="sonuc">${t("kristal")}: ${L.cry.length}/${L.cry.length}<br>${t("sure")}: ${zs} <small>(★★★ ≤ ${Math.floor(L.par / 60)}:${String(L.par % 60).padStart(2, "0")})</small></div>
        ${kip === "misafir" || kip === "gunluk" ? "" : L.n < 1000 ? `<button class="dugme" data-a="sonraki">▶ ${t("sonraki")}</button>` : `<p>${t("bitti")}</p>`}
        <button class="dugme ikinci" data-a="paylas">📤 ${ckMetin("arkadasaGonder")}</button>
        <button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
    } else {
      panel(`<h2>${t("kayip")}</h2><div class="sonuc">${t("kristal")}: ${L.cry.filter(q => q.got).length}/${L.cry.length}</div>
        <button class="dugme" data-a="yeniden">↻ ${t("tekrar")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
    }
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    audio(); SFX.tik();
    if (b.dataset.dil) { dilSecDegistir(b.dataset.dil); return dilAc(ayarGeri()); }
    if (b.dataset.n) return oyna(+b.dataset.n);
    if (b.dataset.p != null) return secAc(+b.dataset.p);
    switch (b.dataset.a) {
      case "oyna": oyna(Math.min(S.max, 1000)); break;
      case "sec": secAc(); break;
      case "ayar": ayarAc("menu"); break;
      case "ayarD": ayarAc("dur"); break;
      case "menu": menuAc(); break;
      case "devam": devam(); break;
      case "dur": durum = "oyun"; durAc(); break;
      case "yeniden": oyna(L.n, kip === "misafir" || kip === "gunluk" ? kip : "normal", gunBilgi); break;
      case "sonraki": oyna(L.n + 1); break;
      case "ses": S.ses = !S.ses; kaydet(); ayarAc(ayarGeri()); break;
      case "muz": S.muz = !S.muz; kaydet(); ayarAc(ayarGeri()); break;
      case "dil": dilAc(ayarGeri()); break;
      case "erisim": try { Cekicilik.ac("ayarlar"); } catch (e) {} break;
      case "nasil": if (window.TP_EGITIM) TP_EGITIM.nasil(0); break;
      case "demo": if (window.TP_EGITIM) TP_EGITIM.demo(); break;
      case "paylas": try { Cekicilik.bolumPaylas(L.n); } catch (e) {} break;
    }
  });
  function dilSecDegistir(k) { if (!DIL_ADLARI[k]) return; DIL_KOD = k; dilKaydet(k); metinlerYenile(); try { if (window.TP_CK) TP_CK.dilDegisti(); } catch (e) {} }
  const ckMetin = (k, v) => { try { return Cekicilik.metin(k, v); } catch (e) { return k; } };
  const ayarGeri = () => (durum === "dur" ? "dur" : "menu");

  // ───────────── girdi ─────────────
  function zipBas() { if (durum === "oyun" && P && !P.dead) P.buf = TAMPON; }
  const TUS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" }, ZTUS = { Space: 1, ArrowUp: 1, KeyW: 1, KeyZ: 1, KeyX: 1 };
  addEventListener("keydown", e => {
    if (e.code in TUS) { inp[TUS[e.code]] = 1; e.preventDefault(); }
    else if (e.code in ZTUS) { if (!e.repeat) { audio(); zipBas(); } if (durum === "oyun") e.preventDefault(); }
    else if (e.code === "KeyP" || e.code === "Escape") { if (durum === "oyun") durAc(); else if (durum === "dur") devam(); }
  });
  addEventListener("keyup", e => { if (e.code in TUS) inp[TUS[e.code]] = 0; });
  addEventListener("blur", () => { inp.l = inp.r = 0; if (durum === "oyun") durAc(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && durum === "oyun") durAc(); });
  document.querySelectorAll("#kontrol button").forEach(b => {
    const k = b.dataset.k;
    const bas = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("bas"); audio(); if (k === "z") zipBas(); else inp[k] = 1; };
    const birak = e => { e.preventDefault(); b.classList.remove("bas"); if (k !== "z") inp[k] = 0; };
    b.addEventListener("pointerdown", bas); b.addEventListener("pointerup", birak); b.addEventListener("pointercancel", birak); b.addEventListener("lostpointercapture", birak);
    b.addEventListener("contextmenu", e => e.preventDefault());
  });
  $("b-dur").addEventListener("click", () => { audio(); if (durum === "oyun") durAc(); else if (durum === "dur") devam(); });
  addEventListener("resize", olcekle);

  // ───────────── döngü ─────────────
  let son = 0;
  function dongu(ts) {
    const dt = Math.min(.05, (ts - son) / 1000 || 0); son = ts;
    if (L) {
      if (durum === "oyun") guncelle(dt);
      else if (durum === "menu" || durum === "sec") { dunyaAdim(dt, true); mantik(dt); }
      else if (durum === "bitti") { mantik(dt); }
      else if (durum === "demo") { if (window.TP_EGITIM) TP_EGITIM.adim(dt); }
    }
    ciz(); requestAnimationFrame(dongu);
  }

  // ───────────── sınama kancası + erişilebilirlik testi ─────────────
  function yonDene(A, B) {
    const w = { nodes: [A, B], blocks: [], s: 0 }, hx = B.x + B.w / 2, dir = hx >= A.x + A.w / 2 ? 1 : -1;
    const xs = []; for (let x = A.x + 2; x <= A.x + A.w - 2; x += 2) xs.push(x);
    xs.sort((p, q) => Math.abs(p - hx) - Math.abs(q - hx));
    // oyuncu stratejileri: yönü ne kadar süre basılı tutup bıraktığı (0 = hiç basmadan dik zıpla, 9 = hep basılı)
    for (const x0 of xs) for (const zp of [1, 0]) for (const tut of [9, -1, 0, .15, .3, .45, .6]) for (const dd of [dir, -dir]) {
      if (!zp && tut !== 9 && tut !== -1) continue;
      const p = { x: x0, y: A.y, vy: 0, on: A, face: dd, coy: KOYOT, buf: zp ? TAMPON : 0, anim: 0 }, ip = { l: dd < 0 ? 1 : 0, r: dd > 0 ? 1 : 0 };
      let havaya = false;
      for (let k = 0; k < 360; k++) {
        if ((tut >= 0 && k / 120 >= tut) || (tut === -1 && havaya)) { ip.l = 0; ip.r = 0; }
        fizik(w, p, ip, 1 / 120);
        if (!p.on) havaya = true;
        if (p.on === B) return true;
        if (havaya && p.on === A) break;
        if (p.y > 400) break;
      }
    }
    return false;
  }
  function testErisim(a, b) {
    const t0 = performance.now(), ozet = { seviye: 0, dugum: 0, kenar: 0, kenarBasarisiz: 0, kristal: 0, kapisiz: 0, baglantisiz: 0, kolluSeviye: 0, hareketli: 0, diken: 0, devriye: 0, blok: 0, kristalAz: 0, ilkHata: [] };
    for (let n = a; n <= b; n++) {
      const lv = uret(n); ozet.seviye++; ozet.dugum += lv.nodes.length; ozet.kristal += lv.cry.length;
      if (lv.cry.length < 3) ozet.kristalAz++;
      if (!lv.exit) ozet.kapisiz++;
      if (lv.lever) ozet.kolluSeviye++;
      if (lv.nodes.some(q => q.mov)) ozet.hareketli++;
      if (lv.spikes.length) ozet.diken++; if (lv.enem.length) ozet.devriye++; if (lv.blocks.length) ozet.blok++;
      // 1) bağlantı: bütün kristal/kapı düğümleri (kol durumlarıyla) ulaşılabilir mi
      const g = gezi(lv.nodes, lv.lever ? lv.lever.node : -1), ok = i => g.vis.has(i + ":0") || g.vis.has(i + ":1");
      if (!(lv.cry.every(c => ok(c.node)) && ok(lv.exit.node) && lv.nodes.every(q => ok(q.id)))) { ozet.baglantisiz++; if (ozet.ilkHata.length < 5) ozet.ilkHata.push("bağ " + n); }
      // 2) her kenar gerçek fizikle iki yönde denenir
      for (let i = 0; i < lv.nodes.length; i++) for (let j = i + 1; j < lv.nodes.length; j++) {
        const e = erisir(lv.nodes[i], lv.nodes[j]); if (!e) continue;
        ozet.kenar++;
        const A = { x: e.a.x, y: e.a.y, w: lv.nodes[i].w, grp: -1, mov: null }, B = { x: e.b.x, y: e.b.y, w: lv.nodes[j].w, grp: -1, mov: null };
        if (!(yonDene(A, B) && yonDene(B, A))) { ozet.kenarBasarisiz++; if (ozet.ilkHata.length < 5) ozet.ilkHata.push("kenar " + n + ":" + i + "-" + j + " dy=" + Math.abs(e.a.y - e.b.y) + " gap"); }
      }
    }
    ozet.ms = Math.round(performance.now() - t0); return ozet;
  }
  window.TP_IC = {
    t, panel, panelKapat, ipucuGoster, menuAc, seviyeKur, nodeById, guncelle, inp, E, ekKaydet, SFX, muzikAyarla, audio, yaz, yazOrt, R, W, H, ALT, BANT, tUc,
    kristalIkon, kalpIkon, diken, bocekCiz, blokCiz, leverCiz, kapiCiz, kahramanGovde, platCiz, tasDuvar, totem, dokunmatik, clamp, olcekle, yildizStr,
    durum: v => { if (v !== undefined) durum = v; return durum; }, L: () => L, P: () => P, S: () => S, dil, tm: () => tm,
    kipAyarla: (k, b) => { kip = k; gunBilgi = b || null; },
    susAyarla: o => { susTak = o && typeof o === "object" ? o : {}; },
    oyna,
  };
  window.__tapinak = {
    uret, erisir, gezi, testErisim, yonDene, fizik, S: () => S, L: () => L, P: () => P, durum: () => durum, inp,
    oyna, menuAc, secAc, ayarAc, durAc, devam, bitir, guncelle, dil: () => dil(),
    kazan() { if (!L) return; L.cry.forEach(c => { c.got = true; }); P.x = L.exit.x; P.y = nodeById(L.exit.node).y; P.on = nodeById(L.exit.node); P.dead = false; P.inv = 0; mantik(.016); },
    ol() { olum(); },
    yeniOyun(n) { oyna(n); },
  };

  metinlerYenile();
  olcekle();
  try { if (window.TP_CK) TP_CK.kur(); } catch (e) { console.error(e); }
  menuAc();
  requestAnimationFrame(dongu);
})();
