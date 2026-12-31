"use strict";
// Hamster Borsası — arayüz, sahne ve zamanlama. Ekonomi motor.js'te (saf fonksiyonlar). Sahne tamamen canvas dikdörtgenleriyle çizilir; dış dosya yok.
(() => {
  const H = window.HB, W = 224, HT = 88, KEY = "hamster-borsasi-v1", ROZ_E = { ilkis: "🤝", kar100: "💰", haber: "📰", siparis: "📦", siparis10: "🚚", peynir: "🧀", altin: "🌟", cirak: "🐹", emir10: "⚙️", defter: "📒", esnaf: "🏪", zengin: "👑", gunluk: "📅", yildiz3: "⭐", seri3: "🔥", seri7: "🏆" };
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sayiSan = (v, a, b, d) => { v = +v; return isFinite(v) ? clamp(v, a, b) : d; };

  // ───────────── kayıt ─────────────
  function varsayilan() { return { v: 1, ses: true, muz: true, az: "oto", dil: null, mik: 1, ogr: 0, sekme: "pazar", pazar: null, pazarT: 0, acc: 0, ist: H.istatYeni(), roz: {}, rek: { net: 0, gunluk: 0 }, seri: null, gun: {}, gunlukSay: 0, yildiz3: 0, seriEn: 0, gorulen: 0, cg: 0, cy: {}, og2: 0, ornGor: 0 }; }
  function yukle() {
    const d = varsayilan();
    try {
      const k = JSON.parse(localStorage.getItem(KEY)); if (!k || typeof k !== "object") return d;
      d.ses = k.ses !== false; d.muz = k.muz !== false; d.az = ["oto", "ac", "kapali"].includes(k.az) ? k.az : "oto"; d.dil = typeof k.dil === "string" && DIL_ADLARI[k.dil] ? k.dil : null;
      d.mik = [1, 5, 10, 0].includes(k.mik) ? k.mik : 1; d.ogr = sayiSan(k.ogr, 0, 9, 0); d.sekme = ["pazar", "siparis", "tezgah", "defter"].includes(k.sekme) ? k.sekme : "pazar";
      const ik = H.istatYeni(), kay = (k.ist && typeof k.ist === "object") ? k.ist : (k.pazar && k.pazar.istat) || {}; for (const a of Object.keys(ik)) ik[a] = sayiSan(kay[a], 0, 1e12, 0); d.ist = ik;
      d.pazar = k.pazar && typeof k.pazar === "object" ? k.pazar : null; d.pazarT = sayiSan(k.pazarT, 0, 8.64e15, 0); d.acc = sayiSan(k.acc, 0, H.TIK_MS, 0);
      if (k.roz && typeof k.roz === "object") H.ROZETLER.forEach(r => { if (k.roz[r.id]) d.roz[r.id] = 1; });
      if (k.rek && typeof k.rek === "object") d.rek = { net: sayiSan(k.rek.net, 0, 1e12, 0), gunluk: sayiSan(k.rek.gunluk, 0, 1e9, 0) };
      if (k.seri && typeof k.seri === "object") d.seri = { son: typeof k.seri.son === "string" ? k.seri.son.slice(0, 10) : "", sayi: Math.floor(sayiSan(k.seri.sayi, 0, 99999, 0)), en: Math.floor(sayiSan(k.seri.en, 0, 99999, 0)) };
      if (k.gun && typeof k.gun === "object") for (const dt of Object.keys(k.gun).slice(-40)) { const x = k.gun[dt]; if (/^\d{4}-\d{2}-\d{2}$/.test(dt) && x && typeof x === "object") d.gun[dt] = { skor: Math.floor(sayiSan(x.skor, 0, 1e9, 0)), yildiz: Math.floor(sayiSan(x.yildiz, 0, 3, 0)) }; }
      d.gunlukSay = Math.floor(sayiSan(k.gunlukSay, 0, 1e6, 0)); d.yildiz3 = Math.floor(sayiSan(k.yildiz3, 0, 1e6, 0)); d.seriEn = Math.floor(sayiSan(k.seriEn, 0, 99999, 0)); d.gorulen = Math.floor(sayiSan(k.gorulen, 0, 1e6, 0));
      d.cg = Math.floor(sayiSan(k.cg, 0, 1e6, 0)); d.og2 = Math.floor(sayiSan(k.og2, 0, 1023, 0)); d.ornGor = k.ornGor ? 1 : 0;
      if (k.cy && typeof k.cy === "object") for (const no of Object.keys(k.cy).slice(0, 5000)) { if (/^\d{1,7}$/.test(no)) d.cy[no] = Math.floor(sayiSan(k.cy[no], 0, 3, 0)); }
    } catch (e) {}
    return d;
  }
  let S = yukle();
  const DIL_KEY = "hamster-borsasi-dil";
  const dilBul = () => {
    try { const k = localStorage.getItem(DIL_KEY); if (k && DIL_ADLARI[k]) return k; } catch (e) {}
    if (S.dil && DIL_ADLARI[S.dil]) return S.dil;
    const l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k]) return k; }
    return "en";
  };
  let DILK = dilBul();
  const dil = () => DILK;
  function dilSec(k) { if (!DIL_ADLARI[k]) return; DILK = k; try { localStorage.setItem(DIL_KEY, k); } catch (e) {} if ((typeof Cekicilik!=="undefined"?Cekicilik:null)) try { Cekicilik.dilDegisti(); } catch (e) {} }
  const t = (k, v) => {
    const d = DIL[dil()] || DIL.en; let s = d[k] != null ? d[k] : (DIL.en[k] != null ? DIL.en[k] : k);
    return v ? s.replace(/\{(\w+)\}/g, (m, a) => (v[a] != null ? v[a] : m)) : s;
  };
  const G = { mod: "menu", st: null, demo: null, acc: 0, son: Date.now(), hiz: 1, donuk: false, panel: null, tas: null, tarih: "", yeniRozet: 0, anim: [], sarsin: 0, mutlu: 0, rakipT: -1, gunSonuMs: 0 };
  function kaydet() {
    try {
      if (G.st && G.st.mod === "pazar") { S.pazar = G.st; if (G.mod === "pazar") { S.acc = G.acc; S.pazarT = Date.now(); } }
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ───────────── ses ─────────────
  let ac = null, master = null;
  function audio() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  }
  function ton(f, d, tip = "square", v = .09, f2 = null, gec = 0) {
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
    al: () => { ton(520, .06, "square", .08); ton(390, .1, "square", .08, null, .06); },
    sat: () => { ton(784, .06, "square", .09); ton(1175, .13, "square", .09, null, .06); },
    tik: () => ton(1200, .03, "triangle", .035),
    haber: () => { [659, 784, 659, 988].forEach((f, i) => ton(f, .1, "triangle", .08, null, i * .09)); },
    hata: () => ton(150, .18, "sawtooth", .07, 90),
    ac: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, .13, "square", .08, null, i * .08)); },
    rozet: () => { [784, 988, 1175].forEach((f, i) => ton(f, .12, "triangle", .09, null, i * .08)); },
    yuksel: () => { ton(440, .08, "square", .08); ton(660, .14, "square", .08, null, .08); },
    zafer: () => { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => ton(f, .15, "square", .08, null, i * .1)); },
    gun: () => { ton(392, .1, "triangle", .07); ton(523, .16, "triangle", .07, null, .1); }
  };
  const LEAD = [523, 0, 659, 0, 784, 0, 659, 0, 587, 0, 698, 0, 880, 0, 698, 0, 523, 0, 659, 0, 784, 0, 1046, 0, 988, 0, 784, 0, 659, 0, 0, 0];
  const BAS = [131, 0, 0, 131, 196, 0, 0, 196, 147, 0, 0, 147, 220, 0, 0, 220, 131, 0, 0, 131, 196, 0, 0, 196, 175, 0, 0, 175, 196, 0, 0, 98];
  let muzT = null, muzI = 0;
  function muzikAyarla() {
    const ac_ = S.muz && S.ses && (G.mod === "pazar" || G.mod === "gunluk") && !G.donuk;
    if (ac_ && !muzT) { muzT = setInterval(() => { if (!audio()) return; const i = muzI++ % 32; if (LEAD[i]) ton(LEAD[i], .11, "triangle", .028); if (BAS[i]) ton(BAS[i], .14, "square", .022); }, 150); }
    else if (!ac_ && muzT) { clearInterval(muzT); muzT = null; }
  }

  // ───────────── 3x5 piksel yazı (sahne) ─────────────
  const FONT = {}, gl = (s, rows) => { FONT[s] = rows.replace(/ /g, ""); };
  gl("0", "111 101 101 101 111"); gl("1", "010 110 010 010 111"); gl("2", "111 001 111 100 111"); gl("3", "111 001 111 001 111"); gl("4", "101 101 111 001 001");
  gl("5", "111 100 111 001 111"); gl("6", "111 100 111 101 111"); gl("7", "111 001 001 001 001"); gl("8", "111 101 111 101 111"); gl("9", "111 101 111 001 111");
  gl("A", "010 101 111 101 101"); gl("B", "110 101 110 101 110"); gl("C", "011 100 100 100 011"); gl("D", "110 101 101 101 110"); gl("E", "111 100 110 100 111");
  gl("F", "111 100 110 100 100"); gl("G", "011 100 101 101 011"); gl("H", "101 101 111 101 101"); gl("I", "111 010 010 010 111"); gl("J", "001 001 001 101 010");
  gl("K", "101 101 110 101 101"); gl("L", "100 100 100 100 111"); gl("M", "101 111 111 101 101"); gl("N", "110 101 101 101 101"); gl("O", "010 101 101 101 010");
  gl("P", "110 101 110 100 100"); gl("Q", "010 101 101 111 011"); gl("R", "110 101 110 101 101"); gl("S", "011 100 010 001 110"); gl("T", "111 010 010 010 010");
  gl("U", "101 101 101 101 111"); gl("V", "101 101 101 101 010"); gl("W", "101 101 111 111 101"); gl("X", "101 101 010 101 101"); gl("Y", "101 101 010 010 010");
  gl("Z", "111 001 010 100 111"); gl(":", "000 010 000 010 000"); gl("/", "001 001 010 100 100"); gl("-", "000 000 111 000 000"); gl(".", "000 000 000 000 010");
  gl("+", "000 010 111 010 000"); gl("!", "010 010 010 000 010"); gl("%", "101 001 010 100 101"); gl("?", "111 001 011 000 010"); gl("~", "000 011 110 000 000");
  const EK = { "Ş": ["S", [1, 5]], "Ç": ["C", [1, 5]], "Ğ": ["G", [1, -1]], "İ": ["I", [1, -1]], "Ü": ["U", [0, -1, 2, -1]], "Ö": ["O", [0, -1, 2, -1]] };
  function yaz(c, s, x, y, renk) {
    c.fillStyle = renk;
    for (const ch of String(s).toUpperCase().replace("İ", "İ")) {
      let g = FONT[ch], ek = null;
      if (!g && EK[ch]) { g = FONT[EK[ch][0]]; ek = EK[ch][1]; }
      if (g) { for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(x + (i % 3), y + ((i / 3) | 0), 1, 1); if (ek) for (let i = 0; i < ek.length; i += 2) c.fillRect(x + ek[i], y + ek[i + 1], 1, 1); }
      x += 4;
    }
  }
  const yazGen = s => String(s).length * 4 - 1;
  const pikselMi = s => { for (const ch of String(s).toUpperCase()) if (ch !== " " && !FONT[ch] && !EK[ch]) return false; return true; };
  function yazOrt(c, s, cx, y, renk, mw) {   // 3x5 piksel yazı yalnız Latin A-Z + Türkçe harfleri bilir; öteki diller sistem yazı tipiyle çizilir
    if (pikselMi(s)) return yaz(c, s, Math.round(cx - yazGen(s) / 2), y, renk);
    c.fillStyle = renk; c.font = "bold 6px sans-serif"; c.textAlign = "center"; c.textBaseline = "top"; c.fillText(String(s), cx, y - 1, mw || 42); c.textAlign = "left"; c.textBaseline = "alphabetic";
  }

  // ───────────── piksel simgeler ─────────────
  const R = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function blob(c, cx, cy, rx, ry, k) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + .01))); R(c, cx - w, cy + y, w * 2 + 1, 1, k); } }
  function ikon(c, gi, x, y, s) {   // 10x10 ızgara, s = piksel kat sayısı
    const P = (px, py, w, h, k) => R(c, x + px * s, y + py * s, w * s, h * s, k);
    if (gi === 0) { P(4, 1, 1, 3, "#4a9a3a"); P(5, 1, 2, 1, "#6fdc78"); [[1, 5], [5, 4], [3, 7]].forEach(a => { P(a[0], a[1], 3, 2, "#8a5a2a"); P(a[0] + 1, a[1], 1, 1, "#b88848"); P(a[0], a[1] + 1, 3, 1, "#5a3a18"); }); }
    else if (gi === 1) { P(4, 6, 2, 4, "#4a9a3a"); P(2, 7, 2, 1, "#6fdc78"); for (const a of [[4, 0], [1, 2], [7, 2], [1, 5], [7, 5], [4, 6]]) P(a[0], a[1], 2, 2, "#ffd23a"); P(3, 2, 4, 4, "#ffe36a"); P(3, 3, 4, 3, "#7a4a1a"); P(4, 3, 1, 1, "#a06a2a"); }
    else if (gi === 2) { P(0, 4, 10, 5, "#f5c542"); P(0, 2, 8, 2, "#ffe27a"); P(0, 3, 4, 1, "#ffe27a"); P(0, 8, 10, 1, "#c89a1a"); P(2, 5, 2, 2, "#c89a1a"); P(6, 6, 2, 2, "#c89a1a"); P(8, 4, 2, 5, "#e0ac2c"); }
    else if (gi === 3) { P(4, 0, 2, 2, "#4a9a3a"); P(5, 0, 3, 1, "#6fdc78"); for (const a of [[2, 2], [5, 2], [1, 4], [4, 4], [7, 4], [3, 6], [6, 6]]) { P(a[0], a[1], 3, 3, "#6a2a8a"); P(a[0], a[1], 1, 1, "#a05ac8"); } P(4, 8, 2, 2, "#6a2a8a"); }
    else { P(2, 2, 6, 6, "#e8a010"); P(3, 1, 4, 8, "#ffd23a"); P(2, 3, 1, 4, "#c47a08"); P(7, 3, 1, 4, "#c47a08"); P(4, 3, 1, 3, "#fff2a8"); P(8, 0, 1, 1, "#fff"); P(1, 8, 1, 1, "#fff"); P(7, 8, 2, 1, "#a06408"); }
  }

  // ───────────── yardımcılar: durum erişimi ─────────────
  const st = () => (G.mod === "ornek" ? G.ornek : G.mod === "gunluk" ? G.gl : (G.st || G.demo));
  const stGetir = st;
  const bugun = () => H.gunStr();
  const ad = gi => t("mal" + gi);
  const haberler = s => H.yaklasan(s.seed, s.tick).filter(e => s.acik[e.gi]);
  const mevAd = i => t("mev" + i);
  const sayiYaz = n => { n = Math.round(n); const a = Math.abs(n); return (n < 0 ? "-" : "") + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + "M" : a >= 1e4 ? (a / 1e3).toFixed(a >= 1e5 ? 0 : 1) + "K" : String(a)); };
  const para = n => `<span class="sk">●</span>` + sayiYaz(n), paraT = n => "◉" + sayiYaz(n);
  function haberMetin(e) {
    return t("h_" + e.tip, { m: ad(e.gi), r: e.rakip >= 0 ? t("rakip" + e.rakip) : "" });
  }
  const azHareket = () => S.az === "ac" || ((typeof Cekicilik!=="undefined"?Cekicilik:null) && Cekicilik.azHareket && Cekicilik.azHareket()) || (S.az !== "kapali" && !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches));

  // ───────────── sahne ─────────────
  const cv = $("tuval"); let ctx = null, kpx = 1;
  function olcekle() {
    const dpr = window.devicePixelRatio || 1, kol = $("kolon").clientWidth - 16;
    const k = Math.max(1, Math.floor(kol * dpr / W)), cs0 = Math.min(kol * dpr / W, k + .999), cs = cs0 / k >= 1.15 ? cs0 : k;
    cv.width = W * k; cv.height = HT * k; kpx = k;
    cv.style.width = (W * cs / dpr + 6) + "px"; cv.style.height = (HT * cs / dpr + 6) + "px";
    ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const karis = (a, b, u) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(",") + ")"; };
  const GOK = [[0, "#f2a36a", "#ffd9a0"], [.18, "#6fb6ff", "#cfe9ff"], [.5, "#4a9fe8", "#b4dcff"], [.68, "#e8845a", "#ffc27a"], [.82, "#1c2354", "#3e3e80"], [1, "#f2a36a", "#ffd9a0"]];
  function gokRenk(p) { for (let i = 0; i < GOK.length - 1; i++) if (p >= GOK[i][0] && p <= GOK[i + 1][0]) { const u = (p - GOK[i][0]) / (GOK[i + 1][0] - GOK[i][0]); return [GOK[i][1], GOK[i][2], GOK[i + 1][1], GOK[i + 1][2], u]; } return [GOK[0][1], GOK[0][2], GOK[0][1], GOK[0][2], 0]; }
  const ZEMIN = ["#5ca84a", "#b8b04a", "#b8742a", "#e6eef6"], TEPE = ["#3f8a3a", "#8a9a3a", "#8a4a1a", "#b8c8d8"];
  let zaman = 0;

  function sahneCiz(dt) {
    const s = st(); if (!s || !ctx) return;
    zaman += dt;
    const c = ctx; c.setTransform(kpx, 0, 0, kpx, 0, 0);
    const acc = G.mod === "menu" ? 0 : G.acc, fr = (s.tick % H.TG + acc / H.TIK_MS) / H.TG, ms = H.mevsimNo(s.tick), gece = fr > .8 || fr < .02;
    const [a1, a2, b1, b2, u] = gokRenk(fr);
    const g1 = karis(a1, b1, u), g2 = karis(a2, b2, u);
    for (let i = 0; i < 8; i++) R(c, 0, i * 7, W, 8, mix2(g1, g2, i / 7));
    if (fr > .74 || fr < .08) { c.fillStyle = "#fff6dc"; for (let i = 0; i < 22; i++) c.fillRect((i * 53) % W, (i * 29) % 40, 1, 1); }
    // güneş / ay
    const ang = fr * Math.PI * 2 - Math.PI * .1, gx = 112 + Math.cos(ang + Math.PI) * 100, gy = 56 - Math.abs(Math.sin(ang)) * 46;
    if (fr < .76) { blob(c, gx, gy, 5, 5, "#ffe27a"); blob(c, gx, gy, 3, 3, "#fff6b0"); } else { blob(c, 188, 14, 5, 5, "#f4f0d8"); blob(c, 190, 13, 4, 4, "#2a2e6a"); }
    // tepeler + ağaçlar
    for (let x = 0; x < W; x++) { const h = 10 + Math.round(6 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 1)); R(c, x, 54 - h, 1, h + 3, TEPE[ms]); }
    for (const tx of [10, 36, 188, 206]) { R(c, tx, 47, 2, 8, "#4a2d17"); blob(c, tx + 1, 43, 5, 5, ms === 3 ? "#e6eef6" : ms === 2 ? "#d8801e" : "#2f7a32"); if (ms === 0) { R(c, tx - 2, 42, 1, 1, "#ffb6d0"); R(c, tx + 3, 44, 1, 1, "#ffb6d0"); } }
    // zemin
    R(c, 0, 54, W, 34, ZEMIN[ms]); R(c, 0, 54, W, 1, "rgba(0,0,0,.25)");
    for (let i = 0; i < 40; i++) { const x = (i * 37) % W, y = 58 + (i * 11) % 26; R(c, x, y, 2, 1, ms === 3 ? "#fff" : "rgba(0,0,0,.12)"); }
    if (ms === 0) for (let i = 0; i < 14; i++) R(c, (i * 31 + 7) % W, 74 + (i * 5) % 12, 1, 1, i % 2 ? "#ffd23a" : "#ff9ad0");
    // haber panosu (sol)
    R(c, 12, 56, 2, 22, "#4a2d17"); R(c, 46, 56, 2, 22, "#4a2d17"); R(c, 6, 40, 48, 22, "#7a5232"); R(c, 8, 42, 44, 18, "#2a1d14"); R(c, 6, 40, 48, 1, "#a06b3f"); R(c, 6, 61, 48, 1, "#3a2616");
    const ev = haberler(s);
    if (ev.length) {
      const e = ev[0], aktif = s.tick >= e.start, kal = Math.max(0, Math.round(((e.start - s.tick) * H.TIK_MS - acc) / 1000));
      yazOrt(c, ad(e.gi), 30, 44, e.c >= 1 ? "#ff9a8a" : "#8affb0"); yazOrt(c, t("hb_" + e.tip), 30, 50, "#ffd9a0");
      yazOrt(c, aktif ? t("simdi") : "~" + kal + "S", 30, 55, aktif ? "#ffe27a" : "#9ad0ff");
    } else { yazOrt(c, t("sakin"), 30, 49, "#8a7a5a"); }
    // tezgâh
    R(c, 56, 24, 2, 40, "#4a2d17"); R(c, 166, 24, 2, 40, "#4a2d17");
    for (let i = 0; i < 14; i++) { R(c, 52 + i * 8, 22, 8, 10, i % 2 ? "#f6e2b8" : "#d9473a"); R(c, 52 + i * 8, 32, 8, 2, i % 2 ? "#f6e2b8" : "#d9473a"); R(c, 53 + i * 8, 34, 6, 1, i % 2 ? "#d8c298" : "#a8322a"); }
    R(c, 52, 22, 112, 1, "rgba(255,255,255,.35)");
    // hamster
    const bob = azHareket() ? 0 : Math.round(Math.sin(zaman * 2.2) * .6), hop = G.mutlu > 0 ? -Math.round(Math.abs(Math.sin(G.mutlu * 14)) * 3) : 0;
    hamsterCiz(c, 112, 62 + bob + hop, s);
    // tezgah üstü
    R(c, 50, 64, 124, 4, "#a06b3f"); R(c, 50, 64, 124, 1, "#c88a52"); R(c, 52, 68, 120, 20, "#6a4426"); for (let i = 0; i < 7; i++) R(c, 52 + i * 18, 68, 1, 20, "#4a2d17"); R(c, 52, 76, 120, 1, "#4a2d17");
    for (let gi = 0; gi < H.N; gi++) { const q = s.stok[gi], n = Math.min(4, Math.ceil(q / Math.max(1, H.kapasite(s) / 8))); if (q > 0) for (let k = 0; k < n; k++) ikon(c, gi, 58 + gi * 22 + (k % 2) * 4, 56 - Math.floor(k / 2) * 5 + (k % 2), 1); }
    // rakip hamster (sağ)
    const rk = ev.find(e => e.rakip >= 0);
    if (rk) { const hedef = s.tick >= rk.start ? 176 : 204, rx = azHareket() ? hedef : hedef + Math.round(Math.sin(zaman * 3) * 1); rakipCiz(c, rx, 74, rk, s.tick >= rk.start); }
    // mevsim parçacıkları
    if (!azHareket() && (ms === 2 || ms === 3)) for (let i = 0; i < 16; i++) { const x = ((i * 47 + zaman * (ms === 3 ? 10 : 18)) % W + W) % W, y = ((i * 29 + zaman * (ms === 3 ? 14 : 20) + i * 7) % 88 + 88) % 88; R(c, x, y, 1, 1, ms === 3 ? "#fff" : (i % 2 ? "#e0801e" : "#b8501a")); }
    if (gece) { c.fillStyle = "rgba(10,14,50,.28)"; c.fillRect(0, 0, W, HT); }
    // yüzen sayılar
    for (const a of G.anim) { a.t += dt; const y = a.y - a.t * 18; if (a.t < 1.2) yazOrt(c, a.s, a.x, y, a.k); }
    G.anim = G.anim.filter(a => a.t < 1.2);
    if (G.mutlu > 0) G.mutlu = Math.max(0, G.mutlu - dt); if (G.sarsin > 0) G.sarsin = Math.max(0, G.sarsin - dt);
  }
  const mix2 = (a, b, u) => { const A = a.match(/\d+/g).map(Number), B = b.match(/\d+/g).map(Number); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(",") + ")"; };
  function hamsterCiz(c, cx, y, s) {
    const doluluk = clamp(H.stokTop(s) / H.kapasite(s), 0, 1), puf = Math.round(doluluk * 3), mutlu = G.mutlu > 0, kizgin = G.sarsin > 0;
    const TAN = "#e0a860", TAN2 = "#c88a42", KREM = "#f6e2b8", PEMBE = "#f4a8a8", KOYU = "#1a1020";
    blob(c, cx, y - 4, 12, 11, TAN); blob(c, cx, y - 2, 8, 8, KREM);
    blob(c, cx - 7, y - 24, 3, 3, TAN); blob(c, cx + 7, y - 24, 3, 3, TAN); blob(c, cx - 7, y - 24, 1, 1, PEMBE); blob(c, cx + 7, y - 24, 1, 1, PEMBE);
    blob(c, cx, y - 15, 11, 9, TAN);
    blob(c, cx - 8, y - 11, 3 + puf, 3 + puf, TAN2); blob(c, cx + 8, y - 11, 3 + puf, 3 + puf, TAN2); blob(c, cx - 8, y - 12, 1 + puf, 1 + puf, TAN);
    blob(c, cx, y - 12, 5, 4, KREM);
    const blink = !azHareket() && (zaman % 3.6) > 3.45;
    if (mutlu) { R(c, cx - 6, y - 17, 3, 1, KOYU); R(c, cx - 5, y - 18, 1, 1, KOYU); R(c, cx + 3, y - 17, 3, 1, KOYU); R(c, cx + 4, y - 18, 1, 1, KOYU); }
    else if (blink) { R(c, cx - 6, y - 16, 3, 1, KOYU); R(c, cx + 3, y - 16, 3, 1, KOYU); }
    else { R(c, cx - 6, y - 18, 3, 3, KOYU); R(c, cx + 3, y - 18, 3, 3, KOYU); R(c, cx - 5, y - 18, 1, 1, "#fff"); R(c, cx + 4, y - 18, 1, 1, "#fff"); }
    if (kizgin) { R(c, cx - 7, y - 21, 4, 1, KOYU); R(c, cx + 3, y - 21, 4, 1, KOYU); }
    R(c, cx - 1, y - 13, 3, 2, PEMBE); R(c, cx, y - 11, 1, 1, KOYU); if (mutlu) { R(c, cx - 2, y - 10, 5, 1, KOYU); R(c, cx - 1, y - 9, 3, 1, "#c2475a"); }
    R(c, cx - 11, y - 13, 3, 1, "rgba(0,0,0,.35)"); R(c, cx + 9, y - 13, 3, 1, "rgba(0,0,0,.35)");
    // şapka (çekirdek süsü takılıysa o, yoksa yeşil kasket)
    const TK = G.takili || {};
    if (TK.sapka === "silindir") { R(c, cx - 9, y - 26, 18, 2, "#1c1c24"); R(c, cx - 6, y - 35, 12, 9, "#2a2a34"); R(c, cx - 6, y - 29, 12, 2, "#c0392b"); }
    else if (TK.sapka === "tac") { R(c, cx - 7, y - 27, 14, 4, "#ffd23a"); for (const dx of [-7, -1, 5]) R(c, cx + dx, y - 30, 3, 3, "#ffd23a"); R(c, cx - 1, y - 26, 2, 2, "#d9473a"); }
    else if (TK.sapka === "bere") { blob(c, cx, y - 26, 9, 5, "#3a7bd5"); R(c, cx - 10, y - 25, 20, 3, "#2a5ba5"); R(c, cx - 1, y - 33, 2, 2, "#fff"); }
    else { R(c, cx - 9, y - 25, 18, 3, "#2f8a3a"); R(c, cx - 5, y - 28, 10, 3, "#3fb04a"); R(c, cx - 9, y - 23, 18, 1, "#1f5a26"); R(c, cx - 1, y - 27, 2, 2, "#ffd23a"); }
    if (TK.boyun === "fular") { R(c, cx - 9, y - 6, 18, 3, "#c0392b"); R(c, cx + 4, y - 3, 3, 6, "#c0392b"); R(c, cx - 9, y - 5, 18, 1, "#e8685a"); }
    else if (TK.boyun === "papyon") { R(c, cx - 5, y - 6, 4, 4, "#8e44ad"); R(c, cx + 1, y - 6, 4, 4, "#8e44ad"); R(c, cx - 1, y - 5, 2, 2, "#f1c40f"); }
    if (TK.el === "hesap") { R(c, cx + 9, y - 6, 6, 8, "#4a4a58"); R(c, cx + 10, y - 5, 4, 2, "#9fe8a8"); R(c, cx + 10, y - 2, 1, 1, "#fff"); R(c, cx + 12, y - 2, 1, 1, "#fff"); R(c, cx + 10, y, 1, 1, "#fff"); R(c, cx + 12, y, 1, 1, "#fff"); }
    else if (TK.el === "luppe") { blob(c, cx + 13, y - 6, 3, 3, "#bfe6ff"); R(c, cx + 10, y - 3, 2, 5, "#8a5a2a"); }
    else if (TK.el === "kese") { blob(c, cx + 12, y - 2, 4, 4, "#a06b3f"); R(c, cx + 10, y - 6, 5, 1, "#5a3a18"); R(c, cx + 11, y - 3, 3, 3, "#ffd23a"); }
    // kollar
    blob(c, cx - 10, y + 1, 3, 2, TAN); blob(c, cx + 10, y + 1, 3, 2, TAN);
  }
  function rakipCiz(c, x, y, e, gel) {
    const TON = [["#5a5a6a", "#9a9aae"], ["#e8d8c0", "#fff6e6"], ["#8a5a3a", "#c89a6a"]][e.rakip] || ["#5a5a6a", "#9a9aae"];
    blob(c, x, y - 4, 6, 6, TON[0]); blob(c, x, y - 3, 4, 4, TON[1]); blob(c, x, y - 11, 5, 4, TON[0]); blob(c, x - 4, y - 15, 2, 2, TON[0]); blob(c, x + 4, y - 15, 2, 2, TON[0]);
    R(c, x - 3, y - 12, 2, 2, "#1a1020"); R(c, x + 1, y - 12, 2, 2, "#1a1020"); R(c, x - 1, y - 9, 2, 1, "#f08a9a");
    R(c, x - 5, y - 24, 10, 8, "#fff"); R(c, x - 4, y - 23, 8, 6, "#ffe9c0"); ikon(c, e.gi, x - 4, y - 23, 1); R(c, x - 1, y - 16, 2, 2, "#fff");
    R(c, x - 5, y + 2, 4, 2, "#3a2616"); R(c, x + 1, y + 2, 4, 2, "#3a2616");
  }
  function pop(s, k, x, y) { G.anim.push({ s, k, x: x == null ? 112 : x, y: y == null ? 26 : y, t: 0 }); }

  // ───────────── arayüz: yardımcı çizimler ─────────────
  function ikonCanvas(cvs, gi) { const c = cvs.getContext("2d"); c.clearRect(0, 0, 32, 32); ikon(c, gi, 1, 1, 3); }
  function sparkCiz(cvs, gi) {
    const s = st(), dpr = window.devicePixelRatio || 1, w = cvs.clientWidth, h = cvs.clientHeight; if (!w || !h) return;
    cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr); const c = cvs.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hist = s.hist[gi], ileri = s.up.defter >= 2 && s.mod !== "gunluk" ? 8 : 0, n = hist.length, tot = n + ileri;
    const proj = []; for (let k = 1; k <= ileri; k++) proj.push(H.model(s.seed, gi, s.tick + k));
    const tb = H.MALLAR[gi].taban; let lo = Math.min(tb, ...hist, ...(proj.length ? proj : [tb])) * .95, hi = Math.max(tb, ...hist, ...(proj.length ? proj : [tb])) * 1.05; if (hi - lo < 2) hi = lo + 2;
    const X = i => 4 + i / (tot - 1) * (w - 8), Y = v => h - 4 - (v - lo) / (hi - lo) * (h - 8);
    c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(4, Y(tb)); c.lineTo(w - 4, Y(tb)); c.stroke(); c.setLineDash([]);
    const cur = H.fiyat(s, gi), up = cur >= hist[Math.max(0, n - 2)], col = up ? "#6fdc78" : "#ff7262";
    c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = "round"; c.beginPath(); hist.forEach((v, i) => { i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v)); }); c.stroke();
    if (proj.length) { c.strokeStyle = "#7fc8ff"; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(X(n - 1), Y(hist[n - 1])); proj.forEach((v, k) => c.lineTo(X(n + k), Y(v))); c.stroke(); c.setLineDash([]); }
    c.fillStyle = "#fff"; c.beginPath(); c.arc(X(n - 1), Y(cur), 3, 0, 7); c.fill();
  }

  // ───────────── DOM çizimi ─────────────
  let rozetSay = 0;
  function bilgiCiz() {
    const s = st(); if (!s) return;
    const gun = H.gunden(s.tick) + 1, dolu = H.stokTop(s), kap = H.kapasite(s);
    const daily = s.mod === "gunluk";
    $("bilgi").innerHTML = `<div class="bsat"><span><b>${para(s.para)}</b> <span class="net">${t("net")} ${para(H.net(s))}</span></span><span>🎒 ${dolu}/${kap}</span></div>
      <div class="bsat"><small>${daily ? t("gunlukBas", { n: Math.min(s.tick, H.GUNLUK_TIK), m: H.GUNLUK_TIK }) : t("gun", { n: gun }) + " · " + mevAd(H.mevsimNo(s.tick))}</small><small id="tiksn"></small></div>
      <div class="tikcubuk"><i id="tikc"></i></div>`;
  }
  function tikGuncelle() {
    const e = $("tikc"); if (!e) return; const f = G.mod === "menu" ? 0 : clamp(G.acc / H.TIK_MS, 0, 1);
    e.style.width = (f * 100).toFixed(1) + "%"; const sn = $("tiksn"); if (sn) sn.textContent = t("sonraki", { n: Math.max(0, Math.ceil((H.TIK_MS - G.acc) / 1000)) });
  }
  function sekmeCiz() {
    const s = st(), daily = s && s.mod === "gunluk", el = $("sekmeler");
    if (daily || G.mod === "menu" || G.mod === "ornek") { el.classList.add("gizli"); return; } el.classList.remove("gizli");
    const bekleyen = s ? s.siparis.filter(o => s.stok[o.gi] >= o.adet).length : 0;
    el.innerHTML = [["pazar", "🏪", t("tPazar")], ["siparis", "📦", t("tSiparis")], ["tezgah", "🔧", t("tTezgah")], ["defter", "📒", t("tDefter")]]
      .map(x => `<button type="button" role="tab" data-act="sekme" data-v="${x[0]}" aria-selected="${S.sekme === x[0]}">${x[1]} ${x[2]}${x[0] === "siparis" && bekleyen ? `<span class="rozet">${bekleyen}</span>` : ""}${x[0] === "defter" && G.yeniRozet ? `<span class="rozet">${G.yeniRozet}</span>` : ""}</button>`).join("");
  }
  function mikAdet(s, gi, yon) {
    const p = H.fiyat(s, gi), mk = G.mod === "ornek" ? 10 : S.mik;
    if (yon === "al") { const yer = H.kapasite(s) - H.stokTop(s), pr = Math.floor(s.para / Math.max(1, p)); return mk === 0 ? Math.max(0, Math.min(yer, pr)) : Math.min(mk, Math.max(0, Math.min(yer, pr))); }
    return mk === 0 ? s.stok[gi] : Math.min(mk, s.stok[gi]);
  }
  function haberlerHtml(s) {
    const ev = haberler(s); if (!ev.length) return `<div class="haberler"><div class="haber">📰 ${t("haberYok")}</div></div>`;
    return `<div class="haberler">` + ev.slice(0, 3).map(e => {
      const aktif = s.tick >= e.start, kal = Math.max(0, Math.round(((e.start - s.tick) * H.TIK_MS - G.acc) / 1000)), bit = Math.max(0, Math.round(((e.son - s.tick) * H.TIK_MS - G.acc) / 1000));
      const buyuk = s.up.defter >= 3 && s.mod !== "gunluk" ? ` (${e.c >= 1 ? "+" : ""}${Math.round((e.c - 1) * 100)}%)` : "";
      return `<div class="haber ${e.c >= 1 ? "yuk" : "dus"}"><span>${e.c >= 1 ? "📈" : "📉"} ${haberMetin(e)}${buyuk}</span><span class="n">${aktif ? t("suruyor", { n: bit }) : t("kalan", { n: kal })}</span></div>`;
    }).join("") + `</div>`;
  }
  function malHtml(s, gi) {
    const m = H.MALLAR[gi];
    if (!s.acik[gi]) return `<div class="mal kilit">🔒 ${ad(gi)} — ${t("kilitMetin", { n: m.ac })} <small>(${t("net")} ${para(s.enIyi)})</small></div>`;
    const p = H.fiyat(s, gi), h = s.hist[gi], prev = h[Math.max(0, h.length - 2)], pct = Math.round((p - prev) / prev * 100), oran = p / m.taban;
    const etk = oran <= .92 ? `<span class="etiket ucuz">${t("ucuz")}</span>` : oran >= 1.1 ? `<span class="etiket pahali">${t("pahali")}</span>` : "";
    const olay = haberler(s).find(e => e.gi === gi), oe = olay ? `<span class="etiket olay">${s.tick >= olay.start ? "⚡" : "📢"}</span>` : "";
    let tah = ""; if (s.up.defter >= 1 && s.mod !== "gunluk") { const d = H.model(s.seed, gi, s.tick + 1) - H.model(s.seed, gi, s.tick); tah = ` <span class="${d > 0 ? "up" : "dn"}" title="${t("tahmin")}">${d > 0 ? "↗" : "↘"}</span>`; }
    const alN = mikAdet(s, gi, "al"), satN = mikAdet(s, gi, "sat"), ort = H.ortMaliyet(s, gi);
    return `<div class="mal" data-g="${gi}"><canvas class="ik" width="32" height="32" data-ik="${gi}"></canvas>
      <div class="ad"><b>${ad(gi)}</b>${etk}${oe}<small>${s.stok[gi] ? "x" + s.stok[gi] + " · " + t("ort") + " " + Math.round(ort) : t("stokYok")}</small></div>
      <div class="fy"><b>${p}</b><small class="${pct > 0 ? "up" : pct < 0 ? "dn" : "eq"}">${pct > 0 ? "▲" : pct < 0 ? "▼" : "•"} ${Math.abs(pct)}%${tah}</small></div>
      <canvas class="sp" data-sp="${gi}"></canvas>
      <div class="bt"><button type="button" class="btn al" data-act="al" data-g="${gi}" ${alN < 1 ? "disabled" : ""}>${t("al")}<small>${alN}</small></button><button type="button" class="btn sat" data-act="sat" data-g="${gi}" ${satN < 1 ? "disabled" : ""}>${t("sat")}<small>${satN}</small></button></div></div>`;
  }
  function pazarHtml(s) {
    const daily = s.mod === "gunluk";
    const chips = `<div class="chips"><span>${t("miktar")}</span>` + [[1, "1"], [5, "5"], [10, "10"], [0, t("hepsi")]].map(x => `<button type="button" data-act="mik" data-v="${x[0]}" aria-pressed="${S.mik === x[0]}">${x[1]}</button>`).join("") +
      (daily ? `<span class="sag"></span>` + [1, 2, 4].map(x => `<button type="button" data-act="hiz" data-v="${x}" aria-pressed="${G.hiz === x}">×${x}</button>`).join("") : "") + `</div>`;
    return haberlerHtml(s) + chips + H.MALLAR.map((_, gi) => malHtml(s, gi)).join("");
  }
  function siparisHtml(s) {
    const un = H.unvan(s.istat.maxNet), sonraki = H.UNVAN[un + 1];
    let h = `<div class="kart"><div class="gov"><b>🏅 ${t("unvan" + un)}</b><small>${t("itibar")}: ${s.itibar} · ${sonraki ? t("sonrakiUnvan", { n: para(sonraki) }) : t("enUst")}</small></div></div><p class="not">${t("siparisNot")}</p>`;
    const g = H.gunden(s.tick);
    h += s.siparis.length ? s.siparis.map(o => {
      const var_ = s.stok[o.gi] >= o.adet, kal = o.son - g;
      return `<div class="kart"><canvas width="32" height="32" data-ik="${o.gi}"></canvas><div class="gov"><b>${o.adet} × ${ad(o.gi)}</b><small>${para(o.fiyat)}/${t("adet")} = ${para(o.adet * o.fiyat)} · ${kal <= 0 ? t("bugunBiter") : kal === 1 ? t("gunKaldi1") : t("gunKaldi", { n: kal })}</small><small class="${var_ ? "ok" : ""}">${t("elinde")}: ${s.stok[o.gi]}/${o.adet} · ${t("piyasa")}: ${H.fiyat(s, o.gi)}</small></div>
        <button type="button" class="btn sat" data-act="teslim" data-id="${o.id}" ${var_ ? "" : "disabled"}>${t("teslim")}</button></div>`;
    }).join("") : `<p class="not">${t("siparisYok")}</p>`;
    return h;
  }
  const pips = (n, m) => `<span class="pips"><b>${"■".repeat(n)}</b>${"□".repeat(m - n)}</span>`;
  function tasInit(s) {
    G.tas = [];
    for (let i = 0; i < s.up.yardimci; i++) {
      const e = s.emirler[i];
      if (e) G.tas.push({ gi: e.gi, alt: e.alt, ust: e.ust, adet: e.adet, kayitli: true });
      else { const used = G.tas.map(x => x.gi), gi = s.acik.findIndex((a, k) => a && !used.includes(k) && !s.emirler.some(x => x.gi === k)), g = gi < 0 ? 0 : gi, m = H.MALLAR[g].taban; G.tas.push({ gi: g, alt: Math.max(1, Math.round(m * .9)), ust: Math.round(m * 1.15) + 1, adet: Math.max(2, Math.floor(H.kapasite(s) / 3)), kayitli: false }); }
    }
  }
  function tezgahHtml(s) {
    const A = [["depo", "🎒", t("upDepo"), s.up.depo + 1 > 10 ? "" : t("upDepoD", { a: H.kapasite(s), b: H.kapasite(s) + 12 })], ["tezgah", "🏪", t("upTezgah"), t("upTezgahD", { a: Math.round(H.komisyon(s) * 100), b: Math.max(2, Math.round((H.komisyon(s) - .008) * 100)) })],
      ["defter", "📒", t("upDefter"), t("upDefterD" + Math.min(2, s.up.defter))], ["yardimci", "🐹", t("upYardimci"), t("upYardimciD", { p: Math.round(H.CIRAK_PAY * 100) })]];
    let h = `<h3 class="bas">${t("gelistir")}</h3>` + A.map(a => {
      const k = a[0], u = H.UP[k], n = s.up[k], tam = n >= u.max, m = tam ? 0 : u.maliyet(n);
      return `<div class="kart"><div style="font-size:26px">${a[1]}</div><div class="gov"><b>${a[2]}</b> ${pips(n, u.max)}<small>${tam ? t("azami") : a[3]}</small></div><button type="button" class="btn ${s.para >= m ? "sat" : ""}" data-act="yuksel" data-k="${k}" ${tam || s.para < m ? "disabled" : ""}>${tam ? "✓" : para(m)}</button></div>`;
    }).join("");
    h += `<h3 class="bas">🐹 ${t("cirakBas")}</h3>`;
    if (!s.up.yardimci) return h + `<p class="not">${t("cirakYok")}</p>`;
    if (!G.tas || G.tas.length !== s.up.yardimci) tasInit(s);
    h += `<p class="not">${t("cirakNot", { p: Math.round(H.CIRAK_PAY * 100) })}</p>`;
    G.tas.forEach((x, i) => {
      const e = s.emirler[i], m = H.MALLAR[x.gi], adim = Math.max(1, Math.round(m.taban * .03)), acikM = s.acik.map((a, k) => a ? k : -1).filter(k => k >= 0);
      const dur = e ? (e.mod === "al" ? t("durAl") : t("durSat", { n: e.tut })) : t("durBos");
      h += `<div class="kart emir"><div class="gov"><b>🐹 ${t("cirak")} ${i + 1}</b><small>${dur} · ${t("piyasa")}: ${H.fiyat(s, x.gi)}</small></div><button type="button" class="btn ${x.alt < x.ust ? "al" : ""}" data-act="emirkur" data-i="${i}">${e ? t("guncelle") : t("kur")}</button>
        <div class="malsec">${acikM.map(k => `<button type="button" data-act="emirmal" data-i="${i}" data-g="${k}" aria-pressed="${x.gi === k}">${ad(k)}</button>`).join("")}</div>
        <div class="ayar"><span>${t("alAlt")}</span><span class="st"><button type="button" data-act="step" data-i="${i}" data-f="alt" data-d="-${adim}">−</button><b>${x.alt}</b><button type="button" data-act="step" data-i="${i}" data-f="alt" data-d="${adim}">+</button></span></div>
        <div class="ayar"><span>${t("satUst")}</span><span class="st"><button type="button" data-act="step" data-i="${i}" data-f="ust" data-d="-${adim}">−</button><b>${x.ust}</b><button type="button" data-act="step" data-i="${i}" data-f="ust" data-d="${adim}">+</button></span></div>
        <div class="ayar"><span>${t("emirAdet")}</span><span class="st"><button type="button" data-act="step" data-i="${i}" data-f="adet" data-d="-1">−</button><b>${x.adet}</b><button type="button" data-act="step" data-i="${i}" data-f="adet" data-d="1">+</button></span></div>
        ${e ? `<button type="button" class="btn" style="grid-column:1/-1" data-act="emirsil" data-i="${i}">${t("emirSil")}</button>` : ""}</div>`;
    });
    return h;
  }
  function defterHtml(s) {
    const sd = seriBilgi();
    let h = `<div class="kart"><div class="gov"><b>🔥 ${t("seri")}: ${sd.sayi}</b><small>${t("enUzun")}: ${sd.en} · ${sd.yapildi ? t("bugunTamam") : t("bugunBekliyor")}</small></div></div>
      <div class="kart"><div class="gov"><b>🏆 ${t("rekorlar")}</b><small>${t("enIyiNet")}: ${para(Math.max(S.rek.net, s.istat.maxNet))} · ${t("enIyiGunluk")}: ${para(S.rek.gunluk)}</small><small>${t("istatYaz", { a: s.istat.alim, b: s.istat.satim, c: s.istat.teslim })}</small></div></div>
      <h3 class="bas">🏅 ${t("rozetBas")}</h3><div class="ck-gir" id="ck-defter-gir"></div>`;
    h += `<h3 class="bas">📈 ${t("nasilOku")}</h3><ul class="not" style="list-style:none;padding:0">${[1, 2, 3, 4].map(i => `<li>• ${t("ipucuL" + i)}</li>`).join("")}</ul>`;
    h += `<h3 class="bas">🗒️ ${t("gunRaporu")}</h3>` + (s.rapor.length ? s.rapor.map(r => `<div class="rapor"><span>${t("gun", { n: r.gun })}</span><span class="${r.fark >= 0 ? "up" : "dn"}">${r.fark >= 0 ? "+" : ""}${sayiYaz(r.fark)}${r.ucret ? " · −" + r.ucret : ""}</span></div>`).join("") : `<p class="not">${t("raporYok")}</p>`);
    return h;
  }
  function govdeCiz() {
    const s = st(), g = $("govde"); if (!s) return;
    const top = g.scrollTop, daily = s.mod === "gunluk", sek = daily || G.mod === "ornek" ? "pazar" : S.sekme;
    g.innerHTML = sek === "pazar" ? pazarHtml(s) : sek === "siparis" ? siparisHtml(s) : sek === "tezgah" ? tezgahHtml(s) : defterHtml(s);
    g.querySelectorAll("canvas[data-ik]").forEach(c => ikonCanvas(c, +c.dataset.ik)); g.querySelectorAll("canvas[data-sp]").forEach(c => sparkCiz(c, +c.dataset.sp));
    g.scrollTop = top;
  }
  function ciz() { bilgiCiz(); sekmeCiz(); govdeCiz(); tikGuncelle(); $("b-ana-ad").textContent = t("ana"); $("ust-baslik").textContent = t("baslik"); $("b-dur").title = $("b-dur").ariaLabel = t("duraklat"); $("b-ana").title = t("ana"); document.documentElement.lang = dil(); document.documentElement.dir = dil() === "ar" ? "rtl" : "ltr"; document.title = t("ad"); document.body.classList.toggle("az", azHareket());
    if (S.sekme === "defter" && G.mod !== "menu" && G.mod !== "ornek") { const e = document.getElementById("ck-defter-gir"); if (e && window.HBCekim) HBCekim.dugmeleriDoldur(e); }
  }

  // ───────────── ipucu / panel ─────────────
  let ipT = null;
  function ipucu(s, sn) { const e = $("ipucu"); e.textContent = s; e.classList.remove("gizli"); clearTimeout(ipT); ipT = setTimeout(() => e.classList.add("gizli"), (sn || 4) * 1000); }
  function panel(html) { G.panel = true; G.donuk = true; $("katman").innerHTML = `<div class="panel">${html}</div>`; $("katman").classList.remove("gizli"); muzikAyarla(); }
  function panelKapat() { G.panel = null; $("katman").classList.add("gizli"); $("katman").innerHTML = ""; G.donuk = G.mod === "menu"; G.son = Date.now(); muzikAyarla(); }
  const btn = (act, txt, cls, extra) => `<button type="button" class="dugme ${cls || ""}" data-act="${act}" ${extra || ""}>${txt}</button>`;

  const seriBilgi = () => { try { const s = Cekicilik.seri(); return { sayi: s.uzunluk, en: s.enUzun, yapildi: !!Cekicilik.gunlukSonuc() }; } catch (e) { return { sayi: 0, en: 0, yapildi: false }; } };
  const ckDoldur = () => { const e = $("ck-menu-gir"); if (e && window.HBCekim) HBCekim.dugmeleriDoldur(e); };
  function menuPaneli() {
    G.mod = G.mod === "menu" ? "menu" : G.mod;
    const sd = seriBilgi(), gk = S.gun[bugun()], hasPazar = !!(S.pazar && G.st);
    panel(`<h1>${t("baslik")}</h1><p>${t("altyazi")}</p>
      ${btn("pazarAc", `🏪 ${hasPazar ? t("devamPazar") : t("baslaPazar")}`)}
      ${btn("gunlukAc", `📅 ${t("gunlukPazar")}<small>${gk ? " ★".repeat(gk.yildiz || 0) + " " + para(gk.skor) : ""}</small>`, "ikinci")}
      <div class="seri">🔥 ${t("seri")}: ${sd.sayi} ${sd.yapildi ? "✓" : sd.sayi ? "· " + t("bugunBekliyor") : ""}</div>
      <div class="ck-gir" id="ck-menu-gir"></div>
      <div class="ikili">${btn("nasil", "❔ " + t("nasil"), "ikinci")}${btn("ornekAc", "👆 " + t("ornekBas"), "ikinci")}</div>
      <div class="ikili">${btn("dilAc", "🌐 " + DIL_ADLARI[dil()], "ikinci")}${btn("ayarlar", "⚙️ " + t("ayarlar"), "ikinci")}</div>
      <p class="kucuk">${t("enIyiNet")}: ${para(Math.max(S.rek.net, G.st ? G.st.istat.maxNet : 0))}</p>`);
    ckDoldur();
  }
  function nasilPaneli(geri) { if (window.HBOgren) HBOgren.rehber(geri || "kapat"); }
  function dilPaneli() {
    panel(`<h2>🌐 ${t("dil")}</h2><div class="dil-liste">` + Object.keys(DIL_ADLARI).map(k => `<button type="button" class="dugme ikinci${k === dil() ? " secili" : ""}" data-act="dilSec" data-k="${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}" aria-pressed="${k === dil()}">${DIL_ADLARI[k]}</button>`).join("") + `</div>${btn("dilGeri", t("tamam"))}`);
  }
  function ayarPaneli() {
    const azA = { oto: t("otomatik"), ac: t("acik"), kapali: t("kapali") }[S.az];
    panel(`<h2>${t("ayarlar")}</h2>
      <div class="satir"><span>${t("ses")}</span>${btn("ayarSes", S.ses ? t("acik") : t("kapali"), "ikinci")}</div>
      <div class="satir"><span>${t("muzik")}</span>${btn("ayarMuz", S.muz ? t("acik") : t("kapali"), "ikinci")}</div>
      <div class="satir"><span>${t("azHareket")}</span>${btn("ayarAz", azA, "ikinci")}</div>
      <div class="satir"><span>${t("dil")}</span>${btn("dilAc2", DIL_ADLARI[dil()], "ikinci")}</div>
      <div class="satir"><span>${t("erisim")}</span>${btn("erisimAc", "♿", "ikinci")}</div>
      <div class="satir"><span>${t("pazariSifirla")}</span>${btn("sifirla", G.sifirOnay ? t("eminMisin") : t("sifirla"), "ikinci")}</div>
      ${btn("ayarGeri", t("tamam"))}`);
  }
  function duraklatPaneli() {
    const g = G.mod === "gunluk";
    panel(`<h2>${t("duraklatildi")}</h2><p>${t("duraklatNot")}</p>${btn("devam", "▶ " + t("devam"))}${g ? btn("yeniden", "↺ " + t("yeniden"), "ikinci") : ""}<div class="ck-gir" id="ck-menu-gir"></div><div class="ikili">${btn("nasil2", "❔ " + t("nasil"), "ikinci")}${btn("ayarlar2", "⚙️ " + t("ayarlar"), "ikinci")}</div>${btn("menuye", "🏠 " + t(g ? "menu" : "dukkanKapat"), "ikinci")}`);
    ckDoldur();
  }

  // ───────────── oyun akışı ─────────────
  const seedYeni = () => (Date.now() ^ Math.floor(Math.random() * 2147483647)) | 0;
  function pazarYukle() {
    if (G.st && G.st.mod === "pazar") return;
    let s = null; if (S.pazar) s = H.temizle(S.pazar);
    if (!s) { s = H.yeni(seedYeni(), "pazar", S.ist); S.pazar = null; S.pazarT = Date.now(); S.acc = 0; }
    s.istat = S.ist; G.st = s;
  }
  function pazarAc() {
    pazarYukle(); const s = G.st, simdi = Date.now(); let ms = S.acc + Math.max(0, simdi - (S.pazarT || simdi)); S.acc = 0;
    G.mod = "pazar"; G.hiz = 1; G.tarih = bugun();
    const n = Math.floor(ms / H.TIK_MS);
    if (n >= 1) {
      const eski = { para: s.para, net: H.net(s) }, r = H.cevrimdisi(s, ms); G.acc = r.kesildi ? 0 : ms - n * H.TIK_MS;
      kaydet(); panelKapat(); ciz(); if (n >= 3) { G.donuk = true; offlinePaneli(r, eski); } else { G.donuk = false; }
    } else { G.acc = ms; panelKapat(); ciz(); }
    G.son = Date.now(); kontrolRozet();
    if (S.ogr < 1) { S.ogr = 1; ipucu(t("ogr1"), 7); } kaydet(); muzikAyarla();
  }
  function offlinePaneli(r, eski) {
    const sure = r.sn >= 3600 ? Math.floor(r.sn / 3600) + " " + t("sa") + " " + Math.floor(r.sn % 3600 / 60) + " " + t("dk") : Math.max(1, Math.floor(r.sn / 60)) + " " + t("dk");
    const olay = r.olay.length ? `<li>📰 ${[...new Set(r.olay.map(e => haberMetin(e)))].join(" · ")}</li>` : "";
    const cirak = G.st.up.yardimci > 0;
    panel(`<h2>🌙 ${t("gecedeNe")}</h2><p>${t("yoktun", { s: sure })}${r.kesildi ? " " + t("sinir") : ""}</p><ul>
      <li>${cirak ? t("cirakIs", { n: r.emir }) : t("cirakYokOff")}</li>
      <li>${t("kar")}: <b>${r.kar >= 0 ? "+" : ""}${sayiYaz(r.kar)}</b>${r.ucret ? " · " + t("ucret") + ": −" + r.ucret : ""}</li>
      <li>${t("net")}: ${para(r.net0)} → <b>${para(r.net1)}</b></li>${olay}</ul>${btn("kapat", t("tamam"))}`);
  }
  function gunlukAc(tarih) {
    if (G.mod === "pazar") kaydet();
    G.tarih = typeof tarih === "string" && /^\d{4}-\d{2}-\d{2}$/.test(tarih) ? tarih : bugun(); const seed = H.gunTohum(G.tarih);
    G.gl = H.yeni(seed, "gunluk", S.ist); G.mod = "gunluk"; G.acc = 0; G.hiz = 1; G.tas = null;
    panelKapat(); G.donuk = false; ciz(); G.son = Date.now();
    ipucu(t("ogrGunluk"), 6); muzikAyarla();
  }
  window.__gunlukAc = gunlukAc;
  function menuyeDon() {
    if (G.mod === "pazar") { kaydet(); } G.mod = "menu"; G.acc = 0; G.hiz = 1; panelKapat(); G.donuk = true; ciz(); menuPaneli(); muzikAyarla();
  }

  function kontrolRozet() {   // rozetler çekirdekte (cekim.js); oyun durumu değiştikçe koşullar yeniden denetlenir
    const s = stGetir(); if (!s || G.mod === "ornek") return;
    S.rek.net = Math.max(S.rek.net, s.istat.maxNet);
    if (window.HBCekim) HBCekim.yenile();
  }
  function tikLog(s, log) {
    for (const x of log) {
      if (x.k === "ac") { SFX.ac(); if (G.mod === "pazar" && window.HBCekim) HBCekim.mekanik("cesit"); ipucu("🔓 " + t("acildi", { m: ad(x.gi) }), 5); pop("+", "#ffe27a", 112, 30); }
      else if (x.k === "gunSonu") { SFX.gun(); if (G.mod === "pazar" && window.HBCekim) HBCekim.gunBitti(x); if (G.mod === "pazar") ipucu(t("gunBitti", { n: x.gun, f: (x.fark >= 0 ? "+" : "") + sayiYaz(x.fark) }), 4); }
      else if (x.k === "emirAl") pop("+" + x.n, "#8ff09a", 150, 30);
      else if (x.k === "emirSat") { pop("+" + sayiYaz(x.kar), "#ffe27a", 150, 30); G.mutlu = .5; }
    }
    // yeni ilan edilen haber
    const yeniIlan = haberler(s).filter(e => e.ilan === s.tick);
    if (yeniIlan.length) { if (G.mod === "pazar" && window.HBCekim) HBCekim.mekanik("haber"); SFX.haber(); ipucu("📰 " + haberMetin(yeniIlan[0]), 5); }
  }
  function tikYap() {
    const s = stGetir(), log = H.adim(s); SFX.tik();
    tikLog(s, log);
    if (G.mod === "gunluk" && s.bitti) { gunlukBitti(); return; }
    kontrolRozet(); if (G.mod === "pazar") kaydet(); ciz(); if (window.HBOgren) HBOgren.tara(); if (window.HBCekim && G.mod === "pazar") HBCekim.mekanik("dalga");
  }
  function gunlukBitti() {
    const s = G.gl, skor = H.net(s), usta = H.gunlukUsta(s.seed), y = H.gunlukYildiz(skor, usta), tarih = G.tarih || bugun();
    const onceki = S.gun[tarih], ilk = !onceki;
    if (!onceki || skor > onceki.skor) S.gun[tarih] = { skor, yildiz: Math.max(y, onceki ? onceki.yildiz : 0) };
    const eskiRek = S.rek.gunluk, yenirek = skor > eskiRek; S.rek.gunluk = Math.max(S.rek.gunluk, skor);
    const seriOnce = seriBilgi().sayi;
    if (ilk) { S.gunlukSay++; } if (y === 3 && (!onceki || onceki.yildiz < 3)) S.yildiz3++;
    const dts = Object.keys(S.gun).sort(); while (dts.length > 40) delete S.gun[dts.shift()];
    kaydet();
    if (window.HBCekim) HBCekim.gunlukBitti(tarih, y);   // tek seri sayacı çekirdekte: günün pazarı da orada sayılır
    kontrolRozet(); y >= 1 ? SFX.zafer() : SFX.hata(); G.mutlu = 1.2;
    G.donuk = true;
    panel(`<h2>${t("gunSonu")}</h2><div class="buyuk">${"★".repeat(y)}<span class="bos">${"★".repeat(3 - y)}</span></div>
      <div class="sonuc">${t("skor")}: <b>${para(skor)}</b>${yenirek ? " 🎉 " + t("yeniRekor") : ""}<br>${t("ustaSkor")}: ${para(usta)}<br>${t("kazanc")}: ${skor - 200 >= 0 ? "+" : ""}${sayiYaz(skor - 200)}</div>
      <div class="seri">🔥 ${t("seri")}: ${seriBilgi().sayi}${seriBilgi().sayi > seriOnce ? " ↑" : ""}</div>
      ${btn("gunlukTekrar", "↺ " + t("tekrarDene"))}${btn("menuye", "🏠 " + t("menu"), "ikinci")}`);
  }

  // ───────────── eylemler ─────────────
  function islemYap(gi, yon) {
    const s = stGetir(); if (!s || G.donuk) return;
    const adet = mikAdet(s, gi, yon);
    if (adet < 1) { SFX.hata(); G.sarsin = .4; return; }
    const r = yon === "al" ? H.al(s, gi, adet) : H.sat(s, gi, adet);
    if (!r.ok) { SFX.hata(); G.sarsin = .4; ipucu(t("hata_" + r.hata), 2.5); return; }
    if (yon === "al") { SFX.al(); if (window.HBCekim && G.mod === "pazar") { HBCekim.mekanik("alsat"); if (r.adet >= 5) HBCekim.mekanik("baski"); } pop("-" + sayiYaz(r.tutar), "#ff9a8a", 100, 30); if (S.ogr === 1) { S.ogr = 2; ipucu(t("ogr2"), 7); } }
    else { SFX.sat(); if (window.HBCekim && G.mod === "pazar") HBCekim.mekanik("komisyon"); G.mutlu = .6; pop("+" + sayiYaz(r.gelir), "#8ff09a", 124, 30); if (r.kar > 0 && S.ogr === 2) { S.ogr = 3; ipucu(t("ogr3"), 7); } if (r.kar <= 0 && S.ogr === 2) ipucu(t("zarar"), 5); }
    kontrolRozet(); if (G.mod === "pazar") kaydet(); ciz();
  }
  function tikla(e) {
    const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
    audio(); if (ac && ac.state === "suspended") ac.resume();
    const a = b.dataset.act, s = stGetir();
    switch (a) {
      case "al": case "sat": return islemYap(+b.dataset.g, a);
      case "mik": S.mik = +b.dataset.v; kaydet(); return govdeCiz();
      case "hiz": G.hiz = +b.dataset.v; return govdeCiz();
      case "sekme": S.sekme = b.dataset.v; if (S.sekme === "defter") G.yeniRozet = 0; kaydet(); return ciz();
      case "yuksel": { const r = H.yukselt(s, b.dataset.k); if (r.ok) { SFX.yuksel(); G.mutlu = .8; G.tas = null; if (b.dataset.k === "yardimci" && window.HBCekim) HBCekim.mekanik("cirak"); kontrolRozet(); kaydet(); ciz(); } else SFX.hata(); return; }
      case "teslim": { const r = H.teslim(s, +b.dataset.id); if (r.ok) { SFX.sat(); G.mutlu = .8; if (window.HBCekim) HBCekim.mekanik("siparis"); pop("+" + sayiYaz(r.tutar), "#ffe27a", 112, 30); kontrolRozet(); kaydet(); ciz(); } else SFX.hata(); return; }
      case "emirmal": { const x = G.tas[+b.dataset.i]; x.gi = +b.dataset.g; const m = H.MALLAR[x.gi]; x.alt = Math.max(1, Math.round(m.taban * .9)); x.ust = Math.round(m.taban * 1.15) + 1; return govdeCiz(); }
      case "step": { const x = G.tas[+b.dataset.i], f = b.dataset.f; x[f] = Math.max(f === "adet" ? 1 : 1, x[f] + +b.dataset.d); if (x.ust <= x.alt) { if (f === "alt") x.ust = x.alt + 1; else x.alt = Math.max(1, x.ust - 1); } return govdeCiz(); }
      case "emirkur": {
        const i = +b.dataset.i, x = G.tas[i], eski = s.emirler[i]; if (eski && eski.gi !== x.gi) s.emirler.splice(i, 1);
        const r = H.emirKur(s, { gi: x.gi, alt: x.alt, ust: x.ust, adet: x.adet }); if (r.ok) { SFX.yuksel(); ipucu(t("emirTamam"), 3); } else { SFX.hata(); ipucu(t("hata_" + r.hata), 3); }
        G.tas = null; kaydet(); return ciz();
      }
      case "emirsil": { const x = G.tas[+b.dataset.i]; if (s.emirler[+b.dataset.i]) H.emirSil(s, s.emirler[+b.dataset.i].gi); G.tas = null; kaydet(); return ciz(); }
    }
  }
  function panelTikla(e) {
    const b = e.target.closest("[data-act]"); if (!b) return; audio(); const a = b.dataset.act;
    switch (a) {
      case "pazarAc": return pazarAc();
      case "gunlukAc": case "gunlukTekrar": return gunlukAc();
      case "nasil": return nasilPaneli(G.mod === "menu" ? "menuGeri" : "duraklatGeri");
      case "nasil2": return nasilPaneli("duraklatGeri");
      case "menuGeri": return menuPaneli();
      case "duraklatGeri": return duraklatPaneli();
      case "ayarlar": G.ayarDon = "menu"; return ayarPaneli();
      case "ayarlar2": G.ayarDon = "dur"; return ayarPaneli();
      case "ayarGeri": G.sifirOnay = false; kaydet(); return G.ayarDon === "dur" ? duraklatPaneli() : menuPaneli();
      case "ayarSes": S.ses = !S.ses; kaydet(); return ayarPaneli();
      case "ayarMuz": S.muz = !S.muz; kaydet(); return ayarPaneli();
      case "ayarAz": S.az = S.az === "oto" ? "ac" : S.az === "ac" ? "kapali" : "oto"; kaydet(); ciz(); return ayarPaneli();
      case "dilAc": G.dilDon = "menu"; return dilPaneli();
      case "dilAc2": G.dilDon = "ayar"; return dilPaneli();
      case "dilSec": dilSec(b.dataset.k); ciz(); return dilPaneli();
      case "dilGeri": return G.dilDon === "ayar" ? ayarPaneli() : G.mod === "menu" ? menuPaneli() : duraklatPaneli();
      case "erisimAc": if ((typeof Cekicilik!=="undefined"?Cekicilik:null)) Cekicilik.ac("ayarlar"); return;
      case "ornekAc": if (window.HBOgren) HBOgren.ornek(); return;
      case "sifirla": if (!G.sifirOnay) { G.sifirOnay = true; return ayarPaneli(); } G.sifirOnay = false; G.st = null; S.pazar = null; S.pazarT = 0; S.acc = 0; kaydet(); ciz(); return ayarPaneli();
      case "kapat": panelKapat(); return;
      case "devam": panelKapat(); G.son = Date.now(); return;
      case "yeniden": gunlukAc(); return;
      case "menuye": return menuyeDon();
    }
  }
  function duraklat() {
    if (G.panel) { if (G.mod === "menu") return; return; }
    if (G.mod === "menu") { G.ayarDon = "menu"; return ayarPaneli(); }
    duraklatPaneli();
  }

  // ───────────── döngü ─────────────
  let son = performance.now(), sonTik = 0;
  function dongu(ts) {
    const dt = Math.min(.1, (ts - son) / 1000 || 0); son = ts;
    const simdi = Date.now(); let ham = simdi - G.son; G.son = simdi;
    if (ham < 0) ham = 0;
    if (window.HBCekim && HBCekim.acikMi()) ham = 0;   // çekirdek penceresi (kart, harita…) açıkken zaman durur
    if (!G.donuk && (G.mod === "pazar" || G.mod === "gunluk")) {
      if (ham > 2500) {   // uzakta kalındı (arka plan / uyku)
        if (G.mod === "pazar") { const s = G.st, eski = { para: s.para, net: H.net(s) }, ms = G.acc + ham, n = Math.floor(ms / H.TIK_MS), r = H.cevrimdisi(s, ms); G.acc = r.kesildi ? 0 : ms - n * H.TIK_MS; kaydet(); ciz(); if (n >= 3) offlinePaneli(r, eski); }
        ham = 0;
      }
      G.acc += ham * (G.mod === "gunluk" ? G.hiz : 1);
      let guard = 0; while (G.acc >= H.TIK_MS && guard++ < 50 && !G.donuk) { G.acc -= H.TIK_MS; tikYap(); }
      if (G.mod === "pazar" && ts - sonTik > 8000) { sonTik = ts; kaydet(); }
    }
    sahneCiz(dt); tikGuncelle();
    requestAnimationFrame(dongu);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) kaydet(); });
  addEventListener("pagehide", kaydet);
  addEventListener("keydown", e => { if (window.HBCekim && HBCekim.acikMi()) return; if (G.mod === "ornek") return; if (e.key === "p" || e.key === "P" || e.key === "Escape") { if (G.panel && G.mod !== "menu") { panelKapat(); G.son = Date.now(); } else if (!G.panel) duraklat(); } });
  $("govde").addEventListener("click", tikla); $("sekmeler").addEventListener("click", tikla); $("katman").addEventListener("click", panelTikla);
  $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
  addEventListener("resize", () => { olcekle(); ciz(); });
  addEventListener("orientationchange", () => setTimeout(() => { olcekle(); ciz(); }, 200));

  // ───────────── açılış ─────────────
  G.demo = H.yeni(20260101, "pazar"); G.demo.siparis = [];
  if (S.pazar) { const s = H.temizle(S.pazar); if (s) { s.istat = S.ist; G.st = s; } }
  window.__hb = { G, S: () => S, H, t, ciz, tikYap, islemYap, pazarAc, gunlukAc, menuPaneli, menuyeDon, kaydet, nasilPaneli, ayarPaneli, duraklatPaneli, offlinePaneli, gunlukBitti, panelKapat, kontrolRozet, stGetir };
  const A = { S: () => S, G, H, t, dil, DIL_ADLARI, dilSec, kaydet, SFX, ikon, rakipCiz, hamsterCiz, R, blob, pazarAc, gunlukAc, ciz, panel, panelKapat, btn, ipucu, menuPaneli, menuyeDon, duraklatPaneli, azHareket, para, sayiYaz, ad, stGetir, seriBilgi, bugun, tikLog, mikAdet, $, W, HT };
  if (window.HBCekim) HBCekim.kur(A);
  if (window.HBOgren) HBOgren.kur(A);
  window.__hb.A = A;
  olcekle(); ciz(); menuPaneli(); G.donuk = true; muzikAyarla(); requestAnimationFrame(dongu);
  if (window.HBOgren) HBOgren.ilkAcilis();
})();
