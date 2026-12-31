"use strict";
// Pixel Düello · iki taraf aynı hızlı bulmacayı aynı anda çözer; ilk bitiren turu alır. Sunucu yok.
// Modlar: bot (3 seviye) · iki kişi (aynı cihaz) · günlük (günün hayaleti) · meydan okuma (kod/link, eşzamansız).
(function () {
  const B = window.DBULMACA, $ = id => document.getElementById(id);
  const KEY = "pixel-duello-v1", LIMIT = B.LIMIT;

  // ---------- kayıt ----------
  const ROZETLER = ["ilk", "seri3", "on", "temiz", "hizli", "bot3", "geri", "iki", "meydan", "cevap", "gun3", "gun7", "tum"];
  function varsayilan() { return { v: 1, ses: true, muz: true, dil: "", az: "oto", ad: "", kamp: { s: 1, y: {} }, ekY: 0, gor: {}, wins: 0, losses: 0, draws: 0, seri: 0, enIyiSeri: 0, oyun: 0, sure: {}, turKazan: {}, rozet: {}, daily: { son: -1, seri: 0, enIyi: 0, sonuc: null }, botLvl: 2 }; }
  const say = (x, d) => (typeof x === "number" && isFinite(x) && x >= 0) ? Math.floor(x) : d;
  function temizle(o) {
    const d = varsayilan();
    if (!o || typeof o !== "object" || o.v !== 1) return d;
    d.ses = o.ses !== false; d.muz = o.muz !== false; d.dil = DILLER.indexOf(o.dil) >= 0 ? o.dil : ""; d.az = o.az === "ac" || o.az === "kapali" ? o.az : "oto";
    d.ad = B.adTemizle(o.ad); d.botLvl = Math.max(1, Math.min(3, say(o.botLvl, 2)));
    if (o.kamp && typeof o.kamp === "object") { d.kamp.s = Math.max(1, Math.min(100000, say(o.kamp.s, 1))); if (o.kamp.y && typeof o.kamp.y === "object") Object.keys(o.kamp.y).slice(0, 2000).forEach(k => { const n = +k, v = say(o.kamp.y[k], 0); if (Number.isInteger(n) && n >= 1 && n <= 100000 && v >= 1 && v <= 3) d.kamp.y[n] = v; }); }
    d.ekY = Math.min(100000, say(o.ekY, 0));
    if (o.gor && typeof o.gor === "object") ["tut", "sayi", "esles", "dizi", "sira", "kilit"].forEach(k => { if (o.gor[k] === true) d.gor[k] = true; });
    ["wins", "losses", "draws", "seri", "enIyiSeri", "oyun"].forEach(k => { d[k] = say(o[k], 0); });
    if (o.sure && typeof o.sure === "object") B.TURLER.forEach(k => { const v = say(o.sure[k], 0); if (v > 0 && v <= LIMIT) d.sure[k] = v; });
    if (o.turKazan && typeof o.turKazan === "object") B.TURLER.forEach(k => { d.turKazan[k] = say(o.turKazan[k], 0); });
    if (o.rozet && typeof o.rozet === "object") ROZETLER.forEach(k => { if (o.rozet[k] === true) d.rozet[k] = true; });
    if (o.daily && typeof o.daily === "object") { d.daily.son = typeof o.daily.son === "number" && isFinite(o.daily.son) ? Math.floor(o.daily.son) : -1; d.daily.seri = say(o.daily.seri, 0); d.daily.enIyi = say(o.daily.enIyi, 0); const s = o.daily.sonuc; d.daily.sonuc = s && typeof s === "object" ? { kaz: s.kaz === 0 || s.kaz === 1 ? s.kaz : -1, a: say(s.a, 0), b: say(s.b, 0) } : null; }
    return d;
  }
  let S = (function () { try { return temizle(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return varsayilan(); } })();
  function kaydet() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* özel gezinme: sessizce geç */ } }
  const reduced0 = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;   // ortak çekicilik çekirdeği (/cekicilik/); yoksa oyun yine çalışır
  const K = { hazir: false };   // cekim.js doldurur (çekirdek bağları); yoksa oyun yine çalışır
  const reduced = () => reduced0() || !!(K.hazir && CK.azHareket && (() => { try { return CK.azHareket(); } catch (e) { return false; } })());
  const az = () => S.az === "ac" ? true : S.az === "kapali" ? false : reduced();

  // ---------- dil ----------
  const dilKodu = () => { if (S.dil && DIL[S.dil]) return S.dil; const l = (navigator.language || "en").toLowerCase().split(/[-_]/)[0]; return DIL[l] ? l : "en"; };
  function t(k, v) {
    const L = DIL[dilKodu()] || DIL.en; let s = L[k]; if (s === undefined) s = DIL.en[k]; if (s === undefined) s = k;
    if (v) for (const a in v) s = s.split("{" + a + "}").join(v[a]);
    return s;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- ses ----------
  let ac = null, izin = false;
  function ctxA() { if (!izin || !S.ses) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === "suspended") ac.resume().catch(() => {}); return ac; }
  function ton(f, d, tip, v, kay) {
    const a = ctxA(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain(), n = a.currentTime;
      o.type = tip || "square"; o.frequency.setValueAtTime(f, n); if (kay) o.frequency.linearRampToValueAtTime(kay, n + d);
      g.gain.setValueAtTime(v || .05, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g); g.connect(a.destination); o.start(n); o.stop(n + d + .02);
    } catch (e) { /* ses hatası oyunu durdurmaz */ }
  }
  const dizi = (a, ad) => a.forEach((f, i) => setTimeout(() => ton(f, ad || .13, "square", .05), i * (ad ? ad * 800 : 105)));
  const SFX = {
    tik() { ton(700, .04, "square", .03); }, ok() { ton(520, .06, "square", .05); setTimeout(() => ton(780, .08, "square", .05), 55); },
    hata() { ton(170, .2, "sawtooth", .05, 90); }, esle() { dizi([600, 900], .08); }, say() { ton(440, .09, "square", .05); }, git() { ton(880, .22, "square", .06); },
    vur() { ton(320, .1, "sawtooth", .04, 120); }, zafer() { dizi([523, 659, 784, 1047, 1319]); }, yenilgi() { dizi([392, 330, 262, 196], .16); }, rozet() { dizi([784, 988, 1175, 1568], .1); }
  };
  const BAS = [110, 0, 110, 0, 147, 0, 131, 0, 98, 0, 98, 0, 131, 0, 147, 0], LEAD = [0, 440, 0, 523, 0, 659, 0, 523, 0, 392, 0, 494, 0, 587, 0, 494];
  let muzT = null, muzI = 0;
  function muzikAyar() {
    const ister = izin && S.muz && S.ses && !dur;
    if (ister && !muzT) muzT = setInterval(() => { muzI++; const b = BAS[muzI % 16], l = LEAD[muzI % 16]; if (b) ton(b, .13, "triangle", .035); if (l && faz !== "menu") ton(l, .09, "square", .012); }, 150);
    else if (!ister && muzT) { clearInterval(muzT); muzT = null; }
  }
  function ilkDokunus() { izin = true; muzikAyar(); }
  document.addEventListener("pointerdown", ilkDokunus, { once: true, capture: true });
  document.addEventListener("keydown", ilkDokunus, { once: true, capture: true });

  // ---------- amblemler (eşleştirme kartları) ----------
  const SEKIL = [
    [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["...X...", "...X...", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX.", ".X...X."],
    ["...X...", "..XXX..", ".XXXXX.", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["..XXX..", "..XXX..", "XXXXXXX", "XXXXXXX", "XXXXXXX", "..XXX..", "..XXX.."],
    ["....XX.", "...XX..", "..XX...", ".XXXXX.", "...XX..", "..XX...", ".XX...."],
    ["..XXX..", ".XXX...", "XXX....", "XXX....", "XXX....", ".XXX..X", "..XXXX."]
  ];
  const RENK = ["#ff5a7a", "#ffd23f", "#5ad1ff", "#7cff6b", "#c58cff", "#ff9a3c", "#ffffff", "#2fd6a5", "#ff8ad8", "#a0b8ff", "#e0e060", "#ff6a4a"];
  const emCache = {};
  function amblem(k) {
    if (emCache[k]) return emCache[k];
    const c = document.createElement("canvas"); c.width = 9; c.height = 9; const g = c.getContext("2d"), sh = SEKIL[k % 6];
    g.fillStyle = "rgba(0,0,0,.55)"; sh.forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "X") g.fillRect(x + 1, y + 2, 1, 1); });
    g.fillStyle = RENK[k % 12]; sh.forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "X") g.fillRect(x + 1, y + 1, 1, 1); });
    return (emCache[k] = c.toDataURL());
  }

  // ---------- durum ----------
  let faz = "menu", dur = false, manuel = false, M = null, Rr = null, A = null, son = 0, bitisT = 0;
  const TUR_AD = () => ({ sayi: t("t_sayi"), esles: t("t_esles"), dizi: t("t_dizi"), sira: t("t_sira") });
  const bugun = () => { const d = new Date(); return B.gunNo(d.getFullYear(), d.getMonth(), d.getDate()); };
  const yeniTohum = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; } catch (e) { return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0; } };
  const ad1 = () => S.ad || t("sen");

  // ---------- arena (canvas) ----------
  const AW = 160, AH = 56, FY = 48, cv = $("arena"), cx = cv.getContext("2d");
  const PAL = [{ main: "#3fb6ff", dark: "#1d6fb0", hel: "#ffd23f", skin: "#ffd9b3", orb: "#7fd8ff" }, { main: "#ff7a3a", dark: "#b0431a", hel: "#ff4fa0", skin: "#f2c29b", orb: "#ffb070" }, { main: "#c9a35a", dark: "#8a6a2a", hel: "#8a6a2a", skin: "#d9b878", orb: "#ffe08a" }];
  const YILDIZ = Array.from({ length: 22 }, (_, i) => [(i * 37 + 11) % AW, (i * 17 + 5) % 30]);
  A = { hp: [1, 1], hedef: [1, 1], atk: [0, 0], hit: [0, 0], flash: [0, 0], son: [0, 0], son2: "", poz: ["idle", "idle"], orbs: [], parts: [], t: 0, sakar: 0 };
  function Rk(x, y, w, h, k) { cx.fillStyle = k; cx.fillRect(Math.round(x), Math.round(y), w, h); }
  function dovus(x0, yon, pal, pose, flash) {
    const a = az(), c = k => flash > 0 ? "#ffffff" : k; let dx = 0, dy = 0;
    if (pose === "idle" && !a) dy = Math.round(Math.sin(A.t * 4 + (yon > 0 ? 0 : 1.7)));
    if (pose === "hit") dx = -yon * 3;
    if (pose === "win") dy = a ? -3 : -Math.round(Math.abs(Math.sin(A.t * 7)) * 7);
    if (pose === "ko") {
      const hx = yon > 0 ? x0 - 14 : x0 + 8;
      Rk(x0 - 8, FY - 5, 16, 5, c(pal.main)); Rk(x0 - 8, FY - 2, 16, 2, c(pal.dark)); Rk(hx, FY - 7, 6, 7, c(pal.skin)); Rk(hx, FY - 7, 6, 2, c(pal.hel));
      Rk(yon > 0 ? x0 + 8 : x0 - 12, FY - 4, 4, 4, c(pal.dark));
      if (!a) { const q = Math.floor(A.t * 6) % 3; Rk(hx + q * 2, FY - 12, 1, 1, "#ffe08a"); Rk(hx + 4 - q * 2, FY - 14, 1, 1, "#ffe08a"); }
      return;
    }
    const X = (ox, w) => yon > 0 ? x0 + dx + ox : x0 + dx - ox - w, Y = FY + dy;
    Rk(X(-4, 3), Y - 6, 3, 6, c(pal.dark)); Rk(X(1, 3), Y - 6, 3, 6, c(pal.dark));
    Rk(X(-5, 9), Y - 14, 9, 8, c(pal.main)); Rk(X(-5, 9), Y - 8, 9, 1, c(pal.dark));
    Rk(X(-3, 7), Y - 20, 7, 6, c(pal.skin)); Rk(X(-4, 9), Y - 22, 9, 3, c(pal.hel)); Rk(X(2, 1), Y - 18, 1, 2, "#1a1020");
    if (pose === "atk") { Rk(X(4, 7), Y - 13, 7, 3, c(pal.main)); Rk(X(10, 8), Y - 15, 8, 2, "#dfe6ee"); }
    else if (pose === "win") { Rk(X(-7, 3), Y - 22, 3, 8, c(pal.main)); Rk(X(5, 3), Y - 22, 3, 8, c(pal.main)); Rk(X(5, 2), Y - 31, 2, 9, "#dfe6ee"); }
    else { Rk(X(4, 3), Y - 13, 3, 6, c(pal.main)); Rk(X(6, 2), Y - 20, 2, 10, "#dfe6ee"); Rk(X(5, 4), Y - 11, 4, 1, "#7a5a1a"); }
  }
  function hpBar(x, w, v, sol) {
    Rk(x - 1, 2, w + 2, 8, "#000"); Rk(x, 3, w, 6, "#2a2a3a");
    const f = Math.round(w * Math.max(0, Math.min(1, v))), k = v > .5 ? "#5ae05a" : v > .25 ? "#ffd23f" : "#ff5a4a";
    if (f > 0) { Rk(sol ? x : x + w - f, 3, f, 6, k); Rk(sol ? x : x + w - f, 3, f, 2, "rgba(255,255,255,.35)"); }
  }
  function arenaCiz() {
    const bands = ["#0a0f2a", "#111845", "#1a2662", "#27397f"]; bands.forEach((k, i) => Rk(0, i * 12, AW, 12, k));
    YILDIZ.forEach(p => { if (az() || ((p[0] + Math.floor(A.t * 2)) % 5)) Rk(p[0], p[1], 1, 1, "#fff6dc"); });
    cx.fillStyle = "#0b0e26"; for (let x = 0; x < AW; x += 14) { const h = 14 + ((x * 7) % 19); cx.fillRect(x, FY - h, 12, h); }
    cx.fillStyle = "#ffd36a"; for (let x = 2; x < AW; x += 14) for (let y = FY - 22; y < FY - 3; y += 6) if ((x * 3 + y) % 7 < 2) cx.fillRect(x + 3, y, 2, 2);
    Rk(0, FY, AW, AH - FY, "#2b2a25"); Rk(0, FY, AW, 1, "#8a8678"); for (let x = 0; x < AW; x += 16) Rk(x, FY + 3, 8, 1, "#3d3a31");
    hpBar(6, 66, A.hp[0], true); hpBar(88, 66, A.hp[1], false);
    const solo = M && M.mod === "ac", p2 = solo ? PAL[2] : PAL[1];
    dovus(30, 1, PAL[0], A.poz[0], A.flash[0]); dovus(130, -1, p2, A.poz[1], A.flash[1]);
    A.orbs.forEach(o => { Rk(o.x - 2, o.y - 2, 5, 5, "rgba(255,255,255,.25)"); Rk(o.x - 1, o.y - 1, 3, 3, o.k); Rk(o.x, o.y, 1, 1, "#fff"); });
    A.parts.forEach(p => Rk(p.x, p.y, p.s, p.s, p.k));
  }
  function arenaGuncelle(dt) {
    A.t += dt;
    for (let i = 0; i < 2; i++) { A.hp[i] += (A.hedef[i] - A.hp[i]) * Math.min(1, dt * 7); A.atk[i] = Math.max(0, A.atk[i] - dt); A.hit[i] = Math.max(0, A.hit[i] - dt); A.flash[i] = Math.max(0, A.flash[i] - dt); }
    A.orbs.forEach(o => { o.x += o.vx * dt; if ((o.vx > 0 && o.x >= o.hx) || (o.vx < 0 && o.x <= o.hx)) { o.son = true; vurus(o.to); } });
    A.orbs = A.orbs.filter(o => !o.son);
    A.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.l -= dt; }); A.parts = A.parts.filter(p => p.l > 0 && p.y < AH + 4);
    if (A.son2 === "bitis") return;
    for (let i = 0; i < 2; i++) A.poz[i] = A.hit[i] > 0 ? "hit" : A.atk[i] > 0 ? "atk" : "idle";
  }
  function vurus(k) { A.hit[k] = .25; A.flash[k] = .12; SFX.vur(); if (!az()) for (let i = 0; i < 6; i++) A.parts.push({ x: k ? 128 : 32, y: FY - 14, vx: (Math.random() - .5) * 60, vy: -Math.random() * 50, l: .5, s: 2, k: PAL[k].orb }); }
  function saldir(k) {
    A.atk[k] = .22; const hx = k === 0 ? 124 : 36;
    if (az()) { vurus(1 - k); return; }
    A.orbs.push({ x: k === 0 ? 44 : 116, y: FY - 12, vx: k === 0 ? 150 : -150, hx, to: 1 - k, k: PAL[k].orb });
  }
  function konfeti(k) {
    if (az()) return;
    for (let i = 0; i < 40; i++) A.parts.push({ x: k ? 130 : 30, y: FY - 26, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 70, l: 1.6, s: 2, k: ["#ffd23f", "#ff5a7a", "#5ad1ff", "#7cff6b", "#fff"][i % 5] });
  }
  function olcekle() {
    const w = Math.min(560, document.documentElement.clientWidth - 16), K = Math.max(1, Math.floor(w / AW));
    cv.width = AW; cv.height = AH; cv.style.width = AW * K + "px"; cv.style.height = AH * K + "px";
  }

  // ---------- tahtalar (DOM) ----------
  function tahtaHtml(pl, puzO, sO) {   // puzO/sO: öğretici ve demo kendi bulmacasını çizer
    const p = puzO || Rr.puz, s = sO || Rr.P[pl].s;
    if (p.tip === "sayi") {
      const a = p.adimlar[Math.min(s.adim, p.adimlar.length - 1)], top = s.secili.reduce((x, i) => x + a.sayilar[i], 0);
      return `<div class="gorev"><span class="et">${t("hedef")}</span><b class="hedef">${a.hedef}</b><span class="topl">= ${top}</span><span class="adim">${Math.min(s.adim + 1, p.adimlar.length)}/${p.adimlar.length}</span></div>` +
        `<div class="izg" style="--c:3;--r:3">${a.sayilar.map((n, i) => `<button type="button" class="h${s.secili.indexOf(i) >= 0 ? " sec" : ""}" data-i="${i}">${n}</button>`).join("")}</div>`;
    }
    if (p.tip === "esles") {
      return `<div class="gorev"><span class="et">${t("cift")}</span><span class="adim">${s.eslesen}/${p.deste.length / 2}</span></div>` +
        `<div class="izg" style="--c:4;--r:3">${p.deste.map((d, i) => { const gor = s.esl[i] || s.acik.indexOf(i) >= 0; return `<button type="button" class="kart${s.esl[i] ? " esl" : gor ? " ac" : ""}" data-i="${i}">${gor ? `<span class="em" style="background-image:url(${amblem(d)})"></span>` : `<span class="arka"></span>`}</button>`; }).join("")}</div>`;
    }
    if (p.tip === "dizi") {
      const q = p.sorular[Math.min(s.soru, p.sorular.length - 1)];
      return `<div class="gorev"><span class="et">${t("halka")}</span><span class="adim">${Math.min(s.soru + 1, p.sorular.length)}/${p.sorular.length}</span></div>` +
        `<div class="dizi">${q.goster.map(n => `<span class="d">${n}</span>`).join("")}<span class="d s">?</span></div>` +
        `<div class="izg" style="--c:2;--r:2">${q.sec.map((n, i) => `<button type="button" class="h sc" data-i="${i}">${n}</button>`).join("")}</div>`;
    }
    const nx = Math.min(s.sonraki, p.n);
    return `<div class="gorev"><span class="et">${t("ara")}</span><b class="hedef">${nx}</b><span class="adim">${Math.min(s.sonraki - 1, p.n)}/${p.n}</span></div>` +
      `<div class="izg" style="--c:4;--r:${Math.ceil(p.n / 4)}">${p.dizi.map((n, i) => `<button type="button" class="h${n < s.sonraki ? " bitti" : ""}" data-i="${i}">${n}</button>`).join("")}</div>`;
  }
  function tahtaCiz(pl) { const el = $("ic" + (pl + 1)); if (el && Rr) el.innerHTML = tahtaHtml(pl); }
  function afis(pl, metin, alt, sinif) { const el = $("af" + (pl + 1)); if (!el) return; el.className = "afis" + (metin ? " var " + (sinif || "") : ""); el.innerHTML = metin ? `<b>${metin}</b>${alt ? `<small>${alt}</small>` : ""}` : ""; }
  function tahtaKapat() { document.querySelectorAll(".tahta").forEach(e => { e.classList.remove("kilit"); }); ["ic1", "ic2"].forEach(i => { $(i).innerHTML = ""; }); afis(0, ""); afis(1, ""); }
  ["t1", "t2"].forEach((id, pl) => {
    $(id).addEventListener("pointerdown", e => { const b = e.target.closest("[data-i]"); if (!b) return; e.preventDefault(); hamle(pl, { i: +b.dataset.i }); });
    $(id).addEventListener("click", e => { if (e.detail !== 0) return; const b = e.target.closest("[data-i]"); if (b) hamle(pl, { i: +b.dataset.i }); });
  });

  // ---------- tur / maç akışı ----------
  const turSayisi = () => M.mod === "bot" || M.mod === "iki" ? 5 : 3;
  function macKur(mod, o) {
    o = o || {};
    M = { mod, seed: (o.seed != null ? o.seed : yeniTohum()) >>> 0, diff: o.diff != null ? o.diff : 1, idx: 0, skor: [0, 0], tur: [], lvl: o.lvl || S.botLvl, kod: o.kod || null, rakip: o.rakip || "", gerideydi: false, gun: o.gun, gunKey: o.gunKey || null, kamp: o.kamp || 0, misafir: !!o.misafir, yeniRozet: [], bitti: false };
    if (mod === "bot" && o.diff == null) M.diff = M.lvl - 1;
    $("sahne").className = mod === "iki" ? "iki" : "tek";
    A.hp = [1, 1]; A.hedef = [1, 1]; A.orbs = []; A.parts = []; A.son2 = "";
    kapatPanel(); turBaslat();
  }
  function turBaslat() {
    const idx = M.idx, tip = B.turTipi(M.seed, idx), ps = B.turTohumu(M.seed, idx), puz = B.uret(tip, ps, M.diff), n = M.mod === "iki" ? 2 : 1;
    let plan = null;
    if (M.mod === "bot") plan = B.botPlan(puz, ps, M.lvl);
    else if (M.mod === "gunluk") plan = B.botPlan(puz, ps, 2);
    else if (M.mod === "oyna") plan = B.hayaletPlan(puz, ps, M.kod.t[idx]);
    Rr = { idx, tip, puz, ps, n, plan, tt: 0, geri: 3000, sayac: 4, P: [], kaz: null, hata: [0, 0], son: [0, 0] };
    for (let i = 0; i < n; i++) Rr.P.push({ s: B.yeni(puz), bitti: false, sure: null, kilit: 0, kapat: 0 });
    faz = "geri"; A.son2 = ""; A.hedef = [1, 1]; A.hp = [1, 1]; A.atk = [0, 0]; A.hit = [0, 0]; A.poz = ["idle", "idle"]; A.orbs = [];
    document.querySelectorAll(".tahta").forEach(e => e.classList.remove("kilit")); $("ic1").innerHTML = ""; $("ic2").innerHTML = "";
    for (let i = 0; i < n; i++) tahtaCiz(i);
    $("sahne").classList.add("hazirlik"); afis(0, ""); afis(1, ""); hudYaz(); baslikYaz(); muzikAyar();
    if (K.turBasla) K.turBasla(tip, idx);
  }
  function hamle(pl, m) {
    if (faz !== "oyun" || dur || !Rr || !Rr.P[pl]) return;
    const o = Rr.P[pl]; if (o.bitti || o.kilit > 0) return;
    const r = B.hamle(Rr.puz, o.s, m);
    if (r.ev === "yok") return;
    if (r.ev === "hata") { o.kilit = Rr.tip === "dizi" ? 1500 : Rr.tip === "sayi" ? 1000 : 600; Rr.hata[pl]++; SFX.hata(); sallan(pl); if (K.kilit && pl === 0) K.kilit(); }
    else if (r.ev === "yanlis") { o.kapat = 650; Rr.hata[pl]++; SFX.hata(); }
    else if (r.ev === "adim" || r.ev === "esle" || r.ev === "bitti") { r.ev === "esle" ? SFX.esle() : SFX.ok(); }
    else SFX.tik();
    tahtaCiz(pl);
    if (r.ev === "bitti") { o.bitti = true; o.sure = Math.round(Rr.tt / 10) * 10; bitirTur(pl); }
  }
  function sallan(pl) { if (az()) return; const e = $("t" + (pl + 1)); e.classList.remove("salla"); void e.offsetWidth; e.classList.add("salla"); }
  function bitirTur(kaz) {
    if (faz !== "oyun") return;
    faz = "bitis"; bitisT = 0; Rr.kaz = kaz;
    const s0 = Rr.P[0].sure, s1 = Rr.n === 2 ? Rr.P[1].sure : (Rr.plan && kaz === 1 ? Rr.plan.toplam : null);
    if (kaz >= 0 && M.mod !== "ac") M.skor[kaz]++;
    if (kaz === 1 && M.skor[1] > M.skor[0]) M.gerideydi = true;
    M.tur.push({ tip: Rr.tip, kaz, s: [s0, s1], hata: Rr.hata.slice() });
    A.son2 = "bitis";
    if (M.mod === "ac") { A.poz = kaz === 0 ? ["win", "ko"] : ["idle", "idle"]; }
    else if (kaz >= 0) { A.poz = kaz === 0 ? ["win", "ko"] : ["ko", "win"]; A.hedef = kaz === 0 ? [1, 0] : [0, 1]; konfeti(kaz); }
    else A.poz = ["idle", "idle"];
    const sn = v => v == null ? "—" : (v / 1000).toFixed(2) + " " + t("sn");
    for (let i = 0; i < (Rr.n === 2 ? 2 : 1); i++) {
      if (M.mod === "ac") afis(i, kaz === 0 ? sn(s0) : t("sureDoldu"), TUR_AD()[Rr.tip], kaz === 0 ? "kaz" : "ber");
      else if (kaz < 0) afis(i, t("berabere"), t("sureDoldu"), "ber");
      else if (kaz === i) afis(i, t("turSenin"), sn(kaz === 0 ? s0 : s1), "kaz");
      else afis(i, t("turRakip"), sn(kaz === 0 ? s0 : s1), "kay");
    }
    if (M.mod === "ac" ? kaz === 0 : kaz === 0) SFX.zafer(); else if (kaz === 1 && M.mod !== "iki") SFX.yenilgi(); else if (kaz === 1) SFX.zafer();
    hudYaz();
  }
  function sonrakiTur() {
    let bit = false;
    if (M.mod === "bot" || M.mod === "iki") bit = M.skor[0] >= 2 || M.skor[1] >= 2 || M.idx >= 4;
    else bit = M.idx >= 2;
    if (bit) return macBitir();
    M.idx++; turBaslat();
  }

  // ---------- güncelleme ----------
  function guncelle(dt) {
    arenaGuncelle(dt);
    if (dur || !Rr || !M) return;
    if (faz === "geri") {
      Rr.geri -= dt * 1000; const n = Math.max(0, Math.ceil(Rr.geri / 1000));
      if (n !== Rr.sayac && n > 0) { Rr.sayac = n; SFX.say(); for (let i = 0; i < 2; i++) afis(i, String(n), TUR_AD()[Rr.tip], "say"); }
      if (Rr.geri <= 0) {
        faz = "oyun"; Rr.tt = 0; Rr.sayac = 0; $("sahne").classList.remove("hazirlik"); for (let i = 0; i < 2; i++) afis(i, t("dus"), "", "say go"); SFX.git(); Rr.git = 700;
        for (let i = 0; i < Rr.n; i++) tahtaCiz(i);
      }
      hudYaz(); return;
    }
    if (faz === "oyun") {
      Rr.tt += dt * 1000; if (Rr.git > 0) { Rr.git -= dt * 1000; if (Rr.git <= 0) { afis(0, ""); afis(1, ""); } }
      Rr.P.forEach((o, i) => {
        o.kilit = Math.max(0, o.kilit - dt * 1000);
        if (o.kapat > 0) { o.kapat -= dt * 1000; if (o.kapat <= 0) { B.hamle(Rr.puz, o.s, { t: "kapat" }); tahtaCiz(i); } }
        $("t" + (i + 1)).classList.toggle("kilit", o.kilit > 0);
      });
      const n = B.adimSayisi(Rr.puz), pr0 = B.ilerleme(Rr.puz, Rr.P[0].s), pr1 = Rr.n === 2 ? B.ilerleme(Rr.puz, Rr.P[1].s) : Rr.plan ? B.planIlerleme(Rr.plan, Rr.tt) : 0;
      A.hedef = [1 - pr1, 1 - pr0];
      [pr0, pr1].forEach((pr, k) => { const st = Math.floor(pr * n + 1e-6); if (st > Rr.son[k] && st < n) saldir(k); Rr.son[k] = st; });
      if (!A.sonOyna) A.sonOyna = 0;
      if (Rr.plan && B.planBitti(Rr.plan, Rr.tt) && faz === "oyun") { A.hedef = [0, 0]; bitirTur(1); }
      else if (Rr.tt >= LIMIT && faz === "oyun") { for (const o of Rr.P) o.bitti = false; bitirTur(-1); }
      hudYaz(); return;
    }
    if (faz === "bitis") {
      bitisT += dt * 1000;
      if (bitisT >= (az() ? 1700 : 2300)) sonrakiTur();
    }
  }

  // ---------- HUD / üst bar ----------
  function adlar() {
    const m = M ? M.mod : "";
    if (m === "bot") return [ad1(), t("bot") + " " + M.lvl];
    if (m === "iki") return [t("oyuncu") + " 1", t("oyuncu") + " 2"];
    if (m === "gunluk") return [ad1(), t("hayalet")];
    if (m === "oyna") return [ad1(), M.rakip || t("rakip")];
    if (m === "ac") return [ad1(), t("kukla")];
    return [ad1(), ""];
  }
  let hudSon = "";
  function hudSet(h) { if (h !== hudSon) { hudSon = h; $("hud").innerHTML = h; } }
  function hudYaz() {
    if (!M) { hudSet(""); return; }
    const a = adlar(), tt = faz === "oyun" || faz === "bitis" ? Math.min(Rr.tt, LIMIT) : 0, kalan = Math.max(0, LIMIT - tt);
    const sk = M.mod === "ac" ? "" : `<span class="skor">${M.skor[0]} : ${M.skor[1]}</span>`;
    hudSet(`<span class="ad a1">${esc(a[0])}</span><span class="zam">${sk}<span class="alt"><small>${t("tur")} ${M.idx + 1}${M.mod === "ac" || M.mod === "oyna" || M.mod === "gunluk" ? "/3" : ""}</small><b${kalan < 8000 && faz === "oyun" ? ' class="az"' : ""}>⏱ ${(kalan / 1000).toFixed(1)}</b></span></span><span class="ad a2">${esc(a[1])}</span>`);
  }
  function baslikYaz() { $("ust-baslik").textContent = !M ? t("baslik") : M.mod === "bot" ? t("h_bot") : M.mod === "iki" ? t("h_iki") : M.mod === "gunluk" ? t("h_gun") : t("h_mey"); }

  // ---------- paneller ----------
  const kat = $("katman");
  function panel(html, sinif) { kat.className = sinif || ""; kat.innerHTML = `<div class="panel">${html}</div>`; kat.classList.remove("gizli"); const b = kat.querySelector("[data-odak]") || kat.querySelector("button"); if (b && b.focus) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  function kapatPanel() { kat.className = "gizli"; kat.innerHTML = ""; }
  function seriYaz() { const d = S.daily, b = bugun(); return d.son === b ? d.seri : d.son === b - 1 ? d.seri : 0; }
  function menu() {
    faz = "menu"; dur = false; M = null; Rr = null; tahtaKapat(); $("sahne").className = "tek menu"; A.son2 = ""; A.poz = ["idle", "idle"]; A.hedef = [1, 1]; A.hp = [1, 1]; A.parts = [];
    if (K.hazir) CK.bekle(false);
    hudYaz(); baslikYaz(); muzikAyar();
    const ck = K.hazir, yapti = ck ? CK.seri().bugunCozuldu : S.daily.son === bugun(), seri = ck ? CK.seri().uzunluk : seriYaz();
    const nokta = e => ck && CK.yeniSayisi(e) > 0 ? `<i class="nk" aria-hidden="true"></i>` : "";
    const ikon = (a, ic, ad, e) => `<button class="dugme ikinci ikon" type="button" data-a="${a}"><span class="ic1" aria-hidden="true">${ic}</span><span class="ad1">${esc(ad)}</span>${e ? nokta(e) : ""}</button>`;
    const cm = ad => ck ? CK.metin(ad) : ad;
    panel(`<h1>${t("baslik")}</h1><p class="alt">${t("altyazi")}</p>` +
      (ck ? `<button class="dugme" type="button" data-a="macera" data-odak>▶ ${t("macera")} · ${esc(CK.metin("bolum", { n: S.kamp.s }))}</button>` : "") +
      `<div class="seg" role="group" aria-label="${t("botSeviye")}">${[1, 2, 3].map(i => `<button type="button" class="${S.botLvl === i ? "on" : ""}" data-a="lvl" data-v="${i}">${t("lvl" + i)}</button>`).join("")}</div>` +
      `<button class="dugme${ck ? " ikinci" : ""}" type="button" data-a="bot"${ck ? "" : " data-odak"}>⚔ ${t("m_bot")}</button>` +
      `<button class="dugme ikinci" type="button" data-a="iki">👥 ${t("m_iki")}</button>` +
      `<button class="dugme ikinci" type="button" data-a="gunluk">📅 ${t("m_gunluk")} <span class="rozet">${yapti ? "✔ " : ""}🔥 ${seri}</span></button>` +
      `<button class="dugme ikinci" type="button" data-a="meydan">🔗 ${t("m_meydan")}</button>` +
      (ck ? `<div class="izgara4">${ikon("harita", "🗺️", cm("harita"), "harita")}${ikon("album", "📔", cm("album"), "album")}${ikon("rozetler", "🏅", cm("rozetler"), "rozetler")}${ikon("sandik", "🎁", cm("sandik"), "sandik")}</div>` : "") +
      `<div class="izgara4">${ikon("nasil", "❓", t("nasil"))}${ck ? ikon("susler", "🎀", cm("susler"), "susler") + ikon("ogretmen", "🎓", cm("ogretmen"), "ogretmen") : ""}${ikon("ayar", "⚙", t("ayarlar"))}</div>` +
      `<p class="alt kucukyazi">${S.wins} ${t("galibiyet")} · ${S.losses} ${t("maglubiyet")} · 🔥 ${S.seri}${ck ? " · ⭐ " + K.ilerleme().toplamYildiz : ""}</p>`, "menu");
  }
  function meydanPanel() {
    panel(`<h2>🔗 ${t("m_meydan")}</h2><p>${t("meydanAcik")}</p>` +
      `<button class="dugme" type="button" data-a="mac" data-odak>🎯 ${t("meydanOlustur")}</button>` +
      `<p class="alt kucukyazi">${t("kodYapistir")}</p><textarea id="kodGir" rows="2" spellcheck="false" placeholder="PD1.…" aria-label="${t("kodYapistir")}"></textarea><div id="kodHata" class="hata" role="alert"></div>` +
      `<button class="dugme ikinci" type="button" data-a="kodBasla">▶ ${t("kodBasla")}</button><button class="dugme ikinci" type="button" data-a="menu">← ${t("menu")}</button>`, "menu");
  }
  function kodluBaslat(k) { if (!k.ok) return false; macKur("oyna", { seed: k.seed, diff: 1, kod: k, rakip: k.ad || t("rakip") }); return true; }
  function davetPanel(k) {
    panel(`<h2>⚔ ${t("davet")}</h2><p><b>${esc(k.ad || t("rakip"))}</b> ${t("davetMetin")}</p><p class="alt kucukyazi">${k.t.map((x, i) => `${t("tur")} ${i + 1}: ${x >= B.DNF ? "—" : (x / 100).toFixed(2) + " " + t("sn")}`).join(" · ")}</p>` +
      `<button class="dugme" type="button" data-a="kabul" data-odak>⚔ ${t("kabul")}</button><button class="dugme ikinci" type="button" data-a="menu">${t("menu")}</button>`, "menu");
    kat._kod = k;
  }
  let sifirOnay = false;
  function ayarPanel() {
    const seg = (a, v, ad, ...ops) => `<div class="seg">${ops.map(o => `<button type="button" class="${v === o[0] ? "on" : ""}" data-a="${a}" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>`;
    panel(`<h2>⚙ ${t("ayarlar")}</h2>` +
      `<div class="satir"><span>${t("ses")}</span>${seg("ses", S.ses ? "1" : "0", "", ["1", t("acik")], ["0", t("kapali")])}</div>` +
      `<div class="satir"><span>${t("muzik")}</span>${seg("muz", S.muz ? "1" : "0", "", ["1", t("acik")], ["0", t("kapali")])}</div>` +
      `<div class="satir"><label for="in-dil">${t("dil")}</label><select id="in-dil" dir="auto">${DILLER.map(c => `<option value="${c}"${c === dilKodu() ? " selected" : ""}>${DIL_AD[c]}</option>`).join("")}</select></div>` +
      `<div class="satir"><span>${t("azHareket")}</span>${seg("az", S.az, "", ["oto", t("oto")], ["ac", t("acik")], ["kapali", t("kapali")])}</div>` +
      `<div class="satir"><label for="in-ad">${t("adin")}</label><input id="in-ad" type="text" maxlength="12" value="${esc(S.ad)}" placeholder="${t("sen")}" autocomplete="off"></div>` +
      (K.hazir ? `<button class="dugme ikinci" type="button" data-a="erisim">♿ ${t("erisim")}</button>` : "") +
      `<button class="dugme ikinci" type="button" data-a="sifirla">${sifirOnay ? "⚠ " + t("eminMisin") : t("sifirla")}</button>` +
      `<button class="dugme" type="button" data-a="menu" data-odak>← ${t("menu")}</button>`, "menu");
    const sel = $("in-dil"); if (sel) sel.addEventListener("change", () => { S.dil = sel.value; kaydet(); dilUygula(); ayarPanel(); });
    const inp = $("in-ad"); if (inp) inp.addEventListener("change", () => { S.ad = B.adTemizle(inp.value); inp.value = S.ad; kaydet(); });
  }
  function duraklat() { if (dur || !(faz === "oyun" || faz === "geri" || faz === "bitis")) return; dur = true; $("sahne").classList.add("dur"); muzikAyar(); panel(`<h2>⏸ ${t("duraklatildi")}</h2><button class="dugme" type="button" data-a="devam" data-odak>▶ ${t("devam")}</button><button class="dugme ikinci" type="button" data-a="yeniden">↻ ${t("yeniden")}</button><button class="dugme ikinci" type="button" data-a="menu">${t("menu")}</button>`); }
  function devam() { if (!dur) return; dur = false; $("sahne").classList.remove("dur"); kapatPanel(); muzikAyar(); }

  // ---------- maç sonu ----------
  function rozetVer(id) { if (S.rozet[id]) return; S.rozet[id] = true; M.yeniRozet.push(id); }
  function yildizHesapla() {   // galibiyet: 1 yıldız; hatasız +1; rakibe tur vermeden +1
    const hata = M.tur.reduce((a, r) => a + (r.hata[0] || 0), 0);
    return 1 + (hata === 0 ? 1 : 0) + (M.skor[1] === 0 ? 1 : 0);
  }
  function macBitir() {
    faz = "mac"; M.bitti = true; A.son2 = "bitis";
    const k = M.skor; let kaz = M.mod === "ac" ? 0 : k[0] > k[1] ? 0 : k[1] > k[0] ? 1 : -1;
    S.oyun++;
    const duel = M.mod === "bot" || M.mod === "oyna" || M.mod === "gunluk";
    if (duel) { if (kaz === 0) { S.wins++; S.seri++; S.enIyiSeri = Math.max(S.enIyiSeri, S.seri); } else if (kaz === 1) { S.losses++; S.seri = 0; } else S.draws++; }
    M.tur.forEach(r => { if (M.mod !== "iki" && r.kaz === 0 && r.s[0] != null) { if (!S.sure[r.tip] || r.s[0] < S.sure[r.tip]) S.sure[r.tip] = r.s[0]; if (M.mod !== "ac") S.turKazan[r.tip] = (S.turKazan[r.tip] || 0) + 1; } });
    if (M.mod === "ac") { const ok = M.tur.filter(r => r.kaz === 0).length; if (ok === 0) kaz = -1; }
    let gunNot = "";
    // Günlük seri artık çekirdekte tek sayaç (Cekicilik.seri); eski S.daily yalnız eski kaydın uyumu için güncel tutulur.
    const bugunKey = K.hazir ? CK.bugun() : null;
    const onceki = M.mod === "gunluk" && K.hazir && M.gunKey ? CK.gunlukSonuc(M.gunKey) : null;
    if (M.mod === "gunluk" && M.gun === bugun()) {
      const d = S.daily, b = bugun();
      if (d.son !== b) { d.seri = d.son === b - 1 ? d.seri + 1 : 1; d.son = b; d.enIyi = Math.max(d.enIyi, d.seri); d.sonuc = { kaz, a: k[0], b: k[1] }; }
    }
    // yıldızlar: macera bölümünde 1–3, diğer galibiyetlerde sandık ilerlemesi için +1 (günlükte +2)
    let yildiz = 0;
    if (kaz === 0 && M.mod !== "iki" && M.mod !== "ac") yildiz = yildizHesapla();
    if (M.kamp && !M.misafir && kaz === 0) {
      if (yildiz > (S.kamp.y[M.kamp] || 0)) S.kamp.y[M.kamp] = yildiz;
      if (M.kamp >= S.kamp.s) S.kamp.s = Math.min(100000, M.kamp + 1);
    } else if (!M.kamp && !M.misafir && kaz === 0 && duel) S.ekY = Math.min(100000, S.ekY + (M.mod === "gunluk" ? 2 : 1));
    M.yildiz = yildiz;
    // rozetler
    if (duel && kaz === 0) { rozetVer("ilk"); if (S.seri >= 3) rozetVer("seri3"); if (S.wins >= 10) rozetVer("on"); if (M.mod === "bot" && M.lvl === 3) rozetVer("bot3"); if (M.gerideydi) rozetVer("geri"); if (M.tur.every(r => r.hata[0] === 0) && M.tur.length >= 2) rozetVer("temiz"); }
    if (M.mod === "iki") rozetVer("iki"); if (M.mod === "ac") rozetVer("meydan"); if (M.mod === "oyna") rozetVer("cevap");
    if (M.mod !== "iki" && M.tur.some(r => r.kaz === 0 && r.s[0] != null && r.s[0] < 10000)) rozetVer("hizli");
    if (B.TURLER.every(x => S.turKazan[x] > 0)) rozetVer("tum");
    kaydet();
    if (K.macBitti) { try { K.macBitti(M, kaz, yildiz); } catch (e) { /* çekirdek hatası oyunu bozmaz */ } }
    if (M.mod === "gunluk" && K.hazir && M.gun === bugun() && M.gunKey === bugunKey) gunNot = onceki ? t("gunZaten") : kaz === 0 ? t("gunKayit", { n: CK.seri().uzunluk }) : "";
    if (M.mod === "iki") { A.poz = k[0] > k[1] ? ["win", "ko"] : k[1] > k[0] ? ["ko", "win"] : ["idle", "idle"]; }
    sonucPanel(kaz, gunNot);
  }
  function kodOlustur() {
    const tt = M.tur.map(r => r.kaz === 0 && r.s[0] != null ? Math.round(r.s[0] / 10) : B.DNF);
    return B.kodUret({ seed: M.seed, t: tt, ad: S.ad || t("sen") });
  }
  function linkYap(kod) { const taban = location.href.split("#")[0]; return taban + "#d=" + kod; }
  function sonucPanel(kaz, gunNot) {
    const tur = TUR_AD(), sn = v => v == null ? "—" : (v / 1000).toFixed(2);
    const satir = M.tur.map((r, i) => `<tr class="${r.kaz === 0 ? "w" : r.kaz === 1 ? "l" : ""}"><td>${i + 1}</td><td>${tur[r.tip]}</td><td>${sn(r.s[0])}</td><td>${M.mod === "ac" ? "" : sn(r.s[1])}</td></tr>`).join("");
    const bas = M.mod === "ac" ? t("meydanHazir") : kaz === 0 ? (M.mod === "iki" ? (M.skor[0] > M.skor[1] ? t("oyuncu") + " 1 🏆" : "") : "🏆 " + t("kazandin")) : kaz === 1 ? (M.mod === "iki" ? t("oyuncu") + " 2 🏆" : t("kaybettin")) : t("berabere");
    const kls = M.mod === "ac" ? "kaz" : kaz === 0 ? "kaz" : kaz === 1 ? "kay" : "ber";
    const baslikSonuc = M.mod === "iki" && kaz === 0 ? t("oyuncu") + " 1 🏆" : bas;
    let ek = "";
    if (M.mod === "ac") { const kod = kodOlustur(); M.kodMetin = kod; ek = `<p class="alt kucukyazi">${t("kodNot")}</p><textarea id="kodCikti" rows="2" readonly spellcheck="false">${esc(kod)}</textarea><div class="cift"><button class="dugme kucuk" type="button" data-a="paylas" data-odak>📤 ${t("paylas")}</button><button class="dugme ikinci kucuk" type="button" data-a="kopyala">📋 ${t("kopyala")}</button></div><div id="kopyaDurum" class="hata" role="status"></div><p class="alt kucukyazi">${t("hileNot")}</p>`; }
    if (M.yildiz > 0) ek += `<p class="yildizSatir" aria-label="${t("yildizKaz", { n: M.yildiz })}">${"⭐".repeat(M.yildiz)}${"☆".repeat(3 - M.yildiz)}<small>${t("yildizKaz", { n: M.yildiz })}</small></p>`;
    if (gunNot) ek += `<p class="alt kucukyazi">${gunNot}</p>`;
    const reva = M.mod === "oyna" ? t("tekrarDene") : M.mod === "ac" ? t("yenidenOyna") : t("revans");
    panel(`<h2 class="${kls}">${baslikSonuc}</h2>${M.mod === "ac" ? "" : `<div class="buyukskor">${M.skor[0]} – ${M.skor[1]}</div>`}` +
      `<table class="tablo"><thead><tr><th>#</th><th></th><th>${M.mod === "iki" ? t("oyuncu") + " 1" : t("sen")}</th><th>${M.mod === "ac" ? "" : M.mod === "iki" ? t("oyuncu") + " 2" : t("rakip")}</th></tr></thead><tbody>${satir}</tbody></table>${ek}` +
      (M.kamp && !M.misafir && kaz === 0 ? `<button class="dugme" type="button" data-a="sonraki" data-odak>▶ ${t("sonrakiBolum")}</button>` : "") +
      `<button class="dugme ${kaz === 1 ? "rovans" : ""}" type="button" data-a="revans" ${M.mod === "ac" ? "" : "data-odak"}>⚔ ${reva}</button>` +
      (M.kamp && K.hazir ? `<div class="cift"><button class="dugme ikinci kucuk" type="button" data-a="harita">\u{1F5FA}\uFE0F ${CK.metin("harita")}</button><button class="dugme ikinci kucuk" type="button" data-a="bolumPaylas">\u{1F4E4} ${t("paylas")}</button></div>` : "") +
      (M.mod === "oyna" ? `<button class="dugme ikinci" type="button" data-a="mac">🎯 ${t("meydanOlustur")}</button>` : "") +
      `<button class="dugme ikinci" type="button" data-a="menu">${t("menu")}</button>`, "sonuc");
    if (kaz === 0 && M.mod !== "ac") konfeti(0);
  }
  function kopyala(metin, kb) {
    const dur_ = d => { const e = $("kopyaDurum"); if (e) e.textContent = d; };
    const yedek = () => { try { const ta = $("kodCikti"); if (ta) { ta.focus(); ta.select(); } const ok = document.execCommand && document.execCommand("copy"); dur_(ok ? t("kopyalandi") : t("elleKopyala")); } catch (e) { dur_(t("elleKopyala")); } };
    try { if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) navigator.clipboard.writeText(metin).then(() => dur_(t("kopyalandi")), yedek); else yedek(); } catch (e) { yedek(); }
  }
  function paylas() {
    const kod = M && M.kodMetin; if (!kod) return; const link = linkYap(kod), metin = t("paylasMetin") + " " + link;
    if (navigator.share) navigator.share({ title: t("baslik"), text: t("paylasMetin"), url: link }).catch(() => {});
    else kopyala(metin);
  }

  // ---------- olaylar ----------
  kat.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a !== "sifirla") sifirOnay = false;
    if (a === "bot") macKur("bot", { lvl: S.botLvl });
    else if (a === "lvl") { S.botLvl = +v; kaydet(); menu(); }
    else if (a === "iki") macKur("iki", {});
    else if (a === "gunluk") { if (K.hazir) CK.ac("gunluk"); else macKur("gunluk", { seed: B.gunlukTohum(bugun()), diff: 1, gun: bugun() }); }
    else if (a === "meydan") meydanPanel();
    else if (a === "mac") macKur("ac", { diff: 1 });
    else if (a === "kodBasla") { const k = B.kodOku($("kodGir").value); if (k.ok) kodluBaslat(k); else $("kodHata").textContent = t("kodHata_" + k.hata); }
    else if (a === "kabul") kodluBaslat(kat._kod);
    else if (a === "macera") K.bolumAc(S.kamp.s, {});
    else if (a === "sonraki") K.bolumAc(Math.min(100, M.kamp + 1), {});
    else if (a === "bolumPaylas") { if (K.hazir) CK.bolumPaylas(M.kamp); }
    else if (a === "nasil") { if (window.PDOgretici) PDOgretici.ac(); }
    else if (a === "erisim") CK.ac("ayarlar");
    else if (["harita", "album", "rozetler", "sandik", "susler", "bilgi", "ogretmen"].indexOf(a) >= 0) { if (K.hazir) CK.ac(a); }
    else if (a === "ayar") ayarPanel();
    else if (a === "menu") { dur = false; $("sahne").classList.remove("dur"); menu(); }
    else if (a === "devam") devam();
    else if (a === "yeniden") { const m = M; dur = false; $("sahne").classList.remove("dur"); if (m) macKur(m.mod, { seed: m.mod === "oyna" || m.mod === "gunluk" || m.kamp ? m.seed : undefined, diff: m.diff, lvl: m.lvl, kod: m.kod, rakip: m.rakip, gun: m.gun, gunKey: m.gunKey, kamp: m.kamp, misafir: m.misafir }); }
    else if (a === "revans") { const m = M; macKur(m.mod, { seed: m.mod === "oyna" || m.mod === "gunluk" || m.kamp ? m.seed : undefined, diff: m.diff, lvl: m.lvl, kod: m.kod, rakip: m.rakip, gun: m.gun, gunKey: m.gunKey, kamp: m.kamp, misafir: m.misafir }); }
    else if (a === "paylas") paylas();
    else if (a === "kopyala") kopyala(M.kodMetin);
    else if (a === "sifirla") { if (!sifirOnay) { sifirOnay = true; ayarPanel(); } else { try { localStorage.removeItem(KEY); } catch (er) { /* yok */ } S = varsayilan(); sifirOnay = false; dilUygula(); menu(); } }
    else if (a === "ses") { S.ses = v === "1"; kaydet(); muzikAyar(); ayarPanel(); }
    else if (a === "muz") { S.muz = v === "1"; kaydet(); muzikAyar(); ayarPanel(); }
    else if (a === "dil") { S.dil = v; kaydet(); dilUygula(); ayarPanel(); }
    else if (a === "az") { S.az = v; kaydet(); ayarPanel(); }
    if (a !== "mac" && a !== "iki" && a !== "bot" && a !== "gunluk") SFX.tik();
  });
  $("b-duraklat").addEventListener("click", () => { if (dur) devam(); else duraklat(); });
  document.addEventListener("keydown", e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "Escape" || e.key === "p" || e.key === "P") { if (dur) devam(); else duraklat(); }
    else if ((e.key === "r" || e.key === "R") && faz === "mac") { const b = kat.querySelector('[data-a="revans"]'); if (b) b.click(); }
  });
  window.addEventListener("blur", () => { if (faz === "oyun" || faz === "geri") duraklat(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && (faz === "oyun" || faz === "geri")) duraklat(); });
  window.addEventListener("resize", olcekle);
  function dilUygula() {
    document.documentElement.lang = dilKodu(); document.documentElement.dir = dilKodu() === "ar" ? "rtl" : "ltr"; document.title = t("baslik"); $("b-ana-ad").textContent = t("ana"); $("b-ana").setAttribute("aria-label", t("ana")); $("b-duraklat").setAttribute("aria-label", t("duraklat")); baslikYaz(); if (K.hazir) { try { CK.dilDegisti(); } catch (e) {} }
  }

  // ---------- başlat ----------
  function dongu(ts) { const dt = Math.min(.1, (ts - son) / 1000 || 0); son = ts; if (!manuel) guncelle(dt); arenaCiz(); requestAnimationFrame(dongu); }
  olcekle(); dilUygula();
  const ilk = /[#&]d=([^&]+)/.exec(location.hash || "");
  menu();
  if (ilk) { const ham = ilk[1].replace(/\+/g, " "); let cozuk = ham; try { cozuk = decodeURIComponent(ham); } catch (e) { /* bozuk yüzde kodu: ham metinle dene */ }
    const k = B.kodOku(cozuk); if (k.ok) davetPanel(k); else panel(`<h2>⚠ ${t("kodHata")}</h2><p>${t("kodHata_" + k.hata)}</p><button class="dugme" type="button" data-a="menu" data-odak>${t("menu")}</button>`, "menu"); }
  if (!ilk) setTimeout(() => { if (faz === "menu" && !S.gor.tut && window.PDOgretici) PDOgretici.ilkSor(); }, 900);
  requestAnimationFrame(dongu);

  // test kancası
  window.DUELLO = { B, S: () => S, M: () => M, R: () => Rr, faz: () => faz, dur: () => dur, A: () => A, macKur, hamle, guncelle, menu, kodOlustur, linkYap, kodluBaslat, kaydet, temizle, t, duraklat, devam, sonrakiTur,
    dilUygula, K, SFX, muzikAyar, tahtaHtml, bugun, kaydet, ton, az, dilKodu, esc, panel, kapatPanel,
    manuel(v) { manuel = !!v; }, ileri(ms) { let k = ms; while (k > 0) { const d = Math.min(16, k); guncelle(d / 1000); k -= d; } }, TUR_AD, ROZETLER };
})();
