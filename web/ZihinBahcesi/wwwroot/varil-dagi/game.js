"use strict";
// Varil Dağı · arcade tırmanış. Sanal çözünürlük 224x256, her şey canvas dikdörtgenleriyle çizilir (dış görsel yok).
// 100 ekran = 10 dünya × 10 ekran. Her ekran numaradan deterministik üretilir (yerleşim, boşluk, merdiven, mekanik); aynı numara hep aynı ekrandır.
(() => {
  const W = 224, H = 256, HUD = 22, GROUND = 242, TOPB = 84, GAP = 20, TILT = 6;
  const RUN = 50, CLIMB = 36, JUMP = 135, GRAV = 430;
  const KEY = "varil-dagi-v1";
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

  // ---------- kayıt ----------
  let S = { max: 1, yildiz: {}, rek: {}, toplam: 0, ses: true, muz: true, dil: null };
  try { const k = JSON.parse(localStorage.getItem(KEY)); if (k && typeof k === "object") S = Object.assign(S, k); } catch (e) {}
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // ek kayıt: ana kayda (varil-dagi-v1) dokunmaz. demo: örnek oynanış önerildi mi · gor: görülen öğretici balonlar
  const EKKEY = "varil-dagi-ek-v1";
  let EK = { demo: 0, gor: {} };
  try { const k = JSON.parse(localStorage.getItem(EKKEY)); if (k && typeof k === "object" && !Array.isArray(k)) EK = Object.assign(EK, k); if (!EK.gor || typeof EK.gor !== "object") EK.gor = {}; } catch (e) {}
  const ekKaydet = () => { try { localStorage.setItem(EKKEY, JSON.stringify(EK)); } catch (e) {} };
  // dil: oyun kaydından ayrı anahtar (varil-dagi-dil); eski kayıttaki S.dil yalnız okunur (silinmez)
  let DILK = (() => {
    try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL[k]) return k; } catch (e) {}
    if (S.dil && DIL[S.dil]) return S.dil;
    const l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL[k]) return k; }
    return "en";
  })();
  const dilKodu = () => DILK;
  const dilKaydet = k => { DILK = k; try { localStorage.setItem(DIL_ANAHTAR, k); } catch (e) {} };
  const t = (k, v) => { let s = (DIL[DILK] || DIL.en)[k]; if (s == null) s = DIL.en[k]; if (s == null) s = DIL.tr[k]; if (s == null) s = k; return v && typeof s === "string" ? s.replace(/\{(\w+)\}/g, (m, a) => (v[a] != null ? v[a] : m)) : s; };
  const ta = k => { const d = DIL[DILK]; return (d && d[k]) || DIL.en[k] || DIL.tr[k] || []; };

  // ---------- ses ----------
  let ac = null, master = null, izin = false;
  function audio() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  }
  function ton(f, d, tip, v, f2, gec) {
    if (!S.ses || !izin || !audio()) return;
    const t0 = ac.currentTime + (gec || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = tip || "square"; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(v || .1, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .03);
  }
  const SFX = {
    zipla: () => ton(260, .16, "square", .08, 640),
    skor: () => { ton(880, .07, "square", .08); ton(1320, .1, "square", .08, null, .07); },
    kir: () => { ton(420, .12, "sawtooth", .1, 110); ton(180, .15, "square", .08, 60, .05); },
    cekic: () => { ton(520, .1, "square", .08); ton(780, .14, "square", .08, null, .1); },
    atis: () => ton(150, .18, "triangle", .12, 90),
    adim: () => ton(95, .04, "square", .03),
    olum: () => { ton(520, .5, "square", .12, 70); ton(260, .6, "triangle", .1, 40, .1); },
    zafer: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, .14, "square", .09, null, i * .12))
  };
  const BAS = [110, 110, 110, 110, 98, 98, 98, 98, 87.3, 87.3, 87.3, 87.3, 98, 98, 110, 110];
  const LEAD = [440, 0, 523, 0, 659, 0, 523, 0, 440, 0, 392, 0, 349, 0, 392, 0, 440, 0, 523, 0, 659, 0, 784, 0, 659, 0, 523, 0, 440, 0, 0, 0];
  let muzT = null, muzI = 0;
  function muzik() {
    if (muzT) return;
    muzT = setInterval(() => {
      if (durum !== "oyun" || !S.muz || !S.ses || !ac) return;
      const i = muzI++;
      if (i % 2 === 0) ton(BAS[(i / 2) % 16], .2, "triangle", .06);
      const l = LEAD[i % 32]; if (l) ton(l, .12, "square", .025);
    }, 140);
  }

  // ---------- pixel yazı (3x5) ----------
  const FONT = {
    "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001",
    "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111",
    A: "010101111101101", B: "110101110101110", C: "111100100100111", E: "111100110100111", K: "101101110101101", L: "100100100100111",
    N: "111101101101101", O: "111101101101111", R: "110101110101101", S: "111100111001111", T: "111010010010010", U: "101101101101111", V: "101101101101010", "+": "000010111010000", "-": "000000111000000"
  };
  function yaz(c, s, x, y, renk) {
    c.fillStyle = renk;
    for (const ch of String(s)) {
      const g = FONT[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(x + (i % 3), y + ((i / 3) | 0), 1, 1);
      x += 4;
    }
  }

  // ---------- giriş ----------
  const inp = { l: 0, r: 0, u: 0, d: 0, zip: 0 };
  const TUS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d" };
  addEventListener("keydown", e => {
    const k = TUS[e.code];
    if (k) { inp[k] = 1; e.preventDefault(); }
    else if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyX") { if (!e.repeat) inp.zip = .14; e.preventDefault(); }
    else if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) { if (durum === "oyun") duraklat(); else if (durum === "dur") devam(); }
  });
  addEventListener("keyup", e => { const k = TUS[e.code]; if (k) inp[k] = 0; });
  addEventListener("blur", () => { inp.l = inp.r = inp.u = inp.d = 0; if (durum === "oyun") duraklat(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && durum === "oyun") duraklat(); });
  document.querySelectorAll(".kb").forEach(b => {
    const k = b.dataset.k;
    const bas = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("bas"); if (k === "z") inp.zip = .14; else inp[k] = 1; izin = true; audio() && ac.state === "suspended" && ac.resume(); };
    const birak = e => { b.classList.remove("bas"); if (k !== "z") inp[k] = 0; };
    b.addEventListener("pointerdown", bas); b.addEventListener("pointerup", birak); b.addEventListener("pointercancel", birak); b.addEventListener("lostpointercapture", birak);
    b.addEventListener("contextmenu", e => e.preventDefault());
  });

  // ---------- bölüm ----------
  let L = null, P = null, barrels = [], fires = [], items = [], parts = [], pops = [];
  let durum = "menu", cur = 1, tm = 0, demo = true, K = 1, ctx = null;
  let oto = false, MOD = "kampanya", ORNEK = null, YARDIM = null, CKX = null, otoAcc = 0;   // oto: örnek oynanış (kendi kendine oynar; kayda yazmaz)
  const cv = $("tuval"), bg = document.createElement("canvas"); bg.width = W; bg.height = H;

  const tohumlu = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  const DIS = [-.08, -.05, -.03, -.01, 0, .02, .03, .05, .06, .1];   // dünya içinde 10 ekranlık dalga: 1. ekran nefes, 10. ekran zor
  // 10 dünya × 10 ekran = 100 ekran. Her dünya bir mekanik tanıtır; sonraki dünyalarda eskilerden karışık geri gelir.
  const DUNYA = [
    { tema: 0, mek: [] }, { tema: 1, mek: ["ates"] }, { tema: 2, mek: ["konveyor"] }, { tema: 3, mek: ["bosluk"] }, { tema: 4, mek: ["ziplayan", "hizli"] },
    { tema: 5, mek: ["cift"] }, { tema: 6, mek: ["labirent"] }, { tema: 7, mek: ["bosluk", "dar", "ates"] }, { tema: 8, mek: ["buz"] }, { tema: 9, mek: [] }
  ];
  let SUS = { bas: null, yuz: null, boyun: null };   // takılı süsler (yalnız görünüm; çekirdek susDegisti ile bildirir)
  const HAVUZ = ["ates", "konveyor", "bosluk", "ziplayan", "cift", "buz", "hizli"];
  const TEMA = [
    { gok: ["#0b0820", "#140c34", "#1d1148", "#2a1659", "#3a1d5c", "#4a2468"], bina: "#17103a", pencere: "#f2c14e", kiris: ["#ffb35c", "#d4452e", "#7a1f30"], merd: ["#5ad1ff", "#9be7ff"], boss: ["#6b4423", "#d9b07a"], stil: "sehir", yildiz: 1 },
    { gok: ["#2a0f2e", "#4a1736", "#7a2438", "#b2443a", "#e0803a", "#f5b84a"], bina: "#2a0f26", pencere: "#ffe08a", kiris: ["#ffd9a0", "#c8501e", "#6e220f"], merd: ["#ffd23f", "#fff0a8"], boss: ["#7a2f1d", "#e0a070"], stil: "sehir", yildiz: 0 },
    { gok: ["#10171a", "#16242a", "#1d3238", "#25424a", "#2f535c", "#3a6670"], bina: "#0d1a1f", pencere: "#8be28b", kiris: ["#ffe36e", "#c79a10", "#5a4300"], merd: ["#ff9a3c", "#ffd29a"], boss: ["#4a4a58", "#b9bccf"], stil: "fabrika", yildiz: 0 },
    { gok: ["#06142e", "#0a2350", "#103470", "#17488c", "#1f5fa6", "#2f7cc0"], bina: "#0a1c3d", pencere: "#ffe08a", kiris: ["#a8d8ff", "#3a6fb0", "#1f3f6b"], merd: ["#ffd23f", "#fff0a8"], boss: ["#2f4f7a", "#9cc4e8"], stil: "vinc", yildiz: 1 },
    { gok: ["#2a0b3a", "#4a1658", "#72217a", "#a02f94", "#d04aa8", "#ee7bc0"], bina: "#2b0c38", pencere: "#ffe0f4", kiris: ["#ffc2e6", "#d03a8c", "#7a1d58"], merd: ["#7ff0ff", "#c8fbff"], boss: ["#8a3a7a", "#f0b0e0"], stil: "sehir", yildiz: 1 },
    { gok: ["#06150f", "#0b2418", "#10351f", "#17482a", "#1f5c35", "#2c7243"], bina: "#0a2616", pencere: "#d8ff9a", kiris: ["#d9b27a", "#8a5a2b", "#4a2d17"], merd: ["#b6ff8a", "#e6ffd0"], boss: ["#3d3a2a", "#c9b98a"], stil: "dag", yildiz: 1 },
    { gok: ["#041a22", "#06303d", "#0a4658", "#0f5e73", "#177a8f", "#2296aa"], bina: "#063040", pencere: "#aef0ff", kiris: ["#8ff0e0", "#1f9c94", "#0d5a5a"], merd: ["#ffb347", "#ffe0a8"], boss: ["#1f5a60", "#8fd8d0"], stil: "vinc", yildiz: 0 },
    { gok: ["#2a1608", "#4a2810", "#7a4418", "#b2681f", "#dd8f2f", "#f0b84a"], bina: "#4a2810", pencere: "#fff0b0", kiris: ["#f3d9a0", "#b8782f", "#6a3f12"], merd: ["#5ad1ff", "#bdeeff"], boss: ["#8a5a2b", "#e8c88a"], stil: "dag", yildiz: 0 },
    { gok: ["#0d2a44", "#17446a", "#235f90", "#3a80b2", "#5fa3cc", "#8cc6e4"], bina: "#e4f4ff", pencere: "#ffffff", kiris: ["#eafcff", "#7ac8e8", "#3a7ca0"], merd: ["#ffffff", "#c8f0ff"], boss: ["#9ab8d0", "#f0fbff"], stil: "dag", yildiz: 0 },
    { gok: ["#150006", "#2a0610", "#4a0c1a", "#701424", "#a01d2e", "#c8324a"], bina: "#2a0610", pencere: "#ffd23f", kiris: ["#ffe08a", "#d4a017", "#7a5a00"], merd: ["#ff6a5a", "#ffc0b8"], boss: ["#3a1a1a", "#c04040"], stil: "sehir", yildiz: 1 }
  ];
  const segAt = (q, x, m) => { const e = m || 0; for (const s of q.segs) if (x >= s.a - e && x <= s.b + e) return s; return null; };

  function fy(f, x) {
    const q = L.floors[f];
    if (q.flat) return q.y0;
    const u = clamp((x - q.xa) / (q.xb - q.xa), 0, 1);
    return q.dir > 0 ? q.yb - TILT / 2 + TILT * u : q.yb + TILT / 2 - TILT * u;
  }

  function seviyeKur(n, isDemo) {
    n = clamp(Math.floor(n) || 1, 1, 100);
    const w = Math.floor((n - 1) / 10), k = (n - 1) % 10, D = DUNYA[w], yog = k / 9;
    const z = clamp(.05 + .82 * (n - 1) / 99 + DIS[k], 0, 1), r = tohumlu(Math.imul(n, 2654435761) ^ 0x5bd1e995);
    const kar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const mek = new Set(D.mek);
    if (w >= 2 && w <= 8) { const eski = []; for (let i = 0; i < w; i++) DUNYA[i].mek.forEach(m => { if (HAVUZ.includes(m) && !eski.includes(m) && !mek.has(m)) eski.push(m); }); kar(eski).slice(0, k < 4 ? 0 : k < 8 ? 1 : 2).forEach(m => mek.add(m)); }
    if (w === 9) kar(HAVUZ.slice()).slice(0, 3 + (k >= 5 ? 1 : 0)).forEach(m => mek.add(m));
    const has = m => mek.has(m);
    const F = w === 0 ? (k < 5 ? 5 : 6) : w < 3 ? 6 : w === 9 ? 7 : (k < 4 ? 6 : 7), sp = (GROUND - TOPB) / (F - 1);
    L = { n, w, k, z, F, sp, mek, floors: [], lad: [], tema: TEMA[D.tema] };
    // katlar: tek sayılı/çift sayılı kat ters yöne eğilir; her katın bir ucu açıktır (fıçılar alt kata düşer)
    for (let f = 0; f < F; f++) {
      const dir = ((F - 1 - f) % 2 === 0) ? 1 : -1, G = 16 + Math.floor(r() * (has("dar") ? 24 : 14)), m = r() < .5 ? 0 : Math.floor(r() * 12);
      if (f === 0) L.floors.push({ f, dir, xa: 0, xb: W, yb: GROUND, flat: true, y0: GROUND, conv: 0, ice: false, segs: [{ a: 0, b: W }] });
      else if (f === F - 1) L.floors.push({ f, dir, xa: 0, xb: W - G, yb: GROUND - f * sp, flat: false, conv: 0, ice: false, segs: [] });
      else L.floors.push({ f, dir, xa: dir > 0 ? m : G, xb: dir > 0 ? W - G : W - m, yb: GROUND - f * sp, flat: false, conv: 0, ice: false, segs: [] });
    }
    const GX = 108, orta = []; for (let f = 1; f <= F - 2; f++) orta.push(f);
    // merdivenler (tam): her kat çifti için en az bir tane
    let prev = -99;
    const lad = [];
    for (let f = 0; f < F - 1; f++) {
      const a = L.floors[f], b = L.floors[f + 1], lo = Math.max(a.xa, b.xa) + 26, hi = Math.min(a.xb, b.xb) - 26;
      let x, t = 0;
      if (has("labirent")) x = f % 2 ? lo + r() * 34 : hi - r() * 34;
      else { do { x = lo + r() * (hi - lo); t++; } while (Math.abs(x - prev) < 56 && t < 40); }
      x = clamp(x, lo, hi); prev = x; lad.push({ f, x, full: true, lo, hi });
    }
    // boşluklar (yalnız ara katlarda; merdiven başlarından uzak; atlanabilir genişlikte)
    const gaps = L.floors.map(() => []);
    if (has("bosluk")) for (const f of orta) {
      const adet = has("dar") && r() < .5 ? 2 : 1;
      if (r() > .5 + .4 * yog) continue;
      for (let i = 0; i < adet; i++) {
        const gw = 14 + Math.floor(r() * 7), q = L.floors[f];
        for (let t = 0; t < 24; t++) {
          const c = q.xa + 40 + r() * (q.xb - q.xa - 80);
          const merdOk = lad.every(l => !(l.f === f || l.f + 1 === f) || Math.abs(c - l.x) >= gw / 2 + 16);
          const gapOk = gaps[f].every(g => Math.abs(c - (g[0] + g[1]) / 2) >= 56);
          if (merdOk && gapOk) { gaps[f].push([Math.round(c - gw / 2), Math.round(c + gw / 2)]); break; }
        }
      }
    }
    L.floors.forEach((q, f) => {
      if (f === 0 || f === F - 1) { if (f === F - 1) q.segs = [{ a: q.xa, b: q.xb }]; return; }
      let x = q.xa; gaps[f].sort((a, b) => a[0] - b[0]).forEach(g => { q.segs.push({ a: x, b: g[0] }); x = g[1]; }); q.segs.push({ a: x, b: q.xb });
    });
    L.floors.push({ f: F, dir: 0, xa: 92, xb: 124, yb: fy(F - 1, GX) - 30, flat: true, y0: fy(F - 1, GX) - 30, conv: 0, ice: false, goal: true, segs: [{ a: 92, b: 124 }] });
    lad.forEach(l => { l.top = fy(l.f + 1, l.x); l.bot = fy(l.f, l.x); L.lad.push(l); });
    L.lad.push({ f: F - 1, x: GX, full: true, top: L.floors[F].y0, bot: fy(F - 1, GX), goal: true });
    // kırık (işe yaramaz) merdivenler: yanıltıcı
    for (let f = 0; f < F - 1; f++) {
      const adet = has("labirent") ? 3 : (z > .2 || f % 2) ? 1 : 0, l0 = lad[f];
      for (let i = 0; i < adet; i++) {
        for (let t = 0; t < 30; t++) {
          const x = l0.lo + r() * (l0.hi - l0.lo);
          const okAlt = segAt(L.floors[f], x, -6), okUst = segAt(L.floors[f + 1], x, -6);
          if (Math.abs(x - l0.x) < 34 || !okAlt || !okUst || L.lad.some(l => l.f === f && Math.abs(l.x - x) < 24)) continue;
          L.lad.push({ f, x, full: false, top: fy(f + 1, x), bot: fy(f, x) }); break;
        }
      }
    }
    // konveyör / buz
    if (has("konveyor")) kar(orta.slice()).slice(0, z > .6 ? 2 : 1).forEach(f => { L.floors[f].conv = (r() < .5 ? -1 : 1) * 12; });
    if (has("buz")) kar(orta.slice()).slice(0, Math.ceil(orta.length / 2)).forEach(f => { L.floors[f].ice = true; });
    // çekiçler
    items = kar(orta.slice()).slice(0, z < .45 ? 2 : 1).map(f => { const q = L.floors[f], s = q.segs[Math.floor(r() * q.segs.length)], x = s.a + 12 + r() * Math.max(2, s.b - s.a - 24); return { f, x, y: fy(f, x), al: false }; });
    // alevler
    fires = [];
    if (has("ates")) {
      const adet = clamp(1 + (z > .4 ? 1 : 0) + (z > .7 ? 1 : 0) + (k >= 8 ? 1 : 0), 1, 3);
      for (let i = 0; i < adet; i++) { const f = orta[Math.floor(r() * orta.length)], q = L.floors[f], s = q.segs[Math.floor(r() * q.segs.length)], x = s.a + 10 + r() * Math.max(2, s.b - s.a - 20); fires.push({ x, y: fy(f, x), f, seg: s, dir: r() < .5 ? 1 : -1, hiz: lerp(18, 28, z), don: 2 + r() * 2, merd: null, bek: 0, ani: r() * 6 }); }
    }
    L.aralik = lerp(3.2, 1.15, z); L.hiz = lerp(36, 66, z); L.merdSans = (.12 + .38 * z) + (has("labirent") ? .2 : 0);
    L.hizliSans = has("hizli") ? .4 : 0; L.ziplaSans = has("ziplayan") ? .55 : 0;
    L.gecen = 0; L.asil = 0; L.kir = 0; L.cekicAldi = 0; L.merdivenKullandi = 0; L.bonus0 = 3000 + F * 200 + w * 100; L.bonus = L.bonus0; L.kalp = 3; L.skor = 0; L.vurus = 0; L.atis = 0;
    L.spawnT = 1.6; L.kedi = { x: 116, y: L.floors[F].y0 }; L.boss = { x: 18, y: fy(F - 1, 18) };
    if (has("cift")) { const mf = Math.max(1, Math.floor(F / 2)), q = L.floors[mf]; L.ikinci = { f: mf, dir: q.dir, x: q.dir > 0 ? q.xa + 12 : q.xb - 12, T: 2.4, atis: 0 }; } else L.ikinci = null;
    L.ayna = n > 1 && r() < .5;
    if (L.ayna) {   // aynala: aynı bölüm sağ-sol ters (görünüm çeşitliliği); mantık değişmez
      L.floors.forEach(q => { const a = q.xa; q.xa = W - q.xb; q.xb = W - a; q.dir = -q.dir; q.segs = q.segs.map(s => ({ a: W - s.b, b: W - s.a })).reverse(); });
      L.lad.forEach(l => { l.x = W - l.x; }); items.forEach(it => { it.x = W - it.x; });
      fires.forEach(a => { a.x = W - a.x; a.dir = -a.dir; const f = L.floors[a.f]; a.seg = segAt(f, a.x, 3) || f.segs[0]; });
      L.kedi.x = W - L.kedi.x; L.boss.x = W - L.boss.x; if (L.ikinci) { L.ikinci.dir = -L.ikinci.dir; L.ikinci.x = W - L.ikinci.x; }
    }
    L.baslaX = L.ayna ? W - 14 : 14;
    barrels = []; parts = []; pops = [];
    P = { x: L.baslaX, y: GROUND, f: 0, vx: 0, vy: 0, face: L.ayna ? -1 : 1, step: 0, climb: null, hammer: 0, dead: false, dt: 0, inv: 0, airvx: 0, takeY: GROUND, zip: 0 };
    arkaYap();
  }

  function arkaYap() {
    const c = bg.getContext("2d"), T = L.tema, r = tohumlu(L.n * 7919 + 5);
    T.gok.forEach((rk, i) => { c.fillStyle = rk; c.fillRect(0, i * (H / 6) | 0, W, Math.ceil(H / 6) + 1); });
    if (T.yildiz) { c.fillStyle = "#fff6dc"; for (let i = 0; i < 26; i++) c.fillRect((r() * W) | 0, (r() * 120 + 24) | 0, 1, 1); }
    if (T.stil === "sehir") {
      for (let x = -4; x < W;) {
        const bw = 14 + ((r() * 18) | 0), bh = 50 + ((r() * 100) | 0);
        c.fillStyle = T.bina; c.fillRect(x, H - bh, bw, bh);
        c.fillStyle = T.pencere; for (let wy = H - bh + 6; wy < H - 8; wy += 8) for (let wx = x + 3; wx < x + bw - 3; wx += 6) if (r() < .28) c.fillRect(wx, wy, 2, 3);
        x += bw + 1;
      }
    } else if (T.stil === "fabrika") {
      for (let x = 4; x < W; x += 30 + ((r() * 20) | 0)) {
        const bh = 70 + ((r() * 80) | 0); c.fillStyle = T.bina; c.fillRect(x, H - bh, 9, bh); c.fillStyle = "#2a4a52"; c.fillRect(x - 1, H - bh, 11, 3);
        c.fillStyle = "rgba(190,210,215,.28)"; for (let i = 0; i < 4; i++) c.fillRect(x + 2 + i * 2, H - bh - 6 - i * 7, 6 + i, 4);
      }
      c.fillStyle = T.bina; for (let x = 0; x < W; x += 22) c.fillRect(x, H - 24 - ((r() * 14) | 0), 20, 40);
      c.fillStyle = T.pencere; for (let i = 0; i < 18; i++) c.fillRect((r() * W) | 0, H - 12 - ((r() * 10) | 0), 2, 2);
    } else if (T.stil === "vinc") {
      c.fillStyle = T.bina; for (let x = 0; x < W; x += 24) c.fillRect(x, H - 30 - ((r() * 24) | 0), 22, 60);
      for (let x = 20; x < W; x += 70 + ((r() * 30) | 0)) {
        const bh = 90 + ((r() * 60) | 0); c.fillStyle = "#16335e"; c.fillRect(x, H - bh, 3, bh); c.fillRect(x - 22, H - bh, 48, 2); c.fillRect(x + 26, H - bh, 1, 14);
        c.fillStyle = T.pencere; c.fillRect(x + 26, H - bh + 14, 3, 2);
      }
    } else {
      for (let x = -20; x < W + 20; x += 36 + ((r() * 24) | 0)) {
        const mh = 46 + ((r() * 90) | 0); c.fillStyle = T.bina;
        for (let y = 0; y < mh; y++) { const half = Math.floor(y * .85); c.fillRect(x - half, H - mh + y, half * 2 + 1, 1); }
      }
    }
    // kirişler
    const buz = ["#eafcff", "#7ac8e8", "#3a7ca0"];
    L.floors.forEach(q => {
      const K3 = q.goal ? ["#9be7ff", "#3a8fe0", "#1f4f98"] : q.ice ? buz : T.kiris;
      q.segs.forEach(s => {
        for (let x = s.a; x < s.b; x++) {
          const y = Math.round(fy(q.f, x));
          c.fillStyle = K3[0]; c.fillRect(x, y, 1, 1); c.fillStyle = K3[1]; c.fillRect(x, y + 1, 1, 2); c.fillStyle = K3[2]; c.fillRect(x, y + 3, 1, 1);
          if (x % 8 === 0) { c.fillStyle = "#ffffff"; c.globalAlpha = .55; c.fillRect(x, y + 1, 1, 1); c.globalAlpha = 1; }
          if (x % 8 < 2 && !q.goal) { c.fillStyle = K3[2]; c.fillRect(x, y + 2, 1, 1); }
        }
        if (q.f > 0 && !q.goal && q.segs.length > 1) { const y0 = Math.round(fy(q.f, s.a)), y1 = Math.round(fy(q.f, s.b - 1)); c.fillStyle = K3[2]; c.fillRect(s.a, y0 + 1, 1, 3); c.fillRect(s.b - 1, y1 + 1, 1, 3); }
      });
    });
    // merdivenler
    L.lad.forEach(l => {
      const top = Math.round(l.top), bot = Math.round(l.bot), x = Math.round(l.x), alt = l.full ? top : Math.round(lerp(bot, top, .5));
      c.fillStyle = T.merd[0]; c.fillRect(x - 3, alt, 1, bot - alt); c.fillRect(x + 2, alt, 1, bot - alt);
      c.fillStyle = T.merd[1]; for (let y = bot - 3; y > alt; y -= 4) c.fillRect(x - 3, y, 6, 1);
      if (!l.full) { c.fillStyle = T.merd[0]; c.fillRect(x - 3, top, 1, 6); c.fillRect(x + 2, top, 1, 6); c.fillStyle = T.merd[1]; c.fillRect(x - 3, top + 2, 6, 1); }
    });
  }

  // ---------- çizim yardımcıları ----------
  const R = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };

  function kahramanCiz(c) {
    const p = P, f = p.face, x = Math.round(p.x), y = Math.round(p.y);
    if (p.inv > 0 && Math.floor(tm * 14) % 2 === 0 && !p.dead) return;
    c.save();
    if (p.dead) { c.translate(x, y - 8); c.rotate(Math.floor(p.dt * 6) % 4 * Math.PI / 2); c.translate(-x, -(y - 8)); }
    const kos = p.f >= 0 && !p.climb && (inp.l || inp.r) && !p.dead, ph = Math.floor(p.step * 9) % 2, tir = !!p.climb;
    const ayak = "#5a3718", pant = "#2f5fd0";
    // bacaklar
    if (tir) { R(c, x - 3, y - 3 - (ph ? 1 : 0), 3, 3, ayak); R(c, x, y - 3 - (ph ? 0 : 1), 3, 3, ayak); }
    else if (p.f < 0) { R(c, x - 4, y - 3, 3, 3, ayak); R(c, x + 1, y - 4, 3, 3, ayak); }
    else if (kos) { if (ph) { R(c, x - 4, y - 3, 3, 3, ayak); R(c, x + 1, y - 2, 3, 2, ayak); } else { R(c, x - 3, y - 2, 3, 2, ayak); R(c, x + 1, y - 3, 3, 3, ayak); } }
    else { R(c, x - 3, y - 3, 3, 3, ayak); R(c, x, y - 3, 3, 3, ayak); }
    R(c, x - 4, y - 6, 8, 3, pant); R(c, x - 4, y - 9, 8, 4, "#e0403a"); R(c, x - 3, y - 9, 1, 4, pant); R(c, x + 2, y - 9, 1, 4, pant);
    // kollar
    const cek = p.hammer > 0;
    if (tir) { R(c, x - 5, y - 10 - (ph ? 2 : 0), 2, 3, "#f2b98a"); R(c, x + 3, y - 10 - (ph ? 0 : 2), 2, 3, "#f2b98a"); }
    else if (cek) { R(c, x + f * 4 - 1, y - 11, 2, 3, "#f2b98a"); }
    else if (kos) { R(c, x - 5 + (ph ? 1 : 0), y - 8, 2, 3, "#f2b98a"); R(c, x + 3 - (ph ? 1 : 0), y - 8, 2, 3, "#f2b98a"); }
    else if (p.f < 0) { R(c, x - 6, y - 12, 2, 3, "#f2b98a"); R(c, x + 4, y - 12, 2, 3, "#f2b98a"); }
    else { R(c, x - 5, y - 8, 2, 3, "#f2b98a"); R(c, x + 3, y - 8, 2, 3, "#f2b98a"); }
    // kafa + baret
    R(c, x - 3, y - 13, 6, 4, "#f2b98a"); R(c, x + (f > 0 ? 1 : -2), y - 12, 1, 1, "#1a1020"); const ATKI = { "vd-atki-k": "#e0403a", "vd-atki-m": "#3a8fe0", "vd-atki-y": "#3fbf6a" }, ak = ATKI[SUS.boyun], KASK = SUS.bas === "vd-kask" ? ["#e0403a", "#a82a2a"] : ["#ffd23f", "#f08a2c"];
    if (ak) { R(c, x - 3, y - 10, 6, 2, ak); R(c, f > 0 ? x - 5 : x + 3, y - 9, 2, 3, ak); } else R(c, x - 3, y - 10, 6, 1, "#8a4a2a");
    if (SUS.yuz === "vd-gozluk") R(c, x - 3, y - 12, 6, 2, "#1a1020"); else if (SUS.yuz === "vd-koruma") { R(c, x - 3, y - 12, 6, 2, "#7ad0ff"); R(c, x - 3, y - 13, 6, 1, "#2a5f8a"); }
    R(c, x - 4, y - 16, 8, 3, KASK[0]); R(c, f > 0 ? x - 3 : x - 5, y - 14, 8, 1, KASK[1]);
    if (SUS.bas === "vd-tac") { R(c, x - 3, y - 19, 6, 3, "#ffd23f"); R(c, x - 3, y - 21, 2, 2, "#ffd23f"); R(c, x - 1, y - 22, 2, 3, "#ffd23f"); R(c, x + 1, y - 21, 2, 2, "#ffd23f"); R(c, x - 1, y - 18, 2, 1, "#e0403a"); }
    else if (SUS.bas === "vd-silindir") { R(c, x - 3, y - 24, 6, 8, "#1a1020"); R(c, x - 5, y - 17, 10, 1, "#1a1020"); R(c, x - 3, y - 19, 6, 1, "#e0403a"); }
    // çekiç
    if (cek && !p.dead) {
      const yuk = Math.floor(tm * 6) % 2 === 0;
      if (yuk) { R(c, x + f * 5 - 1, y - 22, 2, 10, "#8a5a2b"); R(c, x + f * 5 - 4, y - 26, 8, 5, "#9aa3b5"); R(c, x + f * 5 - 4, y - 26, 8, 1, "#dfe6f5"); }
      else { R(c, f > 0 ? x + 4 : x - 12, y - 10, 8, 2, "#8a5a2b"); R(c, x + f * 12 - 3, y - 14, 6, 9, "#9aa3b5"); R(c, x + f * 12 - 3, y - 14, 6, 1, "#dfe6f5"); }
    }
    c.restore();
  }

  function patronCiz(c) {
    const b = L.boss, x = Math.round(b.x), y = Math.round(b.y), tut = L.spawnT < .6 || L.atis > 0;
    const B1 = L.tema.boss[0], B2 = L.tema.boss[1];
    R(c, x - 10, y - 6, 8, 6, "#4a2d17"); R(c, x + 2, y - 6, 8, 6, "#4a2d17");
    R(c, x - 12, y - 20, 24, 15, B1); R(c, x - 7, y - 17, 14, 10, B2);
    R(c, x - 17, tut ? y - 28 : y - 18, 5, 12, B1); R(c, x + 12, tut ? y - 28 : y - 18, 5, 12, B1);
    R(c, x - 8, y - 30, 16, 11, B1); R(c, x - 6, y - 27, 12, 7, B2);
    R(c, x - 5, y - 26, 3, 2, "#fff"); R(c, x + 2, y - 26, 3, 2, "#fff"); R(c, x - 4, y - 25, 1, 1, "#1a1020"); R(c, x + 3, y - 25, 1, 1, "#1a1020");
    R(c, x - 6, y - 28, 5, 1, "#1a1020"); R(c, x + 1, y - 28, 5, 1, "#1a1020"); R(c, x - 3, y - 22, 6, 1, "#1a1020");
    R(c, x - 10, y - 29, 3, 3, B1); R(c, x + 7, y - 29, 3, 3, B1);
    if (tut) varilCiz(c, { x: x + (L.atis > 0 ? 18 * L.floors[L.F - 1].dir : 0), y: y - 29, rot: 0, dir: 1, f: 0 });
  }

  function yavruCiz(c) {   // ikinci atıcı: küçük yavru ayı
    const k2 = L.ikinci, x = Math.round(k2.x), y = Math.round(fy(k2.f, k2.x)), B1 = L.tema.boss[0], B2 = L.tema.boss[1], tut = k2.T < .5 || k2.atis > 0;
    R(c, x - 6, y - 4, 4, 4, "#4a2d17"); R(c, x + 2, y - 4, 4, 4, "#4a2d17"); R(c, x - 8, y - 12, 16, 9, B1); R(c, x - 5, y - 10, 10, 6, B2);
    R(c, x - 10, tut ? y - 17 : y - 11, 3, 7, B1); R(c, x + 7, tut ? y - 17 : y - 11, 3, 7, B1);
    R(c, x - 6, y - 19, 12, 8, B1); R(c, x - 4, y - 17, 8, 5, B2); R(c, x - 3, y - 16, 2, 2, "#fff"); R(c, x + 1, y - 16, 2, 2, "#fff"); R(c, x - 2, y - 15, 1, 1, "#1a1020"); R(c, x + 2, y - 15, 1, 1, "#1a1020"); R(c, x - 6, y - 21, 3, 3, B1); R(c, x + 3, y - 21, 3, 3, B1);
    if (tut) varilCiz(c, { x: x, y: y - 17, rot: 0, dir: 1, f: 0 });
  }

  function kediCiz(c) {
    const k = L.kedi, x = k.x, y = k.y, z = Math.floor(tm * 3) % 2;
    R(c, x - 4, y - 6, 8, 6, "#f2994a"); R(c, x - 2, y - 4, 4, 4, "#fff");
    R(c, x - 4, y - 11, 8, 6, "#f2994a"); R(c, x - 4, y - 13, 2, 2, "#f2994a"); R(c, x + 2, y - 13, 2, 2, "#f2994a");
    R(c, x - 3, y - 9, 1, 2, "#1a1020"); R(c, x + 2, y - 9, 1, 2, "#1a1020"); R(c, x - 1, y - 7, 2, 1, "#ff8fb1");
    R(c, x + 4, y - 4 - z, 2, 1, "#f2994a"); R(c, x + 5, y - 6 - z, 1, 2, "#f2994a");
    const h = Math.floor(tm * 4) % 2 ? 0 : -1, hx = x + 8, hy = y - 16 + h;
    c.fillStyle = "#ff4f7b"; [[0, 0, 2], [3, 0, 2], [-1, 1, 7], [-1, 2, 7], [0, 3, 5], [1, 4, 3], [2, 5, 1]].forEach(([a, b, w]) => c.fillRect(hx + a, hy + b, w, 1));
  }

  function varilCiz(c, v) {
    const x = Math.round(v.x), y = Math.round(v.y), fr = Math.floor(Math.abs(v.rot)) % 4;
    R(c, x - 3, y - 8, 6, 8, "#8a5a2b"); R(c, x - 4, y - 7, 8, 6, "#8a5a2b");
    R(c, x - 4, y - 6, 8, 1, "#5a3718"); R(c, x - 4, y - 3, 8, 1, "#5a3718");
    R(c, x - 3 + fr * 2 - (fr > 1 ? 1 : 0), y - 8, 1, 8, "#c48a4a");
    R(c, x - 3, y - 8, 6, 1, "#a8703a");
  }

  function atesCiz(c, f) {
    const x = Math.round(f.x), y = Math.round(f.y), a = Math.floor(f.ani * 6) % 2;
    R(c, x - 3, y - 7, 7, 7, "#f08a2c"); R(c, x - 4 + a, y - 5, 9, 4, "#e0403a"); R(c, x - 2, y - 10 - a, 3, 4, "#ffd23f"); R(c, x + 1, y - 9 + a, 2, 3, "#f08a2c");
    R(c, x - 2, y - 5, 1, 2, "#fff"); R(c, x + 1, y - 5, 1, 2, "#fff");
  }

  function cekicOgeCiz(c, it) {
    const x = Math.round(it.x), y = Math.round(it.y) - (Math.floor(tm * 4) % 2);
    R(c, x - 1, y - 9, 2, 8, "#8a5a2b"); R(c, x - 4, y - 12, 8, 5, "#9aa3b5"); R(c, x - 4, y - 12, 8, 1, "#dfe6f5"); R(c, x - 4, y - 8, 8, 1, "#5a6275");
  }

  // ---------- oyun mantığı ----------
  function patla(x, y, renk, n) { if (CKX && ck("azHareket")) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 70, vy: -Math.random() * 60 - 10, t: .5 + Math.random() * .3, c: renk }); }
  function pop(x, y, s) { pops.push({ x, y, s, t: .9 }); }
  function puan(n, x, y) { L.skor += n; pop(x, y - 14, n); }

  function varilAt() {
    const b = L.boss, f = L.F - 1, d = L.floors[f].dir;
    varilEkle(b.x + 22 * d, f, d); L.atis = .25; SFX.atis();
  }
  function varilEkle(x, f, d) {
    const hizli = Math.random() < L.hizliSans, zip = Math.random() < L.ziplaSans;
    barrels.push({ x, y: fy(f, x), f, dir: d, hiz: L.hiz * (hizli ? 1.45 : 1), rot: 0, mod: "yuvarlan", vy: 0, vx: 0, atla: false, atl: new Set(), hopT: zip ? 1 + Math.random() * 1.2 : 0, zip });
  }

  function varilGuncelle(v, dt) {
    v.rot += dt * 7 * v.dir;
    if (v.mod === "merd") { v.y += 50 * dt; if (v.y >= v.hedefY) { v.y = v.hedefY; v.f = v.hf; v.mod = "yuvarlan"; v.dir = L.floors[v.f].dir || 1; } return; }
    if (v.f >= 0) {
      const q = L.floors[v.f];
      v.x += (v.dir * v.hiz + q.conv) * dt;
      if (v.f === 0 && (v.x < -8 || v.x > W + 8)) { v.sil = true; return; }
      if (v.f > 0 && !segAt(q, v.x, 1)) { v.f = -1; v.vy = 10; v.vx = v.dir * v.hiz * .6; return; }
      v.y = fy(v.f, v.x);
      if (v.zip && v.f > 0) { v.hopT -= dt; const s = segAt(q, v.x, 0); if (v.hopT <= 0 && s && v.x > s.a + 14 && v.x < s.b - 14) { v.hopT = 1.2 + Math.random() * 1.4; v.f = -1; v.vy = -75; v.vx = v.dir * v.hiz; return; } }
      for (const l of L.lad) if (l.full && l.f + 1 === v.f && !v.atl.has(l) && Math.abs(v.x - l.x) < v.hiz * dt + .6) { v.atl.add(l); if (Math.random() < L.merdSans) { v.mod = "merd"; v.x = l.x; v.hedefY = l.bot; v.hf = l.f; } break; }
    } else {
      v.vy += GRAV * dt; const y0 = v.y; v.x += v.vx * dt; v.y += v.vy * dt;
      for (let f = L.F - 1; f >= 0; f--) {
        const q = L.floors[f]; if (!segAt(q, v.x, 0)) continue;
        const s = fy(f, v.x); if (y0 <= s + 1 && v.y >= s) { v.f = f; v.y = s; v.vy = 0; v.dir = q.dir || v.dir; v.atl = new Set(); break; }
      }
      if (v.y > H + 20) v.sil = true;
    }
  }

  function atesGuncelle(a, dt) {
    a.ani += dt;
    if (a.merd) {
      const l = a.merd; a.y += (a.yon * 22) * dt;
      if (a.yon < 0 && a.y <= l.top) { a.y = l.top; a.f = l.f + 1; a.merd = null; a.bek = .8; a.seg = null; }
      else if (a.yon > 0 && a.y >= l.bot) { a.y = l.bot; a.f = l.f; a.merd = null; a.bek = .8; a.seg = null; }
      return;
    }
    const q = L.floors[a.f]; a.bek -= dt; a.don -= dt;
    if (!a.seg || a.seg.a > a.x + 3 || a.seg.b < a.x - 3) a.seg = segAt(q, a.x, 4) || q.segs[0];
    a.x += (a.dir * a.hiz + q.conv * .5) * dt;
    if (a.x < a.seg.a + 3) { a.x = a.seg.a + 3; a.dir = 1; } else if (a.x > a.seg.b - 3) { a.x = a.seg.b - 3; a.dir = -1; }
    if (a.don <= 0) { a.dir = -a.dir; a.don = 2 + Math.random() * 2.5; }
    a.y = fy(a.f, a.x);
    if (a.bek <= 0) for (const l of L.lad) {
      if (!l.full || l.goal || Math.abs(a.x - l.x) > 1.4) continue;
      const yukari = l.f === a.f, asagi = l.f + 1 === a.f;
      if (!yukari && !asagi) continue;
      const pf = P.climb ? P.climb.f + .5 : P.f < 0 ? a.f : P.f;
      if ((yukari && pf > a.f) || (asagi && pf < a.f)) { if (Math.random() < .55) { a.merd = l; a.x = l.x; a.yon = yukari ? -1 : 1; } }
      a.bek = 1.2; break;
    }
  }

  function oyuncuGuncelle(dt) {
    const p = P;
    if (p.dead) {
      p.dt += dt;
      if (p.dt > 1.3) {
        L.kalp--; L.vurus++;
        if (L.kalp <= 0) return bitir(false);
        Object.assign(p, { x: L.baslaX, y: GROUND, f: 0, vx: 0, vy: 0, face: L.ayna ? -1 : 1, climb: null, hammer: 0, dead: false, dt: 0, inv: 1.8 });
        barrels = []; L.spawnT = 1.6;
      }
      return;
    }
    p.inv = Math.max(0, p.inv - dt); p.zip = Math.max(0, p.zip - dt); if (inp.zip > 0) { p.zip = Math.max(p.zip, inp.zip); inp.zip = 0; }
    if (p.hammer > 0) p.hammer -= dt;
    const cek = p.hammer > 0;
    if (p.climb) {
      const l = p.climb, dy = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
      p.y += dy * CLIMB * dt; p.step += dy ? dt : 0; p.x = l.x;
      if (p.y <= l.top) { p.y = l.top; p.climb = null; p.f = l.f + 1; }
      else if (p.y >= l.bot) { p.y = l.bot; p.climb = null; p.f = l.f; }
      return;
    }
    const sp = cek ? RUN * .8 : RUN, dx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    if (p.f >= 0) {
      const q = L.floors[p.f];
      const hedef = dx * sp;
      if (q.ice) p.vx += (hedef - p.vx) * Math.min(1, 1.5 * dt); else p.vx = hedef;
      if (dx) { p.face = dx; p.step += dt; if (Math.floor(p.step * 9) !== Math.floor((p.step - dt) * 9)) SFX.adim(); }
      p.x += (p.vx + q.conv) * dt;
      const sg = segAt(q, p.x, 5) || q.segs[0], ox = p.x; p.x = clamp(p.x, sg.a + 4, sg.b - 4); if (p.x !== ox) p.vx = 0; p.y = fy(p.f, p.x);
      if (!cek && (inp.u || inp.d)) {
        for (const l of L.lad) {
          if (!l.full || Math.abs(p.x - l.x) > 5) continue;
          if (inp.u && l.f === p.f) { L.merdivenKullandi = 1; p.climb = l; p.x = l.x; p.y = l.bot; p.f = -1; break; }
          if (inp.d && l.f + 1 === p.f) { p.climb = l; p.x = l.x; p.y = l.top; p.f = -1; break; }
        }
        if (p.climb) return;
      }
      if (p.zip > 0 && !cek) { p.zip = 0; p.vy = -JUMP; p.takeY = p.y; p.airvx = q.ice ? p.vx : dx * sp; p.f = -1; SFX.zipla(); }
    } else {
      p.x += (dx ? dx * sp : p.airvx * .6) * dt; if (dx) p.face = dx; p.x = clamp(p.x, 4, W - 4);
      p.vy += GRAV * dt; const y0 = p.y; p.y += p.vy * dt;
      if (p.vy > 0) for (let f = L.F; f >= 0; f--) {
        const q = L.floors[f]; if (!segAt(q, p.x, 0)) continue;
        const s = fy(f, p.x);
        if (y0 <= s + 1 && p.y >= s) {
          p.y = s; p.f = f; p.vy = 0; p.vx = 0;
          if (s - p.takeY > L.sp * 1.5) olum();
          p.takeY = s;
          break;
        }
      }
      if (p.y > H + 30) olum();
    }
  }

  function olum() { if (P.dead) return; P.dead = true; P.dt = 0; P.climb = null; P.hammer = 0; SFX.olum(); patla(P.x, P.y - 8, "#e0403a", 10); }

  function carp(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }

  function guncelle(dt) {
    tm += dt;
    if (!demo && durum === "oyun") L.gecen += dt;
    if (!demo && durum === "oyun") L.bonus = Math.max(0, L.bonus - 40 * dt);
    L.atis = Math.max(0, (L.atis || 0) - dt);
    L.spawnT -= dt;
    if (L.spawnT <= 0) { varilAt(); L.spawnT = L.aralik * (.75 + Math.random() * .5); }
    if (L.ikinci) { const k2 = L.ikinci; k2.T -= dt; k2.atis = Math.max(0, k2.atis - dt); if (k2.T <= 0) { varilEkle(k2.x + 20 * k2.dir, k2.f, k2.dir); k2.T = L.aralik * 1.9 * (.8 + Math.random() * .4); k2.atis = .3; SFX.atis(); } }
    barrels.forEach(v => varilGuncelle(v, dt)); barrels = barrels.filter(v => !v.sil);
    fires.forEach(a => atesGuncelle(a, dt));
    parts.forEach(q => { q.t -= dt; q.vy += 160 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }); parts = parts.filter(q => q.t > 0);
    pops.forEach(q => { q.t -= dt; q.y -= 14 * dt; }); pops = pops.filter(q => q.t > 0);
    if (demo) return;
    if (oto) ORNEK.adim(dt);
    oyuncuGuncelle(dt);
    if (durum !== "oyun" || P.dead) return;
    const p = P;
    // çekiç al
    if (p.hammer <= 0 && !p.climb) for (const it of items) if (!it.al && p.f === it.f && Math.abs(p.x - it.x) < 7) { it.al = true; p.hammer = 8; L.cekicAldi = 1; SFX.cekic(); }
    const pb = [p.x - 4, p.y - 15, 8, 15];
    // çekiç vuruşu
    if (p.hammer > 0) {
      const zx = p.face > 0 ? p.x + 2 : p.x - 16, zb = [zx, p.y - 18, 14, 18];
      barrels.forEach(v => { if (!v.sil && carp(zb[0], zb[1], zb[2], zb[3], v.x - 4, v.y - 8, 8, 8)) { v.sil = true; L.kir++; puan(300, v.x, v.y); patla(v.x, v.y - 4, "#c48a4a", 8); SFX.kir(); } });
      fires = fires.filter(a => { if (carp(zb[0], zb[1], zb[2], zb[3], a.x - 4, a.y - 10, 8, 10)) { L.kir++; puan(300, a.x, a.y); patla(a.x, a.y - 5, "#ffd23f", 10); SFX.kir(); return false; } return true; });
    }
    // çarpışma
    if (p.inv <= 0) {
      for (const v of barrels) if (!v.sil && carp(pb[0] + 1, pb[1] + 1, pb[2] - 2, pb[3] - 2, v.x - 3, v.y - 7, 6, 7)) { olum(); break; }
      if (!p.dead) for (const a of fires) if (carp(pb[0] + 1, pb[1] + 1, pb[2] - 2, pb[3] - 2, a.x - 3, a.y - 9, 6, 9)) { olum(); break; }
    }
    // fıçı aşma
    if (!p.dead && p.f < 0 && !p.climb) barrels.forEach(v => { if (!v.atla && Math.abs(p.x - v.x) < 8 && p.y < v.y - 7 && p.y > v.y - 34) { v.atla = true; L.asil++; puan(100, v.x, v.y); SFX.skor(); } });
    // zafer
    if (!p.dead && p.f === L.F) bitir(true);
  }

  // ---------- çizim ----------
  function ciz() {
    const c = ctx; c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingEnabled = false;
    c.drawImage(bg, 0, 0);
    // konveyör okları
    L.floors.forEach(q => { if (!q.conv) return; const o = ((tm * Math.abs(q.conv) * .8) | 0) % 8, s = Math.sign(q.conv);
      for (let x = q.xa + 4; x < q.xb - 4; x += 8) { const xx = Math.round(x + o * s); if (xx < q.xa + 2 || xx > q.xb - 3) continue; c.fillStyle = "#ffd23f"; c.fillRect(xx, Math.round(fy(q.f, xx)) + 1, 2, 1); } });
    items.forEach(it => { if (!it.al) cekicOgeCiz(c, it); });
    kediCiz(c); patronCiz(c); if (L.ikinci) yavruCiz(c);
    barrels.forEach(v => varilCiz(c, v)); fires.forEach(a => atesCiz(c, a));
    if (!demo) kahramanCiz(c);
    parts.forEach(q => { c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); });
    pops.forEach(q => yaz(c, q.s, Math.round(q.x) - 6, Math.round(q.y), "#ffffff"));
    // HUD
    c.fillStyle = "#000"; c.fillRect(0, 0, W, HUD);
    c.fillStyle = "#3a1d5c"; c.fillRect(0, HUD - 1, W, 1);
    const sk = String(L.skor).padStart(6, "0"), rk = String(Math.max(S.rek[L.n] || 0, L.skor)).padStart(6, "0");
    yaz(c, sk, 4, 11, "#ffffff");   // etiketler (SKOR/REKOR/BONUS) 16 dilde DOM katmanında (#hud-et): piksel yazı yalnız rakam çizer
    yaz(c, rk, 78, 11, "#ffffff");
    yaz(c, String(Math.round(L.bonus / 10) * 10).padStart(4, "0"), 132, 11, L.bonus < L.bonus0 * .25 ? "#ff6a5a" : "#ffd23f");
    for (let i = 0; i < 3; i++) { const hx = 176 + i * 15, hy = 4, k = i < L.kalp ? "#ff4f7b" : "#3a2a5c"; c.fillStyle = k; c.fillRect(hx, hy, 3, 3); c.fillRect(hx + 4, hy, 3, 3); c.fillRect(hx, hy + 2, 7, 3); c.fillRect(hx + 1, hy + 5, 5, 1); c.fillRect(hx + 2, hy + 6, 3, 1); c.fillRect(hx + 3, hy + 7, 1, 1); }
    yaz(c, "LV" + L.n, 176, 14, "#9be7ff");
    if (!demo && P.hammer > 0 && (P.hammer > 2 || Math.floor(tm * 8) % 2)) { c.fillStyle = "#9aa3b5"; c.fillRect(110, 5, 8, 3); c.fillStyle = "#8a5a2b"; c.fillRect(113, 8, 2, 8); }
  }

  // ---------- akış ----------
  function olcekle() {
    const a = $("alan"), dpr = window.devicePixelRatio || 1;
    let k = Math.floor(Math.min(a.clientWidth * dpr / W, a.clientHeight * dpr / H)); k = Math.max(1, k); K = k;
    cv.width = W * k; cv.height = H * k; cv.style.width = (W * k / dpr) + "px"; cv.style.height = (H * k / dpr) + "px";
    ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
    hudKonum();
  }
  // HUD etiketleri (SKOR / REKOR / BONUS): piksel yazı yalnız rakam çizdiği için 16 dilde DOM katmanı, canvas'ın tepesine hizalı
  function hudKonum() {
    const e = $("hud-et"); if (!e) return;
    const ar = $("alan").getBoundingClientRect(), r = cv.getBoundingClientRect(), s = r.width / W;
    Object.assign(e.style, { left: (r.left - ar.left) + "px", top: (r.top - ar.top) + "px", width: r.width + "px", height: (HUD * s) + "px", fontSize: Math.max(8, Math.round(5.6 * s)) + "px", lineHeight: Math.max(9, Math.round(9.5 * s)) + "px" });
    e.classList.toggle("gizli", !L || (durum === "menu"));
  }
  function hudYaz() {
    const e = $("hud-et"); if (!e) return;
    const s = e.children; s[0].textContent = t("skor"); s[1].textContent = t("rekor"); s[2].textContent = t("bonus");
  }
  addEventListener("resize", olcekle);
  let son = 0;
  function dongu(ts) {
    requestAnimationFrame(dongu);
    const dt = Math.min(.05, (ts - son) / 1000 || 0); son = ts;
    if (!L || !ctx) return;
    if (oto) { otoAcc += dt; let n = 0; while (otoAcc >= 1 / 60 && n < 8) { guncelle(1 / 60); otoAcc -= 1 / 60; n++; } if (n === 8) otoAcc = 0; }   // örnek oynanış sabit adımla: kare hızından bağımsız, her seferinde aynı
    else if (durum === "oyun" || demo) guncelle(dt);
    ciz();
    if (oto) ORNEK.cerceve();
  }

  // ---------- paneller ----------
  function paneliGoster(html) { const k = $("katman"); k.innerHTML = html; k.classList.remove("gizli"); k.scrollTop = 0; return k; }
  function paneliKapat() { $("katman").classList.add("gizli"); $("katman").innerHTML = ""; }
  function ipucu(s, sn) { const e = $("ipucu"); e.textContent = s; e.classList.remove("gizli"); clearTimeout(ipucu.t); ipucu.t = setTimeout(() => e.classList.add("gizli"), (sn || 4) * 1000); }
  const yild = s => "★".repeat(s) + '<span class="bos">' + "★".repeat(3 - s) + "</span>";
  const ck = (f, ...a) => { try { return CKX && CKX[f] ? CKX[f](...a) : undefined; } catch (e) { return undefined; } };
  function ckSatir(kap, ekranlar, etiket) { if (!CKX || !kap) return; ekranlar.forEach(e => { try { kap.appendChild(CKX.dugme(e, { etiket: etiket !== false })); } catch (x) {} }); }
  function olcekleGec() { requestAnimationFrame(olcekle); }
  const dokunmatikMi = () => matchMedia("(pointer: coarse)").matches || innerWidth < 700;

  function menu() {
    if (oto) ORNEK.durdur(true);
    durum = "menu"; demo = true; MOD = "kampanya"; seviyeKur(1, true); paneliKapat(); ck("bekle", false);
    $("b-duraklat").classList.add("gizli"); $("kontrol").classList.add("gizli"); olcekleGec();
    paneliGoster(`<div class="panel"><h1>${t("ad").toUpperCase()}</h1><p>${t("alt")}</p>
      <button class="pb" id="p-oyna">▶ ${t("oyna")} · ${t("seviye", { n: Math.min(S.max, 100) })}</button>
      <div class="ckgrid" id="p-ck"></div>
      <button class="pb ikinci" id="p-sec">${t("seviyeler")}</button>
      <div class="ikili"><button class="pb ikinci" id="p-nasil" type="button">❓ ${t("nasil")}</button><button class="pb ikinci" id="p-demo" type="button">🎬 ${t("demo")}</button></div>
      <div class="ikili"><button class="pb ikinci" id="p-ayar" type="button">⚙ ${t("ayarlar")}</button><a class="pb ikinci" href="/">🏠 ${t("anaSayfa")}</a></div>
      <div class="kucuk">${t("kontrol")}</div></div>`);
    $("p-oyna").onclick = () => basla(Math.min(S.max, 100));
    $("p-sec").onclick = () => secim(Math.floor((Math.min(S.max, 100) - 1) / 30));
    $("p-ayar").onclick = ayarlar;
    $("p-nasil").onclick = () => YARDIM.ac(0);
    $("p-demo").onclick = () => ORNEK.baslat();
    ckSatir($("p-ck"), ["harita", "gunluk", "album", "rozetler", "susler", "bilgi"]);
    hudKonum();
    if (!EK.demo && !menu.oneriGosterildi) { menu.oneriGosterildi = true; ilkOneri(); }
  }
  // ilk açılışta bir kez: kısa örnek oynanış önerisi (EK.demo kalıcı)
  function ilkOneri() {
    EK.demo = 1; ekKaydet();
    paneliGoster(`<div class="panel"><div class="buyukemoji" aria-hidden="true">🎬</div><h2>${t("ilkBaslik")}</h2><p>${t("ilkMetin")}</p>
      <button class="pb" id="o-izle" type="button">▶ ${t("izle")}</button><button class="pb ikinci" id="o-nasil" type="button">❓ ${t("nasil")}</button><button class="pb ikinci" id="o-gec" type="button">${t("simdiDegil")}</button></div>`);
    $("o-izle").onclick = () => ORNEK.baslat();
    $("o-nasil").onclick = () => YARDIM.ac(0);
    $("o-gec").onclick = menu;
  }

  function ayarlar() {
    const ac2 = (id, ad, deger) => `<div class="satir"><span>${ad}</span><button class="sec" id="${id}" aria-pressed="${deger}" type="button">${deger ? t("acik") : t("kapali")}</button></div>`;
    const diller = DIL_SIRA.filter(k => DIL[k]).map(k => `<button class="sec dilb" data-dil="${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}" aria-pressed="${dilKodu() === k}" type="button">${DIL_ADLARI[k]}</button>`).join("");
    paneliGoster(`<div class="panel"><h2>⚙ ${t("ayarlar")}</h2>${ac2("a-ses", t("ses"), S.ses)}${ac2("a-muz", t("muzik"), S.muz)}
      <div class="satir kolon"><span>🌐 ${t("dil")}</span><div class="dilgrid">${diller}</div></div>
      <div class="ckgrid" id="a-ck"></div>
      <button class="pb ikinci" id="a-geri" type="button">${t("geri")}</button></div>`);
    $("a-ses").onclick = () => { S.ses = !S.ses; kaydet(); ayarlar(); };
    $("a-muz").onclick = () => { S.muz = !S.muz; kaydet(); ayarlar(); };
    $("katman").querySelectorAll(".dilb").forEach(b => b.onclick = () => { dilKaydet(b.dataset.dil); dilUygula(); ck("dilDegisti"); ayarlar(); });
    ckSatir($("a-ck"), ["ayarlar", "ogretmen"]);
    $("a-geri").onclick = () => (durum === "dur" ? duraklatPanel() : menu());
  }
  function dilUygula() {
    const h = document.documentElement; h.lang = dilKodu(); h.dir = dilKodu() === "ar" ? "rtl" : "ltr";
    $("b-ana").setAttribute("aria-label", t("anaSayfa")); $("b-ana").title = t("anaSayfa"); $("b-duraklat").setAttribute("aria-label", t("duraklat"));
    document.querySelector(".kb.buyuk").textContent = t("zipla"); document.title = t("ad"); $("baslik").textContent = t("ad").toUpperCase();
    $("oto-atla").textContent = t("atla"); hudYaz();
  }

  function secim(sayfa) {
    const top = Math.ceil(100 / 30); sayfa = clamp(sayfa, 0, top - 1);
    let h = ""; for (let i = 1; i <= 30; i++) { const n = sayfa * 30 + i; if (n > 100) break; const kilit = n > S.max, y = S.yildiz[n] || 0;
      h += `<button class="sv${n === S.max ? " simdi" : ""}" data-n="${n}" ${kilit ? "disabled" : ""} aria-label="${t("seviye", { n })}${kilit ? " · " + t("kilitli") : ""}" type="button">${n}<small>${kilit ? "🔒" : y ? "★".repeat(y) : ""}</small></button>`; }
    paneliGoster(`<div class="panel"><h2>${t("seviyeler")}</h2><div class="izgara">${h}</div>
      <div class="sayfa"><button id="s-geri" ${sayfa === 0 ? "disabled" : ""} type="button" aria-label="${t("geri")}">◀</button><span>${sayfa * 30 + 1}–${Math.min(100, sayfa * 30 + 30)}</span><button id="s-ileri" ${sayfa >= top - 1 ? "disabled" : ""} type="button" aria-label="${t("ileri")}">▶</button></div>
      <button class="pb ikinci" id="s-menu">${t("geri")}</button></div>`);
    $("katman").querySelectorAll(".sv").forEach(b => b.onclick = () => basla(+b.dataset.n));
    $("s-geri").onclick = () => secim(sayfa - 1); $("s-ileri").onclick = () => secim(sayfa + 1); $("s-menu").onclick = menu;
  }

  // ---------- öğretici balonlar: her mekanikte, ilk kez karşılaşıldığında bir kez ----------
  const MEK_IPUCU = { ates: 1, konveyor: 2, bosluk: 3, ziplayan: 4, cift: 5, labirent: 6, buz: 8 };   // dunyaIpucu dizisindeki metin
  function once(anahtar) { if (EK.gor[anahtar]) return false; EK.gor[anahtar] = 1; ekKaydet(); return true; }
  function ogretici() {
    const hint = ta("dunyaIpucu"), dz = ta("dunya"), baslik = t("dunyaNo", { w: L.w + 1 }) + ": " + dz[L.w] + "\n";
    if (MOD === "gunluk") return ipucu(t("gunlukKip"), 3.5);
    if (MOD === "misafir") return ipucu(t("misafirKip"), 4);
    if (once("temel")) return ipucu(t("ipucu1"), 5);
    if (cur >= 2 && once("merdiven")) return ipucu(t("ipucuMerdiven"), 5);
    if (cur >= 3 && once("cekic")) return ipucu(t("ipucu2"), 4.5);
    for (const m of ["ates", "konveyor", "bosluk", "ziplayan", "cift", "labirent", "buz"]) if (L.mek.has(m) && once("m_" + m)) return ipucu((L.k === 0 ? baslik : "") + hint[MEK_IPUCU[m]], 6);
    if (L.k === 0) ipucu(baslik + hint[L.w], 6);
  }

  const gunlukEkran = bilgi => clamp(clamp(1 + Math.round(clamp((bilgi.z - .05) / .85, 0, 1) * 99) + ((bilgi.tohum >>> 0) % 7) - 3, 1, 100), 1, 100);

  function basla(n, o) {
    o = o || {}; MOD = o.mod || "kampanya";
    if (oto && MOD !== "oto") ORNEK.durdur(true);
    oto = MOD === "oto";
    izin = true; audio(); if (ac && ac.state === "suspended") ac.resume(); muzik();
    cur = n; demo = false; durum = "oyun"; seviyeKur(n, false); L.gk = o.gunluk || null; paneliKapat();
    if (!oto) { ck("bekle", true); $("b-duraklat").classList.remove("gizli"); } else $("b-duraklat").classList.add("gizli");
    if (oto || dokunmatikMi()) $("kontrol").classList.remove("gizli"); else $("kontrol").classList.add("gizli");
    olcekle();
    inp.l = inp.r = inp.u = inp.d = 0; inp.zip = 0;
    $("ipucu").classList.add("gizli");
    if (!oto) ogretici();
  }
  // kampanya dışı kipler için "tekrar dene" bağlamı
  const kipSec = () => (MOD === "gunluk" ? { mod: "gunluk", gunluk: L.gk } : { mod: MOD });
  function bolumAc(no, o) {   // çekirdek: harita, ?bolum=N bağlantısı
    o = o || {}; no = clamp(Math.floor(no) || 1, 1, 100);
    if (oto) ORNEK.durdur(true);
    basla(no, { mod: o.misafir || no > S.max ? "misafir" : "kampanya" });
  }
  function gunlukBaslat(bilgi) { if (oto) ORNEK.durdur(true); basla(gunlukEkran(bilgi), { mod: "gunluk", gunluk: bilgi }); }

  function duraklat() { if (durum !== "oyun" || oto) return; durum = "dur"; duraklatPanel(); }
  function duraklatPanel() {
    paneliGoster(`<div class="panel"><h2>⏸ ${t("duraklat")}</h2>
      <button class="pb" id="d-devam">▶ ${t("devam")}</button><button class="pb ikinci" id="d-yeni">${t("yenidenBasla")}</button>
      <button class="pb ikinci" id="d-ayar">⚙ ${t("ayarlar")}</button><button class="pb ikinci" id="d-menu">${t("menu")}</button></div>`);
    $("d-devam").onclick = devam; $("d-yeni").onclick = () => basla(cur, kipSec()); $("d-menu").onclick = menu; $("d-ayar").onclick = ayarlar;
  }
  function devam() { if (durum !== "dur") return; durum = "oyun"; paneliKapat(); }
  $("b-duraklat").onclick = () => { if (durum === "oyun") duraklat(); else if (durum === "dur") devam(); };

  // çekirdeğe sonuç: önce oyun kendi kaydını yazmıştır. Kartlar bölüm sonunda (oyun sırasında bekletilir) gösterilir.
  function ckSonuc(kazandi, y, ilk) {
    if (!CKX) return;
    try {
      if (L.asil) ck("olay", "varilAsildi", { miktar: L.asil });
      if (L.kir) ck("olay", "cekicKirildi", { miktar: L.kir });
      const mek = ["temel"]; if (L.asil) mek.push("varil"); if (L.merdivenKullandi) mek.push("merdiven"); if (L.cekicAldi) mek.push("cekic");
      ["ates", "konveyor", "buz", "bosluk"].forEach(m => { if (L.mek.has(m)) mek.push(m); });
      mek.forEach(id => ck("olay", "mekanik", { id }));
      if (!kazandi) { if (MOD === "kampanya") ck("olay", "tekrar"); return; }
      const sonuc = { no: L.n, yildiz: y, ipucu: 0, hamle: 0, sure: Math.round(L.gecen) };
      if (MOD === "kampanya") {
        if (ilk) { ck("olay", "bolumBitti", sonuc); if (L.vurus === 0) ck("olay", "kusursuz"); if (L.n === 100) ck("olay", "zirve"); }
        else { ck("olay", "tekrar"); ck("yenile"); }
      } else if (MOD === "gunluk") ck("olay", "bolumBitti", Object.assign(sonuc, { gunluk: L.gk && L.gk.anahtar }));
      else if (MOD === "misafir") ck("olay", "bolumBitti", Object.assign(sonuc, { misafir: true }));
    } catch (e) { if (typeof console !== "undefined") console.warn(e); }
  }

  function bitir(kazandi) {
    if (durum !== "oyun") return;
    if (oto) return ORNEK.bitti(kazandi);
    durum = "bitti"; inp.l = inp.r = inp.u = inp.d = 0;
    const kampanya = MOD === "kampanya", kip = kipSec();
    if (!kazandi) {
      SFX.olum(); ckSonuc(false);
      paneliGoster(`<div class="panel"><h2>${t("kaybettin")}</h2><div class="sonuc">${t("skor")}: ${L.skor}</div>
        <button class="pb" id="r-tekrar">↻ ${t("tekrar")}</button><button class="pb ikinci" id="r-menu">${t("menu")}</button></div>`);
      $("r-tekrar").onclick = () => basla(cur, kip); $("r-menu").onclick = menu; ck("bekle", false); return;
    }
    SFX.zafer();
    const bonus = Math.round(L.bonus / 10) * 10, top = L.skor + bonus;
    const y = L.vurus === 0 && L.bonus >= L.bonus0 * .5 ? 3 : (L.vurus === 0 || L.bonus >= L.bonus0 * .5) ? 2 : 1;
    const ilk = !(S.yildiz[cur] > 0);
    if (kampanya) {
      S.yildiz[cur] = Math.max(S.yildiz[cur] || 0, y); S.rek[cur] = Math.max(S.rek[cur] || 0, top); S.toplam += top;
      S.max = Math.max(S.max, Math.min(100, cur + 1)); kaydet();
    }
    ckSonuc(true, y, ilk);
    const son = cur >= 100, notu = MOD === "gunluk" ? t("gunlukKip") : MOD === "misafir" ? t("misafirKip") : "";
    paneliGoster(`<div class="panel"><h2>${t("kazandin")}</h2><div class="yildizlar" aria-label="${y} / 3">${yild(y)}</div>
      <div class="sonuc">${t("skor")}: ${L.skor}<br>${t("sure")}: +${bonus}<br><b>${t("toplam")}: ${top}</b>${kampanya && son ? "<br>" + t("bitti") : ""}${notu ? `<br><small>${notu}</small>` : ""}</div>
      ${kampanya && !son ? `<button class="pb" id="r-ileri">▶ ${t("sonraki")}</button>` : ""}<button class="pb${kampanya && !son ? " ikinci" : ""}" id="r-tekrar">↻ ${t("yenidenBasla")}</button>
      <div class="ckgrid" id="r-ck"></div><button class="pb ikinci" id="r-menu">${t("menu")}</button></div>`);
    if ($("r-ileri")) $("r-ileri").onclick = () => basla(cur + 1);
    $("r-tekrar").onclick = () => basla(cur, kip); $("r-menu").onclick = menu;
    ckSatir($("r-ck"), ["harita", "album"]);
    ck("bekle", false);
  }

  // ---------- modüllere açılan arayüz (dil/*.js, cekim.js, yardim.js, ornek.js) ----------
  const gecici = (fl, fp, T, f) => { const oL = L, oP = P, oT = tm; if (fl) L = fl; if (fp) P = fp; if (T != null) tm = T; try { f(); } finally { L = oL; P = oP; tm = oT; } };
  const toplamYildiz = () => { let n = 0; for (const k in S.yildiz) n += clamp(S.yildiz[k] | 0, 0, 3); return n; };
  const API = {
    W, H, HUD, GROUND, TEMA, $, R, yaz, clamp, tohumlu, t, ta, dilKodu, inp,
    S: () => S, EK: () => EK, ekKaydet, L: () => L, P: () => P, barrels: () => barrels, fires: () => fires, items: () => items,
    durum: v => { if (v !== undefined) durum = v; return durum; }, oto: v => { if (v !== undefined) oto = v; return oto; }, mod: () => MOD,
    basla, menu, bolumAc, gunlukBaslat, paneliGoster, paneliKapat, olcekle, hudKonum, dokunmatikMi, gecici, ipucu, toplamYildiz,
    kahramanCiz, patronCiz, yavruCiz, kediCiz, varilCiz, atesCiz, cekicOgeCiz, ck,
    seviyeKur, setSus: s => { SUS = Object.assign({ bas: null, yuz: null, boyun: null }, s || {}); },
    ses: { oku: () => !!S.ses, yaz: b => { S.ses = !!b; kaydet(); } },
    sfx: (ad) => { const f = { dokun: () => ton(520, .08, "triangle", .05), tik: () => ton(880, .05, "sine", .04), ac: () => { ton(660, .1, "sine", .05); ton(990, .14, "sine", .04, null, .08); }, kazan: SFX.zafer, sandik: SFX.zafer, hata: SFX.olum }[ad]; if (f) { izin = true; f(); } },
    rnd: v => { if (v !== undefined) { rndAsil = v; } return rndAsil; },
    ornek: () => ORNEK, yardim: () => YARDIM, ckx: () => CKX,
  };
  let rndAsil = null;

  // ---------- başlat ----------
  ORNEK = VDOrnek(API); YARDIM = VDYardim(API);
  try { CKX = VDCekim(API); } catch (e) { CKX = null; if (typeof console !== "undefined") console.error(e); }
  dilUygula(); olcekle(); menu(); requestAnimationFrame(dongu);
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
  window.VARIL = { yardim: () => YARDIM, ckx: () => CKX, api: () => API, durum: () => durum, L: () => L, P: () => P, basla, bitir, guncelle, inp, barrels: () => barrels, fires: () => fires, S: () => S, EK: () => EK, ornek: () => ORNEK, mod: () => MOD, ayarla: s => { S = Object.assign(S, s); }, dilAyarla: k => { dilKaydet(k); dilUygula(); ck("dilDegisti"); menu(); }, ogretici, menu, ayarlar };   // test kancası
})();
