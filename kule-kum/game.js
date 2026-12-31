"use strict";
// Kule Kum · arayüz, çizim, ses. Oyun kuralları mantik.js'te (saf); burada yalnız sunum ve girdi var.
(function () {
  const K = window.KULE, DEMO = window.KULEDEMO;
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;   // ortak çekicilik çekirdeği (/cekicilik/); yoksa oyun yine çalışır
  const W = 160, H = 256, BH = 8, BT = 216, KEY = "kule-kum-v1", HANG = 98;
  const $ = id => document.getElementById(id);
  const kenet = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, u) => a + (b - a) * u;

  // ---------- kayıt (bozuk kayıtta çökmez, sıfırlar) ----------
  let bozukHam = null;   // bozuk kayıt SİLİNMEZ: ham metin "kule-kum-v1-bozuk" anahtarına bir kez yedeklenir
  function yukle() {
    let s = null;
    try { s = localStorage.getItem(KEY); } catch (e) { return K.varsayilanProfil(); }
    if (!s) return K.varsayilanProfil();
    try { return K.profilTemizle(JSON.parse(s)); }
    catch (e) { bozukHam = s.slice(0, 200000); return K.varsayilanProfil(); }
  }
  let P = yukle();
  function kaydet() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* özel mod / dolu depo: oyun yine çalışır */ } }

  // ---------- dil: t(), dilKodu(), dilAyarla() dil/dil.js içinde (genel) ----------
  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const azHareket = () => { try { if (C) return C.azHareket(); } catch (e) {} return !!(mq && mq.matches); };   // tek ayar: çekirdeğin "az hareket" anahtarı (eski P.az verisi silinmez, okunmaz)
  function bugunStr() { const d = new Date(), z = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }

  // ---------- ses ----------
  let ac = null, master = null, izin = false, muzikZ = null, muzikAdim = 0;
  function sesAc() {
    izin = true;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; } }
    if (ac && ac.state === "suspended") ac.resume().catch(() => {});
  }
  function ton(f, s, tip, v, f2, gec) {
    if (!ac || !P.ses || !izin) return;
    const t0 = ac.currentTime + (gec || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + s);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || .2, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + s);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + s + .03);
  }
  function gurultu(s, v, f) {
    if (!ac || !P.ses || !izin) return;
    const n = Math.floor(ac.sampleRate * s), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    fl.type = "lowpass"; fl.frequency.value = f || 700; g.gain.value = v || .3; src.buffer = b; src.connect(fl); fl.connect(g); g.connect(master); src.start();
  }
  const SFX = {
    birak() { ton(180, .12, "triangle", .12, 120); },
    yerles(lvl) { ton(90, .12, "sine", .35, 55); gurultu(.09, .22, 500); ton(240 + (lvl % 8) * 12, .05, "square", .05); },
    muk(c) { const f = 523 * Math.pow(1.0595, Math.min(c, 12) * 2); ton(f, .09, "square", .13); ton(f * 1.5, .12, "square", .1, 0, .07); },
    iska() { ton(300, .22, "sawtooth", .12, 110); },
    devril() { gurultu(.9, .5, 450); ton(80, .7, "sawtooth", .2, 35); },
    banka() { [660, 880, 1320].forEach((f, i) => ton(f, .14, "square", .12, 0, i * .08)); },
    uyari() { ton(140, .25, "sawtooth", .14, 100); ton(140, .25, "sawtooth", .14, 100, .35); },
    rozet() { [523, 659, 784, 1046].forEach((f, i) => ton(f, .14, "triangle", .16, 0, i * .09)); },
    tik() { ton(520, .05, "square", .07); },
    al() { ton(440, .08, "square", .1); ton(660, .1, "square", .1, 0, .07); }
  };
  const BAS = [110, 0, 110, 0, 138.6, 0, 146.8, 0, 110, 0, 110, 0, 164.8, 0, 146.8, 0, 98, 0, 98, 0, 123.5, 0, 130.8, 0, 98, 0, 98, 0, 146.8, 0, 130.8, 0];
  const LEAD = [440, 0, 0, 523, 0, 0, 659, 0, 587, 0, 0, 523, 0, 0, 440, 0, 392, 0, 0, 494, 0, 0, 587, 0, 523, 0, 0, 494, 0, 0, 392, 0];
  function muzikTik() {
    if (!ac || !P.muz || !izin || mod === "durak") return;
    const i = muzikAdim++ % BAS.length;
    if (BAS[i]) ton(BAS[i], .22, "triangle", .08);
    if (LEAD[i]) ton(LEAD[i], .16, "square", .035);
  }
  function muzikDurum() { const ister = P.muz && izin && !document.hidden; if (ister && !muzikZ) muzikZ = setInterval(muzikTik, 190); else if (!ister && muzikZ) { clearInterval(muzikZ); muzikZ = null; } }
  function titret(ms) { if (!azHareket() && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- temalar ----------
  const GOKLER = {
    gunduz: { b: ["#5fb4ee", "#74c2f2", "#8ccff5", "#a4dcf7", "#bfe8f9", "#d9f2fb"], sil: "#8dc79a", sil2: "#6fb27f", zemin: ["#e9c98a", "#d6b070", "#b8914f"], bulut: "#ffffff", yildiz: 0, g: { c: "#fff3a0", r: 8, x: 126, y: 40 } },
    gunbatimi: { b: ["#3a2a6a", "#6a3a7a", "#a84a78", "#e0687a", "#f59a6a", "#fbc98a"], sil: "#5a2f5e", sil2: "#432347", zemin: ["#c98a5a", "#a8693f", "#7e4a2a"], bulut: "#f9b2a0", yildiz: .25, g: { c: "#ffd58a", r: 13, x: 38, y: 168 } },
    gece: { b: ["#070b24", "#0d1438", "#141c4c", "#1d2860", "#273470", "#33427f"], sil: "#1a2450", sil2: "#121a3c", zemin: ["#8a7a5a", "#6e6048", "#4e4432"], bulut: "#3a4678", yildiz: 1, g: { c: "#f4f1d8", r: 7, x: 122, y: 42 } },
    col: { b: ["#b8793a", "#c98b48", "#d89c58", "#e4ad6a", "#edc07e", "#f4d092"], sil: "#a86a34", sil2: "#8a5428", zemin: ["#e2b068", "#c8924c", "#a07236"], bulut: "#e8c08a", yildiz: 0, g: { c: "#f8e6b0", r: 6, x: 120, y: 50 }, toz: 1 },
    aurora: { b: ["#04101c", "#08203a", "#0c3050", "#104060", "#14506e", "#185e78"], sil: "#0c2a3a", sil2: "#081c2a", zemin: ["#c4d6de", "#9ab0bc", "#6c8494"], bulut: "#2a5a6a", yildiz: 1, g: { c: "#dfe9ff", r: 6, x: 28, y: 50 }, aurora: 1 }
  };
  const TASRENK = {
    kum: [["#f4dfa8", "#dcbc7c", "#b0905a", "#7a6038"], ["#f0d49c", "#d3b073", "#a98652", "#745b34"], ["#f6e4b4", "#e0c488", "#b89862", "#80673c"], ["#eccf94", "#cfa96c", "#a08048", "#6e5430"]],
    tugla: [["#e88a68", "#c8583c", "#923a28", "#5e2418"], ["#e07e5e", "#bd5238", "#8a3626", "#58221a"], ["#ec9672", "#cc6040", "#98402c", "#62281c"], ["#d97654", "#b84c32", "#84321f", "#521e14"]],
    bazalt: [["#8892a2", "#5e6878", "#424a58", "#262c36"], ["#7e889a", "#566070", "#3c4452", "#222833"], ["#939eae", "#65707f", "#485060", "#2b313b"], ["#767f90", "#505a6a", "#383f4c", "#1f242e"]],
    altin: [["#fff4b0", "#f4cb44", "#c8961c", "#8a5e0a"], ["#ffec96", "#ecc03a", "#bc8a18", "#7e540a"], ["#fff8c4", "#f8d452", "#d0a024", "#92640e"], ["#ffe680", "#e8b830", "#b48214", "#784e08"]],
    neon: [["#44f0ff", "#9af8ff", "#1b6c78", "#0d101c"], ["#ff4fd8", "#ff9aea", "#7a1e66", "#0d101c"], ["#7cff5a", "#c2ffae", "#2e7a1e", "#0d101c"], ["#ffe44a", "#fff09a", "#7a6a10", "#0d101c"]]
  };
  const hh = (a, b) => { let x = (Math.imul(a + 7, 374761393) + Math.imul(b + 3, 668265263)) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

  function blokCiz(c, cx, ty, w, b, stil, kucuk) {
    const x = Math.round(cx - w / 2), y = Math.round(ty), ww = Math.round(w), h = BH, p = TASRENK[stil][(b.renk || 0) & 3], lv = b.lvl || 0;
    if (stil === "neon") {
      c.fillStyle = p[3]; c.fillRect(x, y, ww, h);
      c.fillStyle = p[0]; c.fillRect(x, y, ww, 1); c.fillRect(x, y + h - 1, ww, 1); c.fillRect(x, y, 1, h); c.fillRect(x + ww - 1, y, 1, h);
      c.globalAlpha = .3; c.fillStyle = p[1]; c.fillRect(x + 1, y + 1, ww - 2, 2); c.globalAlpha = .18; c.fillRect(x + 1, y + 3, ww - 2, 3); c.globalAlpha = 1;
    } else {
      c.fillStyle = p[1]; c.fillRect(x, y, ww, h);
      c.fillStyle = p[0]; c.fillRect(x, y, ww, 1); c.fillRect(x, y + 1, 1, h - 3);
      c.fillStyle = p[2]; c.fillRect(x, y + h - 2, ww, 2); c.fillRect(x + ww - 2, y + 1, 2, h - 2);
      c.fillStyle = p[3]; c.fillRect(x, y + h - 1, ww, 1); c.fillRect(x + ww - 1, y, 1, h);
      if (stil === "kum") { c.fillStyle = p[2]; for (let px = 2; px < ww - 3; px += 3) { const q = hh(lv * 31 + px, b.k || 0); if (q < .32) c.fillRect(x + px, y + 2 + Math.floor(q * 12) % 3, 1, 1); } }
      else if (stil === "tugla") { c.fillStyle = p[3]; c.globalAlpha = .55; c.fillRect(x + 1, y + 3, ww - 2, 1); const o = (lv & 1) ? 3 : 7; for (let px = o; px < ww - 2; px += 8) c.fillRect(x + px, y + 1, 1, 2); for (let px = o + 4; px < ww - 2; px += 8) c.fillRect(x + px, y + 4, 1, 2); c.globalAlpha = 1; }
      else if (stil === "bazalt") { c.fillStyle = p[3]; c.globalAlpha = .45; for (let px = 5; px < ww - 2; px += 6) c.fillRect(x + px, y + 1, 1, h - 3); c.globalAlpha = 1; }
      else if (stil === "altin") { c.fillStyle = "#fff"; c.globalAlpha = .8; c.fillRect(x + 2, y + 2, 2, 1); c.fillRect(x + Math.floor(ww * .6), y + 1, 1, 1); c.globalAlpha = .35; for (let k = 0; k < 4; k++) c.fillRect(x + 4 + k, y + 5 - k, 1, 1); c.globalAlpha = 1; }
    }
    if (b.tip === "agir") { c.fillStyle = "rgba(18,12,30,.5)"; c.fillRect(x + 1, y + 1, ww - 2, h - 2); c.fillStyle = "#d4d8e2"; c.fillRect(x + 2, y + 2, 2, 2); c.fillRect(x + ww - 4, y + 2, 2, 2); c.fillStyle = "#8a90a0"; c.fillRect(x + 2, y + 4, 2, 1); c.fillRect(x + ww - 4, y + 4, 2, 1); }
    else if (b.tip === "ziplayan") { c.fillStyle = "rgba(110,224,106,.22)"; c.fillRect(x + 1, y + 1, ww - 2, h - 2); c.fillStyle = "#58d65a"; for (let px = 3; px < ww - 3; px += 2) c.fillRect(x + px, y + 3 + ((px >> 1) & 1) * 2, 1, 2); }
    else if (b.tip === "buz") { c.fillStyle = "rgba(150,232,255,.5)"; c.fillRect(x + 1, y + 1, ww - 2, h - 2); c.fillStyle = "#fff"; c.globalAlpha = .9; for (let k = 0; k < 4; k++) c.fillRect(x + 3 + k, y + 5 - k, 1, 1); c.fillRect(x + ww - 6, y + 2, 2, 1); c.globalAlpha = 1; }
    if (!kucuk && b.off != null) {   // ◆ ağırlık merkezi
      const px = Math.round(cx + b.off), py = y + 3;
      c.fillStyle = "#000"; c.fillRect(px - 2, py, 5, 1); c.fillRect(px, py - 2, 1, 5); c.fillRect(px - 1, py - 1, 3, 3);
      c.fillStyle = "#fff"; c.fillRect(px - 1, py, 3, 1); c.fillRect(px, py - 1, 1, 3);
    }
  }

  // ---------- durum ----------
  const cv = $("tuval"), cx = cv.getContext("2d");
  cx.imageSmoothingEnabled = false;
  let S = null, mod = "menu", demo = true, gunlukMod = false, bugun = bugunStr();
  let kipN = "normal", lvlNo = 1, gunlukAnahtar = null, gunlukNo = 1, dm = null, nasilIv = 0, nasilAdim = 0, nasilT0 = 0;
  let parts = [], pops = [], debris = [], shake = 0, flash = 0, camY = 0, vt = 0, acc = 0, sonZ = 0, bitisT = 0, sonucBilgi = null, gorulenTip = {}, ipT = null, demoBekle = 0;
  const ra = () => azHareket() ? .25 : 1;
  const mekGor = {}, ogrSet = new Set();
  const OGR = ["ogr1", "ogr2", "ogr3", "ogr4", "ogr5", "ogr6"];

  // bir kerelik öğretici balonlar (çekirdek sayacında saklanır: "ogr_<id>"); eski ogretildi bayrağı olanlara gösterilmez
  function ogrYukle() { OGR.forEach(id => { if (KK_CK.sayac("ogr_" + id) > 0 || P.ogretildi) ogrSet.add(id); }); }
  function ogrYap(id) { if (ogrSet.has(id)) return false; ogrSet.add(id); KK_CK.olay("ogr_" + id); return true; }
  function mek(id) { if (mekGor[id]) return; mekGor[id] = 1; KK_CK.mekanik(id); }

  function yeniSeed() { return (Math.random() * 4294967296) >>> 0; }
  function kuleKur(seed, gunluk) { S = K.yeni({ seed, gunluk, up: gunluk ? null : P.up }); parts = []; pops = []; debris = []; camY = 0; shake = 0; flash = 0; acc = 0; bitisT = 0; sonucBilgi = null; gorulenTip = {}; }

  // çekirdeğin haritası / günlük ekranı buraya "oyna" der
  function oyna(no, kip, bilgi) {
    if (kip === "gunluk") { gunlukAnahtar = (bilgi && bilgi.anahtar) || bugunStr(); gunlukNo = no || 1; oyunBasla(true); }
    else oyunBasla(false, kip, no);
  }
  function oyunBasla(gunluk, kip, no) {
    sesAc(); muzikDurum(); ornekDurdur(); KK_CK.bekle(true);
    bugun = bugunStr(); gunlukMod = !!gunluk; demo = false; mod = "oyun";
    let seed;
    if (gunluk) { kipN = "gunluk"; if (!gunlukAnahtar) gunlukAnahtar = bugun; seed = K.hash32("kule-kum:" + gunlukAnahtar); }
    else { kipN = kip || "normal"; lvlNo = no || (P.bol + 1); seed = K.hash32("kule-kum-bolum:" + lvlNo); }   // bölüm = sabit tohumlu kule (bağlantıyla paylaşılabilir)
    kuleKur(seed, gunluk);
    panelKapat(); arayuzGoster(true); hudGuncelle(true);
    if (!P.ogretildi) ipucu(t("ogr1"), 4.5);
    $("ust-baslik").textContent = gunluk ? "📅 " + t("gunlukBitti") : t("ad");
  }
  function yenidenBasla() { if (gunlukMod) oyunBasla(true); else oyunBasla(false, kipN, kipN === "normal" ? 0 : lvlNo); }
  function ilkSoruGerek() { return KK_CK.hazir && KK_CK.sayac("ogreticiSorusu") === 0 && P.say.kule === 0 && !P.ogretildi && !(P.bol > 0); }
  function maskotEkle() { const m = KK_CK.maskot(56, "mutlu"), k = $("mk"); if (m && k) k.appendChild(m); }
  function menuAc() {
    mod = "menu"; demo = true; ornekDurdur(); kuleKur(yeniSeed(), false); demoBekle = 0; arayuzGoster(false); ipucuKapat(); KK_CK.bekle(false);
    $("ust-baslik").textContent = t("ad");
    if (ilkSoruGerek()) { KK_CK.olay("ogreticiSorusu"); panel(`<div class="panel"><div id="mk" class="mk"></div><h1>${t("ad")}</h1><p>${t("ilkSoru")}</p>
      <button class="dugme" data-e="ornek">🎬 ${t("izle")}</button><button class="dugme ikinci" data-e="menu">${t("sonra")}</button></div>`); maskotEkle(); return; }
    const g = P.gun, bugunOynadi = g.enIyiGun === bugun, seri = KK_CK.seri().uzunluk;
    const gunSub = bugunOynadi ? t("gunlukBugun", { n: g.enIyi }) : t("gunlukYeni");
    panel(`<div class="panel"><div id="mk" class="mk"></div><h1>${t("ad")}</h1><p class="alt">${t("alt")}</p>
      <div class="kum-bakiye">⛁ ${P.kum} ${t("kum")} · 🏆 ${P.best}</div>
      <button class="dugme" data-e="oyna">▶ ${t("oyna")}</button>
      <button class="dugme ikinci iki" data-e="gunluk">📅 ${t("gunluk")}<small>${seri > 0 ? "🔥 " + t("seriGun", { n: seri }) + " · " : ""}${gunSub}</small></button>
      <div class="sira"><button class="dugme ikinci kucuk" data-e="atolye">🛠️ ${t("atolye")}</button><button class="dugme ikinci kucuk" data-e="kolek">🗺️ ${t("koleksiyon")}</button></div>
      <div class="sira"><button class="dugme ikinci kucuk" data-e="ayar">⚙️ ${t("ayarlar")}</button><button class="dugme ikinci kucuk" data-e="nasil">❔ ${t("nasil")}</button></div>
      <button class="dugme ikinci kucuk" data-e="ornek">🎬 ${t("ornek")}</button></div>`);
    maskotEkle();
  }
  function arayuzGoster(oyunda) { $("hud").classList.toggle("gizli", !oyunda); $("kontrol").classList.toggle("gizli", !oyunda); olcekleSoon(); }
  function ipucu(s, sn) { const e = $("ipucu"); e.textContent = s; e.classList.remove("gizli"); clearTimeout(ipT); ipT = setTimeout(() => e.classList.add("gizli"), (sn || 3.5) * 1000); }
  function ipucuKapat() { clearTimeout(ipT); $("ipucu").classList.add("gizli"); }
  function panel(h) { clearInterval(nasilIv); nasilIv = 0; const k = $("katman"); k.innerHTML = h; k.classList.remove("gizli"); }
  function panelKapat() { clearInterval(nasilIv); nasilIv = 0; $("katman").classList.add("gizli"); $("katman").innerHTML = ""; }

  function duraklat() {
    if (mod !== "oyun") return;
    mod = "durak"; muzikDurum();
    panel(`<div class="panel"><h2>⏸ ${t("durakladi")}</h2>
      <button class="dugme" data-e="devam">▶ ${t("devam")}</button>
      <button class="dugme ikinci" data-e="yeni">↻ ${t("yeniKule")}</button>
      <button class="dugme ikinci" data-e="ayar2">⚙️ ${t("ayarlar")}</button>
      <button class="dugme ikinci" data-e="menu">🏠 ${t("menu")}</button><p class="alt">${t("klavye")}</p></div>`);
  }
  function devam() { if (mod !== "durak") return; mod = "oyun"; panelKapat(); sonZ = 0; muzikDurum(); }

  // ---------- olaylar ----------
  function topY() { return BT - BH * (S ? S.tower.length : 0); }
  function pop(x, y, txt, col, sn) { pops.push({ x, y, txt, col: col || "#fff0d0", life: sn || 1.1, vy: -16 }); }
  function toz(x, y, n, col) { if (azHareket()) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 40, vy: -Math.random() * 30 - 5, life: .45 + Math.random() * .3, c: col || "#e9d3a4" }); }
  function ornekBanka() { SFX.banka(); for (let i = 0; i < 18; i++) parts.push({ x: W / 2 + (Math.random() - .5) * 60, y: topY() + 8, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 60, life: 1, c: "#f6cf62" }); }
  function olaylar() {
    const ev = S.olay.splice(0, S.olay.length), oyunda = mod === "oyun" && !demo;
    for (const e of ev) {
      if (e.t === "birak") { if (!demo) SFX.birak(); }
      else if (e.t === "yerlesti") {
        const y = BT - BH * e.lvl;
        pop(e.x, y - 6, "+" + (e.val + e.bonus), e.muk ? "#f6cf62" : "#fff0d0");
        if (e.muk) { pop(e.x, y - 16, (e.combo > 1 ? t("kombo") + " ×" + e.combo : t("mukemmel")), "#9bf08a", 1.3); for (let i = 0; i < 6; i++) parts.push({ x: e.x + (Math.random() - .5) * 20, y: y, vx: (Math.random() - .5) * 50, vy: -20 - Math.random() * 30, life: .6, c: "#fff3a0" }); if (!demo) SFX.muk(e.combo); titret(12); }
        else if (!demo) SFX.yerles(e.lvl);
        toz(e.x - 8, y + 6, 4); toz(e.x + 8, y + 6, 4);
        shake = Math.max(shake, e.tip === "agir" ? 2.4 : 1.1);
        if (oyunda) {
          if (!P.ogretildi) { if (e.lvl === 1) ipucu(t("ogr2"), 5); else if (e.lvl === 3) ipucu(t("ogr3"), 5.5); else if (e.lvl >= 8) { P.ogretildi = true; kaydet(); } }
          if (e.muk && ogrYap("ogr4")) ipucu(t("ogr4"), 4.5);
          else if (e.lvl === 6 && S.pot > 0 && ogrYap("ogr5")) ipucu(t("ogr5"), 5.5);
          if (e.lvl >= 4) mek("denge");
          if (e.tip === "agir") mek("agir"); else if (e.tip === "buz") mek("buz");
          if (e.muk) mek("hiza");
        }
      } else if (e.t === "kacti") {
        pop(e.x, topY() - 30, t("kacti"), "#e8604c", 1); flash = .25; shake = Math.max(shake, 1.5);
        if (!demo) { SFX.iska(); if (oyunda) ipucu(t("kacanHak", { n: K.MAX_KACAN - e.kacan }), 1.8); titret(30); }
      } else if (e.t === "devrildi") {
        for (let i = 0; i < S.enkaz.length; i++) {
          const b = S.enkaz[i], lvl = S.tower.length + i + 1;
          debris.push({ x: b.x + (S.egim * BH * lvl), y: BT - BH * lvl, vx: e.yon * (14 + Math.random() * 40 + i * 4), vy: -10 - Math.random() * 40, ang: 0, va: e.yon * (.8 + Math.random() * 2.6), b });
        }
        shake = 4; flash = .35; if (!demo) { SFX.devril(); titret(80); }
      } else if (e.t === "bitti") { if (mod === "ornek") ornekBanka(); else if (oyunda) bitisIsle(); }
      else if (e.t === "depremUyari") { if (!demo) { SFX.uyari(); if (oyunda) { ipucu("⚠ " + t("depremUyari") + " — " + t("banka") + "?", 2.6); mek("deprem"); } } }
      else if (e.t === "depremBitti") { pop(W / 2, 60, "✓", "#9bf08a", 1.2); }
    }
    // yeni blok türü ilk kez göründüyse bir kerelik açıklama
    if (oyunda && S.faz === "hazir" && S.mevcut.tip !== "normal" && !gorulenTip[S.mevcut.tip] && P.say.tipler[S.mevcut.tip] === 0) { gorulenTip[S.mevcut.tip] = 1; ipucu(t("tip_" + S.mevcut.tip), 3.5); }
    // ilk rüzgâr: açıklayıcı balon + bilgi kartı
    if (oyunda && S.faz !== "bitti" && K.ruzgarGenlik(S.n) > 0 && S.n >= 4) { if (ogrYap("ogr6")) ipucu(t("ogr6"), 5); mek("ruzgar"); }
  }
  function bitisIsle() {
    if (S.isledi) return; S.isledi = true;
    const r = K.bitisIsle(P, S.sonuc, gunlukMod, bugun, gunlukMod ? "normal" : kipN); P = r.profil; sonucBilgi = r; kaydet();
    if (S.sonuc.tur === "banka") ornekBanka();
    else if (S.sonuc.tur === "devrildi" && S.sonuc.sebep === "denge") mek("taban");
    if (S.sonuc.tur === "banka" && S.sonuc.kat >= 1) mek("risk");
    if (r.rozet.length) setTimeout(() => SFX.rozet(), 600);
    KK_CK.bitti({ kip: kipN, no: gunlukMod ? gunlukNo : (r.sayilir ? P.bol : lvlNo), yildiz: r.yildiz, kat: S.sonuc.kat, sure: Math.round(S.t), anahtar: gunlukAnahtar });
  }
  function sonucGoster() {
    const s = S.sonuc, r = sonucBilgi || { rozet: [], rekor: false, eskiBest: P.best, yildiz: 0 }; mod = "bitti"; arayuzGoster(true); $("kontrol").classList.add("gizli"); ipucuKapat();
    const baslik = t("sonuc_" + s.tur);
    let rekorH;
    if (r.rekor) rekorH = `<div class="rekor-satir yeni">🏆 ${t("yeniRekor")} (${s.kazanc})</div>`;
    else rekorH = `<div class="rekor-satir">${r.eskiBest > 0 ? t("rekoreKaldi", { n: Math.max(1, r.eskiBest - s.kazanc + 1) }) + " · 🏆 " + r.eskiBest : t("rekorYok")}</div>`;
    let sebep = "";
    if (s.tur === "devrildi") sebep = `<div class="not">${t("sebep_" + (s.sebep || "denge"))}</div>`;
    else if (s.tur === "kacirdi") sebep = `<div class="not">${t("sebep_kacirdi")}</div>`;
    const sg = K.UP.sigorta.deger[S.up.sigorta];
    const keep = s.tur === "devrildi" ? `<div class="not altin">${t("sigortaNot", { p: Math.round(sg * 100) })}</div>` : "";
    const yk = gunlukMod ? Math.max(1, r.yildiz || 0) : (r.sayilir ? r.yildiz : 0);
    const yildizH = yk > 0 ? `<div class="not altin">⭐ ${t("yildizKazan", { n: yk })}</div>` : (!gunlukMod && !(r.yildiz > 0) ? `<div class="not">${t("kisaKule")}</div>` : "");
    const seri = gunlukMod ? `<div class="not iyi">🔥 ${t("seriGun", { n: KK_CK.seri().uzunluk })}</div>` : "";
    panel(`<div class="panel"><h2>${baslik}</h2>
      <div class="sonuc-liste"><div><span>${t("katSatir")}</span><b>${s.kat}</b></div><div><span>${t("mukSatir")}</span><b>${s.mukemmel}</b></div><div><span>${t("kombSatir")}</span><b>×${s.maxCombo}</b></div><div><span>${t("havuzSatir")}</span><b>${s.pot}</b></div><div><span>${t("kazancSatir")}</span><b>+${s.kazanc} ⛁</b></div></div>
      ${rekorH}${keep}${sebep}${yildizH}${seri}
      <button class="dugme" data-e="yeni" id="b-yeni">↻ ${t("yeniKule")}</button>
      <div class="sira"><button class="dugme ikinci kucuk" data-e="atolye2">🛠️ ${t("atolye")}</button><button class="dugme ikinci kucuk" data-e="menu">🏠 ${t("menu")}</button></div></div>`);
    const b = $("b-yeni"); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
    KK_CK.bekle(false);   // bildirimler/bilgi kartları sonuç ekranı çizildikten sonra gösterilir
  }

  // ---------- giriş ----------
  function birakGir() {
    if (mod === "menu" || mod === "durak" || mod === "bitti") return;
    if (!S || mod !== "oyun") return;
    sesAc(); muzikDurum(); K.birak(S);
  }
  function bankaGir() { if (mod !== "oyun" || !S) return; sesAc(); K.banka(S); }
  cv.addEventListener("pointerdown", e => { e.preventDefault(); birakGir(); });
  $("b-birak").addEventListener("pointerdown", e => { e.preventDefault(); birakGir(); });
  $("b-banka").addEventListener("pointerdown", e => { e.preventDefault(); bankaGir(); });
  $("b-dur").addEventListener("click", () => { sesAc(); if (mod === "oyun") duraklat(); else if (mod === "durak") devam(); });
  $("b-atla").addEventListener("click", () => { ornekDurdur(); menuAc(); });
  document.addEventListener("keydown", e => {
    if (e.repeat) return;
    const k = e.key;
    if (mod === "oyun") {
      if (k === " " || k === "ArrowDown" || k === "Enter") { e.preventDefault(); birakGir(); }
      else if (k === "b" || k === "B") bankaGir();
      else if (k === "p" || k === "P" || k === "Escape") duraklat();
      else if (k === "r" || k === "R") yenidenBasla();
    } else if (mod === "durak") { if (k === "p" || k === "P" || k === "Escape") devam(); }
    else if (mod === "ornek") { if (k === "Escape") { ornekDurdur(); menuAc(); } }
    else if (mod === "bitti") { if (k === "r" || k === "R" || k === " ") { e.preventDefault(); yenidenBasla(); } }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && mod === "oyun") duraklat(); muzikDurum(); });
  window.addEventListener("blur", () => { if (mod === "oyun") duraklat(); });

  $("katman").addEventListener("click", e => {
    const b = e.target.closest("[data-e]"); if (!b || b.disabled) return;
    sesAc(); muzikDurum();
    const a = b.getAttribute("data-e");
    if (a === "oyna") oyunBasla(false, "normal");
    else if (a === "gunluk") { if (KK_CK.hazir) KK_CK.ac("gunluk"); else { gunlukAnahtar = bugunStr(); oyunBasla(true); } }
    else if (a === "kolek") KK_CK.ac("harita");
    else if (a === "susler") KK_CK.ac("susler");
    else if (a === "ckayar") KK_CK.ac("ayarlar");
    else if (a === "ogretmen") KK_CK.ac("ogretmen");
    else if (a === "yeni") yenidenBasla();
    else if (a === "menu") menuAc();
    else if (a === "devam") devam();
    else if (a === "atolye" || a === "atolye2") atolye(a === "atolye2" ? "bitti" : "menu");
    else if (a === "ayar" || a === "ayar2") ayarlar(a === "ayar2" ? "durak" : "menu");
    else if (a === "nasil") nasil("menu");
    else if (a === "ornek") ornekBasla();
    else if (a === "dilp") dilPanel(geriHedef);
    else if (a === "nasil-onceki") nasilGit(-1);
    else if (a === "nasil-sonraki") nasilGit(1);
    else if (a === "geri") { if (geriHedef === "durak") duraklatYeniden(); else if (geriHedef === "bitti") sonucGoster(); else menuAc(); }
    else if (a === "ayar-geri") ayarlar(geriHedef);
    else if (a.indexOf("al:") === 0) { const [, tur, id] = a.split(":"); al(tur, id); }
    else if (a.indexOf("dil:") === 0) { dilAyarla(a.slice(4)); KK_CK.dilDegisti(); metinlerYenile(); dilPanel(geriHedef); }
    else if (a === "ses") { P.ses = !P.ses; kaydet(); if (P.ses) SFX.tik(); ayarlar(geriHedef); }
    else if (a === "muz") { P.muz = !P.muz; kaydet(); muzikDurum(); ayarlar(geriHedef); }
  });
  let geriHedef = "menu";
  function duraklatYeniden() { mod = "oyun"; duraklat(); }

  // ---------- paneller ----------
  function ayarlar(geri) {
    geriHedef = geri || geriHedef;
    panel(`<div class="panel"><h2>⚙️ ${t("ayarlar")}</h2>
      <div class="satir"><span>🔊 ${t("ses")}</span><button class="dugme ikinci" data-e="ses">${P.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>🎵 ${t("muzik")}</span><button class="dugme ikinci" data-e="muz">${P.muz ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>🌐 ${t("dil")}</span><button class="dugme ikinci dil-ad" data-e="dilp" lang="${dilKodu()}">${DIL_ADLARI[dilKodu()]}</button></div>
      <button class="dugme ikinci" data-e="ckayar">♿ ${t("ayrintiAyar")}</button>
      <button class="dugme ikinci" data-e="ogretmen">🎓 ${t("ogretmenEkran")}</button>
      <button class="dugme" data-e="geri">${geriOk()} ${t("geri")}</button></div>`);
  }
  function dilPanel(geri) {
    geriHedef = geri || geriHedef; const kod = dilKodu();
    panel(`<div class="panel"><h2>🌐 ${t("dilSec")}</h2><div class="dil-izgara">${DIL_SIRA.map(k => `<button class="dil-d${k === kod ? " secili" : ""}" data-e="dil:${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}" aria-pressed="${k === kod}">${DIL_ADLARI[k]}</button>`).join("")}</div>
      <button class="dugme" data-e="ayar-geri">${geriOk()} ${t("geri")}</button></div>`);
  }
  function atolye(geri) {
    geriHedef = geri || geriHedef;
    let up = "";
    for (const id in K.UP) {
      const u = K.UP[id], sv = P.up[id], max = sv >= u.maks, f = max ? 0 : u.maliyet[sv];
      let pips = ""; for (let i = 0; i < u.maks; i++) pips += `<i class="${i < sv ? "d" : ""}"></i>`;
      up += `<div class="kart"><div class="gov"><b>${t("up_" + id)}</b><small>${t("up_" + id + "_a")}</small><span class="pip">${pips}</span></div>
        <button class="dugme ikinci" data-e="al:up:${id}" ${max || P.kum < f ? "disabled" : ""}>${max ? t("maks") : "⛁ " + f}</button></div>`;
    }
    panel(`<div class="panel"><h2>🛠️ ${t("atolyeBaslik")}</h2><div class="kum-bakiye">⛁ ${P.kum} ${t("kum")}</div>
      <h3>${t("yukseltme")}</h3>${up}
      <button class="dugme ikinci" data-e="susler">🎀 ${t("susler")}</button>
      <button class="dugme" data-e="geri">${geriOk()} ${t("geri")}</button></div>`);
  }
  function al(tur, id) {
    const r = K.satinAl(P, tur, id);
    if (r.ok) { P = r.profil; kaydet(); SFX.al(); } else SFX.tik();
    atolye(geriHedef);
  }

  // ---------- 'Nasıl oynanır?' : 10 adımlı, canlı çizimli ----------
  const geriOk = () => dilKodu() === "ar" ? "▶" : "◀", ileriOk = () => dilKodu() === "ar" ? "◀" : "▶";   // sağdan sola yazıda oklar yön değiştirir
  const NASIL_N = 10;
  function nasil(geri) {
    geriHedef = geri || geriHedef; nasilAdim = 0; nasilGoster();
  }
  function nasilGit(d) {
    if (nasilAdim + d >= NASIL_N) { geriHedef === "durak" ? duraklatYeniden() : menuAc(); return; }
    nasilAdim = Math.max(0, nasilAdim + d); nasilGoster();
  }
  function nasilGoster() {
    const i = nasilAdim, son = i === NASIL_N - 1;
    panel(`<div class="panel nasil"><h2>❔ ${t("nasil")}</h2>
      <canvas id="nc" width="160" height="112" aria-hidden="true"></canvas>
      <div class="n-sayac">${t("adimSayi", { n: i + 1, m: NASIL_N })}</div>
      <h3 class="n-baslik">${t("h" + (i + 1))}</h3><p class="n-metin">${t("x" + (i + 1))}</p>
      ${i === 1 || i === 2 ? `<p class="alt">${t("klavye")}</p>` : ""}
      <div class="sira"><button class="dugme ikinci" data-e="nasil-onceki" aria-label="${t("geri")}" ${i === 0 ? "disabled" : ""}>${geriOk()}</button><button class="dugme" data-e="nasil-sonraki">${son ? "✓ " + t("anladim") : t("ileri") + " " + ileriOk()}</button></div>
      <button class="dugme ikinci kucuk" data-e="ornek">🎬 ${t("ornek")}</button>
      <button class="dugme ikinci kucuk" data-e="geri">${geriOk()} ${t("geri")}</button></div>`);
    nasilT0 = performance.now(); nasilCiz(); nasilIv = setInterval(nasilCiz, 60);
    const p = document.querySelector("#katman .panel"); if (p) p.scrollTop = 0;
  }
  function nasilCiz() {
    const c = $("nc"); if (!c || !c.isConnected) { clearInterval(nasilIv); nasilIv = 0; return; }
    const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    const tm = azHareket() ? 1.3 : (performance.now() - nasilT0) / 1000, i = nasilAdim, st = P.tas;
    const blk = (x, y, w, r, o, tip) => blokCiz(g, x, y, w, { renk: r & 3, lvl: r + 2, k: r * 5, off: o, tip }, st, o === undefined);
    const ym = (s, x, y, px, col) => { g.font = "700 " + px + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; if (!/\p{Extended_Pictographic}/u.test(s)) { g.lineWidth = 3; g.strokeStyle = "#000"; g.strokeText(s, x, y); } g.fillStyle = col || "#fff0d0"; g.fillText(s, x, y); };
    const em = (s, x, y, px) => { g.font = px + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(s, x, y); };
    const kule = (x, n, w, sw) => { for (let k = 0; k < n; k++) blk(x + (sw ? sw(k) : 0), 76 - k * 8, w || 34, k, undefined); };
    const dugme = (x, w, col, s, bas) => { const y0 = 89 + (bas ? 2 : 0); g.fillStyle = "#000"; g.fillRect(x, y0, w, 19); g.fillStyle = col; g.fillRect(x + 1, y0 + 1, w - 2, bas ? 15 : 17); ym(s, x + w / 2, y0 + 9, 11, "#2b1d05"); };
    const sky = ["#6fc3f0", "#8ccff5"]; g.fillStyle = sky[0]; g.fillRect(0, 0, 160, 112); g.fillStyle = sky[1]; g.fillRect(0, 40, 160, 44);
    g.fillStyle = "#d6b070"; g.fillRect(0, 84, 160, 28); g.fillStyle = "#b8914f"; g.fillRect(0, 84, 160, 1);
    const dusSahne = (butonlar) => {   // vinç sallanır → bırak → iner (3 sn döngü)
      const ph = tm % 3, bx = ph < 1.8 ? 80 + 34 * Math.sin((ph - 1.8) * 1.745) : 80;
      g.fillStyle = "#4a4e5c"; g.fillRect(0, 6, 160, 3);
      kule(80, 3, 34); const ty = 52;
      if (ph < 1.8) { g.fillStyle = "#fff"; g.globalAlpha = .45; for (let y = 28; y < ty - 1; y += 4) g.fillRect(Math.round(bx), y, 1, 2); g.globalAlpha = 1; blk(bx, 16, 30, 3, undefined); g.fillStyle = "#222"; g.fillRect(Math.round(bx), 9, 1, 7); }
      else if (ph < 2.2) { const u = (ph - 1.8) / .4; blk(80, 16 + (ty - 16) * u * u, 30, 3, undefined); }
      else blk(80, ty, 30, 3, undefined);
      if (butonlar) { const bas = ph > 1.65 && ph < 1.95; dugme(8, 44, "#9bf08a", "🏦", false); dugme(58, 94, "#ffd96e", "▼", bas); em("👆", 105, bas ? 100 : 96, 18); }
    };
    if (i === 0) {   // amaç: kule büyür, banka
      const n = 1 + Math.floor((tm * 1.1) % 7); kule(60, n, 34); em("🏦", 128, 62, 22); ym("💰 " + n * 15, 128, 40, 11, "#f6cf62"); g.fillStyle = "#fff"; g.fillRect(100, 60, 14, 2); g.fillRect(112, 58, 2, 6);
    } else if (i === 1) dusSahne(true);
    else if (i === 2) dusSahne(false);
    else if (i === 3) {   // ağırlık merkezi: ◆ desteğin üstünde → durur; dışında → devrilir
      const sh = 26 * Math.sin(tm * .9), ok = Math.abs(sh) <= 17;
      kule(80, 2, 36); g.fillStyle = ok ? "#7fdc6a" : "#e8604c"; g.fillRect(62, 68, 36, 2);
      if (ok) blk(80 + sh, 60, 26, 2, 0); else { g.save(); const sg = sh > 0 ? 1 : -1; g.translate(80 + sg * 18, 68); g.rotate(sg * Math.min(.9, (Math.abs(sh) - 17) * .12)); g.translate(-(80 + sg * 18), -68); blk(80 + sh, 60, 26, 2, 0); g.restore(); }
      ym(ok ? "✓" : "✗", 130, 40, 22, ok ? "#7fdc6a" : "#e8604c"); em("◆", 130, 62, 14);
    } else if (i === 4) {   // mükemmel + kombo
      const st2 = Math.floor((tm * .8) % 4); kule(70, 1 + st2, 34); ym("×" + (st2 + 1), 120, 40, 20, "#f6cf62");
      if (st2 > 0) { for (let k = 0; k < 5; k++) { const a = tm * 5 + k * 1.3; em("✨", 70 + Math.cos(a) * 24, 76 - st2 * 8 + Math.sin(a) * 6, 9); } ym("★", 120, 62, 12, "#9bf08a"); }
    } else if (i === 5) {   // havuz → banka
      const ph = tm % 4.2, n = Math.min(6, 1 + Math.floor(ph * 1.6)), pot = n * 17; kule(36, n, 34);
      ym("💰 " + pot, 100, 28, 12, "#f6cf62"); em("🏦", 136, 52, 20);
      if (ph > 3) { dugme(86, 60, "#9bf08a", "🏦 +" + pot, ph > 3.2 && ph < 3.5); em("👆", 118, ph > 3.2 && ph < 3.5 ? 102 : 98, 18); for (let k = 0; k < 4; k++) { const u = Math.min(1, (ph - 3.3) / .8 + k * -.1); if (u > 0) em("💰", 100 + (136 - 100) * u, 80 - 28 * u, 9); } }
      else dugme(86, 60, "#5a8a50", "🏦", false);
    } else if (i === 6) {   // çeşitler
      const zp = Math.abs(Math.sin(tm * 3)) * 6;
      blk(28, 56, 34, 0, undefined, "agir"); ym("×2", 28, 40, 10, "#f6cf62");
      blk(80, 56 - zp, 34, 1, undefined, "ziplayan"); ym("↔", 80, 36, 12, "#9bf08a");
      blk(132, 56, 34, 2, undefined, "buz"); ym("🧊", 132, 40, 11);
      g.fillStyle = "#000"; g.globalAlpha = .25; g.fillRect(64, 66, 34, 2); g.globalAlpha = 1;
    } else if (i === 7) {   // rüzgâr + deprem
      for (let k = 0; k < 6; k++) { const sw = Math.sin(tm * 2.4) * k * .9 + k * 1.2; blk(40 + sw, 76 - k * 8, 30, k, undefined); }
      ym("💨", 22, 24, 14); g.fillStyle = "#9bf08a"; for (let k = 0; k < 3; k++) { g.fillRect(8 + k * 6, 36, 1, 5); g.fillRect(9 + k * 6, 37, 1, 3); g.fillRect(10 + k * 6, 38, 1, 1); }
      const q = Math.sin(tm * 38) * 2.2; for (let k = 0; k < 5; k++) blk(122 + q * (k + 1) / 5, 76 - k * 8, 30, k + 1, undefined);
      ym("🌋", 122, 24, 14); ym("⚠", 142, 40, 11, "#f6cf62");
    } else if (i === 8) {   // atölye · günlük · koleksiyon
      ["🛠️", "📅", "🔥", "🎁", "📔", "🏅"].forEach((s, k) => em(s, 30 + (k % 3) * 50, 28 + Math.floor(k / 3) * 38 + Math.sin(tm * 3 + k) * 2.5, 26));
    } else {   // hatalar: kenara bırak → devrilir
      const ph = tm % 3.6;
      if (ph < 1) { kule(80, 4, 34); blk(101, 14 + 30 * ph * ph, 30, 3, undefined); }
      else { const a = Math.min(1.25, (ph - 1) * .9); g.save(); g.translate(97, 84); g.rotate(a); g.translate(-97, -84); kule(80, 4, 34); blk(101, 44, 30, 3, undefined); g.restore(); ym("✗", 130, 36, 24, "#e8604c"); }
      if (ph < 1) ym("!", 126, 44, 18, "#f6cf62");
    }
  }

  // ---------- örnek oynanış (kendi kendine oynar; parmak imleci + altyazı + Atla / Tekrar izle) ----------
  function ornekBasla() {
    sesAc(); muzikDurum(); panelKapat(); ipucuKapat(); KK_CK.bekle(true);
    mod = "ornek"; demo = false; gunlukMod = false;
    dm = DEMO.yeni(); S = dm.S; parts = []; pops = []; debris = []; camY = 0; shake = 0; flash = 0; acc = 0; bitisT = 0; sonucBilgi = null; gorulenTip = {};
    $("altyazi").dataset.k = ""; $("ornek").classList.remove("gizli"); $("parmak").classList.remove("gizli"); $("b-atla").classList.remove("gizli"); $("b-dur").classList.add("gizli");
    arayuzGoster(true); hudGuncelle(true);
    $("ust-baslik").textContent = "🎬 " + t("ornek");
  }
  function ornekDurdur() {
    dm = null; $("b-atla").classList.add("gizli"); $("b-dur").classList.remove("gizli"); const o = $("ornek"), p = $("parmak"); if (o) o.classList.add("gizli"); if (p) p.classList.add("gizli");
    $("b-birak").classList.remove("demo-bas"); $("b-banka").classList.remove("demo-bas");
    if (mod === "ornek" || mod === "ornekson") olcekleSoon();
  }
  function ornekUi() {
    if (!dm) return;
    const el = $("altyazi"); if (el.dataset.k !== dm.yazi) { el.dataset.k = dm.yazi; $("altyazi-t").textContent = t(dm.yazi); $("ornek-adim").textContent = t("adimSayi", { n: Math.min(9, +dm.yazi.slice(1)), m: 9 }); }
    const hedef = dm.parmak === "banka" ? $("b-banka") : dm.parmak === "birak" ? $("b-birak") : null, pf = $("parmak");
    if (!hedef) pf.classList.add("pasif");
    else { const r = hedef.getBoundingClientRect(); pf.style.transform = "translate(" + Math.round(r.left + r.width * .5 - 20) + "px," + Math.round(r.top + r.height * .6) + "px)"; pf.classList.remove("pasif"); }
    pf.classList.toggle("bas", dm.bas > 0);
    $("b-birak").classList.toggle("demo-bas", dm.bas > 0 && dm.parmak === "birak"); $("b-banka").classList.toggle("demo-bas", dm.bas > 0 && dm.parmak === "banka");
  }
  function ornekBitti() {
    mod = "ornekson"; $("parmak").classList.add("gizli"); $("ornek").classList.add("gizli"); $("kontrol").classList.add("gizli"); $("b-atla").classList.add("gizli"); $("b-dur").classList.remove("gizli");
    $("b-birak").classList.remove("demo-bas"); $("b-banka").classList.remove("demo-bas");
    panel(`<div class="panel"><div id="mk" class="mk"></div><h2>🎬 ${t("ornek")}</h2><p>${t("d10")}</p>
      <button class="dugme" data-e="oyna">▶ ${t("oyna")}</button><button class="dugme ikinci" data-e="ornek">↻ ${t("tekrarIzle")}</button><button class="dugme ikinci" data-e="menu">🏠 ${t("menu")}</button></div>`);
    maskotEkle(); olcekleSoon();
  }

  // ---------- HUD ----------
  const hc = { havuz: -1, kat: -1, rekor: -1, kalan: "", kombo: "", carpan: "", oran: -9, banka: -1 };
  function hudGuncelle(zorla) {
    if (!S) return;
    if (zorla) for (const k in hc) hc[k] = typeof hc[k] === "string" ? "\u0000" : -9;
    if (hc.havuz !== S.pot) { hc.havuz = S.pot; $("h-havuz").textContent = S.pot; $("b-banka-n").textContent = "+" + S.pot; }
    if (hc.kat !== S.n) { hc.kat = S.n; $("h-kat").textContent = S.n; }
    const car = "×" + K.tierN(S.n + 1); if (hc.carpan !== car) { hc.carpan = car; $("h-carpan").textContent = car; }
    const best = gunlukMod ? P.gun.enIyi : P.best;
    if (hc.rekor !== best) { hc.rekor = best; $("h-rekor").textContent = best; }
    const kal = best > 0 ? (S.pot >= best ? "🏆 " + t("yeniRekor") : t("rekoraHud", { n: best - S.pot })) : "";
    if (hc.kalan !== kal) { hc.kalan = kal; $("h-kalan").textContent = kal; }
    const kom = S.combo > 1 ? t("kombo") + " ×" + S.combo : "";
    if (hc.kombo !== kom) { hc.kombo = kom; $("h-kombo").textContent = kom; }
    const o = Math.round(kenet(S.oran, 0, 1) * 50);
    if (hc.oran !== o) { hc.oran = o; const i = $("denge-i"); i.style.width = Math.max(4, o * 2) + "%"; i.style.background = o > 25 ? "#7fdc6a" : o > 12 ? "#f6cf62" : "#e8604c"; }
    const bd = !(S.n >= 1 && S.faz !== "bitti" && (mod === "oyun" || mod === "ornek")); if (hc.banka !== (bd ? 1 : 0)) { hc.banka = bd ? 1 : 0; $("b-banka").disabled = bd; }
  }
  function metinlerYenile() {
    const k = document.documentElement; k.lang = dilKodu(); k.dir = dilKodu() === "ar" ? "rtl" : "ltr";
    $("b-ana-ad").textContent = t("anaSayfa"); $("b-ana").title = t("anaSayfa"); $("b-ana").setAttribute("aria-label", t("anaSayfa"));
    $("b-dur").title = t("duraklat"); $("b-dur").setAttribute("aria-label", t("duraklat"));
    $("h-havuz-e").textContent = t("havuz"); $("h-kat-e").textContent = t("kat"); $("h-rekor-e").textContent = t("rekor");
    $("b-banka-e").textContent = t("banka"); $("b-birak").textContent = t("birak");
    $("b-atla").textContent = "⏭ " + t("atla");
    document.title = t("ad");
    $("ust-baslik").textContent = mod === "ornek" ? "🎬 " + t("ornek") : (mod !== "menu" && gunlukMod) ? "📅 " + t("gunlukBitti") : t("ad");
    if (dm) { $("altyazi").dataset.k = ""; }
    if (S) hudGuncelle(true);
  }
  function uygulaAz() { document.body.classList.toggle("az", azHareket()); }

  // ---------- çizim ----------
  function gokCiz(c) {
    const th = GOKLER[P.gok], n = S ? S.n : 0, alt = kenet(n / 70, 0, 1), cy = camY;
    th.b.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * H / 6), W, Math.ceil(H / 6) + 1); });
    const yildiz = Math.max(th.yildiz, alt * .9);
    if (yildiz > 0) { c.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { const sx = Math.floor(hh(i, 1) * W), sy = Math.floor(hh(i, 2) * 170 - cy * .02), tw = azHareket() ? 1 : .5 + .5 * Math.sin(vt * 2 + i); c.globalAlpha = yildiz * (hh(i, 3) < .3 ? tw : 1) * .9; c.fillRect(sx, (sy % 190 + 190) % 190, 1, 1); } c.globalAlpha = 1; }
    if (th.aurora) { for (let k = 0; k < 3; k++) { c.globalAlpha = .22; c.fillStyle = k === 1 ? "#a07cff" : "#4cf0a0"; const bs = azHareket() ? 0 : vt; for (let x = 0; x < W; x += 2) { const y = 40 + k * 16 + Math.sin(x * .05 + bs * .6 + k * 2) * 8; c.fillRect(x, y, 2, 20 + Math.sin(x * .1 + k) * 6); } } c.globalAlpha = 1; }
    const g = th.g, gy = g.y - cy * .04; c.fillStyle = g.c; c.globalAlpha = .95; c.beginPath(); c.arc(g.x, gy, g.r, 0, 6.3); c.fill(); c.globalAlpha = .18; c.beginPath(); c.arc(g.x, gy, g.r + 4, 0, 6.3); c.fill(); c.globalAlpha = 1;
    // bulutlar (paralaks)
    c.fillStyle = th.bulut; c.globalAlpha = P.gok === "gece" || P.gok === "aurora" ? .5 : .85;
    for (let i = 0; i < 5; i++) {
      const sp = 3 + i * 1.3, bx = ((hh(i, 9) * (W + 80) + (azHareket() ? 0 : vt * sp)) % (W + 80)) - 40, by = 30 + i * 38 + hh(i, 4) * 14 - cy * .25, w2 = 22 + hh(i, 5) * 20;
      if (by < -12 || by > H) continue;
      c.fillRect(Math.round(bx), Math.round(by), Math.round(w2), 5); c.fillRect(Math.round(bx + 5), Math.round(by - 4), Math.round(w2 * .55), 4); c.fillRect(Math.round(bx + 3), Math.round(by + 5), Math.round(w2 * .8), 2);
    }
    c.globalAlpha = 1;
    if (th.toz && !azHareket()) { c.fillStyle = "#f0d0a0"; c.globalAlpha = .35; for (let i = 0; i < 14; i++) { const x = ((hh(i, 7) * (W + 60) + vt * (60 + i * 6)) % (W + 60)) - 30, y = (hh(i, 8) * H); c.fillRect(Math.round(x), Math.round(y), 10 + (i % 3) * 5, 1); } c.globalAlpha = 1; }
    // uzak tepeler
    const sh = 196 - cy * .15;
    c.fillStyle = th.sil2; for (let x = 0; x < W; x++) { const h2 = 14 + Math.sin(x * .045 + 1) * 9 + Math.sin(x * .13) * 4; c.fillRect(x, Math.round(sh - h2 + 8), 1, Math.round(h2 + 70)); }
    c.fillStyle = th.sil; for (let x = 0; x < W; x++) { const h2 = 8 + Math.sin(x * .06 + 3) * 7 + Math.sin(x * .17 + 1) * 3; c.fillRect(x, Math.round(sh - h2 + 22), 1, Math.round(h2 + 60)); }
    if (alt > 0) { c.fillStyle = "rgba(6,8,30," + (alt * .5).toFixed(2) + ")"; c.fillRect(0, 0, W, H); }
  }
  function zeminCiz(c) {
    const th = GOKLER[P.gok], y = Math.round(BT - camY);
    if (y > H + 20) return;
    c.fillStyle = th.zemin[0]; c.fillRect(0, y, W, H - y + 40); c.fillStyle = th.zemin[1]; c.fillRect(0, y + 4, W, H); c.fillStyle = th.zemin[2]; c.fillRect(0, y + 18, W, H);
    c.fillStyle = th.zemin[0]; for (let x = 0; x < W; x += 5) { const q = hh(x, 3); if (q < .5) c.fillRect(x, y + 6 + Math.floor(q * 24), 1, 1); }
    c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, y, W, 1);
  }
  const wlean = i => S.egim * BH * (i + .5);
  function kuleCiz(c) {
    const stil = P.tas, n = S.tower.length, amp = S.oran < .35 && S.faz !== "bitti" ? (.35 - S.oran) / .35 * 1.6 * ra() : 0;
    blokCiz(c, S.base.x, BT - camY, S.base.w, { renk: 0, lvl: 0, k: 0 }, stil, true);
    c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(Math.round(S.base.x - S.base.w / 2), Math.round(BT - camY + BH), Math.round(S.base.w), 3);
    for (let i = 0; i < n; i++) {
      const b = S.tower[i], sway = (n > 1 ? amp * Math.sin(vt * 9 + i * .4) * (i + 1) / n : 0) + wlean(i) * (S.faz === "bitti" ? 0 : 1);
      const bb = { renk: b.renk, tip: b.tip, off: b.off, lvl: b.lvl, k: b.lvl * 7 };
      blokCiz(c, b.x + sway, BT - BH * (i + 1) - camY, b.w, bb, stil, false);
    }
  }
  function vincCiz(c) {
    if (S.faz === "bitti") return;
    const top = topY() - camY;
    const hangTop = topY() - HANG;
    const rail = 14;
    c.fillStyle = "#4a4e5c"; c.fillRect(0, rail, W, 4); c.fillStyle = "#7a8094"; c.fillRect(0, rail, W, 1); c.fillStyle = "#2c2f3a"; c.fillRect(0, rail + 3, W, 1);
    for (let x = 6; x < W; x += 16) { c.fillStyle = "#363a48"; c.fillRect(x, rail + 4, 1, 3); }
    let bx, by, b = S.mevcut;
    if (S.faz === "dusuyor" && S.dusme) {
      const u = kenet(S.dusme.t / K.FALL_T, 0, 1); b = S.dusme.blok; bx = lerp(S.dusme.x0, S.dusme.xl, u); by = lerp(hangTop, topY() - BH, u * u) - camY;
      c.fillStyle = "#e8b830"; c.fillRect(Math.round(S.dusme.x0) - 4, rail + 4, 8, 4);
    } else {
      bx = K.vincX(S); by = hangTop - camY;
      c.fillStyle = "#f0d040"; c.fillRect(Math.round(bx) - 4, rail + 4, 8, 4); c.fillStyle = "#222"; c.fillRect(Math.round(bx), rail + 8, 1, Math.max(0, Math.round(by) - rail - 8));
      // iniş tahmini (rüzgâr + tür etkisi dahil)
      const px = K.tahminX(S), ust = K.ustBlok(S), landTop = Math.round(top - BH);
      c.fillStyle = "#fff"; c.globalAlpha = .35; for (let y = Math.round(by) + BH + 2; y < landTop - 2; y += 4) c.fillRect(Math.round(px), y, 1, 2);
      const mk = Math.abs(px - ust.x) <= K.MKL; c.globalAlpha = mk ? .75 : .32; c.fillStyle = mk ? "#9bf08a" : "#fff"; c.fillRect(Math.round(px - b.w / 2), landTop, Math.round(b.w), 1); c.fillRect(Math.round(px - b.w / 2), landTop + BH - 1, Math.round(b.w), 1); c.globalAlpha = 1;
    }
    blokCiz(c, bx, by, b.w, { renk: b.renk, tip: b.tip, off: b.off, lvl: S.n + 1, k: b.k }, P.tas, false);
    if (S.faz === "hazir" && b.tip !== "normal") { c.fillStyle = "#fff"; c.globalAlpha = .85; if (b.tip === "ziplayan") { c.fillRect(Math.round(bx + b.yon * (b.w / 2 + 3)), Math.round(by + 2), 2, 4); } c.globalAlpha = 1; }
  }
  const GLIF = {
    A: "111101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
    K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100", Q: "010101101111011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
    U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010", Z: "111001010100111",
    0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110", 4: "101101111001001", 5: "111100110001110", 6: "011100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001110",
    "+": "000010111010000", "-": "000000111000000", "×": "000101010101000", "!": "010010010000010", "?": "110001010000010", ".": "000000000000010", ":": "000010000010000", "%": "101001010100101", "✓": "000001101010000", "⚠": "010010010000010"
  };
  const ASCII = { "İ": "I", "ı": "I", "Ş": "S", "ş": "S", "Ğ": "G", "ğ": "G", "Ü": "U", "ü": "U", "Ö": "O", "ö": "O", "Ç": "C", "ç": "C", "Â": "A", "â": "A", "x": "×", "ß": "SS", "ł": "L", "Ł": "L", "ø": "O", "đ": "D" };
  const ASCIIKAP = s => s.split("").map(ch => ASCII[ch] || ch).join("").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  // Latin harfler 3×5 piksel yazıyla; sığmayan ya da Latin olmayan (ru zh ja ko ar hi) metin fillText ile (kenarlıklı, maxW'ye sıkıştırılır)
  function yaziCiz(c, s, x, y, col, al, maxW) {
    s = String(s); const m = ASCIIKAP(s).split("");
    const piksel = m.every(ch => GLIF[ch] || ch === " ") && (!maxW || m.length * 4 - 1 <= maxW);
    if (!piksel) {
      c.save(); c.font = "700 9px sans-serif"; c.textBaseline = "middle"; c.textAlign = al === "left" ? "left" : al === "right" ? "right" : "center"; c.direction = dilKodu() === "ar" ? "rtl" : "ltr";
      c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = "#000"; c.strokeText(s, x, y, maxW || 150); c.fillStyle = col; c.fillText(s, x, y, maxW || 150); c.restore(); return;
    }
    const w = m.length * 4 - 1; let x0 = Math.round(al === "left" ? x : al === "right" ? x - w : x - w / 2); const y0 = Math.round(y - 2);
    for (let pass = 0; pass < 2; pass++) {
      c.fillStyle = pass === 0 ? "#000" : col; const o = pass === 0 ? 1 : 0;
      m.forEach((ch, i) => { const g = GLIF[ch]; if (!g) return; for (let k = 0; k < 15; k++) if (g[k] === "1") c.fillRect(x0 + i * 4 + (k % 3) + o, y0 + Math.floor(k / 3) + o, 1, 1); });
    }
  }
  function panolarCiz(c) {
    const L = K.ruzgarL(S, S.t), A = K.ruzgarGenlik(S.n);
    if (A > 0) {
      const u = kenet(Math.abs(L) / .045, 0, 1), yon = L >= 0 ? 1 : -1, m = 1 + Math.round(u * 3);
      c.fillStyle = "rgba(0,0,0,.38)"; c.fillRect(2, 20, 46, 20);
      yaziCiz(c, t("ruzgar"), 25, 25, "#e8e0c8", "center", 44);
      c.fillStyle = u > .66 ? "#f6cf62" : "#9bf08a";
      for (let i = 0; i < m; i++) { const x = 25 + yon * (i * 5 - (m - 1) * 2.5); c.fillRect(Math.round(x), 31, 1, 5); c.fillRect(Math.round(x + yon), 32, 1, 3); c.fillRect(Math.round(x + 2 * yon), 33, 1, 1); }
      if (S.up.ruzgar > 0) { const f = K.ruzgarTahmin(S, K.UP.ruzgar.deger[S.up.ruzgar], 14); c.fillStyle = "rgba(0,0,0,.38)"; c.fillRect(2, 42, 46, 14); for (let i = 0; i < f.length; i++) { const v = f[i] / .045, h2 = Math.round(Math.abs(v) * 5); c.fillStyle = v >= 0 ? "#9bf08a" : "#f6cf62"; c.fillRect(4 + i * 3, 49 + (v >= 0 ? -h2 : 0), 2, Math.max(1, h2)); } c.fillStyle = "#fff"; c.globalAlpha = .4; c.fillRect(4, 49, 41, 1); c.globalAlpha = 1; }
    }
    const nb = S.sonraki; c.fillStyle = "rgba(0,0,0,.38)"; c.fillRect(W - 50, 20, 48, 24); yaziCiz(c, t("sonraki"), W - 26, 25, "#e8e0c8", "center", 46);
    blokCiz(c, W - 26, 32, Math.min(42, nb.w), { renk: nb.renk, tip: nb.tip, off: nb.off, lvl: 1, k: nb.k }, P.tas, true);
  }
  function katmanCiz(c) {
    // deprem uyarısı
    const dp = K.depremDurumu(S, S.t);
    if (dp && S.n >= K.DEPREM_N && S.faz !== "bitti") {
      const yan = azHareket() ? true : Math.floor(vt * 6) % 2 === 0;
      if (yan || !dp.uyari) { c.fillStyle = "rgba(160,30,20,.85)"; c.fillRect(W / 2 - 52, 50, 104, 11); yaziCiz(c, dp.uyari ? "! " + t("depremUyari") + " !" : t("deprem"), W / 2, 55, "#fff0d0", "center", 100); }
    }
    // kalan ıska hakkı
    if (S.kacan > 0) { for (let i = 0; i < K.MAX_KACAN; i++) { c.fillStyle = i < S.kacan ? "#e8604c" : "#3a2a1c"; c.fillRect(6 + i * 7, H - 10, 5, 5); } }
    // popup'lar
    for (const p of pops) { c.globalAlpha = kenet(p.life * 1.5, 0, 1); yaziCiz(c, p.txt, p.x, p.y - camY, p.col, "center", 110); c.globalAlpha = 1; }
    if (flash > 0 && !azHareket()) { c.fillStyle = "rgba(255,255,255," + (flash * .6).toFixed(2) + ")"; c.fillRect(0, 0, W, H); }
  }
  function ciz() {
    const c = cx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    let sx = 0, sy = 0;
    if (shake > 0 && !azHareket()) { sx = Math.round((Math.random() - .5) * shake * 2); sy = Math.round((Math.random() - .5) * shake * 2); }
    // deprem sırasında kamera titremesi
    if (S && !azHareket()) { const dp = K.depremDurumu(S, S.t); if (dp && !dp.uyari && S.n >= K.DEPREM_N) { sx += Math.round(Math.sin(vt * 40) * 1.5); } }
    c.translate(sx, sy);
    gokCiz(c); zeminCiz(c);
    if (S) {
      kuleCiz(c);
      for (const d of debris) { c.save(); c.translate(Math.round(d.x), Math.round(d.y - camY + BH / 2)); c.rotate(d.ang); blokCiz(c, 0, -BH / 2, d.b.w, { renk: d.b.renk, tip: d.b.tip, lvl: d.b.lvl, k: d.b.lvl * 7 }, P.tas, true); c.restore(); }
      panolarCiz(c); vincCiz(c);
      for (const p of parts) { c.globalAlpha = kenet(p.life * 2, 0, 1); c.fillStyle = p.c; c.fillRect(Math.round(p.x), Math.round(p.y - camY), 2, 2); } c.globalAlpha = 1;
      katmanCiz(c);
    }
    c.restore();
  }

  // ---------- döngü ----------
  function demoAdim() {
    if (S.faz === "bitti" || S.n >= 11) { demoBekle += 1 / 60; if (demoBekle > 1.3) { kuleKur(yeniSeed(), false); demoBekle = 0; } return; }
    if (S.faz === "hazir") {
      const ust = K.ustBlok(S), bx = K.tahminX(S), hata = (S.n % 4 === 3) ? 6 : 0;
      if (Math.abs(bx - (ust.x + hata)) <= 2.6) K.birak(S);
    }
  }
  function guncelle(dt) {
    vt += dt; if (shake > 0) shake = Math.max(0, shake - dt * 14); if (flash > 0) flash = Math.max(0, flash - dt);
    for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; } parts = parts.filter(p => p.life > 0);
    for (const p of pops) { p.life -= dt; p.y += p.vy * dt; } pops = pops.filter(p => p.life > 0);
    for (const d of debris) { d.vy += 520 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.ang += d.va * dt; } debris = debris.filter(d => d.y - camY < H + 50);
    if (S && mod === "ornek" && dm) {
      acc += dt; let g = 0;
      while (acc >= 1 / 60 && g++ < 6) { DEMO.tik(dm); acc -= 1 / 60; olaylar(); if (dm.bitti) { ornekBitti(); break; } }
      if (g >= 6) acc = 0;
      if (dm) ornekUi();
    } else if (S && (mod === "oyun" || mod === "menu")) {
      acc += dt; let g = 0;
      while (acc >= 1 / 60 && g++ < 6) { if (demo) demoAdim(); K.adim(S, 1 / 60); acc -= 1 / 60; olaylar(); }
      if (g >= 6) acc = 0;
      if (mod === "oyun" && S.faz === "bitti") { bitisT += dt; if (bitisT >= (S.sonuc.tur === "devrildi" ? 1.5 : .9)) sonucGoster(); }
    }
    if (S) {
      const hedef = Math.min(0, topY() - 150); camY += (hedef - camY) * Math.min(1, dt * (azHareket() ? 12 : 5)); if (Math.abs(hedef - camY) < .05) camY = hedef;
      if (mod === "oyun" || mod === "bitti" || mod === "ornek") hudGuncelle();
    }
  }
  function dongu(ts) {
    const dt = Math.min(.05, (ts - sonZ) / 1000 || 0); sonZ = ts;
    if (mod !== "durak") guncelle(dt);
    ciz(); requestAnimationFrame(dongu);
  }

  // ---------- ölçekleme ----------
  let olcT = 0;
  function olcekleSoon() { clearTimeout(olcT); olcT = setTimeout(olcekle, 0); }
  function olcekle() {
    const a = $("alan"), aw = a.clientWidth - 12, ah = a.clientHeight - 12, s = Math.min(aw / W, ah / H), k = s >= 1 ? Math.floor(s * (dm ? 4 : 2)) / (dm ? 4 : 2) : Math.max(.5, Math.floor(s * 4) / 4);
    cv.style.width = Math.round(W * k) + "px"; cv.style.height = Math.round(H * k) + "px";
  }
  window.addEventListener("resize", olcekle); window.addEventListener("orientationchange", () => setTimeout(olcekle, 150));

  // ---------- başlat ----------
  dilAyarla(dilKodu());
  // çekirdek bağlantısı (süsler, günlük, rozet, albüm, kartlar). Çekirdek yoksa oyun yine de çalışır.
  KK_CK.kur({ P: () => P, kaydet, oyna, ayarDegisti: () => uygulaAz() });
  ogrYukle(); uygulaAz(); metinlerYenile(); olcekle();
  if (bozukHam !== null) { try { if (localStorage.getItem(KEY + "-bozuk") === null) localStorage.setItem(KEY + "-bozuk", bozukHam); } catch (e) {} }
  menuAc(); olcekle();
  requestAnimationFrame(dongu);
  window.KULEOYUN = { ornekBasla, ornekUi, nasil, nasilGit, dilPanel, ayarlar, atolye, oyna, mek, S: () => S, P: () => P, mod: () => mod, oyunBasla, menuAc, duraklat, devam, bankaGir, birakGir, kuleKur, sonucGoster, guncelle, setP: p => { P = K.profilTemizle(p); }, olcekle };
})();
