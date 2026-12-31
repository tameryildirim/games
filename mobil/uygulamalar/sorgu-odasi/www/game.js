"use strict";
// Sorgu Odası · pixel noir deduksiyon (1–1000 dava). Her dava numaradan üretilir ve KESİN TEK SUÇLULU olacak biçimde çözücüyle doğrulanır.
// Model: gizli durum = (suçlu c, yalancı kümesi m). Her şüpheli 3 konuda (alibi / tanıklık / kim yaptı) bir ifade verir;
// dürüst biri doğruyu, yalancı yanlışı söyler. Kural yalancı kümesini kısıtlar (R1–R4). Oyuncu soru hakkıyla ifadeleri açar.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = "sorgu-odasi-v1", UST = 1000;
  const MEK = ["yalanci", "ikili", "durust", "belirsiz"];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ISIMLER = ["Mert", "Selin", "Kaan", "Derya", "Orhan", "Leyla", "Baran", "Nehir", "Cem", "Aylin", "Tuna", "Ece", "Emre", "Gül", "Kerem", "Defne", "Ozan", "Pelin", "Volkan", "Yaren", "Murat", "Işıl", "Barış", "Zeynep"];
  const GOMLEK = ["#4a5a7a", "#7a3a3a", "#3a6a52", "#8a7a3a", "#6a3a7a", "#4a4a56", "#2f6f86", "#8a5a2a"];
  const TEN = ["#f1c6a0", "#dba982", "#b07a52", "#7a4b2e"];
  const SAC = ["#2a1a10", "#6b3a1a", "#c9a24a", "#8b8b90", "#a03020", "#111114"];

  // ---------- kayıt ----------
  let S = { max: 1, yildiz: {}, ses: true, muz: true, dil: null, az: null };
  try { const k = JSON.parse(localStorage.getItem(KEY)); if (k && typeof k === "object") S = Object.assign(S, k); } catch (e) {}
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const DIL_ADLARI = { tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands", pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia" };
  const DIL_ANAHTAR = "sorgu-odasi-dil";   // oyun kaydından (sorgu-odasi-v1) ayrı
  let DILK = null;
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) DILK = k; } catch (e) {}
  if (!DILK && S.dil && DIL_ADLARI[S.dil]) DILK = S.dil;   // eski kayıttaki tr/en seçimi
  const dil = () => {
    if (DILK && DIL[DILK]) return DILK;
    const l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k] && DIL[k]) return k; }
    return "en";
  };
  const t = (k, o) => { let s = (DIL[dil()] || DIL.en)[k]; if (s == null) s = DIL.en[k]; if (s == null) return k; if (typeof s !== "string") return s; if (o) for (const a in o) s = s.split("{" + a + "}").join(o[a]); return s; };
  const coreAz = () => { try { return !!(window.Cekicilik && Cekicilik.azHareket()); } catch (e) { return false; } };
  const azHareket = () => (S.az != null ? !!S.az : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) || coreAz();

  // ---------- üretici ----------
  function tohumlu(x) { let a = x >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let y = Math.imul(a ^ (a >>> 15), 1 | a); y ^= y + Math.imul(y ^ (y >>> 7), 61 | y); return ((y ^ (y >>> 14)) >>> 0) / 4294967296; }; }
  const popc = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  // kural → olası (suçlu, yalancı kümesi) çiftleri
  function hipotezler(kt, n, k) {
    const o = [];
    for (let m = 1; m < (1 << n); m++) {
      const pc = popc(m);
      for (let c = 0; c < n; c++) {
        const b = (m >> c) & 1;
        if (kt === "R1") { if (m === (1 << c)) o.push({ c, m }); }
        else if (kt === "R2") { if (pc === k && b) o.push({ c, m }); }
        else if (kt === "R3") { if (pc === k && !b) o.push({ c, m }); }
        else if (kt === "R4") { if (b && pc < n) o.push({ c, m }); }
      }
    }
    return o;
  }
  // önerme p, gizli durum h'de doğru mu?
  function degerle(p, h) {
    const li = i => (h.m >> i) & 1;
    switch (p.k) {
      case "A": return h.c === p.a;
      case "N": return h.c !== p.a;
      case "L": return !!li(p.a);
      case "H": return !li(p.a);
      case "E": return h.c === p.a || h.c === p.b;
      case "S": return li(p.a) === li(p.b);
      case "D": return li(p.a) !== li(p.b);
    }
    return false;
  }
  // ifade tutarlılığı: konuşan dürüstse önerme doğru, yalancıysa yanlış olmalı
  const tutarli = (st, h) => degerle(st.p, h) === !((h.m >> st.sp) & 1);

  function agirlikliSec(r, liste, w) { let top = 0; const ws = liste.map(x => { const v = w(x); top += v; return v; }); let x = r() * top; for (let i = 0; i < liste.length; i++) { x -= ws[i]; if (x <= 0) return i; } return liste.length - 1; }

  function dene(no, b, v, zorla) {
    const r = tohumlu((Math.imul(no, 2654435761) ^ Math.imul(v + 1, 0x9E3779B1) ^ 0x5bd1e995) >>> 0), z = b.z, acik = b.acik;
    let nS = ZORLUK.basamak(z, [[0, 3], [.1, 4], [.3, 5], [.55, 6]]);
    if (no <= 3 || zorla) nS = 3;
    // kural seçimi
    const ad = [["R1", b.odak || b.yeni ? .35 : 1]];
    if (!zorla && nS >= 4) [["yalanci", "R2"], ["durust", "R3"], ["belirsiz", "R4"]].forEach(([m, rk]) => { if (acik.includes(m)) ad.push([rk, b.odak === m ? 3 : 1]); });
    let kt = ad[agirlikliSec(r, ad, x => x[1])][0];
    if (!zorla && nS >= 4) { if (b.yeni === "yalanci") kt = "R2"; else if (b.yeni === "durust") kt = "R3"; else if (b.yeni === "belirsiz") kt = "R4"; }
    let k = 0;
    if (kt === "R2") k = clamp(2 + (nS >= 5 && r() < .4 ? 1 : 0), 2, nS - 1);
    if (kt === "R3") k = 1 + Math.floor(r() * Math.min(2, nS - 2));
    const H = hipotezler(kt, nS, k), nH = H.length, W = Math.ceil(nH / 32);
    if (!nH) return null;
    const hs = H[Math.floor(r() * nH)], ikili = !zorla && acik.includes("ikili");
    // adaylar
    const Hc = []; for (let c = 0; c < nS; c++) { const a = new Uint32Array(W); H.forEach((h, i) => { if (h.c === c) a[i >> 5] |= (1 << (i & 31)) >>> 0; }); Hc.push(a); }
    const tum = new Uint32Array(W); for (let i = 0; i < nH; i++) tum[i >> 5] |= (1 << (i & 31)) >>> 0;
    const slotlar = [];
    for (let sp = 0; sp < nS; sp++) for (let tp = 0; tp < 3; tp++) {
      const ps = [];
      if (tp === 0) ps.push({ k: "N", a: sp }, { k: "A", a: sp });
      else if (tp === 1) { for (let j = 0; j < nS; j++) if (j !== sp) ["A", "N", "L", "H"].forEach(kk => ps.push({ k: kk, a: j })); }
      else { for (let x = 0; x < nS; x++) for (let y = x + 1; y < nS; y++) { ps.push({ k: "E", a: x, b: y }); if (ikili) ps.push({ k: "S", a: x, b: y }, { k: "D", a: x, b: y }); } }
      const cands = [];
      ps.forEach(p => {
        if (!tutarli({ sp, p }, hs)) return;
        const bits = new Uint32Array(W);
        for (let i = 0; i < nH; i++) if (tutarli({ sp, p }, H[i])) bits[i >> 5] |= (1 << (i & 31)) >>> 0;
        cands.push({ p, bits });
      });
      slotlar.push({ sp, tp, cands, cur: 0 });
    }
    const m = slotlar.length;
    slotlar.forEach(sl => { sl.cur = agirlikliSec(r, sl.cands, c => (c.p.k === "S" || c.p.k === "D") ? 1.3 : 1); });
    const ve = (bits, A) => { const o = new Uint32Array(W); for (let i = 0; i < W; i++) o[i] = A[i] & bits[i]; return o; };
    const pop = A => { let c = 0; for (let i = 0; i < W; i++) c += popc(A[i]); return c; };
    const sucluSay = A => { let c = 0; for (let q = 0; q < nS; q++) { for (let i = 0; i < W; i++) if (A[i] & Hc[q][i]) { c++; break; } } return c; };
    const skor = A => sucluSay(A) * 1e6 + pop(A);
    const hepsi = (haric) => { let A = tum; for (let i = 0; i < m; i++) if (i !== haric) A = ve(slotlar[i].cands[slotlar[i].cur].bits, A); return A; };
    // tek suçluya indir: en çok daraltan tek değişiklik
    for (let it = 0; it < 60; it++) {
      const A = hepsi(-1);
      if (sucluSay(A) === 1) break;
      let best = null, bs = skor(A);
      for (let i = 0; i < m; i++) {
        const Ao = hepsi(i);
        slotlar[i].cands.forEach((c, j) => { if (j === slotlar[i].cur) return; const sc = skor(ve(c.bits, Ao)); if (sc < bs) { bs = sc; best = [i, j]; } });
      }
      if (!best) return null;
      slotlar[best[0]].cur = best[1];
    }
    const Af = hepsi(-1);
    if (sucluSay(Af) !== 1) return null;
    const st = slotlar.map(sl => { const c = sl.cands[sl.cur]; return { sp: sl.sp, t: sl.tp, p: c.p, v: Math.floor(r() * 3) }; });
    if (!zorla && b.yeni === "ikili" && !st.some(s => s.p.k === "S" || s.p.k === "D")) return null;
    // en az kaç ifade yeter?
    const bits = slotlar.map(sl => sl.cands[sl.cur].bits);
    const belirli = A => { for (let q = 0; q < nS; q++) { let ok = true; for (let i = 0; i < W; i++) if (A[i] & ~Hc[q][i]) { ok = false; break; } if (ok) return true; } return false; };
    const yig = []; for (let d = 0; d <= m; d++) yig.push(new Uint32Array(W));
    yig[0].set(tum);
    const rec = (d, bas, kk) => { if (d === kk) return belirli(yig[d]); for (let i = bas; i <= m - (kk - d); i++) { for (let w = 0; w < W; w++) yig[d + 1][w] = yig[d][w] & bits[i][w]; if (rec(d + 1, i + 1, kk)) return true; } return false; };
    let mstar = m; for (let kk = 1; kk <= m; kk++) if (rec(0, 0, kk)) { mstar = kk; break; }
    // soru hakkı: erken davalarda hepsi; sonra ifadelerin %55–%85'i. Her zaman en küçük yeterli kümenin üstünde (en az +1).
    const oran = ZORLUK.basamak(z, [[0, 1], [.3, .85], [.55, .72], [.8, .62]]);
    const q = Math.min(m, Math.max(mstar + 1, Math.ceil(m * oran))), par = Math.min(q, mstar + 2);
    // kişiler
    const sir = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const isim = sir(ISIMLER.length), rol = sir(12), yer = sir(8), gom = sir(GOMLEK.length);
    const sup = []; for (let i = 0; i < nS; i++) sup.push({ ad: ISIMLER[isim[i]], rol: rol[i], yer: yer[i], gomlek: GOMLEK[gom[i]], ten: TEN[Math.floor(r() * TEN.length)], sac: SAC[Math.floor(r() * SAC.length)],
      sapka: Math.floor(r() * 6), gozluk: r() < .3, biyik: r() < .25, sigara: r() < .25, atki: r() < .2, kravat: ["#a02a2a", "#2a4a9a", "#2a8a4a", "#c9a24a"][Math.floor(r() * 4)] });
    return { n: no, nS, kural: { t: kt, k }, sup, c: hs.c, m: hs.m, st, q, par, mstar, tm: m, nH, dava: (no * 7 + Math.floor(r() * 10)) % 10, tur: b.tur, yeni: b.yeni };
  }
  function uret(no) {
    no = Math.max(1, Math.floor(no) || 1);
    const b = ZORLUK.bilgi(no, MEK);
    for (let v = 0; v < 80; v++) { const L = dene(no, b, v, false); if (L) return L; }
    const L = dene(no, b, 0, true); if (L) return L;
    throw new Error("dava üretilemedi: " + no);
  }
  // bağımsız çözücü (test): tüm ifadelerle tutarlı olası suçlular
  function coz(L, acikSlotlar) {
    const H = hipotezler(L.kural.t, L.nS, L.kural.k), su = new Set(); let say = 0;
    H.forEach(h => { if ((acikSlotlar || L.st.map((_, i) => i)).every(i => tutarli(L.st[i], h))) { su.add(h.c); say++; } });
    return { suclular: [...su], hipotez: say };
  }

  // ---------- ses ----------
  let ac = null, master = null, yagG = null, tmr = null, adimNo = 0, sonrakiT = 0;
  const BAS = [110, 0, 164.8, 0, 110, 0, 130.8, 0, 146.8, 0, 110, 0, 146.8, 0, 174.6, 0, 164.8, 0, 123.5, 0, 164.8, 0, 207.7, 0, 110, 0, 164.8, 0, 130.8, 0, 164.8, 0];
  const LEAD = [329.6, 0, 0, 0, 392, 0, 329.6, 0, 349.2, 0, 0, 0, 293.7, 0, 349.2, 0, 329.6, 0, 415.3, 0, 493.9, 0, 415.3, 0, 440, 0, 0, 0, 0, 0, 0, 0];
  const ADIM = 60 / 66 / 2;
  function sesKur() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination);
      const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      gurBuf = buf;
      const kay = ac.createBufferSource(); kay.buffer = buf; kay.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = .5;
      yagG = ac.createGain(); yagG.gain.value = 0; kay.connect(bp); bp.connect(yagG); yagG.connect(master); kay.start();
    } catch (e) { ac = null; }
    muzikAyarla();
  }
  let gurBuf = null;
  function ton(f, s, tip, g, gec, f2) {
    if (!ac || !S.ses) return; const t0 = ac.currentTime + (gec || 0), o = ac.createOscillator(), gn = ac.createGain();
    o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + s);
    gn.gain.setValueAtTime(g || .08, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + s); o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + s + .03);
  }
  function tikla(s, g, gec, f) {
    if (!ac || !gurBuf) return; const t0 = ac.currentTime + (gec || 0), src = ac.createBufferSource(), gn = ac.createGain(), hp = ac.createBiquadFilter();
    src.buffer = gurBuf; hp.type = "highpass"; hp.frequency.value = f || 3000; gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + s);
    src.connect(hp); hp.connect(gn); gn.connect(master); src.start(t0, Math.random()); src.stop(t0 + s + .02);
  }
  const SFX = {
    tik() { ton(880, .04, "square", .05); },
    sec() { ton(520, .06, "triangle", .1); ton(700, .07, "triangle", .08, .05); },
    sor() { for (let i = 0; i < 5; i++) tikla(.03, S.ses ? .12 : 0, i * .06, 2500); ton(300, .12, "triangle", .05, .3); },
    defter() { ton(660, .05, "square", .05); },
    dogru() { [523, 659, 784, 1047].forEach((f, i) => ton(f, .22, "triangle", .12, i * .1)); },
    yanlis() { ton(190, .35, "sawtooth", .12, 0, 70); ton(150, .35, "square", .06, .08, 60); },
    kayip() { [330, 262, 196, 131].forEach((f, i) => ton(f, .3, "sawtooth", .1, i * .18)); },
    yildiz() { ton(1200, .12, "triangle", .1); },
  };
  function nota(i, t0) {
    if (S.muz) {
      if (BAS[i]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = BAS[i]; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.18, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + ADIM * 1.8); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + ADIM * 1.9); }
      if (LEAD[i]) {
        const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), lf = ac.createOscillator(), lg = ac.createGain();
        o.type = "sawtooth"; o2.type = "sine"; o.frequency.value = LEAD[i]; o2.frequency.value = LEAD[i] * 2; lp.type = "lowpass"; lp.frequency.value = 1100;
        lf.frequency.value = 5; lg.gain.value = LEAD[i] * .012; lf.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + ADIM * 3.4);
        o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master); o.start(t0); o2.start(t0); lf.start(t0); const bit = t0 + ADIM * 3.5; o.stop(bit); o2.stop(bit); lf.stop(bit);
      }
      if (i % 2 === 1 && gurBuf) { const src = ac.createBufferSource(), g = ac.createGain(), hp = ac.createBiquadFilter(); src.buffer = gurBuf; hp.type = "highpass"; hp.frequency.value = 6000; g.gain.setValueAtTime(.025, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .05); src.connect(hp); hp.connect(g); g.connect(master); src.start(t0, Math.random()); src.stop(t0 + .06); }
    }
  }
  function muzikAyarla() {
    if (!ac) return;
    if (yagG) yagG.gain.setTargetAtTime(S.muz && !document.hidden ? .05 : 0, ac.currentTime, .3);
    if (tmr) { clearInterval(tmr); tmr = null; }
    if (S.muz && !document.hidden) {
      sonrakiT = Math.max(sonrakiT, ac.currentTime + .1);
      tmr = setInterval(() => { while (sonrakiT < ac.currentTime + .3) { nota(adimNo % 32, sonrakiT); sonrakiT += ADIM; adimNo++; } }, 80);
    }
  }
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) { ac.suspend(); } else { ac.resume(); } muzikAyarla(); });

  // ---------- durum ----------
  let L = null, G = null, durum = "menu", T = 0, kpx = 1, ctx = null, lambaX = 100, konusT = 0, konusan = -1, polisT = 0;
  const cv = $("tuval");
  const W = 224, H = 104, FLOOR = 94;
  const yeniDurum = () => ({ acik: [], defter: L.sup.map(() => ({ c: 0, l: 0 })), kalan: L.q, kullanilan: 0, can: L.nS <= 3 ? 2 : 3, yanlis: 0, temiz: L.sup.map(() => false), secili: 0, yeni: -1, kazandi: false, ipucu: "" });

  // ---------- sahne çizimi ----------
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const gokR = tohumlu(77);
  const SIL = []; for (let x = 8, i = 0; x < 216; i++) { const bw = 8 + Math.floor(gokR() * 12), bh = 10 + Math.floor(gokR() * 26); const pen = []; for (let wy = 0; wy < bh - 3; wy += 4) for (let wx = 2; wx < bw - 2; wx += 4) if (gokR() < .35) pen.push([wx, wy]); SIL.push({ x, bw, bh, pen }); x += bw + 1 + Math.floor(gokR() * 3); }
  const DAMLA = []; for (let i = 0; i < 46; i++) DAMLA.push({ x: gokR() * 210, y0: gokR() * 56, v: 38 + gokR() * 34 });
  function pencereCiz() {
    const x0 = 6, y0 = 4, w = 212, h = 56;
    R(x0 - 2, y0 - 2, w + 4, h + 4, "#2a2f40"); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    ["#0a1022", "#0e1830", "#142240", "#1b2d52"].forEach((c, i) => R(x0, y0 + i * 14, w, 14, c));
    SIL.forEach(b => { R(b.x, y0 + h - b.bh, b.bw, b.bh, "#0a0e1e"); b.pen.forEach(p => R(b.x + p[0], y0 + h - b.bh + 3 + p[1], 2, 2, "#f2c14e")); });
    const neon = azHareket() || Math.floor(T * 2) % 7 !== 0; if (neon) { R(176, 30, 22, 7, "#3a0e12"); R(177, 31, 20, 5, "#e0484a"); R(179, 33, 4, 1, "#ffd0d0"); R(185, 33, 8, 1, "#ffd0d0"); }
    // yağmur
    ctx.fillStyle = "rgba(160,190,230,.5)";
    DAMLA.forEach(d => { const yy = (d.y0 + (azHareket() ? 0 : T * d.v)) % (h + 6); ctx.fillRect(Math.round(x0 + d.x + yy * .12), Math.round(y0 + yy - 4), 1, 4); });
    // şimşek / polis ışığı
    if (!azHareket() && (T % 13) < .12) { ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x0, y0, w, h); }
    if (G && G.kazandi) { const on = azHareket() ? 0 : Math.floor(polisT * 4) % 2; ctx.fillStyle = on ? "rgba(220,50,50,.28)" : "rgba(60,100,230,.28)"; ctx.fillRect(x0, y0, w, h); }
    ctx.restore();
    // panjur şeritleri
    for (let y = y0; y < y0 + 12; y += 3) R(x0, y, w, 2, "#0a0c14");
    R(x0, y0 + 12, w, 1, "#1d2235");
    R(x0 - 2, y0 + h, w + 4, 3, "#1c2132");
  }
  function odaCiz() {
    R(0, 0, W, H, "#121826"); pencereCiz();
    // duvar + süpürgelik + zemin (boy çizgileri)
    R(0, 63, W, FLOOR - 63, "#1a2234");
    for (let i = 0; i < 6; i++) { const y = FLOOR - 8 * i - 6; R(0, y, W, 1, i % 5 === 0 ? "#3b486a" : "#242e46"); }
    R(0, FLOOR - 4, W, 1, "#2f3a58");
    R(0, FLOOR, W, H - FLOOR, "#1b1410"); for (let x = 0; x < W; x += 14) R(x, FLOOR, 1, H - FLOOR, "#120d0a"); R(0, FLOOR, W, 1, "#2a1f17");
  }
  function lambaCiz(secX) {
    const cx = Math.round(lambaX), top = 0;
    // kablo + abajur
    R(cx, 0, 1, 7, "#444a5c"); R(cx - 5, 7, 11, 2, "#c9a24a"); R(cx - 4, 5, 9, 2, "#a8832f"); R(cx - 2, 3, 5, 2, "#8a6a22");
    // ışık konisi
    ctx.fillStyle = "rgba(255,222,140,.11)"; ctx.beginPath(); ctx.moveTo(cx - 5, 9); ctx.lineTo(cx + 6, 9); ctx.lineTo(cx + 26, FLOOR); ctx.lineTo(cx - 25, FLOOR); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,222,140,.12)"; ctx.beginPath(); ctx.moveTo(cx - 3, 9); ctx.lineTo(cx + 4, 9); ctx.lineTo(cx + 14, FLOOR); ctx.lineTo(cx - 13, FLOOR); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,222,140,.26)"; ctx.beginPath(); ctx.ellipse(cx, FLOOR + 3, 22, 4, 0, 0, 7); ctx.fill();
  }
  function supheliCiz(i, cx, sel) {
    const s = L.sup[i], y0 = FLOOR + 1, d = G ? G.defter[i] : { c: 0, l: 0 };
    const masum = G && (G.temiz[i] || d.c === 1), bob = sel && !azHareket() ? (Math.floor(T * 3) % 2) : 0;
    const talk = konusan === i && konusT > 0 && !azHareket() ? (Math.floor(T * 10) % 2) : 0;
    const yy = y0 - bob;
    ctx.save(); if (masum) ctx.globalAlpha = .5;
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(cx, y0, 10, 2, 0, 0, 7); ctx.fill();
    // bacaklar + ayakkabı
    R(cx - 5, yy - 12, 4, 11, "#1b1d28"); R(cx + 1, yy - 12, 4, 11, "#1b1d28"); R(cx - 6, yy - 2, 5, 2, "#0d0d10"); R(cx + 1, yy - 2, 5, 2, "#0d0d10");
    // gövde + kollar
    R(cx - 7, yy - 32, 14, 21, s.gomlek); R(cx - 7, yy - 32, 14, 2, "rgba(255,255,255,.16)"); R(cx + 3, yy - 30, 4, 19, "rgba(0,0,0,.18)");
    R(cx - 10, yy - 31, 3, 17, s.gomlek); R(cx + 7, yy - 31, 3, 17, s.gomlek); R(cx - 10, yy - 15, 3, 3, s.ten); R(cx + 7, yy - 15, 3, 3, s.ten);
    R(cx - 3, yy - 32, 6, 7, "#e8e4da"); R(cx - 1, yy - 29, 2, 9, s.kravat);
    if (s.atki) R(cx - 6, yy - 33, 12, 3, "#b8453a");
    // kafa
    R(cx - 2, yy - 34, 4, 3, s.ten); R(cx - 5, yy - 44, 10, 11, s.ten);
    // saç / şapka
    const sh = s.sapka;
    if (sh === 0) { R(cx - 5, yy - 46, 10, 3, s.sac); R(cx - 5, yy - 44, 2, 3, s.sac); }
    else if (sh === 1) { R(cx - 8, yy - 46, 16, 2, "#2a2a36"); R(cx - 5, yy - 51, 10, 5, "#363644"); R(cx - 5, yy - 47, 10, 1, "#a8832f"); }
    else if (sh === 2) { R(cx - 5, yy - 48, 10, 4, "#4a5a7a"); R(cx - 8, yy - 45, 7, 1, "#4a5a7a"); }
    else if (sh === 3) { R(cx - 6, yy - 48, 12, 3, "#8a2a3a"); R(cx - 2, yy - 50, 3, 2, "#8a2a3a"); }
    else if (sh === 4) { R(cx - 6, yy - 47, 12, 5, s.sac); R(cx - 6, yy - 43, 2, 12, s.sac); R(cx + 4, yy - 43, 2, 12, s.sac); }
    else { R(cx - 5, yy - 46, 10, 3, s.sac); R(cx - 2, yy - 50, 5, 4, s.sac); }
    // yüz
    R(cx - 3, yy - 40, 1, 2, "#161616"); R(cx + 2, yy - 40, 1, 2, "#161616");
    if (s.gozluk) { R(cx - 4, yy - 41, 3, 1, "#101010"); R(cx - 4, yy - 38, 3, 1, "#101010"); R(cx - 4, yy - 41, 1, 4, "#101010"); R(cx - 2, yy - 41, 1, 4, "#101010"); R(cx + 1, yy - 41, 4, 1, "#101010"); R(cx + 1, yy - 38, 4, 1, "#101010"); R(cx + 1, yy - 41, 1, 4, "#101010"); R(cx + 4, yy - 41, 1, 4, "#101010"); }
    if (s.biyik) R(cx - 3, yy - 37, 6, 1, s.sac);
    if (talk) R(cx - 1, yy - 36, 3, 2, "#4a1a14"); else R(cx - 1, yy - 36, 3, 1, "#7a3b2e");
    if (s.sigara) { R(cx + 3, yy - 35, 5, 1, "#e0dcd0"); R(cx + 8, yy - 35, 1, 1, "#ff6a2a"); if (!azHareket()) { const u = (T * 6 + i) % 6; R(cx + 8 + Math.round(u / 3), yy - 37 - Math.floor(u), 1, 1, "rgba(200,200,210,.5)"); } }
    if (G && G.kazandi && i === L.c) { R(cx - 10, yy - 16, 3, 2, "#cfd2d8"); R(cx + 7, yy - 16, 3, 2, "#cfd2d8"); R(cx - 7, yy - 16, 14, 1, "#8a8e98"); }
    ctx.restore();
    // karartma (seçili olmayan)
    if (!sel && durum !== "menu") { ctx.fillStyle = "rgba(6,9,18,.32)"; ctx.fillRect(cx - 12, yy - 52, 24, 54); }
    // işaretler
    if (G && d.c === 2 && !G.temiz[i]) { R(cx - 1, yy - 62, 2, 5, "#ff5a4a"); R(cx - 1, yy - 56, 2, 2, "#ff5a4a"); }
    if (masum) { const pt = [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0], [5, -1]]; pt.forEach(q => R(cx + 5 + q[0], yy - 52 + q[1] + 1, 1, 2, "#5fcf8a")); }
    if (G && d.l === 1) { R(cx - 12, yy - 28, 3, 3, "#bde6ff"); }
    if (G && d.l === 2) { R(cx - 12, yy - 28, 3, 3, "#ff9a4a"); R(cx - 11, yy - 27, 1, 1, "#111"); }
    if (sel && durum === "oyun") { const k = azHareket() ? 0 : Math.floor(T * 4) % 2; R(cx - 3, yy - 57 + k, 7, 1, "#e8b04a"); R(cx - 2, yy - 56 + k, 5, 1, "#e8b04a"); R(cx - 1, yy - 55 + k, 3, 1, "#e8b04a"); R(cx, yy - 54 + k, 1, 1, "#e8b04a"); }
  }
  function sahneCiz() {
    if (!ctx) return;
    ctx.setTransform(kpx, 0, 0, kpx, 0, 0); ctx.imageSmoothingEnabled = false;
    odaCiz();
    const n = L.nS, cx = i => Math.round((i + .5) * W / n);
    const sec = G ? G.secili : -1;
    const hedef = sec >= 0 ? cx(sec) : W / 2;
    lambaX = azHareket() ? hedef : lambaX + (hedef - lambaX) * .18;
    lambaCiz();
    for (let i = 0; i < n; i++) supheliCiz(i, cx(i), i === sec);
    if (durum === "menu") { ctx.fillStyle = "rgba(6,9,18,.25)"; ctx.fillRect(0, 0, W, H); }
  }

  function olcekle() {
    const dpr = window.devicePixelRatio || 1, w = $("sahnekap").clientWidth || cv.clientWidth || 360;
    const k = Math.max(1, Math.round(w * dpr / W)); kpx = k;
    cv.width = W * k; cv.height = H * k; ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  }

  // ---------- metinler ----------
  const ad = i => L.sup[i].ad;
  function ifadeMetni(sl) {
    const s = L.st[sl], p = s.p, key = p.k === "A" && p.a === s.sp ? "A0" : p.k === "N" && p.a === s.sp ? "N0" : p.k;
    const arr = t("st")[key] || DIL.en.st[key], tx = arr[s.v % arr.length];
    return tx.split("{a}").join(p.a != null ? ad(p.a) : "").split("{b}").join(p.b != null ? ad(p.b) : "").split("{y}").join(t("yerler")[L.sup[s.sp].yer]);
  }
  const kuralMetni = () => t("kural")[L.kural.t].split("{k}").join(L.kural.k);
  const rolAd = i => t("roller")[L.sup[i].rol];

  // ---------- arayüz ----------
  const katman = $("katman"), masa = $("masa");
  function panel(html) { katman.innerHTML = '<div class="panel">' + html + "</div>"; katman.classList.remove("gizli"); }
  function panelKapat() { katman.classList.add("gizli"); katman.innerHTML = ""; }
  const yildizStr = n => '<span class="yildiz">' + [1, 2, 3].map(i => (i <= n ? "<b>★</b>" : "★")).join("") + "</span>";
  function metinlerYenile() {
    $("ust-baslik").textContent = G && durum !== "menu" ? (G.mod === "demo" ? t("demoEtiket") : t("dava", { n: L.n }) + (G.mod === "gunluk" ? " 📅" : "")) : t("baslik");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur"); document.documentElement.lang = dil(); document.documentElement.dir = dil() === "ar" ? "rtl" : "ltr"; document.title = t("ad");
    document.body.classList.toggle("az", azHareket());
  }
  function menuAc() {
    durum = "menu"; konusT = 0; masa.classList.add("gizli"); L = uret(14); G = null; metinlerYenile();
    panel(`<h1>${t("baslik")}</h1><p>${t("altyazi")}</p>
      <button class="dugme" data-a="oyna">▶ ${t("oyna")} · ${t("dava", { n: Math.min(S.max, UST) })}</button>
      <button class="dugme ikinci" data-a="sec">${t("davalar")}</button>
      <button class="dugme ikinci" data-a="nasil">${t("nasil")}</button>
      <button class="dugme ikinci" data-e="demo">▶ ${t("demoIzle")}</button>
      <div class="menu-ck" id="menu-ck"></div>
      <button class="dugme ikinci" data-a="ayar">⚙ ${t("ayarlar")}</button>
      <a class="dugme ikinci" href="/">🏠 ${t("ana")}</a>`);
    const mc = $("menu-ck");
    if (mc && CK) ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen"].forEach(e => mc.appendChild(CK.dugme(e, { etiket: true })));
    if (EG && !ilkGosterildi) { ilkGosterildi = true; EG.ilkMenu(); }
  }
  let ilkGosterildi = false;
  function nasilAc() { if (EG) EG.nasilAc(0); }
  const azEt = () => S.az == null ? t("otomatik") : S.az ? t("acik") : t("kapali");
  function ayarAc(geri) {
    panel(`<h2>⚙ ${t("ayarlar")}</h2>
      <div class="satir"><span>${t("ses")}</span><button class="dugme ikinci" data-a="ses">${S.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("muzik")}</span><button class="dugme ikinci" data-a="muz">${S.muz ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("az")}</span><button class="dugme ikinci" data-a="az">${azEt()}</button></div>
      <div class="satir"><span>${t("dil")}</span><button class="dugme ikinci" data-a="dil">🌐 ${DIL_ADLARI[dil()]}</button></div>
      <button class="dugme" data-a="${geri === "dur" ? "durGeri" : "menu"}">${geri === "dur" ? t("devam") : t("kapat")}</button>`);
  }
  let sayfa = 0;
  function secAc(sf) {
    const top = Math.ceil(UST / 30); sayfa = clamp(sf == null ? Math.floor((Math.min(S.max, UST) - 1) / 30) : sf, 0, top - 1);
    let h = ""; for (let i = 1; i <= 30; i++) { const n = sayfa * 30 + i; if (n > UST) break; const kilit = n > S.max, y = S.yildiz[n] || 0;
      h += `<button class="hucre${n === S.max ? " sira" : ""}" data-a="git" data-n="${n}" ${kilit ? "disabled" : ""} type="button">${n}<small>${kilit ? "🔒" : y ? "★".repeat(y) : "·"}</small></button>`; }
    panel(`<h2>${t("davalar")}</h2><div class="izgara">${h}</div>
      <div class="sayfalar"><button data-a="sf-" ${sayfa === 0 ? "disabled" : ""}>◀</button><span>${t("sayfa", { a: sayfa + 1, b: top })}</span><button data-a="sf+" ${sayfa >= top - 1 ? "disabled" : ""}>▶</button></div>
      <button class="dugme ikinci" data-a="menu">${t("kapat")}</button>`);
  }

  function render() {
    if (!G || durum === "menu") return;
    const keep = masa.scrollTop; masa.classList.remove("gizli"); metinlerYenile();
    const n = L.nS, sc = G.secili, s = L.sup[sc], cases = t("davalar_");
    let h = `<div class="bilgi"><span class="dava">${G.mod === "demo" ? t("demoEtiket") : t("dava", { n: L.n }) + (G.mod === "gunluk" ? " 📅" : "")} · ${cases[L.dava]}</span><span class="sayac${G.kalan <= 1 ? " az" : ""}">❓ ${G.kalan}/${L.q}</span><span class="can">${"♥".repeat(G.can)}${"♡".repeat(Math.max(0, (L.nS <= 3 ? 2 : 3) - G.can))}</span></div>`;
    h += `<div class="kural"><b>⚖ ${t("kuralBaslik")}:</b> ${kuralMetni()}</div>`;
    if (G.ipucu) h += `<div class="ipucu">${G.ipucu}</div>`;
    h += `<div class="supheliler" style="grid-template-columns:repeat(${n},minmax(0,1fr))">`;
    L.sup.forEach((q, i) => {
      const d = G.defter[i], masum = G.temiz[i] || d.c === 1, im = (d.c === 2 && !G.temiz[i] ? "❗" : masum ? "✔" : "") + (d.l === 1 ? "🙂" : d.l === 2 ? "🤥" : "");
      h += `<button class="supheli${i === sc ? " sec" : ""}${masum ? " masum" : ""}" data-a="supheli" data-i="${i}" type="button"><i style="background:${q.gomlek}"></i><b>${q.ad}</b><small>${rolAd(i)}</small><span class="im">${im || "&nbsp;"}</span></button>`;
    });
    h += `</div><div class="kisi"><h3>${s.ad} <small>${rolAd(sc)}</small></h3>`;
    for (let tp = 0; tp < 3; tp++) {
      const sl = sc * 3 + tp, acik = G.acik.includes(sl), konu = t("konu")[tp];
      if (acik) h += `<div class="konu acik${G.yeni === sl ? " yeni" : ""}"><small>${konu}</small>«${ifadeMetni(sl)}»</div>`;
      else h += `<button class="konu" data-a="sor" data-sl="${sl}" type="button" ${G.kalan <= 0 || G.bitti ? "disabled" : ""}>${konu}<span class="ucret">❓ −1</span></button>`;
    }
    const d = G.defter[sc];
    h += `<div class="defter"><button data-a="isaretC" type="button">${t("sucluMu")}<span>${G.temiz[sc] ? t("temizOl") : t("sucluDeger")[d.c]}</span></button><button data-a="isaretL" type="button">${t("soz")}<span>${t("sozDeger")[d.l]}</span></button></div>`;
    h += `<button class="suclaBtn" data-a="sucla" type="button" ${G.temiz[sc] || G.bitti ? "disabled" : ""}>🔎 ${t("suclaBtn")}</button></div>`;
    h += `<div class="dosya"><h4>${t("dosya").toUpperCase()}</h4>`;
    if (!G.acik.length) h += `<div class="bos">${t("bos")}</div>`;
    else G.acik.slice().reverse().forEach(sl => { const st = L.st[sl]; h += `<div class="ifade"><i style="background:${L.sup[st.sp].gomlek}"></i><div><b>${L.sup[st.sp].ad}</b> <em>(${t("konu")[st.t]})</em><br>«${ifadeMetni(sl)}»</div></div>`; });
    h += `</div>`;
    masa.innerHTML = h; masa.scrollTop = keep;
    if (EG) EG.balon(L, G);
  }
  function ipucuYaz(m) { G.ipucu = m || ""; }

  // ---------- oyun akışı ----------
  // opt: { mod: normal|tekrar|misafir|gunluk, gunluk: "YYYY-AA-GG", demo: true, dava: hazır dava (örnek oyun) }
  function basla(n, opt) {
    opt = opt || {}; sonOpt = opt; sesKur();
    if (opt.dava) L = opt.dava; else { n = clamp(Math.floor(n) || 1, 1, UST); L = uret(n); }
    G = yeniDurum(); durum = "oyun"; konusT = 0; konusan = -1; polisT = 0; G.t0 = Date.now(); G.gunluk = opt.gunluk;
    G.mod = opt.demo ? "demo" : opt.mod === "gunluk" || opt.mod === "misafir" ? opt.mod : (L.n < S.max ? "tekrar" : "normal");
    panelKapat(); lambaX = W / 2;
    const ip = t("ip"); G.ipucu = L.yeni && ip[L.yeni] ? ip[L.yeni] : (L.n <= 2 && !opt.demo ? ip.ilk : "");
    if (G.mod === "misafir") G.ipucu = t("misafirNot");
    render(); olcekle();
  }
  // haritadan / ?bolum= bağlantısından: eldeki ilerlemenin ötesindeki dava misafir olarak oynanır (kayda yazılmaz)
  function bolumAc(no, s) {
    no = clamp(Math.floor(Number(no)) || 1, 1, UST);
    basla(no, { mod: no > S.max ? "misafir" : no < S.max ? "tekrar" : "normal" });
  }
  let CK = null, EG = null, sonOpt = {};
  function dilListeAc(geri) {
    dilGeri = geri;
    panel(`<h2>🌐 ${t("dil")}</h2><div class="dil-izgara">${Object.keys(DIL_ADLARI).map(k => `<button class="dugme ikinci${k === dil() ? " etkin" : ""}" data-a="dilSec" data-k="${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}">${DIL_ADLARI[k]}</button>`).join("")}</div>
      <button class="dugme" data-a="${geri === "dur" ? "ayarD" : "ayar"}">${t("kapat")}</button>`);
  }
  let dilGeri = null;
  function dilSec(k) {
    if (!DIL_ADLARI[k] || !DIL[k]) return;
    DILK = k; try { localStorage.setItem(DIL_ANAHTAR, k); } catch (e) {}
    metinlerYenile(); if (CK) CK.dilDegisti();
    if (G && durum !== "menu" && durum !== "dur") render();
    ayarAc(dilGeri);
  }
  function sor(sl) {
    if (durum !== "oyun" || G.bitti || G.acik.includes(sl)) return;
    if (G.kalan <= 0) { ipucuYaz(t("soruBitti")); render(); return; }
    G.acik.push(sl); G.kalan--; G.kullanilan++; G.yeni = sl; konusan = L.st[sl].sp; konusT = 1.3; SFX.sor();
    if (G.kalan === 0) ipucuYaz(t("soruBitti")); else if (G.kalan === 1) ipucuYaz(t("sonSoru")); else ipucuYaz("");
    render();
  }
  function suclamaPanel() {
    if (durum !== "oyun" || G.bitti) return; const i = G.secili; if (G.temiz[i]) return;
    SFX.tik(); panel(`<h2>🔎 ${t("onay", { ad: L.sup[i].ad })}</h2><button class="dugme tehlike" data-a="onay">${t("evet")}</button><button class="dugme ikinci" data-a="vazgec">${t("vazgec")}</button>`);
  }
  function suclaOnay() {
    const i = G.secili; panelKapat();
    if (i === L.c) { kazan(); return; }
    G.yanlis++; G.can--; G.temiz[i] = true; G.defter[i].c = 1; SFX.yanlis();
    if (G.can <= 0) { kaybet(); return; }
    ipucuYaz(t("yanlis", { ad: L.sup[i].ad }) + " " + t("yanlisAlt", { ad: L.sup[i].ad })); render();
  }
  function yildizHesapla() { return G.yanlis === 0 ? (G.kullanilan <= L.par ? 3 : 2) : G.yanlis === 1 ? 2 : 1; }
  function kazan() {
    G.bitti = true; G.kazandi = true; durum = "son"; const y = yildizHesapla();
    const kayitli = G.mod === "normal" || G.mod === "tekrar";   // misafir, günün davası ve örnek oyun ilerleme kaydına YAZMAZ
    if (kayitli) { S.yildiz[L.n] = Math.max(S.yildiz[L.n] || 0, y); S.max = Math.max(S.max, Math.min(UST, L.n + 1)); kaydet(); }
    SFX.dogru(); render();
    if (G.mod === "demo") return;
    if (CK) { CK.bolumBitti(L, G, G.mod, G.gunluk, y, Math.round((Date.now() - G.t0) / 1000)); CK.kartlariTetikle(L); }
    setTimeout(() => { if (durum !== "son" || !G.kazandi) return; panel(`<h2>${t("dogru")}</h2><div class="buyuk-yildiz">${yildizStr(y)}</div>
      <div class="sonuc">${t("tutuklandi", { ad: L.sup[L.c].ad })}<br>${t("kullanilan")}: ${G.kullanilan}/${L.q} <small>(${t("hedef")}: ≤ ${L.par})</small><br>${t("yanlisSay")}: ${G.yanlis}</div>
      ${kayitli ? (L.n < UST ? `<button class="dugme" data-a="sonraki">▶ ${t("sonraki")}</button>` : `<p>${t("bitti")}</p>`) : `<button class="dugme" data-a="oyna">▶ ${t("oyna")} · ${t("dava", { n: Math.min(S.max, UST) })}</button>`}
      ${CK && G.mod !== "gunluk" ? `<button class="dugme ikinci" data-a="paylas">👫 ${CK.C.metin("arkadasaGonder")}</button>` : ""}
      <button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`); }, azHareket() ? 300 : 1100);
  }
  function kaybet() {
    G.bitti = true; durum = "son"; SFX.kayip(); render();
    if (CK && G.mod !== "demo") CK.kartlariTetikle(L);
    panel(`<h2>${t("kayip")}</h2><p>${t("kayipAlt")}</p><button class="dugme" data-a="yeniden">↻ ${t("tekrar")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
  }
  function durAc() {
    if (durum !== "oyun") return; durum = "dur";
    panel(`<h2>${t("duraklatildi")}</h2><button class="dugme" data-a="devam">▶ ${t("devam")}</button><button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button>
      <button class="dugme ikinci" data-a="ayarD">⚙ ${t("ayarlar")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button><a class="dugme ikinci" href="/">🏠 ${t("ana")}</a>`);
  }
  function devam() { if (durum !== "dur") return; panelKapat(); durum = "oyun"; }

  function tikTut(e) {
    const el = e.target.closest("[data-a]"); if (!el) return; const a = el.dataset.a; sesKur();
    switch (a) {
      case "oyna": basla(Math.min(S.max, UST)); break;
      case "sec": SFX.tik(); secAc(); break;
      case "nasil": SFX.tik(); nasilAc(); break;
      case "ayar": SFX.tik(); ayarAc(); break;
      case "ayarD": ayarAc("dur"); break;
      case "menu": SFX.tik(); menuAc(); break;
      case "git": basla(+el.dataset.n); break;
      case "sf-": secAc(sayfa - 1); break;
      case "sf+": secAc(sayfa + 1); break;
      case "ses": S.ses = !S.ses; kaydet(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "muz": S.muz = !S.muz; kaydet(); muzikAyarla(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "az": S.az = S.az == null ? true : S.az ? false : null; kaydet(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "dil": dilListeAc(durum === "dur" ? "dur" : null); break;
      case "dilSec": dilSec(el.dataset.k); break;
      case "durGeri": durum = "dur"; durAc2(); break;
      case "devam": devam(); break;
      case "yeniden": if (CK && G && G.mod !== "demo") CK.tekrar(); basla(L.n, sonOpt); break;
      case "paylas": if (CK) CK.paylas(L.n); break;
      case "sonraki": basla(L.n + 1); break;
      case "supheli": if (durum === "oyun") { G.secili = +el.dataset.i; SFX.sec(); render(); } break;
      case "sor": sor(+el.dataset.sl); break;
      case "isaretC": if (durum === "oyun" && !G.temiz[G.secili]) { const d = G.defter[G.secili]; d.c = (d.c + 1) % 3; SFX.defter(); render(); if (CK && G.mod !== "demo") CK.defterIsareti(); } break;
      case "isaretL": if (durum === "oyun") { const d = G.defter[G.secili]; d.l = (d.l + 1) % 3; SFX.defter(); render(); if (CK && G.mod !== "demo") CK.defterIsareti(); } break;
      case "sucla": suclamaPanel(); break;
      case "onay": suclaOnay(); break;
      case "vazgec": panelKapat(); break;
    }
  }
  function durAc2() { durum = "oyun"; durAc(); }
  katman.addEventListener("click", tikTut); masa.addEventListener("click", tikTut);
  $("b-dur").addEventListener("click", () => { sesKur(); if (durum === "oyun") durAc(); else if (durum === "dur") devam(); });
  cv.addEventListener("pointerdown", e => {
    if (!G || durum !== "oyun") return; sesKur(); const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, i = clamp(Math.floor(x / (W / L.nS)), 0, L.nS - 1);
    if (i !== G.secili) { G.secili = i; SFX.sec(); render(); }
  });
  addEventListener("keydown", e => {
    if (EG && EG.durum().demoVar) return;
    if (e.code === "KeyP" || e.code === "Escape") { if (durum === "oyun") durAc(); else if (durum === "dur") devam(); return; }
    if (durum === "oyun" && /^Digit[1-6]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (i < L.nS) { G.secili = i; SFX.sec(); render(); } }
  });
  addEventListener("resize", olcekle);

  let son = 0;
  function dongu(ts) {
    const dt = Math.min(.05, (ts - son) / 1000 || 0); son = ts;
    if (!azHareket()) { T += dt; polisT += dt; }
    if (konusT > 0) konusT -= dt;
    sahneCiz(); requestAnimationFrame(dongu);
  }

  window.SORGU = { uret, coz, hipotezler, degerle, tutarli, MEK, basla, sor, G: () => G, L: () => L, durum: () => durum, S: () => S, suclamaPanel, suclaOnay, menuAc, kazan, yildizHesapla };
  const ic = {
    S: () => S, kaydet, t, dil, ad: (l, i) => l.sup[i].ad, ifadeMetni, L: () => L, G: () => G, durum: () => durum, panel, panelKapat, katman, masa, basla, bolumAc, menuAc,
    azHareket, bekle: b => { if (CK) CK.bekle(b); }, ayarUygula: () => { metinlerYenile(); },
    sesCal: tur => { sesKur(); ({ tik: SFX.tik, dokun: SFX.tik, ac: SFX.sec, kazan: SFX.dogru, hata: SFX.yanlis, sandik: SFX.yildiz })[tur] ? ({ tik: SFX.tik, dokun: SFX.tik, ac: SFX.sec, kazan: SFX.dogru, hata: SFX.yanlis, sandik: SFX.yildiz })[tur]() : 0; },
  };
  try { EG = typeof SorguEgitim !== "undefined" ? SorguEgitim.kur(ic) : null; } catch (e) { EG = null; window.sorguEgitimHata = String((e && e.stack) || e); }
  try { CK = typeof SorguCekim !== "undefined" ? SorguCekim.kur(ic) : null; } catch (e) { CK = null; window.sorguCekimHata = String((e && e.stack) || e); }
  window.SORGU.CK = () => CK; window.SORGU.EG = () => EG; window.SORGU.DIL_ADLARI = DIL_ADLARI; window.SORGU.dilSec = dilSec; window.SORGU.bolumAc = bolumAc; window.SORGU.t = t;
  metinlerYenile(); olcekle(); menuAc(); requestAnimationFrame(dongu);
})();
