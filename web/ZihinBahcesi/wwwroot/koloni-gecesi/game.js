"use strict";
// Koloni Gecesi · arayüz, çizim ve ses. Oyun mantığı mantik.js'te (saf fonksiyonlar); burada yalnızca kayıt, ekran ve girdi var.
(() => {
  const $ = id => document.getElementById(id);
  const K = KOLONI, KEY = "koloni-gecesi-v1";
  const W = 224, H = 176, NODES = K.NODES, EDGES = K.EDGES, HOME = K.HOME;
  const clamp = K.clamp, TIK = 820;

  // ---------- kayıt ----------
  const ROZET = [
    { id: "ilk", ok: s => s.stat.hayatta >= 1 }, { id: "mukemmel", ok: s => s.stat.ucYildiz >= 1 }, { id: "on", ok: s => s.stat.enGece >= 10 },
    { id: "yirmibes", ok: s => s.stat.enGece >= 25 }, { id: "kalabalik", ok: s => s.stat.enBuyuk >= 8 }, { id: "diplomat", ok: s => s.stat.ikna >= 1 },
    { id: "avci", ok: s => s.stat.ayi >= 1 }, { id: "seller", ok: s => s.stat.sel >= 1 }, { id: "gazi", ok: s => s.stat.gazi >= 1 },
    { id: "gun3", ok: s => s.seri.en >= 3 }, { id: "gun7", ok: s => s.seri.en >= 7 }, { id: "anilar", ok: s => s.anilar.length >= 5 }, { id: "kul", ok: s => s.stat.yeniYuva >= 1 }
  ];
  const STAT = ["hayatta", "ucYildiz", "enGece", "enBuyuk", "ikna", "ayi", "sel", "gazi", "yeniYuva"];
  function bos() {
    const stat = {}; STAT.forEach(k => { stat[k] = 0; });
    return { kol: null, gece: null, anilar: [], rozet: {}, stat, seri: { son: "", n: 0, en: 0 }, gunluk: { tarih: "", en: 0, kol: null, spec: null }, ses: true, muz: true, dil: null, az: null, ogr: {} };
  }
  function specDogrula(sp) {
    if (!sp || typeof sp !== "object" || !Array.isArray(sp.t) || sp.t.length < 1 || sp.t.length > 3) return null;
    const t = [];
    for (const h of sp.t) {
      if (!h || ["bocek", "ayi", "su", "sel"].indexOf(h.k) < 0) return null;
      t.push({ k: h.k, giris: clamp(h.giris | 0, 0, 1), hp: clamp(+h.hp || 0, 0, 30), dmg: clamp(h.dmg | 0, 0, 5), gecik: clamp(h.gecik | 0, 0, 8) });
    }
    const p = sp.plan && typeof sp.plan === "object" ? { muhur: clamp(sp.plan.muhur | 0, 0, 1 << 14), yer: Array.isArray(sp.plan.yer) ? sp.plan.yer.map(x => clamp(x | 0, -1, 9)) : null } : { muhur: 0, yer: null };
    return { n: clamp(sp.n | 0, 1, 99999), lv: clamp(sp.lv | 0, 1, 4), ap: clamp(sp.ap | 0, 1, 9), t, en: clamp(sp.en | 0, 0, 3), par: clamp(sp.par | 0, 0, 9), plan: p, deneme: sp.deneme | 0 };
  }
  function yukle() {
    const b = bos();
    try {
      const k = JSON.parse(localStorage.getItem(KEY));
      if (k && typeof k === "object") {
        if (typeof k.ses === "boolean") b.ses = k.ses;
        if (typeof k.muz === "boolean") b.muz = k.muz;
        if (k.dil === "tr" || k.dil === "en") b.dil = k.dil;
        if (k.az === true || k.az === false) b.az = k.az;
        b.kol = K.kolDogrula(k.kol);
        const g = b.kol ? specDogrula(k.gece) : null;
        b.gece = g && g.n === b.kol.n ? g : null;
        if (Array.isArray(k.anilar)) b.anilar = k.anilar.filter(a => a && typeof a.ad === "string").slice(-60).map(a => ({ ad: String(a.ad).slice(0, 16), tr: K.OZELLIK[a.tr] ? a.tr : "isci", kisi: clamp(a.kisi | 0, 0, K.KISI_SAYISI - 1), gece: clamp(a.gece | 0, 1, 99999), neden: clamp(a.neden | 0, 0, 4) }));
        if (k.rozet && typeof k.rozet === "object") ROZET.forEach(r => { if (k.rozet[r.id] === true) b.rozet[r.id] = true; });
        if (k.stat && typeof k.stat === "object") STAT.forEach(x => { b.stat[x] = clamp(+k.stat[x] || 0, 0, 1e6); });
        if (k.seri && typeof k.seri === "object") b.seri = { son: /^\d{4}-\d{2}-\d{2}$/.test(k.seri.son) ? k.seri.son : "", n: clamp(k.seri.n | 0, 0, 99999), en: clamp(k.seri.en | 0, 0, 99999) };
        if (k.gunluk && typeof k.gunluk === "object" && /^\d{4}-\d{2}-\d{2}$/.test(k.gunluk.tarih)) {
          const gk = K.kolDogrula(k.gunluk.kol), gs = specDogrula(k.gunluk.spec);
          b.gunluk = { tarih: k.gunluk.tarih, en: clamp(k.gunluk.en | 0, 0, 3), kol: gk && gs ? gk : null, spec: gk && gs ? gs : null };
        }
        if (k.ogr && typeof k.ogr === "object") Object.keys(k.ogr).forEach(x => { if (k.ogr[x] === true) b.ogr[String(x).slice(0, 20)] = true; });
      }
    } catch (e) { /* bozuk kayıt: varsayılanla devam */ }
    return b;
  }
  let S = yukle();
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* dolu/kapalı depolama */ } };
  // ---------- dil (16 dil; kayıt anahtarı koloni-gecesi-dil; eksik anahtar önce en'e düşer) ----------
  const DIL_ANAHTAR = "koloni-gecesi-dil";
  const DIL_ADLARI = { tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands", pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia" };
  const DIL_VAR = k => !!k && Object.prototype.hasOwnProperty.call(DIL_ADLARI, k);
  function dilBelirle() {
    try { const k = localStorage.getItem(DIL_ANAHTAR); if (DIL_VAR(k) && DIL[k]) return k; } catch (e) { /* depolama kapalı */ }
    if (S.dil && DIL[S.dil]) return S.dil;   // eski kayıttaki (tr/en) tercih
    const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_VAR(k) && DIL[k]) return k; }
    return "en";
  }
  let DILK = dilBelirle();
  const dil = () => DILK;
  const t = (k, o) => { let s = (DIL[dil()] || DIL.en)[k]; if (s == null) s = DIL.en[k]; if (s == null) return k; if (typeof s !== "string") return s; if (o) for (const a in o) s = s.split("{" + a + "}").join(o[a]); return s; };
  // karınca adları kayıtta Türkçe anahtar olarak kalır; ekranda dile göre gösterilir ("Fındık 3" → "Hazel 3")
  const adG = ad => { const m = /^(.*?)( \d+)?$/.exec(String(ad)), tb = t("isimler"); return tb && typeof tb === "object" && tb[m[1]] ? tb[m[1]] + (m[2] || "") : String(ad); };
  const RTL = { ar: 1 };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const azHareket = () => { try { if (typeof Cekicilik !== "undefined" && Cekicilik.azHareket()) return true; } catch (e) { /* çekirdek yok */ } return S.az != null ? !!S.az : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); };
  const odaAd = id => t("oda_" + NODES[id].ad);

  // ---------- ses ----------
  let ac = null, master = null, izin = false, hiddenDur = false;
  function sesKur() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; }
  }
  function ton(f, d, tip, v, t0, bit) {
    if (!S.ses || !ac || !izin) return;
    try {
      const T = ac.currentTime + (t0 || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = tip || "square"; o.frequency.setValueAtTime(f, T); if (bit) o.frequency.exponentialRampToValueAtTime(Math.max(30, bit), T + d);
      g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v || .1, T + .01); g.gain.exponentialRampToValueAtTime(.0001, T + d);
      o.connect(g); g.connect(master); o.start(T); o.stop(T + d + .02);
    } catch (e) { /* ses kullanılamıyor */ }
  }
  function gurultu(d, v) {
    if (!S.ses || !ac || !izin) return;
    try {
      const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v || .1; s.connect(g); g.connect(master); s.start();
    } catch (e) { /* ses kullanılamıyor */ }
  }
  const SFX = {
    tik() { ton(620, .05, "square", .05); }, ata() { ton(520, .06, "triangle", .13); ton(780, .08, "triangle", .11, .05); }, geri() { ton(330, .08, "triangle", .09); },
    kapat() { ton(110, .12, "sawtooth", .16); ton(80, .2, "sine", .18, .03); }, vur() { gurultu(.08, .16); ton(180, .1, "square", .1); },
    ol() { ton(330, .12, "triangle", .13); ton(247, .15, "triangle", .13, .1); ton(165, .3, "triangle", .13, .22); },
    zafer() { [523, 659, 784].forEach((f, i) => ton(f, .15, "square", .09, i * .09)); }, su() { gurultu(.22, .1); }, kaz() { gurultu(.1, .12); },
    sabah() { [392, 523, 659, 784].forEach((f, i) => ton(f, .32, "triangle", .12, i * .16)); }, hata() { ton(140, .15, "square", .09); },
    cokus() { [330, 262, 196, 131].forEach((f, i) => ton(f, .3, "triangle", .12, i * .2)); }, rozet() { [659, 784, 988, 1319].forEach((f, i) => ton(f, .14, "square", .08, i * .08)); }
  };
  const MELODI = [440, 0, 523, 0, 659, 0, 523, 0, 587, 0, 523, 0, 440, 0, 392, 0], BAS = [110, 0, 0, 0, 131, 0, 0, 0, 147, 0, 0, 0, 98, 0, 0, 0];
  let mAdim = 0, mZaman = null;
  function muzikAyarla() {
    if (mZaman) { clearInterval(mZaman); mZaman = null; }
    if (!S.muz || !S.ses || !izin || !ac) return;
    mZaman = setInterval(() => {
      if (hiddenDur || document.hidden) return;
      const i = mAdim++ % MELODI.length;
      if (MELODI[i]) ton(MELODI[i], .55, "triangle", .035);
      if (BAS[i]) ton(BAS[i], .9, "sine", .06);
    }, 340);
  }
  function izinVer() { if (izin) return; sesKur(); izin = true; if (ac && ac.state === "suspended") ac.resume().catch(() => {}); muzikAyarla(); }
  document.addEventListener("pointerdown", izinVer, { once: true }); document.addEventListener("keydown", izinVer, { once: true });
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });

  // ---------- çizim yardımcıları ----------
  const cv = $("tuval"), ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H;
  const Rr = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function disk(c, cx, cy, r, k) { c.fillStyle = k; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * .35)); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];
  function sayi(c, x, y, n, k) {
    const s = String(n); for (let q = 0; q < s.length; q++) {
      const d = DIG[+s[q]], ox = x + q * 4;
      for (let i = 0; i < 15; i++) if (d[i] === "1") { Rr(c, ox + (i % 3) + 1, y + Math.floor(i / 3) + 1, 1, 1, "#000"); }
      for (let i = 0; i < 15; i++) if (d[i] === "1") { Rr(c, ox + (i % 3), y + Math.floor(i / 3), 1, 1, k); }
    }
  }
  function kenarNokta(i) { const e = EDGES[i], A = NODES[e.a], B = NODES[e.b]; return e.yol ? e.yol.map(p => ({ x: p[0], y: p[1] })) : [{ x: A.x, y: A.y }, { x: B.x, y: B.y }]; }
  function polyYol(i, from) { const p = kenarNokta(i); return EDGES[i].a === from ? p : p.slice().reverse(); }
  function poliUzun(p) { let u = 0; for (let i = 1; i < p.length; i++) u += Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y); return u; }
  function poliNokta(p, f) { // f: 0..1
    const top = poliUzun(p); let k = clamp(f, 0, 1) * top;
    for (let i = 1; i < p.length; i++) { const u = Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y); if (k <= u || i === p.length - 1) { const q = u ? Math.min(1, k / u) : 1; return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * q, y: p[i - 1].y + (p[i].y - p[i - 1].y) * q }; } k -= u; }
    return p[p.length - 1];
  }
  const ORTA = EDGES.map((e, i) => poliNokta(kenarNokta(i), .5));
  function poliCiz(c, p, w, k) { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; Rr(c, Math.min(a.x, b.x) - w / 2, Math.min(a.y, b.y) - w / 2, Math.abs(a.x - b.x) + w, Math.abs(a.y - b.y) + w, k); } }
  function noktaliCiz(c, p, k, kayma) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], u = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      for (let q = (kayma || 0) % 4; q < u; q += 4) { const f = u ? q / u : 0; Rr(c, a.x + (b.x - a.x) * f - 1, a.y + (b.y - a.y) * f - 1, 2, 2, k); }
    }
  }

  // kapalı tünel önünde bekleyen tehdidin görüntü yolu: bulunduğu odadan, kapalı tünelin taşına (tünelin %40'ına) kadar. Mantığı etkilemez.
  function tikYolu(lv, node, hedef, mh) {
    const gr = K.graf(lv), pts = [{ x: NODES[node].x, y: NODES[node].y }]; let cur = node;
    for (let i = 0; i < 12; i++) {
      const st = K.adimBul(gr, cur, hedef, mh, true); if (!st) return null;
      const p = polyYol(st.edge, cur);
      if (st.muhurlu) {
        let k = poliUzun(p) * .4;
        for (let j = 1; j < p.length; j++) {
          const u = Math.abs(p[j].x - p[j - 1].x) + Math.abs(p[j].y - p[j - 1].y);
          if (k <= u) { const q = u ? k / u : 0; pts.push({ x: p[j - 1].x + (p[j].x - p[j - 1].x) * q, y: p[j - 1].y + (p[j].y - p[j - 1].y) * q }); return pts; }
          pts.push(p[j]); k -= u;
        }
        return pts;
      }
      for (let j = 1; j < p.length; j++) pts.push(p[j]);
      cur = st.node; if (cur === hedef) return null;
    }
    return null;
  }
  // tehdit yolu (kırmızı noktalı çizgi + tur sayıları) ya da su sırası (mavi sayılar); hem sahnede hem yardım resimlerinde kullanılır
  function yolCiz(c, liste, g, az, zm) {
    liste.forEach(o => {
      if (o.yol) {
        const renk = o.k === "ayi" ? "#ffb04a" : "#ff6a5a";
        for (let q = 1; q < o.yol.length; q++) {
          const u = o.yol[q - 1], v = o.yol[q]; let ei = -1; g.kenar.forEach(i => { const e = EDGES[i]; if ((e.a === u && e.b === v) || (e.a === v && e.b === u)) ei = i; });
          if (ei >= 0) noktaliCiz(c, polyYol(ei, u), renk, az ? 0 : Math.floor(zm * 10));
        }
        for (let q = 1; q < o.yol.length; q++) { const N = NODES[o.yol[q]]; sayi(c, N.x + 9, N.y - 15, q, renk); }
        if (o.tikali) { const N = NODES[o.yol[o.yol.length - 1]]; sayi(c, N.x - 2, N.y - 4, 0, "#fff"); }
      } else {
        o.sure.forEach((v, n) => { if (v > 0) { const N = NODES[n]; sayi(c, N.x + 8, N.y - 14, v, "#8cc8ff"); } });
      }
    });
  }

  // ---------- arka plan (seviyeye göre önbellek) ----------
  let bgLv = 0;
  function yumurtaCiz(c, x, y) { Rr(c, x, y + 1, 4, 4, "#f6efd8"); Rr(c, x + 1, y, 2, 1, "#f6efd8"); Rr(c, x + 3, y + 2, 1, 3, "#d9cba6"); Rr(c, x + 1, y + 1, 1, 1, "#fff"); }
  function arkaYap(lv, hedef) {   // hedef verilirse (yardım resimleri) ana önbellek ve bgLv değişmez
    if (!hedef) bgLv = lv; const c = (hedef || bg).getContext("2d"), r = K.rng(4711), g = K.graf(lv);
    ["#0a1030", "#0e1840", "#14235a"].forEach((k, i) => Rr(c, 0, i * 8, W, 8, k));
    for (let i = 0; i < 20; i++) Rr(c, Math.floor(r() * W), Math.floor(r() * 20), 1, 1, i % 4 ? "#cfd6ff" : "#fff6dc");
    disk(c, 196, 9, 5, "#f6efd8"); disk(c, 198, 8, 4, "#0e1840");
    Rr(c, 0, 22, W, 5, "#2f6b34"); Rr(c, 0, 22, W, 1, "#56a84c");
    for (let x = 0; x < W; x += 3 + Math.floor(r() * 4)) { Rr(c, x, 20 + Math.floor(r() * 2), 1, 3, "#4f9a48"); }
    const band = ["#4a2f1d", "#43291a", "#3c2416", "#351f13"], ys = [27, 62, 98, 134, H];
    for (let i = 0; i < 4; i++) Rr(c, 0, ys[i], W, ys[i + 1] - ys[i], band[i]);
    for (let i = 0; i < 300; i++) Rr(c, Math.floor(r() * W), 27 + Math.floor(r() * (H - 27)), 1, 1, r() < .5 ? "#2c180d" : "#6a4630");
    for (let i = 0; i < 16; i++) { const x = Math.floor(r() * W), y = 30 + Math.floor(r() * (H - 34)); Rr(c, x, y, 2, 2, "#7a6a5a"); Rr(c, x, y, 1, 1, "#9a8a78"); }
    // giriş delikleri
    g.girisler.forEach(id => { const n = NODES[id]; Rr(c, n.x - 7, 21, 14, 6, "#1a0f0a"); Rr(c, n.x - 8, 22, 16, 1, "#2f6b34"); Rr(c, n.x - 3, 27, 6, 7, "#1a0f0a"); });
    // tüneller
    g.kenar.forEach(i => poliCiz(c, kenarNokta(i), 10, "#6b4a30"));
    g.kenar.forEach(i => poliCiz(c, kenarNokta(i), 8, "#1a0f0a"));
    // odalar
    g.dugum.forEach(id => {
      const n = NODES[id];
      if (n.tip === "giris") { disk(c, n.x, n.y, 6, "#6b4a30"); disk(c, n.x, n.y, 5, "#1a0f0a"); }
      else if (n.tip === "gecit") { disk(c, n.x, n.y, 7, "#6b4a30"); disk(c, n.x, n.y, 6, "#1a0f0a"); }
      else { disk(c, n.x, n.y, 14, "#6b4a30"); disk(c, n.x, n.y, 13, "#22140d"); disk(c, n.x, n.y + 2, 11, "#2a1a10"); }
    });
    // oda süsleri
    const E = NODES[8], A = NODES[5], N = NODES[6];
    Rr(c, E.x - 12, E.y + 6, 24, 2, "#a8844a"); Rr(c, E.x - 10, E.y + 8, 20, 1, "#8a6a38");
    yumurtaCiz(c, E.x - 9, E.y + 1); yumurtaCiz(c, E.x - 3, E.y - 1); yumurtaCiz(c, E.x + 3, E.y + 1);
    // kraliçe
    Rr(c, E.x + 5, E.y - 8, 7, 4, "#e0a040"); Rr(c, E.x + 9, E.y - 9, 4, 4, "#e0a040"); Rr(c, E.x + 10, E.y - 11, 1, 2, "#ffd84a"); Rr(c, E.x + 12, E.y - 11, 1, 2, "#ffd84a"); Rr(c, E.x + 11, E.y - 10, 1, 1, "#ffd84a"); Rr(c, E.x + 12, E.y - 8, 1, 1, "#111");
    for (let i = 0; i < 14; i++) Rr(c, A.x - 9 + Math.floor(r() * 18), A.y + Math.floor(r() * 10), 1, 1, r() < .5 ? "#d9a441" : "#b5782a");
    Rr(c, A.x - 5, A.y + 1, 6, 4, "#e8c068"); Rr(c, A.x - 5, A.y + 1, 6, 1, "#fff0b8"); Rr(c, A.x + 2, A.y + 3, 4, 3, "#c58a34");
    Rr(c, N.x - 9, N.y + 6, 18, 3, "#4f9a48"); Rr(c, N.x - 9, N.y + 6, 18, 1, "#7bd36b"); Rr(c, N.x + 8, N.y - 8, 2, 4, "#ffd84a"); Rr(c, N.x + 7, N.y - 9, 4, 1, "#8a5a1c");
    if (g.aktifN[7]) { const M = NODES[7]; Rr(c, M.x - 8, M.y + 7, 16, 2, "#5a3a20"); Rr(c, M.x - 7, M.y + 2, 1, 5, "#efe2c0"); Rr(c, M.x - 9, M.y - 1, 5, 3, "#d4423a"); Rr(c, M.x - 8, M.y, 1, 1, "#fff"); Rr(c, M.x + 4, M.y + 4, 1, 3, "#efe2c0"); Rr(c, M.x + 2, M.y + 1, 5, 3, "#d4423a"); Rr(c, M.x + 4, M.y + 2, 1, 1, "#fff"); }
    if (g.aktifN[9]) { const Q = NODES[9]; Rr(c, Q.x - 9, Q.y + 4, 18, 5, "#2f6aa8"); Rr(c, Q.x - 9, Q.y + 4, 18, 1, "#5fb8ff"); Rr(c, Q.x - 2, Q.y - 6, 1, 3, "#5fb8ff"); Rr(c, Q.x + 4, Q.y - 3, 1, 3, "#5fb8ff"); }
  }

  // ---------- karınca ve tehdit çizimi ----------
  const OZ_RENK = { isci: "#9be07a", guclu: "#ff5a4a", cesur: "#ffb02e", tatli: "#ff8ac0", kazici: "#c8a070", hizli: "#5fd0ff" };
  function karincaCiz(c, x, y, a, dir, kare, soluk) {
    x = Math.round(x); y = Math.round(y); dir = dir || 1;
    const px = (dx, dy, w, h, k) => Rr(c, dir > 0 ? x + dx : x + 7 - dx - w + 1, y + dy, w, h, k);
    if (soluk) c.globalAlpha = .55;
    const body = "#c0502c", dk = "#6a2410", ac2 = OZ_RENK[a.tr];
    px(0, 1, 3, 3, body); px(1, 1, 1, 1, "#e07a4a"); px(3, 2, 2, 2, body); px(5, 1, 3, 3, body);
    px(7, 2, 1, 1, "#0a0a0a"); px(5, 0, 1, 1, dk); px(7, 0, 1, 1, dk);
    px(1, 1, 1, 3, ac2);
    const k = (kare || 0) % 2;
    px(1 + k, 4, 1, 1, dk); px(3 - k, 4, 1, 1, dk); px(5 + k, 4, 1, 1, dk);
    if (a.tr === "cesur") px(5, 1, 3, 1, ac2);
    if (a.tr === "tatli") { px(5, -2, 1, 1, "#ff8ac0"); px(7, -2, 1, 1, "#ff8ac0"); px(5, -1, 3, 1, "#ff8ac0"); }
    if (a.tr === "kazici") { px(5, -1, 3, 1, "#c8a070"); px(6, -2, 1, 1, "#c8a070"); }
    if (a.tr === "hizli") { px(-3, 2, 2, 1, "#5fd0ff"); px(-2, 3, 2, 1, "#9be7ff"); }
    if (a.tr === "guclu") { px(0, 0, 3, 1, ac2); }
    if ((a.zafer | 0) >= 3) Rr(c, x + 3, y - 2, 2, 1, "#ffd84a");
    c.globalAlpha = 1;
  }
  function bocekCiz(c, x, y, dir, kare) {
    x = Math.round(x); y = Math.round(y);
    const px = (dx, dy, w, h, k) => Rr(c, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, k);
    px(-5, -3, 10, 6, "#5a2f8a"); px(-4, -3, 8, 1, "#8a5cc0"); px(0, -3, 1, 6, "#3a1d5a"); px(5, -2, 3, 4, "#2a1740"); px(7, -1, 1, 1, "#ff5a4a");
    px(7, -4, 1, 2, "#2a1740"); px(5, -4, 1, 2, "#2a1740");
    const k = (kare || 0) % 2; [-3, 0, 3].forEach((o, i) => px(o + (i + k) % 2, 3, 1, 2, "#1a0f2a"));
  }
  function ayiCiz(c, x, y, dir, kare, yer) {
    x = Math.round(x); y = Math.round(y);
    const px = (dx, dy, w, h, k) => Rr(c, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, k);
    px(-14, -2, 5, 3, "#5a4128"); px(-9, -5, 14, 9, "#7a5a3a"); px(-8, 0, 12, 3, "#9a7a54"); px(5, -3, 3, 5, "#7a5a3a"); px(8, -1, 7, 2, "#a88a64");
    px(4, -4, 2, 2, "#5a4128"); px(6, -3, 1, 1, "#111");
    if (yer) { const m = (kare || 0) % 2; px(15, -1, 2 + m, 1, "#ff8aa0"); }
    px(-7, 4, 3, 2, "#3a2a1a"); px(0, 4, 3, 2, "#3a2a1a"); px(3, 4, 2, 2, "#3a2a1a");
  }
  function tasCiz(c, p, kirik) {
    const x = Math.round(p.x), y = Math.round(p.y);
    Rr(c, x - 5, y - 4, 11, 8, "#000"); Rr(c, x - 4, y - 3, 9, 6, "#8a8f99"); Rr(c, x - 4, y - 3, 9, 1, "#b4bac4"); Rr(c, x - 4, y + 2, 9, 1, "#5a5f69"); Rr(c, x - 1, y - 1, 1, 2, "#5a5f69"); Rr(c, x + 2, y, 1, 2, "#5a5f69");
    if (kirik) { Rr(c, x - 3, y - 4, 1, 2, "#d9b26a"); Rr(c, x + 3, y + 3, 2, 1, "#d9b26a"); }
  }

  // ---------- oyun durumu ----------
  let faz = "menu", mod = "gonder", C = null, tm = 0, pb = null, durdu = false, katmanAcik = false, onizle = null, ipucuIsaret = null, flash = [], sabahT = 0;
  const KONUM = [[-8, -6], [-1, -6], [6, -6], [-8, 0], [-1, 0], [6, 0], [-8, 6], [-1, 6]];

  function konumlar() { // oda → karınca listesi (planlamada plan, simülasyonda anlık görüntü)
    const o = {}; if (!C) return o;
    const snap = pb && pb.i >= 0 ? C.kay[Math.min(pb.i, C.kay.length - 1)] : null;
    C.kol.ants.forEach((a, i) => {
      let p, st = 1;
      if (snap) { p = snap.ants[i].pos; st = snap.ants[i].st; } else { const y = C.plan.yer[i]; p = y >= 0 ? y : HOME; }
      if (st === 0) return;
      (o[p] = o[p] || []).push({ i, st });
    });
    return o;
  }
  function sahneCiz() {
    if (bgLv !== (C ? C.spec.lv : (S.kol ? K.seviye(S.kol.n) : 1))) { arkaYap(C ? C.spec.lv : (S.kol ? K.seviye(S.kol.n) : 1)); etiketKur(); }
    const c = ctx; c.globalAlpha = 1; c.drawImage(bg, 0, 0);
    const az = azHareket(), lv = bgLv, g = K.graf(lv);
    let mh = 0, sulu = [], thSnap = null, snap = null, onc = null;
    if (C) {
      mh = C.plan.muhur;
      if (pb && pb.i >= 0) { snap = C.kay[Math.min(pb.i, C.kay.length - 1)]; onc = pb.i > 0 ? C.kay[pb.i - 1] : null; mh = snap.mh; sulu = snap.sulu; thSnap = snap.th; }
    }
    // taşkın
    if (sulu.length) {
      c.fillStyle = "rgba(60,150,255,.55)";
      sulu.forEach(n => { const N = NODES[n], r = N.tip === "giris" || N.tip === "gecit" ? 7 : 14; disk(c, N.x, N.y, r, "rgba(60,150,255,.55)"); });
      g.kenar.forEach(i => { const e = EDGES[i]; if (sulu.indexOf(e.a) >= 0 && sulu.indexOf(e.b) >= 0 && !((mh >> i) & 1)) poliCiz(c, kenarNokta(i), 8, "rgba(60,150,255,.55)"); });
    }
    // önizleme: tehdit yolu / su sırası
    if (C && faz === "plan" && onizle) {
      yolCiz(c, onizle, g, az, tm);
      g.girisler.forEach(id => { const N = NODES[id]; if (C.spec.t.some(h => h.giris === id && (h.k === "bocek" || h.k === "ayi" || h.k === "su"))) { const yz = az ? 0 : Math.round(Math.sin(tm * 5) * 1.5); Rr(c, N.x - 3, 12 + yz, 7, 2, "#ff6a5a"); Rr(c, N.x - 2, 14 + yz, 5, 2, "#ff6a5a"); Rr(c, N.x - 1, 16 + yz, 3, 2, "#ff6a5a"); } });
    }
    // oda seçim halkaları
    if (C && faz === "plan" && mod === "gonder" && C.sec >= 0) {
      g.dugum.forEach(id => { const N = NODES[id], r = N.tip === "giris" ? 8 : N.tip === "gecit" ? 9 : 16; noktaliCiz(c, [{ x: N.x - r, y: N.y - r }, { x: N.x + r, y: N.y - r }, { x: N.x + r, y: N.y + r }, { x: N.x - r, y: N.y + r }, { x: N.x - r, y: N.y - r }], "#f2b84b", az ? 0 : Math.floor(tm * 8)); });
    }
    // mühürler
    g.mumkun.forEach(i => {
      if ((mh >> i) & 1) tasCiz(c, ORTA[i], snap && snap.th.some(h => h.faz === 2));
      else if (C && faz === "plan" && mod === "kapat") { const p = ORTA[i], r = az ? 5 : 5 + Math.round(Math.sin(tm * 6 + i) * 1); noktaliCiz(c, [{ x: p.x - r, y: p.y - r }, { x: p.x + r, y: p.y - r }, { x: p.x + r, y: p.y + r }, { x: p.x - r, y: p.y + r }, { x: p.x - r, y: p.y - r }], "#f2b84b", 0); Rr(c, p.x - 2, p.y, 5, 1, "#f2b84b"); Rr(c, p.x, p.y - 2, 1, 5, "#f2b84b"); }
    });
    if (ipucuIsaret && tm < ipucuIsaret.bit) {
      const a = ipucuIsaret.p, r = 10 + (az ? 0 : Math.round(Math.sin(tm * 8) * 2));
      noktaliCiz(c, [{ x: a.x - r, y: a.y - r }, { x: a.x + r, y: a.y - r }, { x: a.x + r, y: a.y + r }, { x: a.x - r, y: a.y + r }, { x: a.x - r, y: a.y - r }], "#7bd36b", az ? 0 : Math.floor(tm * 12));
    }
    // karıncalar
    if (C) {
      const o = konumlar(), kare = az ? 0 : Math.floor(tm * 4);
      Object.keys(o).forEach(pk => {
        const N = NODES[+pk], L = o[pk];
        L.forEach((m, j) => {
          const [dx, dy] = KONUM[j % KONUM.length], bob = az ? 0 : ((kare + j) % 2 ? 0 : -1);
          let x = N.x + dx - 1, y = N.y + dy + bob + (N.tip === "gecit" || N.tip === "giris" ? 7 : 4);
          if (m.st === 2) { x = NODES[HOME].x - 8 + (m.i % 4) * 4; y = NODES[HOME].y + 12; }
          karincaCiz(c, x, y, C.kol.ants[m.i], (j % 2) ? -1 : 1, kare + j, m.st === 2);
          if (faz === "plan" && C.sec === m.i) noktaliCiz(c, [{ x: x - 2, y: y - 4 }, { x: x + 10, y: y - 4 }, { x: x + 10, y: y + 7 }, { x: x - 2, y: y + 7 }, { x: x - 2, y: y - 4 }], "#f2b84b", 0);
        });
      });
      // ölen karınca hayaleti
      if (snap && onc) snap.ants.forEach((a, i) => { if (a.st === 0 && onc.ants[i].st !== 0 && pb.ms < TIK * .8) { const N = NODES[a.pos], q = pb.ms / TIK; if (!azHareket()) { Rr(c, N.x - 1, N.y - 6 - q * 10, 3, 4, "rgba(255,255,255," + (1 - q) + ")"); Rr(c, N.x - 2, N.y - 4 - q * 10, 5, 1, "rgba(255,255,255," + (1 - q) + ")"); } else { Rr(c, N.x - 1, N.y - 8, 3, 4, "rgba(255,255,255,.7)"); } } });
    }
    // tehditler
    if (thSnap) {
      thSnap.forEach((h, hi) => {
        if (h.node < 0 || h.k === "su" || h.k === "sel") return;
        const bitti = h.faz === 5, ptt = onc && onc.th[hi] && onc.th[hi].node >= 0 ? onc.th[hi].node : h.node;
        let x, y, dir = 1;
        const q = azHareket() ? 1 : clamp(pb.ms / (TIK * .6), 0, 1);
        if (ptt !== h.node) {
          let ei = -1; K.graf(lv).kenar.forEach(i => { const e = EDGES[i]; if ((e.a === ptt && e.b === h.node) || (e.b === ptt && e.a === h.node)) ei = i; });
          const p = ei >= 0 ? poliNokta(polyYol(ei, ptt), q) : NODES[h.node];
          x = p.x; y = p.y; dir = NODES[h.node].x >= NODES[ptt].x ? 1 : -1; if (NODES[h.node].x === NODES[ptt].x) dir = 1;
        } else { x = NODES[h.node].x; y = NODES[h.node].y; }
        // kapalı tünel: tehdit kapıda durup dönmez; kapalı tünelin taşına kadar yürür (kazıyorsa orada bekler), sonra döner. Yalnızca görüntü: mantık değişmez.
        const tkEv = snap && snap.ev.find(e => e.h === hi && (e.tip === "tikali" || e.tip === "kaziyor"));
        if (tkEv && ptt === h.node) {
          const P = tikYolu(lv, h.node, h.k === "bocek" ? K.EGG : K.DEPO, snap.mh);
          if (P) {
            const kazi = tkEv.tip === "kaziyor", geri = !kazi && !!(onc && onc.ev.some(e => e.h === hi && e.tip === "tikali"));
            const qq = azHareket() ? 1 : clamp(pb.ms / (TIK * .9), 0, 1), f = kazi ? Math.min(1, qq * 1.6) : geri ? 1 - qq : qq, p = poliNokta(P, f), p2 = poliNokta(P, clamp(f + (geri ? -.04 : .04), 0, 1));
            x = p.x; y = p.y; if (Math.abs(p2.x - p.x) > .3) dir = p2.x > p.x ? 1 : -1;
          }
        }
        if (bitti && h.sonuc !== "yenildi" && h.sonuc !== "ikna" && !tkEv) return;
        const kare = azHareket() ? 0 : Math.floor(tm * 6);
        if (h.k === "bocek") bocekCiz(c, x, y - 1, dir, kare); else ayiCiz(c, x, y - 1, dir, kare, h.faz === 3);
        // can çubuğu
        const hp0 = C.spec.t[hi].hp; Rr(c, x - 7, y - 11, 14, 3, "#000"); Rr(c, x - 6, y - 10, Math.max(0, Math.round(12 * h.hp / Math.max(1, hp0))), 1, "#ff5a4a");
        if (bitti) { Rr(c, x - 3, y - 4, 1, 1, "#fff"); Rr(c, x + 2, y - 4, 1, 1, "#fff"); }
      });
      // vuruş parlaması
      if (snap && !azHareket() && pb.ms > TIK * .55 && pb.ms < TIK * .95) snap.ev.forEach(e => { if (e.tip === "vurus") { const N = NODES[e.node]; for (let k = 0; k < 6; k++) { const a = k * 1.05 + tm * 9; Rr(c, N.x + Math.cos(a) * 9, N.y + Math.sin(a) * 9 - 2, 2, 2, k % 2 ? "#fff" : "#ffd84a"); } } });
    } else if (C && faz === "plan") {
      // plan sırasında tehditler giriş kapısında bekler
      C.spec.t.forEach((h, hi) => { if (h.k === "su" || h.k === "sel") return; const N = NODES[h.giris]; if (h.k === "bocek") bocekCiz(c, N.x + 12 * (hi ? 1 : -1) + (hi ? 0 : 0), 19, 1, az ? 0 : Math.floor(tm * 5)); else ayiCiz(c, N.x + 10 * (hi ? 1 : -1), 19, 1, az ? 0 : Math.floor(tm * 5), false); });
    } else if (faz === "menu" || !C) {
      // menü: boşta gezen karıncalar
      const kare = az ? 0 : Math.floor(tm * 4), liste = S.kol ? S.kol.ants : K.kolOlustur(1).ants;
      liste.slice(0, 5).forEach((a, j) => { const N = NODES[[6, 6, 5, 8, 6][j]], bx = N.x - 8 + (j % 3) * 7, by = N.y + 3 + (j > 2 ? 6 : 0) + ((kare + j) % 2 ? 0 : -1); karincaCiz(c, bx, by, a, j % 2 ? -1 : 1, kare + j); });
    }
    // şafak
    if (faz === "sabah" || faz === "sabahBekle") { const f = azHareket() ? 1 : clamp(sabahT / 1.2, 0, 1); c.fillStyle = "rgba(255,190,110," + (.22 * f) + ")"; c.fillRect(0, 0, W, 60); }
  }

  function etiketKur() {
    const e = $("etiketler"), g = K.graf(bgLv); let h = "";
    g.dugum.forEach(id => { const N = NODES[id], dy = N.tip === "giris" ? 8 : N.tip === "gecit" ? 8 : 15; h += `<span class="et${id === HOME || id === K.EGG ? " v" : ""}" style="left:${(N.x / W * 100).toFixed(2)}%;top:${((N.y + dy) / H * 100).toFixed(2)}%">${esc(odaAd(id))}</span>`; });
    e.innerHTML = h;
  }

  // ---------- girdi (tuval) ----------
  function tuvalNokta(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  cv.addEventListener("pointerdown", e => {
    izinVer();
    if (faz !== "plan" || !C || katmanAcik || durdu) return;
    const p = tuvalNokta(e), g = K.graf(C.spec.lv);
    if (mod === "kapat") {
      let best = -1, bd = 15; g.mumkun.forEach(i => { const d = Math.hypot(ORTA[i].x - p.x, ORTA[i].y - p.y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) muhurDegistir(best);
      return;
    }
    let best = -1, bd = 18; g.dugum.forEach(id => { const N = NODES[id], d = Math.hypot(N.x - p.x, N.y - p.y); if (d < bd) { bd = d; best = id; } });
    if (best >= 0) odaDokun(best);
  });

  // ---------- plan işlemleri ----------
  const maliyet = () => K.maliyet(C.G, C.plan.muhur, C.plan.yer);
  function muhurDegistir(i) {
    const m = C.plan.muhur ^ (1 << i);
    if (!((C.plan.muhur >> i) & 1)) { const kalan = C.spec.ap - K.maliyet(C.G, m, C.plan.yer); if (kalan < 0) { SFX.hata(); toast(t("hamleBitti")); return; } }
    C.plan.muhur = m; ipucuIsaret = null; SFX.kapat(); planGuncelle();
  }
  function odaDokun(id) {
    if (C.sec < 0) {
      const here = C.plan.yer.map((y, i) => [y, i]).filter(q => q[0] === id && id !== HOME).map(q => q[1]);
      if (here.length) { C.sec = here[here.length - 1]; SFX.tik(); planGuncelle(); return; }
      toast(t("onceSec")); return;
    }
    const eski = C.plan.yer[C.sec], yeni = id === HOME ? -1 : id, y2 = C.plan.yer.slice(); y2[C.sec] = yeni;
    if (K.maliyet(C.G, C.plan.muhur, y2) > C.spec.ap) { SFX.hata(); toast(t("hamleBitti")); return; }
    C.plan.yer[C.sec] = yeni; ipucuIsaret = null;
    if (yeni >= 0) { const a = C.kol.ants[C.sec], q = t("kisiler")[a.kisi]; SFX.ata(); toast(adG(a.ad) + ": " + q.atama); } else SFX.geri();
    C.sec = -1; planGuncelle();
  }
  function sifirla() { C.plan.muhur = 0; C.plan.yer = C.plan.yer.map(() => -1); C.sec = -1; ipucuIsaret = null; SFX.geri(); planGuncelle(); }
  function ipucuAl() {
    if (C.ipucuN >= 1) { toast(t("ipucuBitti")); return; }
    const pl = C.spec.plan; C.ipucuN++;
    if (!pl) { toast(t("ipucuYok")); return; }
    let ilk = null;
    for (let i = 0; i < EDGES.length; i++) if (((pl.muhur >> i) & 1) && !((C.plan.muhur >> i) & 1)) { ilk = { tur: "m", i }; break; }
    if (!ilk && pl.yer) for (let i = 0; i < pl.yer.length; i++) if (pl.yer[i] >= 0 && C.plan.yer[i] !== pl.yer[i]) { ilk = { tur: "k", i, y: pl.yer[i] }; break; }
    if (!ilk) { toast(t("ipucuTamam")); return; }
    if (ilk.tur === "m") { mod = "kapat"; ipucuIsaret = { p: ORTA[ilk.i], bit: tm + 8 }; toast(t("ipucuMuhur", { a: odaAd(EDGES[ilk.i].a), b: odaAd(EDGES[ilk.i].b) })); }
    else { mod = "gonder"; C.sec = ilk.i; ipucuIsaret = { p: NODES[ilk.y], bit: tm + 8 }; toast(t("ipucuKarinca", { ad: adG(C.kol.ants[ilk.i].ad), oda: odaAd(ilk.y) })); }
    planGuncelle();
  }

  // ---------- ekran akışı ----------
  const masa = $("masa"), katman = $("katman");
  function toast(m, sn) { const e = $("toast"); e.textContent = m; e.classList.remove("gizli"); clearTimeout(toast.z); toast.z = setTimeout(() => e.classList.add("gizli"), (sn || 2.6) * 1000); }
  function paneliKapat() { katman.classList.add("gizli"); katman.innerHTML = ""; katmanAcik = false; }
  function panelAc(html, f) { katman.innerHTML = `<div class="panel">${html}</div>`; katman.classList.remove("gizli"); katmanAcik = true; if (f) f(katman.firstChild); }
  function baslik(m) { $("ust-baslik").textContent = m; }
  const yildizHtml = n => `<span class="yildiz">${"<b>★</b>".repeat(n)}${"★".repeat(3 - n)}</span>`;
  const ozAd = tr => t("oz_" + tr), ozAciklama = tr => t("ozd_" + tr);
  const gucTop = a => K.guc(a);
  const tarih = () => K.bugun();
  const seriNow = () => K.seriGoster(S.seri, tarih());

  function menuAc() {
    KOLONI_OGR.balonKapat();
    faz = "menu"; C = null; pb = null; durdu = false; paneliKapat(); masa.innerHTML = ""; baslik(t("baslik"));
    const k = S.kol, bg = tarih(), sr = seriNow(), gTamam = S.gunluk.tarih === bg && S.gunluk.en > 0;
    const ozet = k ? t("menuOzet", { n: k.ants.length, y: k.yiyecek, r: Math.max(S.stat.enGece, 0) }) : t("menuYeni");
    const seriSat = sr > 0 ? t("seriAktif", { n: sr }) + (gTamam ? " · " + t("bugunTamam") : " · " + t("bugunOynarsan", { n: sr + 1 })) : (S.seri.en > 0 ? t("seriBaslat") + " · " + t("rekorSeri", { n: S.seri.en }) : t("seriBaslat"));
    panelAc(`<div class="mk-yer" id="mk-yer"></div><h1>${esc(t("baslik"))}</h1><p>${esc(t("slogan"))}</p><div class="ozet">${esc(ozet)}</div>
      <button class="dugme" data-a="oyna">🌙 ${esc(k ? t("devamEt", { n: k.n }) : t("oyna"))}</button>
      <button class="dugme ikinci" data-a="gunluk">📅 ${esc(t("gunluk"))}<small>${gTamam ? "★".repeat(S.gunluk.en) : ""}</small></button>
      <div class="ozet">${esc(seriSat)}</div>
      <div class="kk-sira" id="kk-sira" role="group" aria-label="${esc(t("menuHarita"))}"></div>
      <div class="iki"><button class="dugme ikinci" data-a="anilar">📖 ${esc(t("anilar"))}</button><button class="dugme ikinci" data-a="nasil">❔ ${esc(t("nasil"))}</button></div>
      <div class="iki"><button class="dugme ikinci" data-a="ornek">▶ ${esc(t("ornekOyun"))}</button><button class="dugme ikinci" data-a="ayar">⚙ ${esc(t("ayarlar"))}</button></div>`, el => {
      KOLONI_CEKIM.menuDugmeleri(el.querySelector("#kk-sira"));
      try { const m = Cekicilik.maskot(64, "bekle"); el.querySelector("#mk-yer").appendChild(m); } catch (e) { /* çekirdek yok */ }
      try { Cekicilik.parcacik(el, {}); } catch (e) { /* çekirdek yok */ }
      KOLONI_OGR.oner();
    });
  }
  function nasilAc(geri) { KOLONI_OGR.nasilAc(geri || "menu"); }
  let ayarGeri = "menu";
  function ayarAc(geri) {
    ayarGeri = geri === "devam" ? "devam" : "menu";
    panelAc(`<h2>${esc(t("ayarlar"))}</h2>
      <div class="satir2"><span>${esc(t("ses"))}</span><button class="dugme ikinci" data-a="ses">${S.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir2"><span>${esc(t("muzik"))}</span><button class="dugme ikinci" data-a="muz">${S.muz ? t("acik") : t("kapali")}</button></div>
      <div class="satir2"><span>${esc(t("dilAd"))}</span><button class="dugme ikinci" data-a="dil" lang="${dil()}">${esc(DIL_ADLARI[dil()])}</button></div>
      <button class="dugme ikinci" data-a="cekAyar">♿ ${esc(Cekicilik.metin("ayarlar"))}</button>
      <button class="dugme tehlike" data-a="yeniYuva">🐜 ${esc(t("yeniYuva"))}</button>
      <button class="dugme" data-a="${ayarGeri}">${esc(t("tamam"))}</button>`);
  }
  function dilAc() {
    panelAc(`<h2>${esc(t("dilSec"))}</h2><div class="dil-izgara" role="group">${Object.keys(DIL_ADLARI).filter(k => DIL[k]).map(k => `<button class="dugme ikinci${k === dil() ? " secili" : ""}" data-a="dilSec" data-k="${k}" lang="${k}"${k === dil() ? ' aria-pressed="true"' : ""}>${esc(DIL_ADLARI[k])}</button>`).join("")}</div><button class="dugme" data-a="ayar${ayarGeri === "devam" ? "2" : ""}">${esc(t("tamam"))}</button>`);
  }
  function anilarAc() {
    const l = S.anilar.slice().reverse();
    panelAc(`<h2>📖 ${esc(t("anilar"))}</h2>${l.length ? `<div class="ani-liste">${l.map(a => `<div class="k"><b>${esc(adG(a.ad))}</b> · ${esc(ozAd(a.tr))} · ${esc(t("geceKisa", { n: a.gece }))}<br>${esc(t("kisiler")[a.kisi].ani.split("{ad}").join(adG(a.ad)).split("{n}").join(a.gece))} <i>(${esc(t("nedenler")[a.neden])})</i></div>`).join("")}</div>` : `<p>${esc(t("aniBos"))}</p>`}<button class="dugme" data-a="menu">${esc(t("tamam"))}</button>`);
  }
  function rozetlerAc() { try { Cekicilik.ac("rozetler"); } catch (e) { /* çekirdek yok */ } }
  function detayAc(i, geri) {
    const a = (C ? C.kol.ants : S.kol.ants)[i], q = t("kisiler")[a.kisi], taban = K.OZELLIK[a.tr].g, rutbe = K.guc(a) - taban;
    panelAc(`<div class="detay"><h2>${esc(adG(a.ad))}</h2><canvas id="dk" width="24" height="18"></canvas>
      <div class="sat"><b>${esc(ozAd(a.tr))}</b> — ${esc(ozAciklama(a.tr))}</div>
      <div class="sat">⚔ ${esc(t("guc"))}: <b>${K.guc(a)}</b> (${taban}${rutbe ? " + " + rutbe + " " + t("rutbe") : ""})</div>
      <div class="sat">🏆 ${esc(t("zafer"))}: <b>${a.zafer | 0}</b> · ${esc(t("geceKisa", { n: a.dog }))}${(a.zafer | 0) < 6 ? " · " + esc(t("rutbeIpucu", { n: 3 - ((a.zafer | 0) % 3) })) : ""}</div>
      <div class="kisi">“${esc(q.atama)}” — ${esc(q.ad)}</div></div>
      <button class="dugme" data-a="${geri}">${esc(t("tamam"))}</button>`, el => { const c = el.querySelector("#dk").getContext("2d"); c.imageSmoothingEnabled = false; karincaCiz(c, 8, 7, a, 1, 0); });
  }
  function duraklat() {
    if (katmanAcik && faz === "menu") return;
    durdu = true;
    panelAc(`<h2>${esc(t("duraklatildi"))}</h2>
      <button class="dugme" data-a="devam">▶ ${esc(t("devam"))}</button>
      ${faz === "plan" ? `<button class="dugme ikinci" data-a="sifirla2">↺ ${esc(t("sifirla"))}</button>` : ""}
      <button class="dugme ikinci" data-a="ayar2">⚙ ${esc(t("ayarlar"))}</button><button class="dugme ikinci" data-a="menu2">🏠 ${esc(t("menu"))}</button>`);
  }
  function devam() { durdu = false; paneliKapat(); }

  // ---------- gece hazırlığı ----------
  // konuk gecesi: haritadaki eski bir gece ya da arkadaş bağlantısı. Ana kayda yazılmaz; koloni numaraya göre sabit bir başlangıç ekibidir.
  function misafirOlustur(no) {
    no = clamp(no | 0, 1, 99999);
    const say = clamp(3 + Math.floor(no / 4), 3, Math.min(6, K.kapasite(K.seviye(no)) - 1)), kol = { tohum: K.hash("misafir", no) >>> 0, n: no, yiyecek: 3, sid: 0, ants: [], yuva: 1 };
    K.GUNLUK_KARINCALAR.slice(0, say).forEach(([ad, tr, kisi]) => { kol.sid++; kol.ants.push({ id: kol.sid, ad, tr, kisi, zafer: 0, dog: 1 }); });
    return { kol, spec: K.geceUret(kol, no) };
  }
  function bolumAc(no, s) {
    no = Math.floor(Number(no)); if (!(no >= 1) || KOLONI_OGR.demoAktif()) return;
    try { Cekicilik.kapat(); } catch (e) { /* çekirdek yok */ }
    const konuk = !!(s && (s.misafir || s.kaynak === "baglanti"));
    if (!konuk && (S.kol ? S.kol.n === no : no === 1)) geceKur("kamp"); else geceKur("mis", clamp(no, 1, 99999));
  }
  function geceKur(m, no) {
    paneliKapat(); durdu = false; mod = "gonder"; ipucuIsaret = null; pb = null; flash = [];
    if (m === "kamp") {
      if (!S.kol) { S.kol = K.kolOlustur((Math.random() * 4294967296) >>> 0); S.gece = null; kaydet(); }
      panelAc(`<h2>🌙 ${esc(t("hazirlaniyor"))}</h2><p>${esc(t("hazirlaniyorAlt"))}</p>`);
      setTimeout(() => {
        const kol = S.kol;
        if (!S.gece || S.gece.n !== kol.n) { S.gece = K.geceUret(kol, kol.n); kaydet(); }
        paneliKapat(); planBaslat("kamp", kol, S.gece);
      }, 40);
    } else if (m === "mis") {
      panelAc(`<h2>🤝 ${esc(t("hazirlaniyor"))}</h2><p>${esc(t("hazirlaniyorAlt"))}</p>`);
      setTimeout(() => { const d = misafirOlustur(no); paneliKapat(); planBaslat("mis", d.kol, d.spec); }, 40);
    } else {
      const bg = tarih();
      panelAc(`<h2>📅 ${esc(t("hazirlaniyor"))}</h2><p>${esc(t("hazirlaniyorAlt"))}</p>`);
      setTimeout(() => {
        if (S.gunluk.tarih !== bg || !S.gunluk.spec || !S.gunluk.kol) { const d = K.gunlukOlustur(bg); S.gunluk = { tarih: bg, en: S.gunluk.tarih === bg ? S.gunluk.en : 0, kol: d.kol, spec: d.spec }; kaydet(); }
        paneliKapat(); planBaslat("gun", S.gunluk.kol, S.gunluk.spec);
      }, 40);
    }
  }
  const modAd = () => C.mod === "kamp" ? t("gece", { n: C.spec.n }) : C.mod === "mis" ? t("misafirGece", { n: C.spec.n }) : C.mod === "demo" ? t("dm_baslik") : t("gunluk");
  function planBaslat(m, kol, spec) {
    const G = K.girdi(kol.ants, spec, spec.lv);
    C = { mod: m, t0: Date.now(), kol, spec, G, plan: { muhur: 0, yer: kol.ants.map(() => -1) }, sec: -1, ipucuN: 0, kay: [], sonuc: null, rap: null };
    onizle = K.onizle(G, 0); faz = "plan"; arkaYap(spec.lv); etiketKur();
    baslik(modAd());
    planGuncelle();
  }
  function planGuncelle() {
    if (!C || faz !== "plan") return;
    onizle = K.onizle(C.G, C.plan.muhur);
    const kul = maliyet(), ap = C.spec.ap, kalan = ap - kul, kamp = C.mod === "kamp";
    const tehditler = C.spec.t.map(h => {
      const su = h.k === "su" || h.k === "sel", ad = t("th_" + h.k + "_ad");
      return `<div class="tehdit${su ? " su" : ""}">${t("th_" + h.k + "_ic")} <b>${esc(ad)}</b> · ${t("th_" + h.k, { giris: esc(odaAd(h.giris)), hp: h.hp, dmg: h.dmg, kuyu: esc(odaAd(K.KUYU)) })}${h.gecik ? " · " + esc(t("gecikir", { n: h.gecik })) : ""}</div>`;
    }).join("");
    const koc = kocMetni();
    masa.innerHTML = `<div class="bilgi"><span class="gece">${esc(modAd())}</span>
        <span class="rozetci${kalan === 0 ? " biter" : ""}" id="hamle">${esc(t("hamle"))} ${kalan}/${ap}</span>${kamp ? `<span class="rozetci">🍞 ${C.kol.yiyecek}</span>` : ""}</div>
      ${tehditler}${koc ? `<div class="koc">${koc}</div>` : ""}
      <div class="mod"><button data-a="m-gonder" class="${mod === "gonder" ? "ac" : ""}">🐜 ${esc(t("modGonder"))}</button><button data-a="m-kapat" class="${mod === "kapat" ? "ac" : ""}">🧱 ${esc(t("modKapat"))}</button></div>
      <div class="karinca">${C.kol.ants.map((a, i) => {
        const y = C.plan.yer[i], yer = y >= 0 ? `<span class="yer">→ ${esc(odaAd(y))}</span>` : esc(odaAd(HOME));
        return `<div class="kar-k"><button class="kar${C.sec === i ? " sec" : ""}${y >= 0 ? " gonderildi" : ""}" data-a="kar" data-i="${i}"><canvas class="mk" width="10" height="7" data-i="${i}"></canvas><span class="ad"><b>${esc(adG(a.ad))}</b><small>${esc(ozAd(a.tr))} · ⚔${gucTop(a)}</small><small>${yer}</small></span></button><button class="kar d" data-a="detay" data-i="${i}" aria-label="${esc(t("detay"))}">ⓘ</button></div>`;
      }).join("")}</div>
      <div class="eylem"><button data-a="ipucu">💡 ${esc(t("ipucu"))}</button><button data-a="sifirla">↺ ${esc(t("sifirla"))}</button></div>
      <button class="baslat" data-a="baslat">🌙 ${esc(t("geceyiBaslat"))}</button>`;
    masa.querySelectorAll("canvas.mk").forEach(el => { const c = el.getContext("2d"); c.imageSmoothingEnabled = false; karincaCiz(c, 1, 1, C.kol.ants[+el.dataset.i], 1, 0); });
    KOLONI_OGR.balon();
  }
  function kocMetni() {
    if (!C || C.mod !== "kamp") return "";
    const n = C.spec.n, k = t("koc");
    if (k[n]) return k[n];
    return "";
  }

  // ---------- gece oynat ----------
  function baslat() {
    if (!C || faz !== "plan") return;
    KOLONI_OGR.balonBitir();
    C.kay = []; C.sonuc = K.simule(C.G, C.plan.muhur, C.plan.yer, C.kay);
    faz = "sim"; pb = { i: -1, ms: TIK, hiz: 1, log: [] }; onizle = null; ipucuIsaret = null; C.sec = -1; sabahT = 0; SFX.sabah && 0;
    simPanel(); baslik(t("geceOynuyor"));
  }
  function simPanel() {
    masa.innerHTML = `<div class="bilgi"><span class="gece">${esc(modAd())}</span><span class="rozetci">${esc(t("tur"))} <span id="turno">0</span></span></div>
      <div class="hizlar"><button data-a="hiz1" class="ac" id="h1">▶ ${esc(t("normal"))}</button><button data-a="hiz2" id="h2">▶▶ ${esc(t("hizli"))}</button><button data-a="atla">⏭ ${esc(t("atla"))}</button></div>
      <div class="gunluk-kayit" id="kayit"></div>`;
  }
  function olayYaz(e) {
    const A = C.kol.ants, ad = i => esc(adG(A[i].ad)), th = e.h != null ? t("th_" + C.spec.t[e.h].k + "_ad") : "";
    switch (e.tip) {
      case "belirdi": return [C.spec.t[e.h].k === "su" || C.spec.t[e.h].k === "sel" ? "b" : "o", t("o_belirdi", { t: th, oda: odaAd(e.node) })];
      case "yuru": return ["", t("o_yuru", { t: th, oda: odaAd(e.node) })];
      case "vurus": return ["n", t("o_vurus", { oda: odaAd(e.node), a: e.ants.map(i => adG(A[i].ad)).join(", "), dm: e.dm, hp: e.hp, t: th })];
      case "oldu": return ["o", t("o_oldu", { ad: adG(A[e.ant].ad) })];
      case "kacti": return ["i", t("o_kacti", { ad: adG(A[e.ant].ad) })];
      case "ikna": return ["i", t("o_ikna", { ad: adG(A[e.ant].ad), t: th })];
      case "yenildi": return ["i", t("o_yenildi", { t: th, oda: odaAd(e.node) })];
      case "tikali": return ["", t("o_tikali", { t: th })];
      case "geri": return ["i", t("o_geri", { t: th })];
      case "yumurta": return ["o", t("o_yumurta")];
      case "kaziyor": return ["o", t("o_kaziyor", { t: th })];
      case "kazdi": return ["o", t("o_kazdi", { t: th })];
      case "yiyor": return ["o", t("o_yiyor", { t: th })];
      case "doydu": return ["o", t("o_doydu", { t: th })];
      case "su": return ["b", t("o_su", { t: th, oda: odaAd(e.node) })];
      case "bogul": return ["o", t("o_bogul", { ad: adG(A[e.ant].ad) })];
      case "yumurtaSu": return ["o", t("o_yumurtaSu")];
      case "ambarSu": return ["o", t("o_ambarSu")];
      case "suDurdu": return ["b", t("o_suDurdu", { t: th })];
    }
    return null;
  }
  function turIlerle() {
    pb.i++;
    const s = C.kay[pb.i]; if (!s) return;
    const el = $("kayit"), tn = $("turno"); if (tn) tn.textContent = s.t;
    s.ev.forEach(e => {
      const y = olayYaz(e); if (!y) return;
      if (el) { const d = document.createElement("div"); d.className = "sat " + y[0]; d.textContent = y[1]; el.appendChild(d); el.scrollTop = el.scrollHeight; }
      if (e.tip === "vurus") SFX.vur(); else if (e.tip === "oldu" || e.tip === "bogul") SFX.ol(); else if (e.tip === "yenildi" || e.tip === "ikna") SFX.zafer(); else if (e.tip === "su" || e.tip === "belirdi") { const h = C.spec.t[e.h]; if (h && (h.k === "su" || h.k === "sel")) SFX.su(); } else if (e.tip === "kaziyor" || e.tip === "kazdi") SFX.kaz();
    });
    const sm = $("kayit"); if (sm && !sm.parentElement) return;
    if (pb.i >= C.kay.length - 1) pb.son = true;
  }
  function simGuncelle(dt) {
    if (!pb || pb.son && pb.bekle == null) { /* bitiş beklemesi aşağıda */ }
    if (pb.sonDur) return;
    pb.ms += dt * 1000 * pb.hiz;
    if (pb.ms >= TIK) {
      if (pb.son) { pb.sonDur = true; setTimeout(sabahGoster, azHareket() ? 200 : 500); return; }
      pb.ms = 0; turIlerle();
    }
  }
  function atla() { if (!pb || pb.sonDur) return; while (!pb.son) turIlerle(); pb.ms = TIK; pb.sonDur = true; sabahGoster(); }

  // ---------- sabah ----------
  function sabahGoster() {
    if (faz !== "sim") return;
    faz = "sabah"; sabahT = 0; const s = C.sonuc, kamp = C.mod === "kamp", sure = Math.round((Date.now() - (C.t0 || Date.now())) / 1000);
    pb = { i: C.kay.length - 1, ms: TIK, hiz: 1, son: true, sonDur: true };
    const A = C.kol.ants; let satir = "";
    const H = C.spec.t.map((h, i) => `${esc(t("th_" + h.k + "_ad"))}: ${esc(t("son_" + (s.sonuc[i] || "durdu")))}`).join(" · ");
    satir += `<div class="satir">${H}</div>`;
    if (s.olu.length) satir += `<div class="satir">💀 ${esc(t("kayip"))}: ${s.olu.map(i => esc(adG(A[i].ad))).join(", ")}</div>`;
    if (s.kacti.length) satir += `<div class="satir">🏃 ${esc(t("kactilar"))}: ${s.kacti.map(i => esc(adG(A[i].ad))).join(", ")}</div>`;
    if (s.eggs) satir += `<div class="satir">${s.depoK ? "🍞❌ " + esc(t("ambarYok")) : "🍞✔ " + esc(t("ambarVar"))}</div>`;
    let basl, yildiz = s.yildiz, ek = "", dugmeler = "";
    if (!s.eggs) {
      basl = t("cokusBasl"); SFX.cokus(); satir += `<div class="satir">🥚 ${esc(t("cokusAlt"))}</div>`;
      dugmeler = `<button class="dugme" data-a="tekrar">↺ ${esc(t("tekrarGece"))}</button>` + (kamp ? `<button class="dugme tehlike" data-a="yeniYuvaKabul">🐜 ${esc(t("yeniYuvaKur"))}</button>` : `<button class="dugme ikinci" data-a="menu">🏠 ${esc(t("menu"))}</button>`);
    } else {
      basl = t("sabahBasl"); SFX.sabah();
      if (kamp) {
        const u = K.uygula(C.kol, C.spec, s); C.rap = u;
        s.olu.forEach(i => { const a = A[i], q = t("kisiler")[a.kisi]; ek += `<div class="ani">📖 ${esc(q.ani.split("{ad}").join(adG(a.ad)).split("{n}").join(C.spec.n))}</div>`; });
        const r = u.rap;
        if (r.dogan) ek += `<div class="satir yeni">🥚→🐜 ${esc(t("dogdu", { ad: adG(r.dogan.ad), oz: ozAd(r.dogan.tr) }))}</div>`;
        if (r.siginan.length) ek += `<div class="satir yeni">🐜 ${esc(t("siginan", { a: r.siginan.map(x => adG(x.ad)).join(", ") }))}</div>`;
        if (r.veteran.length) ek += `<div class="satir yeni">🏆 ${esc(t("rutbeKazandi", { a: r.veteran.map(adG).join(", ") }))}</div>`;
        ek += `<div class="satir">🍞 ${C.kol.yiyecek} → ${u.kol.yiyecek}</div>`;
        if (r.seviyeAtladi) ek += `<div class="satir yeni">🕳 ${esc(t("yeniOda_" + K.seviye(u.kol.n)))}</div>`;
        if (r.hamleArti) ek += `<div class="satir yeni">🧱 ${esc(t("hamleArti"))}</div>`;
        const hk = t("hikaye"), notu = hk[C.spec.n] || t("genel")[C.spec.n % t("genel").length];
        ek += `<div class="not">${esc(notu)}</div>`;
        dugmeler = `<button class="dugme" data-a="kabul">${esc(t("sonrakiGece", { n: u.kol.n }))} →</button>` + `<button class="dugme ikinci" data-a="paylas">📤 ${esc(t("paylasGece"))}</button>` + (yildiz < 3 ? `<button class="dugme ikinci" data-a="tekrar">↺ ${esc(t("tekrarGece"))}</button>` : `<button class="dugme ikinci" data-a="tekrar">↺ ${esc(t("tekrarGece"))}</button>`);
      } else {
        if (C.mod === "gun") {
          const g = S.gunluk, once = S.seri.n, yeni = K.seriTamamla(S.seri, tarih()); S.seri = yeni; if (yildiz > g.en) g.en = yildiz; rozetKontrol(); kaydet();
          KOLONI_CEKIM.gunlukBitti({ no: C.spec.n, yildiz, ipucu: C.ipucuN, hamle: maliyet(), sure, tarih: tarih() });
          ek += `<div class="satir yeni">🔥 ${esc(t("seriAktif", { n: yeni.n }))}${yeni.n > once ? " (+1)" : ""}</div>`;
          dugmeler = `<button class="dugme" data-a="tekrar">↺ ${esc(t("tekrarGece"))}</button><button class="dugme ikinci" data-a="menu">🏠 ${esc(t("menu"))}</button>`;
        } else if (C.mod === "mis") {
          ek += `<div class="not">${esc(t("misafirNot"))}</div>`;
          KOLONI_CEKIM.misafirBitti({ no: C.spec.n, yildiz, ipucu: C.ipucuN, hamle: maliyet(), sure });
          dugmeler = `<button class="dugme" data-a="tekrar">↺ ${esc(t("tekrarGece"))}</button><button class="dugme ikinci" data-a="paylas">📤 ${esc(t("paylasGece"))}</button><button class="dugme ikinci" data-a="menu">🏠 ${esc(t("menu"))}</button>`;
        } else dugmeler = "";
      }
    }
    masa.innerHTML = `<div class="sabah"><h2>${s.eggs ? "☀ " : "🥚 "}${esc(basl)}</h2><div class="yildiz">${"<b>★</b>".repeat(yildiz)}${"★".repeat(3 - yildiz)}</div>${satir}${ek}</div>${dugmeler}`;
    masa.scrollTop = 0; baslik(basl);
    KOLONI_CEKIM.mekanikler(C.spec, s, C.mod, C.plan.muhur);
    if (C.mod === "demo") KOLONI_OGR.demoSabah(yildiz);
  }
  function kabul() {
    const u = C.rap, k0 = C.kol, s = C.sonuc;
    S.kol = u.kol; S.gece = null;
    s.olu.forEach(i => { const a = k0.ants[i]; S.anilar.push({ ad: a.ad, tr: a.tr, kisi: a.kisi, gece: C.spec.n, neden: clamp(s.neden[i], 0, 4) }); });
    if (S.anilar.length > 60) S.anilar = S.anilar.slice(-60);
    const st = S.stat; st.hayatta++; st.enGece = Math.max(st.enGece, C.spec.n); if (s.yildiz === 3) st.ucYildiz++; if (s.ikna) st.ikna++; if (s.yAyi) st.ayi++;
    if (C.spec.t.some(h => h.k === "sel") && s.eggs) st.sel++; if (u.rap.veteran.length) st.gazi++; st.enBuyuk = Math.max(st.enBuyuk, S.kol.ants.length);
    rozetKontrol(); kaydet();
    KOLONI_CEKIM.geceBitti({ no: C.spec.n, yildiz: s.yildiz, ipucu: C.ipucuN, hamle: maliyet(), sure: Math.round((Date.now() - (C.t0 || Date.now())) / 1000), kol: S.kol, sonuc: s, sel: C.spec.t.some(h => h.k === "sel") && s.eggs });
    geceKur("kamp");
  }
  function yeniYuvaKur() {
    S.stat.yeniYuva++; S.kol = K.kolOlustur((Math.random() * 4294967296) >>> 0); S.gece = null; S.kol.yuva = (S.kol.yuva || 1);
    rozetKontrol(); kaydet();
  }
  function rozetKontrol() {
    let yeni = false;
    ROZET.forEach(r => { if (!S.rozet[r.id] && r.ok(S)) { S.rozet[r.id] = true; yeni = true; } });
    if (yeni) { kaydet(); KOLONI_CEKIM.yenile(); }   // bildirim ve rozet ekranı ortak çekirdekte (tek rozet sistemi)
  }

  // ---------- olaylar ----------
  masa.addEventListener("click", e => {
    izinVer(); const b = e.target.closest("[data-a]"); if (!b || katmanAcik) return;
    const a = b.dataset.a, i = +b.dataset.i;
    switch (a) {
      case "m-gonder": mod = "gonder"; SFX.tik(); planGuncelle(); break;
      case "m-kapat": mod = "kapat"; C.sec = -1; SFX.tik(); planGuncelle(); break;
      case "kar": C.sec = C.sec === i ? -1 : i; mod = "gonder"; SFX.tik(); planGuncelle(); break;
      case "detay": detayAc(i, "plan-geri"); break;
      case "ipucu": ipucuAl(); break;
      case "sifirla": sifirla(); break;
      case "baslat": baslat(); break;
      case "hiz1": pb.hiz = 1; $("h1").classList.add("ac"); $("h2").classList.remove("ac"); break;
      case "hiz2": pb.hiz = 2.4; $("h2").classList.add("ac"); $("h1").classList.remove("ac"); break;
      case "atla": atla(); break;
      case "kabul": kabul(); break;
      case "tekrar": planBaslat(C.mod, C.kol, C.spec); SFX.tik(); break;
      case "yeniYuvaKabul": yeniYuvaKur(); geceKur("kamp"); break;
      case "menu": menuAc(); break;
      case "paylas": try { Cekicilik.bolumPaylas(C.spec.n); } catch (e) { /* çekirdek yok */ } break;
    }
  });
  katman.addEventListener("click", e => {
    izinVer(); const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    switch (a) {
      case "oyna": geceKur("kamp"); break;
      case "gunluk": geceKur("gun"); break;
      case "anilar": anilarAc(); break;
      case "rozetler": rozetlerAc(); break;
      case "nasil": nasilAc("menu"); break;
      case "ayar": ayarAc("menu"); break;
      case "ornek": KOLONI_OGR.demoBaslat(); break;
      case "cekAyar": try { Cekicilik.ac("ayarlar"); } catch (e) { /* çekirdek yok */ } break;
      case "dilSec": dilDegistir(b.dataset.k); break;
      case "menu": menuAc(); break;
      case "menu2": menuAc(); break;
      case "devam": devam(); break;
      case "sifirla2": devam(); sifirla(); break;
      case "ayar2": ayarAc("devam"); break;
      case "plan-geri": paneliKapat(); break;
      case "ses": sesYaz(!S.ses); ayarAc(ayarGeri); break;
      case "muz": S.muz = !S.muz; kaydet(); muzikAyarla(); ayarAc(ayarGeri); break;
      case "dil": dilAc(); break;
      case "yeniYuva": yeniYuvaOnay(); break;
      case "yeniYuvaEvet": yeniYuvaKur(); menuAc(); break;
    }
  });
  function sesYaz(b) { S.ses = !!b; kaydet(); muzikAyarla(); }
  function dilDegistir(k) {
    if (!DIL_VAR(k) || !DIL[k]) return;
    DILK = k; try { localStorage.setItem(DIL_ANAHTAR, k); } catch (e) { /* depolama kapalı */ }
    dilUygula(); try { Cekicilik.dilDegisti(); } catch (e) { /* çekirdek yok */ }
    dilAc();
  }
  function yeniYuvaOnay() { panelAc(`<h2>${esc(t("yeniYuva"))}</h2><p>${esc(t("yeniYuvaUyari"))}</p><button class="dugme tehlike" data-a="yeniYuvaEvet">${esc(t("evet"))}</button><button class="dugme ikinci" data-a="menu">${esc(t("vazgec"))}</button>`); }
  $("b-dur").addEventListener("click", () => { izinVer(); if (KOLONI_OGR.demoAktif()) return; if (katmanAcik) { if (durdu) devam(); return; } duraklat(); });
  document.addEventListener("keydown", e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (KOLONI_OGR.demoAktif()) return;
    const k = e.key;
    if (k === "p" || k === "P") { if (katmanAcik && durdu) devam(); else if (!katmanAcik) duraklat(); }
    else if (k === "Escape") { if (katmanAcik && durdu) devam(); else if (!katmanAcik) duraklat(); }
    else if ((k === "Enter" || k === " ") && !katmanAcik) { if (faz === "plan") { e.preventDefault(); baslat(); } else if (faz === "sabah") { e.preventDefault(); const b = masa.querySelector('[data-a="kabul"],[data-a="tekrar"]'); if (b) b.click(); } }
    else if ((k === "r" || k === "R") && faz === "plan" && !katmanAcik) sifirla();
  });

  function dilUygula() {
    document.documentElement.lang = dil(); document.documentElement.dir = RTL[dil()] ? "rtl" : "ltr"; document.title = t("ad"); $("b-ana-ad").textContent = t("ana");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    etiketKur(); if (faz === "plan") planGuncelle();
  }

  // ---------- döngü ----------
  let son = 0;
  function dongu(ts) {
    const dt = Math.min(.05, (ts - son) / 1000 || 0); son = ts;
    if (!durdu) tm += dt;
    if (faz === "sim" && !durdu && !katmanAcik && pb) simGuncelle(dt);
    if (faz === "sabah") sabahT += dt;
    sahneCiz(); requestAnimationFrame(dongu);
  }

  window.KOLONI_UI = { durum: () => ({ faz, mod }), C: () => C, S: () => S, t, geceKur, baslat, atla, odaDokun, muhurDegistir, menuAc, ayarAc, rozetlerAc, anilarAc, detayAc, kabul, planBaslat, nasilAc, sifirla, ipucuAl, secim: i => { C.sec = i; planGuncelle(); }, modDegis: m => { mod = m; planGuncelle(); }, ROZET };
  // çekirdek ve yardım modüllerine açılan küçük yüzey (game.js'in iç durumu dışarı sızdırılmaz)
  const HOOK = {
    S: () => S, K, t, dil, adG, esc, SFX, sesYaz, bolumAc, azDegisti: () => document.body.classList.toggle("az", azHareket()), azHareket,
    $, NODES, EDGES, HOME, ORTA, W, H: H, clamp, Rr, disk, sayi, karincaCiz, bocekCiz, tasCiz, noktaliCiz, polyYol, poliNokta, kenarNokta, yolCiz, arkaYap, odaAd, ozAd, ozAciklama,
    panelAc, paneliKapat, toast, menuAc, geceKur, planBaslat, planGuncelle, odaDokun, muhurDegistir, baslat, kaydet, maliyet: () => maliyet(),
    C: () => C, faz: () => faz, mod: () => mod, tm: () => tm, katmanAcik: () => katmanAcik, pbHiz: h => { if (pb) pb.hiz = h; }, cv, masa, katman, durdur: v => { durdu = !!v; }
  };
  KOLONI_CEKIM.kur(HOOK); KOLONI_OGR.kur(HOOK);
  Object.assign(window.KOLONI_UI, { dilDegistir, dilKodu: dil, misafirOlustur, bolumAc, adG, DIL_ADLARI, cekimHazir: () => KOLONI_CEKIM.hazir() });
  document.body.classList.toggle("az", azHareket());
  dilUygula(); menuAc(); requestAnimationFrame(dongu);
})();
