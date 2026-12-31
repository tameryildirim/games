"use strict";
// Gizli Kural — mantık/tümevarım laboratuvarı. Bütün görseller canvas dikdörtgenleriyle çizilir (dış dosya yok).
// Makine, masadaki kartları gizli bir kurala göre KABUL ya da RED eder. Oyuncu sınırlı sayıda kart (ya da kart çifti) sorar,
// sonra kuralı parçalardan kurar. Bölümler numaradan (1–1000) deterministik üretilir ve ÇÖZÜLEBİLİRDİR:
//   · Kural dili (kart özellikleri, VE/VEYA, DEĞİL, 3 parçaya kadar) bölüme göre sabittir; oyuncu da aynı dili görür.
//   · Üretici, o dildeki bütün kuralları sayar (kurallar → masadaki kartlara göre "imza"). Doğru kuraldan farklı her imza
//     için, masadaki bir kartın cevabı onu eler. Açgözlü kapsama (cozum) bu kartları seçer: par = gereken deneme sayısı.
//   · Deneme hakkı = par + pay (pay zorlaştıkça 3 → 1/0). Yani hakkın içinde kuralı kesinleştiren bir deneme kümesi hep vardır.
//   · Kural, masadaki bütün kartların KABUL/RED etiketini doğru verince (kuralın biçimi değil davranışı) doğru sayılır.
(() => {
  const W = 224, H = 288;
  const KEY = "gizli-kural-v1";
  const MEK = ["cift", "olumsuz", "iliski", "uc"];
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ───────────── kayıt + dil ─────────────
  let S = { max: 1, yildiz: {}, ses: true, muz: true, dil: null, az: null };
  try {   // bozuk ham metin silinmez: bir kez "-bozuk" anahtarına saklanır
    const ham = localStorage.getItem(KEY);
    try { const k = JSON.parse(ham); if (k && typeof k === "object" && !Array.isArray(k)) S = Object.assign(S, k); else if (ham != null && localStorage.getItem(KEY + "-bozuk") == null) localStorage.setItem(KEY + "-bozuk", ham); }
    catch (e) { if (ham != null && localStorage.getItem(KEY + "-bozuk") == null) localStorage.setItem(KEY + "-bozuk", ham); }
  } catch (e) {}
  if (!S.yildiz || typeof S.yildiz !== "object") S.yildiz = {};
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // Dil: kendi anahtarı "gizli-kural-dil" (eski kaydın S.dil değeri yalnız okunur, silinmez/yazılmaz). 16 dil, eksik anahtar en'e düşer.
  const DIL_KEY = "gizli-kural-dil", DIL_KODLARI = DILLER.map(d => d[0]);
  const ilkDil = () => {
    let k = null; try { k = localStorage.getItem(DIL_KEY); } catch (e) {}
    if (DIL_KODLARI.includes(k)) return k;
    if (DIL_KODLARI.includes(S.dil)) return S.dil;
    const n = String(navigator.language || "en").toLowerCase().split(/[-_]/)[0];
    return DIL_KODLARI.includes(n) ? n : "en";
  };
  let DILK = ilkDil();
  const dil = () => DILK;
  const dilAyarla = k => { if (!DIL_KODLARI.includes(k)) return; DILK = k; try { localStorage.setItem(DIL_KEY, k); } catch (e) {} };
  const tx = k => { const d = DIL[DILK] || DIL.en; return d[k] != null ? d[k] : DIL.en[k]; };
  const yer = (s, v) => (v ? String(s).replace(/\{(\w+)\}/g, (m, a) => (v[a] != null ? v[a] : m)) : s);
  const t = (k, v) => { let s = tx(k); if (s == null) s = k; return yer(s, v); };
  const azHareket = () => {
    if (S.az != null) return !!S.az;
    try { if (typeof Cekicilik !== "undefined" && Cekicilik.azHareket()) return true; } catch (e) {}
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  const IC = window.GKIC = { ol: () => [], yenile: () => [], bekle: () => {}, menuEk: () => {}, sesEsle: () => {}, dilDegisti: () => {}, ac: () => {}, nasil: () => {}, demoBaslat: () => {}, demoBitti: () => {}, metin: k => k };   // çekirdek/eğitim köprüsü (cekim.js, egitim.js doldurur)
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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
    tik: () => ton(700, .04, "square", .05),
    ac: () => { ton(440, .06, "triangle", .08); ton(660, .08, "triangle", .08, null, .06); },
    kabul: () => { ton(660, .09, "square", .08); ton(990, .16, "square", .08, null, .09); },
    red: () => { ton(240, .26, "sawtooth", .08, 110); },
    yanlis: () => { ton(180, .3, "sawtooth", .1, 70); },
    ipucu: () => { ton(880, .07, "triangle", .08); ton(1175, .1, "triangle", .08, null, .07); },
    zafer: () => { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => ton(f, .16, "square", .09, null, i * .1)); },
    kayip: () => { [392, 330, 262, 196].forEach((f, i) => ton(f, .2, "triangle", .1, null, i * .14)); },
  };
  // gizemli, sakin bir arpej
  const LEAD = [0, 440, 0, 523, 0, 659, 0, 523, 0, 392, 0, 494, 0, 587, 0, 494, 0, 349, 0, 440, 0, 523, 0, 440, 0, 330, 0, 392, 0, 494, 0, 392];
  const BAS = [110, 0, 0, 0, 110, 0, 0, 0, 98, 0, 0, 0, 98, 0, 0, 0, 87, 0, 0, 0, 87, 0, 0, 0, 82, 0, 0, 0, 82, 0, 0, 0];
  let muzT = null, muzI = 0;
  function muzikAyarla() {
    const ac_ = S.muz && S.ses && durum === "oyun";
    if (ac_ && !muzT) { muzT = setInterval(() => { if (!audio()) return; const i = muzI++ % 32; if (LEAD[i]) ton(LEAD[i], .12, "triangle", .035); if (BAS[i]) ton(BAS[i], .3, "sine", .07); }, 170); }
    else if (!ac_ && muzT) { clearInterval(muzT); muzT = null; }
  }

  // ───────────── 3x5 bitmap font ─────────────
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
  gl("?", "111 001 010 000 010"); gl("!", "010 010 010 000 010");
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
  // Çeviri metinleri için güvenli yazı: aksanları kaldırıp bitmap fontla; font karşılamıyorsa (kiril, CJK, arapça, devanagari) sistem yazı tipiyle çizer. Sığmazsa küçültür.
  const NORM = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const bitmapOk = s => { for (const ch of NORM(s)) if (ch !== " " && !FONT[ch]) return false; return true; };
  function yazT(c, s, x, y, renk, sc, maxW) {
    s = String(s);
    if (bitmapOk(s)) { const n = NORM(s); let q = sc; while (q > 1 && maxW && yazGen(n, q) > maxW) q--; if (!maxW || yazGen(n, q) <= maxW) { yaz(c, n, x, y, renk, q); return; } }
    c.save(); c.fillStyle = renk; c.textBaseline = "top"; c.textAlign = "left"; try { c.direction = "ltr"; } catch (e) {}
    let px = Math.max(8, 6 * sc); c.font = "800 " + px + "px sans-serif"; const w = c.measureText(s).width;
    if (maxW && w > maxW) { px = Math.max(6, Math.floor(px * maxW / w)); c.font = "800 " + px + "px sans-serif"; }
    c.fillText(s, x, y - Math.max(0, (px - 5 * sc) / 2)); c.restore();
  }

  // ───────────── şekiller, renkler ─────────────
  const COL = ["#e8453c", "#3a7be8", "#3ccf5a", "#f2c93a", "#9a4de0", "#2ccfd8"];
  const SH = [
    "..11111.. .1111111. 111111111 111111111 111111111 111111111 111111111 .1111111. ..11111..",
    "111111111 111111111 111111111 111111111 111111111 111111111 111111111 111111111 111111111",
    "....1.... ....1.... ...111... ...111... ..11111.. ..11111.. .1111111. .1111111. 111111111",
    "....1.... ...111... ...111... 111111111 .1111111. ..11111.. .1111111. .111.111. .11...11.",
    "....1.... ...111... ..11111.. .1111111. 111111111 .1111111. ..11111.. ...111... ....1....",
  ].map(s => s.replace(/ /g, ""));
  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const aydin = (h, a) => { const [r, g, b] = hexRgb(h); const f = v => Math.round(v + (255 - v) * a); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const LIGHT = COL.map(h => aydin(h, .42));
  function sekilCiz(c, s, x, y, sc, fill, acik) {
    const g = SH[s];
    c.fillStyle = "#101624";
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (let i = 0; i < 81; i++) if (g[i] === "1") c.fillRect(x + (i % 9) * sc + dx, y + ((i / 9) | 0) * sc + dy, sc, sc);
    c.fillStyle = fill; for (let i = 0; i < 81; i++) if (g[i] === "1") c.fillRect(x + (i % 9) * sc, y + ((i / 9) | 0) * sc, sc, sc);
    if (acik) { c.fillStyle = acik; for (let i = 0; i < 81; i++) if (g[i] === "1" && (i < 9 || g[i - 9] !== "1")) c.fillRect(x + (i % 9) * sc, y + ((i / 9) | 0) * sc, sc, Math.max(1, sc >> 1)); }
  }
  const GL_OK = ["00001", "00011", "10110", "01100", "00100"].join(""), GL_RED = ["10001", "01010", "00100", "01010", "10001"].join("");
  const GL_KALP = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."].join("");
  function glif(c, g, w, x, y, renk, sc = 1) { c.fillStyle = renk; for (let i = 0; i < g.length; i++) if (g[i] === "1") c.fillRect(x + (i % w) * sc, y + ((i / w) | 0) * sc, sc, sc); }
  function disk(c, cx, cy, r, renk) { c.fillStyle = renk; for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + .35); c.fillRect(cx - dx, cy + dy, 2 * dx + 1, 1); } }

  // ───────────── KURAL MOTORU (saf mantık; test için dışa açık) ─────────────
  function rng(t) { let a = t >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const PAIR_POOL = ["ar", "as", "at", "yk"];
  function atomF(id, th) {
    const m = /^([cs])(\d)$/.exec(id);
    if (m) { const i = +m[2]; return m[1] === "c" ? a => a.c === i : a => a.s === i; }
    switch (id) {
      case "cift": return a => a.n % 2 === 0;
      case "tek": return a => a.n % 2 === 1;
      case "kucuk": return a => a.n <= th;
      case "buyuk": return a => a.n > th;
      case "ar": return (a, b) => a.c === b.c;
      case "as": return (a, b) => a.s === b.s;
      case "at": return (a, b) => a.n % 2 === b.n % 2;
      case "yk": return (a, b) => Math.abs(a.n - b.n) <= 2;
    }
    return () => false;
  }
  function havuz(kat, arity, neg, nC, nS) {
    if (arity === 2) return PAIR_POOL.slice();
    const p = []; for (let i = 0; i < nC; i++) p.push("c" + i);
    if (kat >= 2) for (let i = 0; i < nS; i++) p.push("s" + i);
    if (kat >= 3) { p.push("cift", "kucuk"); if (!neg) p.push("tek", "buyuk"); }
    return p;
  }
  const pop = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const litMask = (L, l) => (l.g ? (L.full ^ L.am[l.a]) : L.am[l.a]);
  function kuralMask(L, r) {
    let m = r.op === "and" ? L.full : 0;
    for (const l of r.lit) { const x = litMask(L, l); m = r.op === "and" ? (m & x) : (m | x); }
    return m;
  }
  function gerekli(L, r, m) {
    if (r.lit.length < 2) return true;
    for (let k = 0; k < r.lit.length; k++) if (kuralMask(L, { op: r.op, lit: r.lit.filter((_, j) => j !== k) }) === m) return false;
    return true;
  }
  // kural dilindeki bütün kurallar: imza → örnek kural
  function enumH(L) {
    const P = L.pool.length, sig = new Map(), G = L.neg ? [false, true] : [false];
    const add = (m, op, lit) => { if (!sig.has(m)) sig.set(m, { op, lit }); };
    const lm = (a, g) => (g ? (L.full ^ L.am[a]) : L.am[a]);
    for (let a = 0; a < P; a++) for (const g of G) add(lm(a, g), "and", [{ a, g }]);
    if (L.maxT >= 2) for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) for (const ga of G) for (const gb of G) {
      const x = lm(a, ga), y = lm(b, gb);
      add(x & y, "and", [{ a, g: ga }, { a: b, g: gb }]); add(x | y, "or", [{ a, g: ga }, { a: b, g: gb }]);
    }
    if (L.maxT >= 3) for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) for (let c = b + 1; c < P; c++) for (const ga of G) for (const gb of G) for (const gc of G) {
      const x = lm(a, ga), y = lm(b, gb), z = lm(c, gc), li = [{ a, g: ga }, { a: b, g: gb }, { a: c, g: gc }];
      add(x & y & z, "and", li); add(x | y | z, "or", li);
    }
    return sig;
  }
  // bilinenler (maske) verildiğinde doğru kuraldan farklı ve hâlâ tutarlı imzaları eleyen kartların açgözlü seçimi
  function cozum(L, H, bilinen, truth) {
    const n = L.items.length;
    let yanlis = []; for (const s of H.keys()) if (s !== truth && ((s ^ truth) & bilinen) === 0) yanlis.push(s);
    const Q = []; let kul = bilinen;
    while (yanlis.length) {
      let best = -1, bc = 0;
      for (let i = 0; i < n; i++) {
        if ((kul >> i) & 1) continue;
        let c = 0; for (let k = 0; k < yanlis.length; k++) if (((yanlis[k] ^ truth) >> i) & 1) c++;
        if (c > bc) { bc = c; best = i; }
      }
      if (best < 0) break;
      Q.push(best); kul |= 1 << best;
      yanlis = yanlis.filter(s => !(((s ^ truth) >> best) & 1));
    }
    return { Q, kalan: yanlis.length };
  }

  function uret(n, tohum) {
    n = clamp(Math.floor(n) || 1, 1, 1000);
    const b = ZORLUK.bilgi(n, MEK);
    if (tohum != null) b.r = rng(tohum);   // günün bulmacası: aynı zorluk, günlük tohumdan farklı bölüm
    const r = b.r, z = b.z, acik = new Set(b.acik);
    const neg = acik.has("olumsuz"), maxT = acik.has("uc") ? 3 : acik.has("cift") ? 2 : 1;
    const arity = acik.has("iliski") && (b.yeni === "iliski" || r() < (b.odak === "iliski" ? .7 : .4)) ? 2 : 1;
    let terms = 1;
    if (maxT >= 2 && r() < .3 + .5 * z) terms = 2;
    if (maxT >= 3 && r() < .12 + .4 * z) terms = 3;
    if (b.yeni === "cift") terms = 2; if (b.yeni === "uc") terms = 3;
    const forceNeg = b.yeni === "olumsuz";
    let nC = ZORLUK.basamak(z, [[0, 3], [.12, 4], [.3, 5], [.5, 6]]), nS = ZORLUK.basamak(z, [[0, 3], [.12, 4], [.35, 5]]), nMax = ZORLUK.basamak(z, [[0, 6], [.3, 9]]);
    if (arity === 2) { nC = Math.min(nC, 4); nS = Math.min(nS, 4); nMax = Math.min(nMax, 8); }
    const kat = arity === 2 ? 3 : n < 4 ? 1 : n < 7 ? 2 : 3;
    const th = Math.ceil(nMax / 2);
    const N = arity === 2 ? ZORLUK.ara(z, 6, 8) : ZORLUK.ara(z, 8, 16);
    let pay = z < .3 ? 4 : z < .6 ? 3 : 2; if (b.tur === "cokZor") pay = Math.max(0, pay - 1);
    const pool = havuz(kat, arity, neg, nC, nS), fns = pool.map(id => atomF(id, th));
    const items = [], pid = {};
    const nItems = arity === 2 ? N * (N - 1) / 2 : N;
    if (arity === 2) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { pid[i * 32 + j] = items.length; items.push([i, j]); } } else for (let i = 0; i < N; i++) items.push([i]);
    const full = Math.pow(2, nItems) - 1;
    let en = null, enFark = 1e9, sayi = 0;
    for (let att = 0; att < 700; att++) {
      let tt = terms; if (att >= 200) tt = Math.min(tt, 2); if (att >= 400) tt = 1; tt = Math.min(tt, pool.length);
      const idx = []; while (idx.length < tt) { const a = (r() * pool.length) | 0; if (!idx.includes(a)) idx.push(a); }
      const op = tt > 1 ? (r() < .5 ? "and" : "or") : "and";
      const lit = idx.map(a => ({ a, g: neg && r() < .35 }));
      if (forceNeg && !lit.some(l => l.g)) lit[(r() * lit.length) | 0].g = true;
      const cards = []; let g = 0;
      while (cards.length < N && g++ < 800) { const k = { c: (r() * nC) | 0, s: (r() * nS) | 0, n: 1 + ((r() * nMax) | 0) }; if (!cards.some(q => q.c === k.c && q.s === k.s && q.n === k.n)) cards.push(k); }
      if (cards.length < N) continue;
      const am = fns.map(f => { let m = 0; items.forEach((it, i) => { if (arity === 2 ? f(cards[it[0]], cards[it[1]]) : f(cards[it[0]])) m |= 1 << i; }); return m; });
      const L = { n, b, z, arity, pool, neg, maxT, th, nC, nS, nMax, cards, items, pid, am, full, pay };
      const rule = { op, lit }, truth = kuralMask(L, rule), k = pop(truth);
      const lo = arity === 2 ? Math.ceil(nItems * .25) : Math.ceil(N * .3), hi = arity === 2 ? Math.floor(nItems * .75) : Math.floor(N * .7);
      if (k < lo || k > hi || !gerekli(L, rule, truth)) continue;
      const bilinen = 0, serbest = nItems;
      const H = enumH(L), cz = cozum(L, H, bilinen, truth), par = cz.Q.length;
      const minPar = att < 300 ? 1 + (tt > 1 ? 1 : 0) + (z > .6 ? 1 : 0) : 1, maxPar = serbest - 3;
      if (cz.kalan || par < minPar || par > maxPar) continue;
      const tgt = clamp(Math.round(1 + tt * (.8 + 1.2 * z)), minPar, maxPar), fark = Math.abs(par - tgt);
      if (fark < enFark) { enFark = fark; en = { L, rule, truth, H, Q: cz.Q, par }; }
      if (++sayi >= 6 || fark === 0) break;
    }
    if (!en) throw new Error("uret: bölüm üretilemedi " + n);
    const L = en.L;
    L.rule = en.rule; L.truth = en.truth; L.H = en.H; L.Q = en.Q; L.par = en.par;
    L.known0 = [];
    L.T = Math.min(en.par + pay, nItems - 2);
    L.nItems = nItems;
    return L;
  }

  // ───────────── eğitim kaydı (ayrı anahtar) + bağlama duyarlı balonlar ─────────────
  const EG_KEY = "gizli-kural-egitim-v1";
  let EG = { oneri: false, balon: {} };
  try { const k = JSON.parse(localStorage.getItem(EG_KEY)); if (k && typeof k === "object") EG = Object.assign(EG, k); } catch (e) {}
  if (!EG.balon || typeof EG.balon !== "object") EG.balon = {};
  const egKaydet = () => { try { localStorage.setItem(EG_KEY, JSON.stringify(EG)); } catch (e) {} };
  function balon(i) {
    if (!G || G.demo || G.n !== 1 || G.gunluk || G.misafir || EG.balon[i]) return;
    const b = tx("e.balon"); if (!b || !b[i]) return;
    EG.balon[i] = 1; egKaydet(); ipucuGoster(b[i], 7);
  }

  // ───────────── oyun durumu ─────────────
  let L = null, G = null, durum = "menu", mode = "test", tm = 0;
  let B = { slots: [{ a: -1, g: false }], act: 0, op: "and" };
  const bit = (m, i) => (m >> i) & 1;
  function durumKur(n, o) {
    o = o || {};
    const lv = o.L || uret(n, o.tohum);
    const g = { n, gunluk: o.gunluk || null, misafir: !!o.misafir, demo: !!o.L, t0: Date.now(), L: lv, bil: new Map(), bMask: 0, defter: [], sel: [], tests: 0, wrong: 0, hint: false, hearts: 3, oneri: null, lamp: null, cur: 0, cfl: null, klavye: false, sonTik: 0, bitti: false };
    lv.known0.forEach(k => bilgiEkle(g, k.i, k.v, true));
    return g;
  }
  function bilgiEkle(g, item, v, serbest) {
    g.bil.set(item, v); g.bMask |= 1 << item; g.defter.push({ it: g.L.items[item], v, serbest: !!serbest, item });
  }
  const kartAd = k => yer(tx("kartFmt") || "{c} {s} {n}", { c: tx("renk")[k.c], s: tx("sekil")[k.s], n: k.n }).trim();
  const kartAdSade = (c, s) => kartAd({ c, s, n: "" }).replace(/\s+/g, " ").replace(/\(\)/g, "").trim();
  const itemAd = it => it.map(i => kartAd(L.cards[i])).join(" + ");
  function itemIdx(sel) { return L.arity === 1 ? sel[0] : L.pid[Math.min(sel[0], sel[1]) * 32 + Math.max(sel[0], sel[1])]; }

  function sor() {
    if (!G || durum !== "oyun" || mode !== "test" || G.bitti) return false;
    if (G.sel.length < L.arity) { ipucuGoster(t(G.sel.length ? "ikinci" : "secKart"), 2.2); return false; }
    const it = itemIdx(G.sel);
    if (G.bil.has(it)) { ipucuGoster(t("zatenBil"), 2); G.sel = []; return false; }
    if (G.tests >= L.T) { ipucuGoster(t("kalanDeneme"), 3); altTest(); return false; }
    const v = !!bit(L.truth, it);
    G.tests++; bilgiEkle(G, it, v, false);
    G.lamp = { v, t0: tm }; G.sel = []; G.oneri = null;
    (v ? SFX.kabul : SFX.red)();
    if (G.tests === 1) setTimeout(() => balon(1), 1800); else if (G.tests === 2) setTimeout(() => balon(2), 1800);
    if (G.tests >= L.T) { ipucuGoster(t("kalanDeneme"), 3.5); }
    altTest();
    return true;
  }
  // kural kontrolü: "celiski" (bilinen bir sonuçla çelişir, can gitmez) · "dogru" · "yanlis"
  function tahmin(rule) {
    const m = kuralMask(L, rule);
    for (const [it, v] of G.bil) if (bit(m, it) !== (v ? 1 : 0)) return { durum: "celiski", item: it, v };
    if (m === L.truth) return { durum: "dogru" };
    return { durum: "yanlis" };
  }
  function yildizHesapla() {
    const used = G.tests, ceza = G.wrong + (G.hint ? 1 : 0) + (used > L.par + 1 ? 1 : 0);
    return clamp(3 - ceza, 1, 3);
  }
  function oneriBul() {   // şu anki bilgiyle en çok yanlış kuralı eleyen kart
    const truth = L.truth; let yanlis = [];
    for (const s of L.H.keys()) if (s !== truth && ((s ^ truth) & G.bMask) === 0) yanlis.push(s);
    let best = -1, bc = 0;
    for (let i = 0; i < L.nItems; i++) {
      if (bit(G.bMask, i)) continue;
      let c = 0; for (let k = 0; k < yanlis.length; k++) if (bit(yanlis[k] ^ truth, i)) c++;
      if (c > bc) { bc = c; best = i; }
    }
    return best;
  }
  function ipucuAl() {
    if (!G || G.bitti) return; if (G.demo) return;
    const i = oneriBul();
    if (i < 0) { ipucuGoster(t("ipucuYok"), 2.5); return; }
    G.hint = true; G.oneri = L.items[i].slice(); G.sel = []; IC.ol("ipucu");
    SFX.ipucu(); ipucuGoster(t("ipucuTamam"), 3);
  }

  // ───────────── kural metni ─────────────
  function atomAd(a) {
    const id = L.pool[a], m = /^([cs])(\d)$/.exec(id);
    if (m) return m[1] === "c" ? tx("renk")[+m[2]] : tx("sekil")[+m[2]];
    return t("a_" + id, { th: L.th, th1: L.th + 1 });
  }
  const litHtml = l => (l.g ? `<span class="neg">${t("degil")}</span> ` : "") + `<b>${esc(atomAd(l.a))}</b>`;
  const kuralHtml = r => (r ? r.lit.map(litHtml).join(` ${r.op === "and" ? t("ve") : t("veya")} `) : "");
  const kuralOnek = () => t(L.arity === 2 ? "onek2" : "onek1");

  // ───────────── çizim ─────────────
  const cv = $("tuval"), ipucuEl = $("ipucu"), katman = $("katman"), alt = $("alt");
  let ctx = null, kpx = 1;
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H;
  function R(c, x, y, w, h, k) { c.fillStyle = k; c.fillRect(x, y, w, h); }
  function arkaYap() {
    const c = bg.getContext("2d"), bantlar = ["#0b1a30", "#0c1d36", "#0d203c", "#0e2342", "#0f2646", "#10294a", "#112c4e", "#122f52"];
    bantlar.forEach((k, i) => R(c, 0, i * 36, W, 36, k));
    c.fillStyle = "#133056"; for (let y = 30; y < H; y += 26) c.fillRect(0, y, W, 1);
    for (let x = 14; x < W; x += 28) c.fillRect(x, 0, 1, H);
    let a = 12345; const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    c.fillStyle = "#1b4170"; for (let i = 0; i < 70; i++) c.fillRect((rnd() * W) | 0, (rnd() * H) | 0, 1, 1);
    R(c, 0, 0, 3, H, "#1b3a66"); R(c, W - 3, 0, 3, H, "#1b3a66"); R(c, 3, 0, 1, H, "#2c5a99"); R(c, W - 4, 0, 1, H, "#2c5a99");
    c.fillStyle = "#3a6cae"; for (let y = 12; y < H; y += 40) { c.fillRect(1, y, 1, 2); c.fillRect(W - 2, y, 1, 2); }
  }
  function olcekle() {
    const a = $("alan"), dpr = window.devicePixelRatio || 1;
    const sd = Math.max(1, Math.min((a.clientWidth - 14) * dpr / W, (a.clientHeight - 14) * dpr / H));
    let k = Math.max(1, Math.floor(sd)); if (sd / k >= 1.2) k++;
    const cs = k > Math.floor(sd) ? sd : k;
    cv.width = W * k; cv.height = H * k; kpx = k;
    cv.style.width = (W * cs / dpr + 6) + "px"; cv.style.height = (H * cs / dpr + 6) + "px";
    ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  }
  const GX0 = 12, GY0 = 48, CW = 46, CH = 40, GAP = 5;
  const kartKonum = i => ({ x: GX0 + (i % 4) * (CW + GAP), y: GY0 + ((i / 4) | 0) * (CH + GAP) });
  const satirSay = () => Math.ceil(L.cards.length / 4);
  const izgaraAlt = () => GY0 + satirSay() * CH + (satirSay() - 1) * GAP;

  function kartCiz(c, x, y, k, sc, st) {
    st = st || {};
    const w = sc === 2 ? CW : 21, h = sc === 2 ? CH : 13;
    const kenar = st.sel ? "#ffc54a" : st.bil === 1 ? "#3ccf5a" : st.bil === 2 ? "#e8453c" : "#3a4660";
    const yy = st.sel && !azHareket() ? y - 2 : y;
    R(c, x + 1, yy + h, w - 1, 2, "#04070d");
    R(c, x, yy, w, h, kenar);
    R(c, x + 1, yy + 1, w - 2, h - 2, st.bil === 1 ? "#d9f2d6" : st.bil === 2 ? "#f6d8d2" : "#f1e8d2");
    R(c, x + 1, yy + h - 3, w - 2, 2, st.bil === 1 ? "#b9dcb5" : st.bil === 2 ? "#e2b8b0" : "#d9cdb0");
    if (st.sel) R(c, x + 1, yy + 1, w - 2, 1, "#fff6d0");
    if (sc === 2) {
      sekilCiz(c, k.s, x + 6, yy + 12, 2, COL[k.c], LIGHT[k.c]);
      yaz(c, k.n, x + 31, yy + 12, "#1b2436", 3);
    } else {
      sekilCiz(c, k.s, x + 3, yy + 2, 1, COL[k.c], LIGHT[k.c]);
      yaz(c, k.n, x + 15, yy + 4, "#1b2436", 1);
    }
    if (sc === 2) {
      if (st.bil) { R(c, x + w - 11, yy + 2, 9, 9, st.bil === 1 ? "#2a9d44" : "#c8342b"); glif(c, st.bil === 1 ? GL_OK : GL_RED, 5, x + w - 9, yy + 4, "#fff"); }
      if (st.no) { disk(c, x + 7, yy + 7, 5, "#ffc54a"); yaz(c, st.no, x + 6, yy + 5, "#2b1d05", 1); }
      if (st.oneri && (azHareket() || ((tm * 2) | 0) % 2 === 0)) { R(c, x + w - 11, yy + 2, 9, 9, "#ffc54a"); yaz(c, "?", x + w - 9, yy + 4, "#2b1d05", 1); }
      if (st.cfl && (azHareket() || ((tm * 4) | 0) % 2 === 0)) { R(c, x - 2, yy - 2, w + 4, 1, "#e8453c"); R(c, x - 2, yy + h + 1, w + 4, 1, "#e8453c"); R(c, x - 2, yy - 2, 1, h + 4, "#e8453c"); R(c, x + w + 1, yy - 2, 1, h + 4, "#e8453c"); }
      if (st.imlec) { c.fillStyle = "#5ad1ff"; for (const [px, py] of [[-3, -3], [w + 1, -3], [-3, h + 1], [w + 1, h + 1]]) c.fillRect(x + px, yy + py, 2, 2); }
    }
  }
  function makineCiz(c) {
    R(c, 4, 3, 216, 40, "#2a3b55"); R(c, 4, 3, 216, 2, "#4a6a99"); R(c, 4, 41, 216, 2, "#16233a"); R(c, 3, 4, 1, 38, "#16233a"); R(c, 220, 4, 1, 38, "#16233a");
    c.fillStyle = "#6f8fbf"; for (const [x, y] of [[6, 5], [216, 5], [6, 38], [216, 38]]) c.fillRect(x, y, 2, 2);
    const slots = L.arity;
    for (let i = 0; i < slots; i++) {
      const x = 10 + i * 29;
      R(c, x, 10, 25, 20, "#09101c"); R(c, x, 10, 25, 1, "#000"); R(c, x, 30, 25, 1, "#4a6a99");
      const k = G.sel[i] != null ? L.cards[G.sel[i]] : null;
      if (k) kartCiz(c, x + 2, 13, k, 1, { sel: false });
      else yaz(c, "?", x + 11, 16, "#2c4a74", 2);
    }
    const lx = 10 + slots * 29 + 18, ly = 22;
    const aktif = G.lamp && tm - G.lamp.t0 < 1.6, v = aktif ? G.lamp.v : null;
    disk(c, lx, ly, 10, "#0b1424");
    const parlak = aktif && (azHareket() || ((tm * 6) | 0) % 2 === 0 || tm - G.lamp.t0 > .5);
    disk(c, lx, ly, 8, v === null ? ((!azHareket() && ((tm * .8) | 0) % 2 === 0) ? "#5b6f8c" : "#46586f") : v ? (parlak ? "#3ccf5a" : "#1f7a35") : (parlak ? "#e8453c" : "#8a2620"));
    if (v !== null) { disk(c, lx - 3, ly - 3, 2, v ? "#b9f5c6" : "#ffc3bd"); }
    if (v !== null) yazT(c, v ? t("kabulEt") : t("redEt"), lx + 14, ly - 5, v ? "#7dff9c" : "#ff8f86", 2, 146 - (lx + 14));
    else if (G.tests < L.T) yaz(c, L.arity === 2 ? "A + B" : "?", lx + 14, ly - 5, "#4a6a99", 2);
    // can + deneme sayacı
    for (let i = 0; i < 3; i++) glif(c, GL_KALP, 7, 150 + i * 10, 8, i < G.hearts ? "#ff5a7a" : "#3a3550");
    yazT(c, t("denemeEt"), 150, 29, "#94a9c8", 1, 32);
    const kal = L.T - G.tests; yaz(c, `${G.tests}/${L.T}`, 184, 26, kal <= 1 ? "#ffc54a" : "#e8f1ff", 2);
  }
  function izgaraCiz(c) {
    for (let i = 0; i < L.cards.length; i++) {
      const p = kartKonum(i), st = {};
      if (L.arity === 1) { const b = G.bil.get(i); st.bil = b === undefined ? 0 : b ? 1 : 2; }
      const si = G.sel.indexOf(i); if (si >= 0) { st.sel = true; if (L.arity === 2) st.no = String(si + 1); }
      if (G.oneri && G.oneri.includes(i)) st.oneri = true;
      if (G.cfl != null && L.items[G.cfl].includes(i) && tm - G.cflT < 3) st.cfl = true;
      if (G.klavye && G.cur === i) st.imlec = true;
      kartCiz(c, p.x, p.y, L.cards[i], 2, st);
    }
  }
  function defterCiz(c) {
    const top = izgaraAlt() + 8;
    R(c, 6, top, 212, 284 - top, "#0a1526"); R(c, 6, top, 212, 1, "#2c4a74"); R(c, 6, 283, 212, 1, "#2c4a74"); R(c, 6, top, 1, 284 - top, "#2c4a74"); R(c, 217, top, 1, 284 - top, "#2c4a74");
    yazT(c, t("deney"), 11, top + 4, "#5ad1ff", 1, 200);
    const kol = L.arity === 1 ? 4 : 3, kw = L.arity === 1 ? 51 : 69, y0 = top + 14, rh = 15, kap = kol * Math.max(1, Math.floor((282 - y0) / rh));
    const liste = G.defter.length > kap ? G.defter.slice(G.defter.length - kap) : G.defter;
    liste.forEach((e, j) => {
      const x = 11 + (j % kol) * kw, y = y0 + ((j / kol) | 0) * rh;
      e.it.forEach((ci, q) => kartCiz(c, x + q * 23, y, L.cards[ci], 1, {}));
      const bx = x + e.it.length * 23, bc = e.v ? "#2a9d44" : "#c8342b";
      R(c, bx, y + 2, 9, 9, bc); glif(c, e.v ? GL_OK : GL_RED, 5, bx + 2, y + 4, "#fff");
      if (e.serbest) R(c, x, y + 13, e.it.length * 23 - 2, 1, "#ffc54a");
    });
  }
  function ciz() {
    if (!ctx || !G) return;
    ctx.setTransform(kpx, 0, 0, kpx, 0, 0); ctx.imageSmoothingEnabled = false;
    L = G.L; ctx.drawImage(bg, 0, 0);
    makineCiz(ctx); izgaraCiz(ctx); defterCiz(ctx);
  }
  let bkSon = null;
  function dongu(ts) { tm = ts / 1000; const bk = durum === "oyun"; if (bk !== bkSon) { bkSon = bk; IC.bekle(bk); } try { ciz(); } catch (e) { console.error(e); } requestAnimationFrame(dongu); }

  // ───────────── arayüz yardımcıları ─────────────
  function ipucuGoster(m, sn = 4) { ipucuEl.textContent = m; ipucuEl.style.top = "auto"; ipucuEl.style.bottom = "8px"; ipucuEl.style.transform = "translateX(-50%)"; ipucuEl.classList.remove("gizli"); clearTimeout(ipucuGoster.z); ipucuGoster.z = setTimeout(() => ipucuEl.classList.add("gizli"), sn * 1000); }
  function panel(html) { ipucuEl.classList.add("gizli"); katman.innerHTML = '<div class="panel">' + html + "</div>"; katman.classList.remove("gizli"); }
  function panelKapat() { katman.classList.add("gizli"); katman.innerHTML = ""; }
  const yildizStr = n => '<span class="yildiz">' + [1, 2, 3].map(i => (i <= n ? "<b>★</b>" : "★")).join("") + "</span>";
  function metinlerYenile() {
    document.documentElement.lang = dil(); document.documentElement.dir = dil() === "ar" ? "rtl" : "ltr";
    document.title = t("ad"); $("b-ana-ad").textContent = t("ana"); $("b-ana").title = t("ana"); $("b-ana").setAttribute("aria-label", t("ana"));
    $("b-dur").title = t("dur"); $("b-dur").setAttribute("aria-label", t("dur"));
    $("ust-baslik").textContent = (durum === "oyun" || durum === "dur" || durum === "bitti") && G && !G.demo ? (G.gunluk ? "📅 " + IC.metin("gunun") : t("seviye", { n: G.n })) : t("baslik");
    document.body.classList.toggle("az", azHareket());
  }
  const ikonCache = {};
  function ikon(tur, i) {
    const k = tur + i; if (ikonCache[k]) return ikonCache[k];
    const c = document.createElement("canvas"); c.width = 11; c.height = 11; const x = c.getContext("2d");
    if (tur === "c") { R(x, 1, 1, 9, 9, "#101624"); R(x, 2, 2, 7, 7, COL[i]); R(x, 2, 2, 7, 1, LIGHT[i]); } else sekilCiz(x, i, 1, 1, 1, "#e8f1ff", null);
    return (ikonCache[k] = `<img class="ik9" alt="" src="${c.toDataURL()}">`);
  }

  // ───────────── alt çubuk: sorgu + kural yazıcı ─────────────
  function altTest() {
    mode = "test"; alt.classList.remove("gizli");
    const bitti = G.tests >= L.T;
    alt.innerHTML = `<div class="eylemler">
      <button class="eylem" id="a-ip" type="button">💡<br>${t("ipucu")}</button>
      <button class="eylem ana" id="a-sor" type="button" ${bitti ? "disabled" : ""}>${t("sor")}</button>
      <button class="eylem${bitti ? " vurgu" : ""}" id="a-kural" type="button">✎<br>${t("kural")}</button></div>`;
    $("a-ip").onclick = () => { ipucuAl(); };
    $("a-sor").onclick = () => { sor(); };
    $("a-kural").onclick = () => { SFX.ac(); kurAc(); };
    sonraOlcekle();
  }
  const sonraOlcekle = () => requestAnimationFrame(() => requestAnimationFrame(olcekle));
  function kurAc() { ipucuEl.classList.add("gizli"); mode = "kur"; setTimeout(() => { if (mode === "kur") balon(3); }, 400); G.sel = []; if (B.slots.length === 0) B.slots = [{ a: -1, g: false }]; B.act = clamp(B.act, 0, B.slots.length - 1); kurCiz(""); sonraOlcekle(); }
  function kurRule() { return { op: B.op, lit: B.slots.map(s => ({ a: s.a, g: s.g })) }; }
  function kurCiz(msg) {
    alt.classList.remove("gizli");
    const slotHtml = B.slots.map((s, i) => {
      const lab = s.a < 0 ? `<span>${t("secilmedi")}</span>` : litHtml({ a: s.a, g: s.g });
      const op = i < B.slots.length - 1 ? `<button class="opdugme" data-op="1" type="button">${t(B.op === "and" ? "ve" : "veya")}</button>` : "";
      return `<button class="slot${i === B.act ? " on" : ""}${s.a < 0 ? " bosluk" : ""}" data-s="${i}" type="button">${lab}</button>${op}`;
    }).join("");
    const cumle = `<div class="cumle">${t(L.arity === 2 ? "onek2" : "onek1")} ${B.slots.map(s => (s.a < 0 ? `<span>${t("bos")}</span>` : litHtml({ a: s.a, g: s.g }))).join(` ${t(B.op === "and" ? "ve" : "veya")} `)}</div>`;
    let ek = "";
    if (L.neg) ek += `<button class="opdugme${B.slots[B.act] && B.slots[B.act].g ? " neg-on" : ""}" data-neg="1" type="button">${t("degil")}</button>`;
    if (L.maxT > 1 && B.slots.length < L.maxT) ek += `<button class="opdugme" data-ekle="1" type="button">${t("parca")}</button>`;
    if (B.slots.length > 1) ek += `<button class="opdugme" data-sil="1" type="button">${t("parcaSil")}</button>`;
    const gruplar = L.arity === 2 ? [["grupIliski", i => true]] : [["grupRenk", id => id[0] === "c" && /\d/.test(id[1])], ["grupSekil", id => id[0] === "s" && /\d/.test(id[1])], ["grupSayi", id => !/^[cs]\d$/.test(id)]];
    let pal = "";
    for (const [gad, f] of gruplar) {
      const ch = L.pool.map((id, a) => ({ id, a })).filter(o => f(o.id));
      if (!ch.length) continue;
      pal += `<div class="grupbas">${t(gad)}</div><div class="palet">` + ch.map(o => {
        const m = /^([cs])(\d)$/.exec(o.id), ic = m ? ikon(m[1], +m[2]) : "";
        return `<button class="chip${B.slots[B.act] && B.slots[B.act].a === o.a ? " on" : ""}" data-a="${o.a}" type="button">${ic}${esc(atomAd(o.a))}</button>`;
      }).join("") + "</div>";
    }
    alt.innerHTML = `${cumle}<div class="slotlar">${slotHtml}</div><div class="slotlar">${ek}</div>${pal}<div id="kur-msg">${msg || ""}</div>
      <div class="kuraksiyon"><button class="eylem" id="k-vaz" type="button">${t("vazgec")}</button><button class="eylem ana" id="k-ok" type="button" style="font-size:17px">${t("kontrol")} ✓</button></div>`;
  }
  alt.addEventListener("click", e => {
    if (mode !== "kur") return;
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s != null) { B.act = +b.dataset.s; SFX.tik(); kurCiz(""); return; }
    if (b.dataset.op) { B.op = B.op === "and" ? "or" : "and"; SFX.tik(); kurCiz(""); return; }
    if (b.dataset.neg) { const s = B.slots[B.act]; if (s) s.g = !s.g; SFX.tik(); kurCiz(""); return; }
    if (b.dataset.ekle) { if (B.slots.length < L.maxT) { B.slots.push({ a: -1, g: false }); B.act = B.slots.length - 1; } SFX.tik(); kurCiz(""); sonraOlcekle(); return; }
    if (b.dataset.sil) { if (B.slots.length > 1) { B.slots.pop(); B.act = Math.min(B.act, B.slots.length - 1); } SFX.tik(); kurCiz(""); sonraOlcekle(); return; }
    if (b.dataset.a != null) {
      const s = B.slots[B.act]; if (!s) return; s.a = +b.dataset.a; SFX.tik();
      const bos = B.slots.findIndex(q => q.a < 0); if (bos >= 0) B.act = bos;
      kurCiz(""); return;
    }
    if (b.id === "k-vaz") { SFX.tik(); altTest(); return; }
    if (b.id === "k-ok") kurKontrol();
  });
  function kurKontrol() {
    if (B.slots.some(s => s.a < 0)) { kurCiz(t("bosParca")); SFX.yanlis(); return; }
    const rule = kurRule(), s = tahmin(rule);
    if (s.durum === "celiski") {
      G.cfl = s.item; G.cflT = tm; SFX.yanlis();
      kurCiz(t("celiski", { k: esc(itemAd(L.items[s.item])), v: t(s.v ? "kabulEt" : "redEt") }));
      return;
    }
    if (s.durum === "dogru") { bitir(true); return; }
    G.wrong++; G.hearts--; SFX.yanlis();
    if (G.hearts <= 0) { bitir(false); return; }
    kurCiz(t("yanlisTahmin", { n: G.hearts }));
  }

  // ───────────── seviye akışı + paneller ─────────────
  function basla(n, o) {
    n = clamp(Math.floor(n) || 1, 1, 1000);
    G = durumKur(n, o); G.opt = o || null; L = G.L; durum = "oyun"; mode = "test";
    B = { slots: [{ a: -1, g: false }], act: 0, op: "and" };
    panelKapat(); metinlerYenile(); altTest(); muzikAyarla();
    const b = L.b;
    const m = G.misafir ? t("misafir") : G.demo ? "" : n === 1 ? t("ip0") : b.yeni === "cift" ? t("ipcift") : b.yeni === "olumsuz" ? t("ipolumsuz") : b.yeni === "iliski" ? t("ipiliski") : b.yeni === "uc" ? t("ipuc") : L.arity === 2 && n < 48 ? t("ipiki") : "";
    if (m) ipucuGoster(m, 6); else ipucuEl.classList.add("gizli");
    if (!G.demo && b.yeni) IC.ol("mekanik", { id: b.yeni });   // yeni mekaniğin bilgi kartı (ilk kez)
    if (!G.demo && n === 1 && !G.gunluk && !G.misafir) IC.ol("mekanik", { id: "giris" });
  }
  // İlerleme: ana kayıt (gizli-kural-v1) yalnız normal bölümde ve oyunun kendi kaydet()'iyle yazılır; günlük/misafir/demo ana kayda yazmaz.
  function ilerlemeKaydet(y) {
    if (G.demo) return;
    const sure = Math.max(0, Math.round((Date.now() - G.t0) / 1000)), v = { no: G.n, yildiz: y, ipucu: G.hint ? 1 : 0, hamle: G.tests, sure };
    if (G.misafir) { IC.ol("bolumBitti", Object.assign(v, { misafir: true })); return; }
    if (G.gunluk) { IC.ol("bolumBitti", Object.assign(v, { gunluk: G.gunluk })); return; }
    const ilk = !(S.yildiz[G.n] > 0);
    S.yildiz[G.n] = Math.max(S.yildiz[G.n] || 0, y); S.max = Math.max(S.max, Math.min(1000, G.n + 1)); kaydet();
    if (!ilk) { IC.yenile(); return; }
    IC.ol("bolumBitti", v);
    const r = L.rule;
    if (r.lit.some(l => l.g)) IC.ol("olumsuz");
    if (r.lit.length === 2) IC.ol("parca2");
    if (r.lit.length >= 3) IC.ol("parca3");
    if (L.arity === 2) IC.ol("iliski");
  }
  function bitir(kazandi) {
    G.bitti = true; durum = "bitti"; mode = "test"; alt.classList.add("gizli"); sonraOlcekle(); muzikAyarla();
    const kural = `<div class="kuralkutu"><div style="font-size:12px;color:#94a9c8">${t("gizliKural")}</div>${kuralOnek()} ${kuralHtml(L.rule)}</div>`;
    const ozet = `<div class="sonuc">${t("ozet", { u: G.tests, t: L.T, w: G.wrong })}</div>`;
    const ozel = G.gunluk || G.misafir, opt = G.opt;
    if (G.demo) {
      SFX.zafer();
      panel(`<h2>${t("tamam")}</h2><p>${esc((IC.tx("e.demo") || [])[10] || "")}</p>${kural}${ozet}<button class="dugme" id="p-oyna" type="button">▶ ${t("oyna")}</button>
        <button class="dugme ikinci" id="p-izle" type="button">${t("demoTekrar")}</button><button class="dugme ikinci" id="p-menu" type="button">${t("menu")}</button>`);
      $("p-oyna").onclick = () => { audio(); basla(Math.min(S.max, 1000)); }; $("p-izle").onclick = () => IC.demoBaslat(); $("p-menu").onclick = menuAc;
      IC.demoBitti();
      return;
    }
    if (kazandi) {
      const y = yildizHesapla(); SFX.zafer();
      ilerlemeKaydet(y);
      const son = G.n >= 1000 && !ozel;
      panel(`<h2>${t("tamam")}</h2><div class="buyuk-yildiz">${yildizStr(y)}</div>${kural}${ozet}
        ${ozel ? `<button class="dugme" id="p-gun" type="button">${G.gunluk ? "📅 " + IC.metin("gunun") : "🗺️ " + IC.metin("harita")}</button>` : son ? `<p>${t("bitti")}</p>` : `<button class="dugme" id="p-sonraki" type="button">${t("sonraki")} ▶</button>`}
        <button class="dugme ikinci" id="p-tekrar" type="button">${t("tekrar")}</button><button class="dugme ikinci" id="p-menu" type="button">${t("menu")}</button>`);
      if (!ozel && !son) $("p-sonraki").onclick = () => basla(G.n + 1);
      if (ozel) $("p-gun").onclick = () => { menuAc(); IC.ac(G.gunluk ? "gunluk" : "harita", G.gunluk ? { gun: G.gunluk } : {}); };
    } else {
      SFX.kayip();
      panel(`<h2>${t("kayip")}</h2><p>${t("canBitti")}</p>${kural}${ozet}
        <button class="dugme" id="p-tekrar" type="button">${t("tekrar")}</button><button class="dugme ikinci" id="p-menu" type="button">${t("menu")}</button>`);
    }
    $("p-tekrar").onclick = () => { if (!kazandi) IC.ol("tekrar"); basla(G.n, opt); }; $("p-menu").onclick = menuAc;
  }
  function menuAc() {
    durum = "menu"; mode = "test"; alt.classList.add("gizli"); G = durumKur(1); L = G.L; muzikAyarla(); metinlerYenile(); sonraOlcekle();
    const dm = (window.matchMedia && matchMedia("(pointer: coarse)").matches) || "ontouchstart" in window;
    panel(`<div class="maskot-yer" id="m-maskot" aria-hidden="true"></div><h1>${t("baslik")}</h1><p>${t("altyazi")}</p>
      <button class="dugme" id="m-oyna" type="button">▶ ${t("oyna")} · ${t("seviye", { n: Math.min(S.max, 1000) })}</button>
      <div class="dugme-cift"><button class="dugme ikinci" id="m-sec" type="button">${t("seviyeler")}</button><button class="dugme ikinci" id="m-ayar" type="button">${t("ayarlar")}</button></div>
      <div class="dugme-cift"><button class="dugme ikinci" id="m-nasil" type="button">❓ ${t("nasil")}</button><button class="dugme ikinci" id="m-ornek" type="button">🎬 ${t("ornek")}</button></div>
      <div class="ck-giris" id="m-ck"></div>
      ${dm ? "" : `<p style="margin:6px 0 0;font-size:12px;color:#94a9c8">${t("kisa")}</p>`}`);
    $("m-oyna").onclick = () => { audio(); basla(Math.min(S.max, 1000)); };
    $("m-sec").onclick = () => secAc(Math.floor((Math.min(S.max, 1000) - 1) / 30));
    $("m-ayar").onclick = () => ayarAc("menu");
    $("m-nasil").onclick = () => IC.nasil();
    $("m-ornek").onclick = () => IC.demoBaslat();
    IC.menuEk($("m-ck"), $("m-maskot"));
  }
  function oneriAc() {
    panel(`<h2>❓ ${t("nasil")}</h2><p>${t("demoOner")}</p><button class="dugme" id="o-izle" type="button">▶ ${t("izle")}</button>
      <button class="dugme ikinci" id="o-nasil" type="button">${t("nasil")}</button><button class="dugme ikinci" id="o-simdi" type="button">${t("simdiDegil")}</button>`);
    $("o-izle").onclick = () => { audio(); IC.demoBaslat(); }; $("o-nasil").onclick = () => IC.nasil(); $("o-simdi").onclick = menuAc;
  }
  function secAc(sayfa) {
    const top = Math.ceil(1000 / 30); sayfa = clamp(sayfa, 0, top - 1);
    let h = ""; for (let i = 1; i <= 30; i++) { const n = sayfa * 30 + i; if (n > 1000) break; const kilit = n > S.max, y = S.yildiz[n] || 0;
      h += `<button class="hucre${n === S.max ? " sira" : ""}" data-n="${n}" ${kilit ? "disabled" : ""} type="button">${n}<small>${kilit ? "🔒" : y ? "★".repeat(y) : ""}</small></button>`; }
    panel(`<h2>${t("seviyeler")}</h2><div class="izgara">${h}</div>
      <div class="sayfalar"><button id="s-geri" ${sayfa === 0 ? "disabled" : ""} type="button">◀</button><span>${t("sayfa", { a: sayfa + 1, b: top })}</span><button id="s-ileri" ${sayfa >= top - 1 ? "disabled" : ""} type="button">▶</button></div>
      <button class="dugme ikinci" id="s-menu" type="button">${t("menu")}</button>`);
    katman.querySelectorAll(".hucre").forEach(b => { b.onclick = () => { audio(); basla(+b.dataset.n); }; });
    $("s-geri").onclick = () => secAc(sayfa - 1); $("s-ileri").onclick = () => secAc(sayfa + 1); $("s-menu").onclick = menuAc;
  }
  function ayarAc(geri) {
    const az = S.az == null ? t("otomatik") : S.az ? t("acik") : t("kapali");
    panel(`<h2>${t("ayarlar")}</h2>
      <div class="satir"><span>${t("ses")}</span><button class="dugme ikinci" id="y-ses" type="button">${S.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("muzik")}</span><button class="dugme ikinci" id="y-muz" type="button">${S.muz ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("azh")}</span><button class="dugme ikinci" id="y-az" type="button">${az}</button></div>
      <div class="satir"><label for="y-dil">${t("dil")}</label><select id="y-dil" class="secici" aria-label="${t("dil")}">${DILLER.map(d => `<option value="${d[0]}"${d[0] === dil() ? " selected" : ""}>${d[1]}</option>`).join("")}</select></div>
      <button class="dugme ikinci" id="y-eris" type="button">♿ ${t("eris")}</button>
      <button class="dugme" id="y-geri" type="button">${t("kapat")}</button>`);
    const yen = () => { kaydet(); metinlerYenile(); muzikAyarla(); ayarAc(geri); };
    $("y-ses").onclick = () => { S.ses = !S.ses; IC.sesEsle(); yen(); };
    $("y-muz").onclick = () => { S.muz = !S.muz; yen(); };
    $("y-az").onclick = () => { S.az = S.az == null ? true : S.az ? false : null; yen(); };
    $("y-dil").onchange = e => { dilAyarla(e.target.value); IC.dilDegisti(); metinlerYenile(); ayarAc(geri); const s = $("y-dil"); if (s) s.focus(); };
    $("y-eris").onclick = () => IC.ac("ayarlar");
    $("y-geri").onclick = () => { if (geri === "dur") duraklat(); else menuAc(); };
  }
  function duraklat() {
    if (G && G.demo) return;
    if (durum === "menu" || durum === "bitti") return;
    if (durum === "oyun") { durum = "dur"; muzikAyarla(); }
    panel(`<h2>${t("duraklatildi")}</h2>
      <button class="dugme" id="d-devam" type="button">▶ ${t("devam")}</button>
      <button class="dugme ikinci" id="d-yeni" type="button">${t("yeniden")}</button>
      <button class="dugme ikinci" id="d-ayar" type="button">${t("ayarlar")}</button>
      <button class="dugme ikinci" id="d-menu" type="button">${t("menu")}</button>`);
    $("d-devam").onclick = devam; $("d-yeni").onclick = () => basla(G.n); $("d-ayar").onclick = () => ayarAc("dur"); $("d-menu").onclick = menuAc;
  }
  function devam() { if (durum !== "dur") return; durum = "oyun"; panelKapat(); metinlerYenile(); muzikAyarla(); }

  // ───────────── girdi ─────────────
  function kartBul(px, py) {
    for (let i = 0; i < L.cards.length; i++) { const p = kartKonum(i); if (px >= p.x - 2 && px <= p.x + CW + 2 && py >= p.y - 2 && py <= p.y + CH + 2) return i; }
    return -1;
  }
  function sec(i) {
    if (G.bitti || mode !== "test" || durum !== "oyun") return;
    const k = G.sel.indexOf(i); G.cur = i; G.oneri = null;
    if (k >= 0) {
      if (L.arity === 1 && tm - G.sonTik < .45 && G.sonKart === i) { sor(); return; }
      G.sel.splice(k, 1); SFX.tik(); G.sonTik = tm; G.sonKart = i; return;
    }
    if (G.sel.length >= L.arity) G.sel.shift();
    G.sel.push(i); G.sonTik = tm; G.sonKart = i; SFX.tik(); if (G.sel.length === L.arity) balon(0);
  }
  cv.addEventListener("pointerdown", e => {
    if (durum !== "oyun" || !G) return;
    audio();
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - cv.clientLeft) / cv.clientWidth * W, y = (e.clientY - r.top - cv.clientTop) / cv.clientHeight * H;
    const i = kartBul(x, y); if (i >= 0) { G.klavye = false; sec(i); }
  });
  window.addEventListener("keydown", e => {
    const k = e.key;
    if (G && G.demo) return;
    if (k === "p" || k === "P" || k === "Escape") { if (mode === "kur" && durum === "oyun" && k === "Escape") { altTest(); return; } if (durum === "oyun") duraklat(); else if (durum === "dur") devam(); return; }
    if (durum !== "oyun" || !G || G.bitti) return;
    if (mode === "kur") return;
    const n = L.cards.length;
    if (k === "ArrowRight" || k === "d" || k === "D") { G.klavye = true; G.cur = (G.cur + 1) % n; e.preventDefault(); }
    else if (k === "ArrowLeft" || k === "a" || k === "A") { G.klavye = true; G.cur = (G.cur + n - 1) % n; e.preventDefault(); }
    else if (k === "ArrowDown" || k === "s" || k === "S") { G.klavye = true; G.cur = Math.min(n - 1, G.cur + 4); e.preventDefault(); }
    else if (k === "ArrowUp" || k === "w" || k === "W") { G.klavye = true; G.cur = Math.max(0, G.cur - 4); e.preventDefault(); }
    else if (k === " ") { G.klavye = true; sec(G.cur); e.preventDefault(); }
    else if (k === "Enter") { if (G.sel.length >= L.arity) sor(); else { G.klavye = true; sec(G.cur); } e.preventDefault(); }
    else if (k === "k" || k === "K") { SFX.ac(); kurAc(); }
    else if (k === "h" || k === "H") ipucuAl();
  });
  $("b-dur").addEventListener("click", () => { if (durum === "oyun") duraklat(); else if (durum === "dur") devam(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && durum === "oyun" && mode === "test") duraklat(); });
  window.addEventListener("resize", olcekle);
  if (window.ResizeObserver) new ResizeObserver(() => olcekle()).observe($("alan"));

  // ───────────── test kancası ─────────────
  window.__gk = {
    uret, enumH, cozum, kuralMask, tahmin, atomF, havuz, kartAd, kuralHtml,
    G: () => G, L: () => L, S: () => S, durum: () => durum, mode: () => mode,
    basla, sor, sec, menuAc, secAc, ayarAc, duraklat, devam, kurAc, kurKontrol, altTest, ipucuAl, bitir, oneriBul,
    B: () => B, kurRule, durumKur, yildizHesapla,
    ayarla(l) { G = l; L = l.L; },
  };

  // ───────────── çekirdek / eğitim köprüsü (cekim.js ve egitim.js kullanır) ─────────────
  Object.assign(IC, {
    t, tx, yer, dil, dilAyarla, DILLER, esc, azHareket, S: () => S, kaydet, EG: () => EG, egKaydet,
    G: () => G, L: () => L, durum: () => durum, mode: () => mode, tm: () => tm,
    basla, menuAc, oneriAc, secAc, durumKur, sec, sor, kurAc, kurKontrol, altTest, bitir, uret, enumH, atomF, kuralMask, kartAd, kartAdSade, ipucuGoster, panel, panelKapat, audio, SFX,
    kartCiz, sekilCiz, glif, yazT, yaz, disk, R, COL, LIGHT, GL_OK, GL_RED, GL_KALP, hizliMetinler: metinlerYenile, olcekle, sonraOlcekle, clamp,
    demoKur(l) { return { L: l }; },
    ayarla(g) { G = g; L = g.L; durum = "oyun"; mode = "test"; },
    boot() { arkaYap(); metinlerYenile(); olcekle(); menuAc(); requestAnimationFrame(dongu); if (!EG.oneri) { EG.oneri = true; egKaydet(); oneriAc(); } },
  });
})();
