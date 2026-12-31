"use strict";
// Çift Parmak · SAF motor (DOM, Math.random, Date, performance YOK). Tarayıcıda global CPMANTIK, Node'da module.exports.
// Tüm zaman çağırandan gelen tam sayı ms (sabit ADIM katları); tüm rastgelelik tohumludur: aynı (no, tohum) → hep aynı plan.
// İki görev: SÜRÜKLE (kargoyu halkaya taşı, diken/gezgin) + DOKUN (ızgarada hücre: vuruş / tuzak / uzun basış).
// Motor yan-bağımsızdır; hangi yarının hangi görevi yaptığı görünüm katmanında rolYan() ile çözülür.
const CPMANTIK = (function () {
  const Z = typeof ZORLUK !== "undefined" ? ZORLUK : require("./zorluk.js");
  const SURUM = 1, LANE = { W: 100, H: 150 };
  const PARAM = { ADIM: 20, tepki: 420, dokunAralik: 280, gerekliHiz: 50, botHiz: 70, klavyeHiz: 90, dwell: 300, uzunSure: 600, uyumPenceresi: 350, dokunulmaz: 800,
    pay: 200, rPad: 5, rDiken: 6, tersUyari: 1500, baslangic: { x: 50, y: 110 }, merkez: { x: 50, y: 75 } };
  const MEKANIKLER = ["tuzak", "diken", "uzun", "gezgin", "ters"];
  const P = PARAM, W = LANE.W, H = LANE.H;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const r1 = x => Math.round(x * 10) / 10;
  const lerp = (z, a, b) => a + (b - a) * clamp(z, 0, 1);
  const kaba = (ms) => Math.ceil(ms / P.ADIM) * P.ADIM;

  function tohum(metin) {   // FNV-1a 32 bit (cekicilik.js saf.tohum ile aynı)
    let x = 0x811c9dc5; const s = String(metin);
    for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function rastgele(t) {   // mulberry32 (cekicilik.js saf.rastgele ile aynı)
    let a = t >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  const bot = () => (typeof CPBOT !== "undefined" ? CPBOT : require("./bot.js"));

  // ---------------------------------------------------------------- seviye parametreleri
  function seviye(no) {
    no = clamp(Math.floor(Number(no)) || 1, 1, 100000);
    const b = Z.bilgi(no, MEKANIKLER), etkin = Z.sec(b, 3), z = b.z;
    const kb = Z.basamak(z, [[0, [2, 2]], [.28, [2, 3]], [.6, [3, 3]]]);
    const kmax = Z.basamak(z, [[0, 1], [.3, 2], [.65, 3]]);
    const omur = Math.max(Z.ara(z, 2600, 1100), P.tepki + kmax * P.dokunAralik + 250);
    return { no, z, tur: b.tur, acik: b.acik, yeni: b.yeni, odak: b.odak, etkin, sure: Z.ara(z, 30, 60), can: no <= 30 ? 5 : no <= 60 ? 4 : 3,
      kol: kb[0], sat: kb[1], kmax, omur, rT: Z.ara(1 - z, 9, 14), taban: Z.ara(z, 3400, 1900), bosluk: Z.ara(z, 600, 150), aralik: Z.ara(z, 1500, 600),
      tuzakOran: lerp(z, .15, .30), uzunOran: lerp(z, .12, .25), dikenSay: Z.ara(z, 1, 3), dikenHiz: Z.ara(z, 25, 45), gezginHiz: Z.ara(z, 4, 10) };
  }

  // ---------------------------------------------------------------- çözümsel konumlar (üçgen dalga; birikmeli hata yok)
  function yansit(p0, v, dt, lo, hi) {
    const span = hi - lo; if (span <= 0) return lo;
    const q = (((p0 + v * dt - lo) % (2 * span)) + 2 * span) % (2 * span);
    return lo + (q <= span ? q : 2 * span - q);
  }
  function konumT(h, t) {
    if (!h.vx && !h.vy) return { x: h.x, y: h.y };
    const dt = Math.max(0, t - h.t0) / 1000, m = h.r + 4;
    return { x: yansit(h.x, h.vx, dt, m, W - m), y: yansit(h.y, h.vy, dt, m, H - m) };
  }
  function dikenKonumT(d, t) { return { x: yansit(d.x0, d.yon * d.hiz, t / 1000, d.rs, W - d.rs), y: d.y }; }

  // ---------------------------------------------------------------- plan üretimi
  function kur(sv, seed, dN, opt) {
    const R = rastgele(seed), rT = sv.rT, sureMs = sv.sure * 1000, etkin = sv.etkin;
    const tuzak = etkin.indexOf("tuzak") >= 0, uzun = etkin.indexOf("uzun") >= 0, gezgin = etkin.indexOf("gezgin") >= 0;
    let ters = null;
    if (etkin.indexOf("ters") >= 0 || (opt && opt.ters)) ters = { t: Math.round(sureMs * (.5 + (R() * .2 - .1)) / P.ADIM) * P.ADIM, uyari: P.tersUyari };
    // dikenler: yatay süpürücü bantlar
    const diken = [], ys = [];
    for (let i = 0; i < dN; i++) {
      let y = null;
      for (let k = 0; k < 60; k++) { const c = 24 + R() * (H - 48); if (Math.abs(c - P.baslangic.y) >= 24 && ys.every(u => Math.abs(u - c) >= 22)) { y = c; break; } }
      if (y === null) return null;
      ys.push(y);
      diken.push({ y: r1(y), rs: P.rDiken, hiz: sv.dikenHiz, x0: r1(10 + R() * 80), yon: R() < .5 ? -1 : 1 });
    }
    const dikenEtkin = diken.length > 0, vg = gezgin ? sv.gezginHiz : 0, hizEf = P.gerekliHiz - vg;
    // halkalar (sürükle görevi)
    const sol = [], sinirT = sureMs - 300;
    let t = 1500 + Math.round(R() * 400 / P.ADIM) * P.ADIM, px = P.baslangic.x, py = P.baslangic.y, tersYapildi = false;
    for (let guard = 0; guard < 200; guard++) {
      if (ters && !tersYapildi && t >= ters.t) { tersYapildi = true; px = P.merkez.x; py = P.merkez.y; }
      let x = 0, y = 0, ok = false;
      for (let k = 0; k < 60; k++) {
        x = rT + 4 + R() * (W - 2 * rT - 8); y = rT + 4 + R() * (H - 2 * rT - 8);
        if (Math.hypot(x - px, y - py) >= 25 && diken.every(d => Math.abs(y - d.y) >= rT + d.rs + 10)) { ok = true; break; }
      }
      if (!ok) return null;
      x = r1(x); y = r1(y);
      const d = Math.hypot(x - px, y - py) + (gezgin ? 40 : 0);
      const pen = kaba(Math.max(sv.taban, P.tepki + P.pay + 1000 * d / hizEf + P.dwell + (dikenEtkin ? 1500 : 0)));
      if (ters && !tersYapildi && t + pen > ters.t) { t = Math.max(t, ters.t + ters.uyari); continue; }
      if (t + pen > sinirT) break;
      let vx = 0, vy = 0;
      if (gezgin) { if (dikenEtkin) vx = R() < .5 ? -vg : vg; else { const a = R() * Math.PI * 2; vx = r1(vg * Math.cos(a)); vy = r1(vg * Math.sin(a)); } }
      sol.push({ id: sol.length, t0: t, t1: t + pen, x, y, r: rT, vx, vy });
      px = x; py = y;
      t = kaba(t + pen + sv.bosluk);
    }
    // ızgara olayları (dokun görevi)
    const nC = sv.kol * sv.sat, olaylar = [], aktif = [], sonSpawn = sureMs - 1200;
    let te = 1500 + Math.round(R() * 400 / P.ADIM) * P.ADIM, blokaj = 0;
    for (let guard = 0; guard < 400 && te <= sonSpawn; guard++) {
      let tip = "dokun";
      const u1 = R(), u2 = R();
      if (tuzak && u1 < sv.tuzakOran) tip = "tuzak"; else if (uzun && u2 < sv.uzunOran) tip = "uzun";
      const adv = () => Math.round(sv.aralik * (.75 + .5 * R()) / P.ADIM) * P.ADIM;
      const tapN = aktif.filter(a => a.tap && a.bit > te).length;
      if (tip !== "tuzak" && (te < blokaj || tapN >= sv.kmax)) { te += adv(); continue; }
      if (tip === "uzun" && tapN > 0) tip = "dokun";
      const omr = sv.omur, yasam = tip === "uzun" ? omr + P.uzunSure : omr;
      if (ters && te + yasam > ters.t && te < ters.t + ters.uyari) { te = ters.t + ters.uyari; continue; }
      const bos = []; for (let c = 0; c < nC; c++) if (!aktif.some(a => a.cell === c && te < a.bit + 300)) bos.push(c);
      if (!bos.length) { te += adv(); continue; }
      const cell = bos[Math.floor(R() * bos.length)];
      olaylar.push({ id: olaylar.length, t: te, hucre: cell, tip, omur: omr });
      aktif.push({ cell, bit: te + yasam, tap: tip !== "tuzak" });
      if (tip === "uzun") blokaj = te + yasam;
      te += adv();
    }
    return { surum: SURUM, no: sv.no, tohum: seed >>> 0, z: sv.z, tur: sv.tur, sure: sv.sure, can: sv.can, mekanikler: etkin.slice(),
      ters, sol, diken, sag: { kol: sv.kol, sat: sv.sat, olaylar }, deneme: 0 };
  }

  function dogrula(plan, profil) {
    const r = bot().oyna(plan, { profil: profil || "bot" });
    const ok = r.hatalar.length === 0 && r.S.faz === "bitti" && r.S.basari === true;
    return { ok, hatalar: r.hatalar, deneme: plan.deneme || 0 };
  }

  // uret(no, {tohum, gunluk, ters}) → doğrulanmış plan. Doğrulanamazsa deterministik yeniden deneme (20), sonra diken −1.
  function uret(no, opt) {
    opt = opt || {};
    const sv = seviye(no), t0 = opt.tohum != null ? opt.tohum >>> 0 : tohum("cift-parmak|bolum|" + sv.no);
    const dikenN = sv.etkin.indexOf("diken") >= 0 ? sv.dikenSay : 0;
    let son = null;
    for (let kes = 0; kes <= dikenN; kes++) {
      for (let den = 0; den < 20; den++) {
        const s2 = den === 0 ? t0 : (t0 ^ Math.imul(den, 0x9e3779b9)) >>> 0;
        const plan = kur(sv, s2, dikenN - kes, opt);
        if (!plan) continue;
        plan.deneme = kes * 20 + den; son = plan;
        if (dogrula(plan, "bot").ok && dogrula(plan, "yavas").ok && dogrula(plan, "klavye").ok) return plan;
      }
    }
    if (son) son.dogrulanamadi = true;
    return son || kur(sv, t0, 0, opt);
  }

  // tek görev: diğer görev boşaltılır (antrenman "yalnız bir el"); gorev "surukle" | "dokun"
  function tek(plan, gorev) {
    const p = JSON.parse(JSON.stringify(plan)); p.ters = null;
    if (gorev === "surukle") p.sag.olaylar = []; else { p.sol = []; p.diken = []; }
    return p;
  }

  // ---------------------------------------------------------------- yan / rol / tuş haritası
  function rolYan(plan, t, eller) {
    let sol = "surukle", sag = "dokun";
    if (plan && plan.ters && t >= plan.ters.t) { sol = "dokun"; sag = "surukle"; }
    if (eller === "ters") { const a = sol; sol = sag; sag = a; }
    return { sol, sag };
  }
  const TUS = {
    sol: { yon: ["KeyW", "KeyA", "KeyS", "KeyD"], hucre: [["Digit1", "Digit2", "Digit3"], ["KeyQ", "KeyE", "KeyR"], ["KeyZ", "KeyX", "KeyC"]] },
    sag: { yon: ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"], hucre: [["KeyU", "KeyI", "KeyO"], ["KeyJ", "KeyK", "KeyL"], ["KeyM", "Comma", "Period"]] }
  };
  function hucreTusu(kol, sat, yan, r, c) { const h = TUS[yan] && TUS[yan].hucre; if (!h || r < 0 || c < 0 || r >= sat || c >= kol || r > 2 || c > 2) return null; return h[r][c]; }
  function tusHucre(code, yan, kol, sat) {
    const h = TUS[yan] && TUS[yan].hucre; if (!h) return -1;
    for (let r = 0; r < Math.min(3, sat); r++) for (let c = 0; c < Math.min(3, kol); c++) if (h[r][c] === code) return r * kol + c;
    return -1;
  }

  // ---------------------------------------------------------------- oyun durumu
  function yeni(plan, opt) {
    const S = { plan, t: 0, faz: "hazir", basari: false, puan: 0, seri: 0, enIyiSeri: 0, can: plan.can, canBas: plan.can, isabet: 0, kacan: 0, hata: 0,
      hataTur: { kacti: 0, tuzak: 0, erken: 0, diken: 0 }, uyum: 0, uyumZinciri: 0, enIyiUyum: 0, tuzakKacin: 0, tersGecti: false, tersUyari: false,
      pad: { x: P.baslangic.x, y: P.baslangic.y, dok: 0 }, hi: 0, dw: 0, ei: 0, akt: [], huc: [], tut: null,
      sonTeslim: -1e9, sonVurus: -1e9, teslimKul: true, vurusKul: true, sonUyumT: -1e9 };
    for (let i = 0; i < plan.sag.kol * plan.sag.sat; i++) S.huc.push(-1);
    if (opt && opt.kayit) S.olaylar = [];
    return S;
  }
  function klon(S) {
    const o = Object.assign({}, S);
    o.hataTur = Object.assign({}, S.hataTur); o.pad = Object.assign({}, S.pad); o.akt = S.akt.slice(); o.huc = S.huc.slice();
    o.tut = S.tut ? Object.assign({}, S.tut) : null; if (S.olaylar) o.olaylar = S.olaylar.slice();
    return o;
  }
  function bitir(S, basari, ev) { if (S.faz === "bitti") return; S.faz = "bitti"; S.basari = basari && S.can > 0; ev.push({ tur: "bitti", t: S.t, basari: S.basari }); }
  function basariYaz(S, taban, tur, id, ev) {
    const cark = 1 + Math.min(4, Math.floor(S.seri / 10));
    S.puan += taban * cark; S.seri++; S.isabet++; if (S.seri > S.enIyiSeri) S.enIyiSeri = S.seri;
    ev.push({ tur, t: S.t, id });
    if (S.seri % 15 === 0 && S.can < S.canBas) { S.can++; ev.push({ tur: "can+", t: S.t }); }
    // uyum: teslim ile vuruş/uzun arası ≤ 350 ms
    const teslim = tur === "teslim";
    if (teslim) { S.sonTeslim = S.t; S.teslimKul = false; } else { S.sonVurus = S.t; S.vurusKul = false; }
    if (!S.teslimKul && !S.vurusKul && Math.abs(S.sonTeslim - S.sonVurus) <= P.uyumPenceresi) {
      S.teslimKul = S.vurusKul = true;
      if (S.t - S.sonUyumT > 4000) S.uyumZinciri = 0;
      S.uyumZinciri++; S.sonUyumT = S.t; S.uyum++; if (S.uyum > S.enIyiUyum) S.enIyiUyum = S.uyum;
      const c2 = 1 + Math.min(4, Math.floor(S.seri / 10)); S.puan += 5 * c2;
      ev.push({ tur: "uyum", t: S.t, zincir: S.uyumZinciri });
    }
  }
  function hataYaz(S, tur, ad, id, ev) {
    S.hata++; S.hataTur[tur]++; S.seri = 0; S.can--; if (tur === "kacti") S.kacan++;
    ev.push({ tur: ad, t: S.t, id });
    if (S.can <= 0) { S.can = 0; ev.push({ tur: "canSifir", t: S.t }); bitir(S, false, ev); }
  }
  function cozuldu(S, i) {
    const k = S.akt.indexOf(i); if (k >= 0) S.akt.splice(k, 1);
    const e = S.plan.sag.olaylar[i]; if (S.huc[e.hucre] === i) S.huc[e.hucre] = -1;
  }

  function komut(S, k) {
    const ev = komutIc(S, k);
    if (S.olaylar) for (const e of ev) S.olaylar.push(e);
    return ev;
  }
  function komutIc(S, k) {
    const ev = [];
    if (S.faz === "bitti" || !k) return ev;
    if (k.t === "surukle") { S.pad.x = clamp(S.pad.x + (k.dx || 0), 0, W); S.pad.y = clamp(S.pad.y + (k.dy || 0), 0, H); return ev; }
    if (S.faz !== "oyun") return ev;
    const ol = S.plan.sag.olaylar;
    if (k.t === "bas") {
      const i = S.huc[k.hucre]; if (i === undefined || i < 0) return ev;
      const e = ol[i];
      if (e.tip === "dokun") { cozuldu(S, i); basariYaz(S, 10, "vurus", e.id, ev); }
      else if (e.tip === "tuzak") { cozuldu(S, i); hataYaz(S, "tuzak", "tuzakDokun", e.id, ev); }
      else if (!S.tut) S.tut = { i, ms: 0 };
    } else if (k.t === "birak") {
      if (S.tut && ol[S.tut.i].hucre === k.hucre) { const e = ol[S.tut.i], i = S.tut.i; S.tut = null; cozuldu(S, i); hataYaz(S, "erken", "uzunErken", e.id, ev); }
    }
    return ev;
  }

  function tekAdim(S, girdi, ev) {
    const pl = S.plan, pad = S.pad; S.t += P.ADIM; const t = S.t;
    if (girdi && (girdi.vx || girdi.vy)) {
      const m = Math.hypot(girdi.vx, girdi.vy), f = m > 1 ? 1 / m : 1, h = P.klavyeHiz * P.ADIM / 1000;
      pad.x = clamp(pad.x + girdi.vx * f * h, 0, W); pad.y = clamp(pad.y + girdi.vy * f * h, 0, H);
    }
    if (pl.ters) {
      if (!S.tersUyari && t >= pl.ters.t - pl.ters.uyari) { S.tersUyari = true; ev.push({ tur: "ters", t }); }
      if (!S.tersGecti && t >= pl.ters.t) { S.tersGecti = true; pad.x = P.merkez.x; pad.y = P.merkez.y; S.dw = 0; ev.push({ tur: "tersGecti", t }); }
    }
    // halka
    const sol = pl.sol;
    while (S.faz !== "bitti" && S.hi < sol.length && t >= sol[S.hi].t1) { const id = sol[S.hi].id; S.hi++; S.dw = 0; hataYaz(S, "kacti", "kacti", id, ev); }
    if (S.faz === "bitti") return;
    if (S.hi < sol.length) {
      const r = sol[S.hi];
      if (t >= r.t0) {
        const p = konumT(r, t);
        if (Math.hypot(pad.x - p.x, pad.y - p.y) <= r.r) { S.dw += P.ADIM; if (S.dw >= P.dwell) { S.hi++; S.dw = 0; basariYaz(S, 20, "teslim", r.id, ev); } } else S.dw = 0;
      } else S.dw = 0;
    }
    // ızgara
    const ol = pl.sag.olaylar;
    while (S.ei < ol.length && ol[S.ei].t <= t) { const e = ol[S.ei]; S.akt.push(S.ei); S.huc[e.hucre] = S.ei; ev.push({ tur: "dogdu", t, id: e.id, hucre: e.hucre, tip: e.tip }); S.ei++; }
    if (S.tut) { S.tut.ms += P.ADIM; if (S.tut.ms >= P.uzunSure) { const i = S.tut.i, e = ol[i]; S.tut = null; cozuldu(S, i); basariYaz(S, 15, "uzunBitti", e.id, ev); } }
    const kopya = S.akt.slice();
    for (const i of kopya) {
      if (S.faz === "bitti") break;
      const e = ol[i]; if (S.tut && S.tut.i === i) continue;
      if (t >= e.t + e.omur) {
        cozuldu(S, i);
        if (e.tip === "tuzak") { S.tuzakKacin++; ev.push({ tur: "tuzakKacin", t, id: e.id }); } else hataYaz(S, "kacti", "kacti", e.id, ev);
      }
    }
    if (S.faz === "bitti") return;
    // diken
    if (pl.diken.length && t >= pad.dok) {
      for (const d of pl.diken) {
        const p = dikenKonumT(d, t);
        if (Math.hypot(pad.x - p.x, pad.y - p.y) < P.rPad + d.rs) { pad.dok = t + P.dokunulmaz; hataYaz(S, "diken", "dikenVurdu", 0, ev); break; }
      }
    }
    if (S.faz !== "bitti" && t >= pl.sure * 1000) bitir(S, true, ev);
  }
  function adim(S, dtMs, girdi) {
    const ev = [];
    if (S.faz === "bitti") return ev;
    if (S.faz === "hazir") { S.faz = "oyun"; S.pad.x = P.baslangic.x; S.pad.y = P.baslangic.y; ev.push({ tur: "baslat", t: 0 }); }
    const n = Math.max(1, Math.round(dtMs / P.ADIM));
    for (let i = 0; i < n && S.faz !== "bitti"; i++) tekAdim(S, girdi, ev);
    if (S.olaylar) for (const e of ev) S.olaylar.push(e);
    return ev;
  }

  function yildizHesapla(S) {
    if (!S.basari) return 0;
    const top = S.isabet + S.hata, d = top ? S.isabet / top : 0;
    return d >= .95 ? 3 : d >= .85 ? 2 : 1;
  }
  function ozet(S) {
    const top = S.isabet + S.hata;
    return { puan: S.puan, isabet: S.isabet, hata: S.hata, kacan: S.kacan, enIyiSeri: S.enIyiSeri, uyum: S.uyum, enIyiUyum: S.enIyiUyum,
      dogruluk: top ? S.isabet / top : 0, yildiz: yildizHesapla(S), can: S.can, basari: !!S.basari };
  }

  // ---------------------------------------------------------------- sabit tohumlu örnek oynanış planları (öğretici)
  function bosPlan(ad, sure, kol, sat) {
    return { surum: SURUM, no: 0, tohum: tohum("cift-parmak|demo|" + ad), z: 0, tur: "demo", sure, can: 5, mekanikler: [], ters: null, sol: [], diken: [], sag: { kol, sat, olaylar: [] }, deneme: 0 };
  }
  const halka = (id, t0, t1, x, y) => ({ id, t0, t1, x, y, r: 12, vx: 0, vy: 0 });
  const olay = (id, t, hucre, tip, omur) => ({ id, t, hucre, tip, omur: omur || 2000 });
  function demoPlan(tip) {
    if (tip === "sol") {
      const p = bosPlan("sol", 14, 2, 2);
      p.sol = [halka(0, 1500, 5000, 30, 95), halka(1, 5500, 9000, 70, 60), halka(2, 9500, 13000, 35, 30)];
      return p;
    }
    if (tip === "sag") {
      const p = bosPlan("sag", 14, 2, 2);
      p.sag.olaylar = [olay(0, 1500, 0, "dokun", 2400), olay(1, 4000, 3, "dokun", 2400), olay(2, 6500, 1, "tuzak", 2400), olay(3, 9000, 2, "dokun", 2400), olay(4, 11000, 0, "dokun", 2400)];
      return p;
    }
    const p = bosPlan("cift", 22, 2, 2);
    p.sol = [halka(0, 1500, 5500, 28, 95), halka(1, 6500, 10500, 72, 70), halka(2, 11500, 15500, 35, 45), halka(3, 16500, 20500, 68, 25)];
    const ilk = bot().oyna(p, { profil: "bot", log: true }), tes = ilk.olaylar.filter(e => e.tur === "teslim").map(e => e.t);
    const ol = []; let id = 0;
    tes.forEach((tt, i) => {
      ol.push(olay(id++, Math.max(20, tt - P.tepki), (i * 3 + 1) % 4, "dokun", 2000));
      if (i + 1 < tes.length) { const mid = Math.round(((tt + tes[i + 1]) / 2) / P.ADIM) * P.ADIM; ol.push(olay(id++, mid, (i * 3 + 2) % 4, i === 1 ? "tuzak" : "dokun", 2000)); }
    });
    p.sag.olaylar = ol.sort((a, b) => a.t - b.t).map((e, i) => Object.assign(e, { id: i }));
    return p;
  }

  return { SURUM, LANE, PARAM, MEKANIKLER, TUS, tohum, rastgele, seviye, uret, kur, dogrula, tek, yeni, klon, adim, komut, konumT, dikenKonumT, rolYan,
    hucreTusu, tusHucre, yildizHesapla, ozet, demoPlan, bolumTohum: no => tohum("cift-parmak|bolum|" + no) };
})();
if (typeof module !== "undefined") module.exports = CPMANTIK;
