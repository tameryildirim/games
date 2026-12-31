"use strict";
// Kök · aşama 2: mevsim teması ve süslerin çizimi (TASARIM-CEKICILIK § 2.5, § 2.6).
// Yalnız görünüm: oyun kuralları, kayıtlar ve bölüm üretimi değişmez. cekim.js bu nesneyi kokCekim'e bağlar.
// game.js'in genel değişkenlerini (W, YUZEY, TOHUM, zaman, durum, ormanKaydir) yalnız çizerken okur.
var KokSus = (() => {   // var: cekim.js window.KokSus ile güvenle sorar
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null, KZ = typeof KokCizim !== "undefined" ? KokCizim : null;
  if (!C || !KZ) return null;
  const TAM = Math.PI * 2;
  const az = () => { try { return C.azHareket(); } catch (e) { return false; } };
  let kVar = false, kAn = -1e9;   // çekirdeğin "Yüksek karşıtlık" ayarı ya da sistem tercihi (her karede sorulmasın diye 1 sn önbellek)
  const kontrast = () => { const n = performance.now(); if (n - kAn > 1000) { kAn = n; try { kVar = !!C.ayar("yuksekKarsitlik") || matchMedia("(prefers-contrast: more)").matches || matchMedia("(forced-colors: active)").matches; } catch (e) { kVar = false; } } return kVar; };
  const rs = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };   // belirlenimli dağılım

  // ------------------------------------------------------------------ takılı süsler (çekirdek süs nesnesi verir; yuva → id)
  let tak = {};
  function uygula(t) { tak = {}; Object.keys(t || {}).forEach(k => { const v = t[k], id = typeof v === "string" ? v : v && v.id; if (id) tak[k] = id; }); }
  const takili = id => Object.values(tak).includes(id);

  // ------------------------------------------------------------------ mevsim (takvim; test saati _saat ile verilir)
  let testSaat = null, ms = null, msAn = -1e9;
  const simdi = () => { const d = testSaat && testSaat(); return d instanceof Date && !isNaN(d) ? d : new Date(); };
  function mevsim() {
    const n = performance.now();
    if (!ms || n - msAn > 1000) { try { ms = C.saf.mevsim(simdi()); } catch (e) { ms = { ad: "kis", yilbasi: false }; } msAn = n; }
    return ms;
  }
  const MEVSIM_NO = { ilkbahar: 0, yaz: 1, sonbahar: 2, kis: 3 };
  const takvimMevsim = () => MEVSIM_NO[mevsim().ad];
  function havaiFisek() { const d = simdi(), a = d.getMonth(), g = d.getDate(); return (a === 11 && g === 31 && d.getHours() >= 23) || (a === 0 && g === 1); }
  function saatAyarla(f) { testSaat = typeof f === "function" ? f : null; msAn = -1e9; try { C._test.saatAyarla(f || (() => new Date())); } catch (e) {} }

  // ------------------------------------------------------------------ küçük çizim yardımcıları
  function hale(c, x, y, r, renk) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, renk); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAM); c.fill(); }
  function gunes(c, x, y, r, renk) { hale(c, x, y, r * 2.4, renk.replace(/[\d.]+\)$/, ".35)")); c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, TAM); c.fill(); }
  function karTanesi(c, x, y, r, renk) {
    c.save(); c.translate(x, y); c.strokeStyle = renk; c.lineWidth = Math.max(1, r * 0.16); c.lineCap = "round";
    for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.25, -r * 0.8); c.moveTo(0, -r * 0.55); c.lineTo(r * 0.25, -r * 0.8); c.stroke(); }
    c.restore();
  }
  function cicek(c, x, y, r, yaprak, orta) {
    c.fillStyle = yaprak;
    for (let i = 0; i < 5; i++) { const a = i * TAM / 5; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.34, a, 0, TAM); c.fill(); }
    c.fillStyle = orta; c.beginPath(); c.arc(x, y, r * 0.36, 0, TAM); c.fill();
  }
  // kar yağışı: yalnız verilen dikey aralıkta (gökyüzü); azaltılmış harekette 20 durağan tane
  function karYagdir(c, x0, x1, ust, alt, yogun) {
    const sabit = az(), boy = Math.max(40, alt - ust), n = sabit ? 20 : Math.min(260, Math.round((yogun || 50) * Math.max(1, boy / 320)));
    c.fillStyle = "rgba(255,255,255,.95)"; c.strokeStyle = "rgba(96,130,168,.45)"; c.lineWidth = 0.8;   // açık gökte de seçilsin
    for (let i = 0; i < n; i++) {
      const v = 12 + rs(i, 2) * 18, r = 1.3 + rs(i, 4) * 2.1;
      let y = ust + ((rs(i, 3) * boy + (sabit ? 0 : zaman * v)) % boy);
      const x = x0 + rs(i, 1) * (x1 - x0) + (sabit ? 0 : Math.sin(zaman * 0.8 + i) * 7);
      if (y > alt - 6) continue;
      c.beginPath(); c.arc(x, y, r, 0, TAM); c.fill(); c.stroke();
    }
  }

  // ------------------------------------------------------------------ oyun gökyüzü (gokCiz): gün batımı süsü ve mevsim
  function gokSus(gk) {
    const m = mevsim().ad;
    const ux = typeof ofsX !== "undefined" && olcek > 0 ? Math.max(0, ofsX / olcek) : 0;   // geniş ekranda oyun alanının yanlarındaki gök de
    const kar = (c, ust, alt) => karYagdir(c, -40 - ux, W + 40 + ux, ust, alt - 8, 50 * (W + 2 * ux) / W);
    if (takili("gunbatimi")) return { gok: ["#ee8a62", "#fcd8b8"], bulut: "rgba(255,196,214,.85)", hiz: 0.8,
      once: (c, ust, alt) => { gunes(c, W * 0.72, alt - 26, 34, "rgba(255,228,160,.95)"); if (m === "kis") kar(c, ust, alt); } };
    if (m === "kis") return { gok: [KZ.karistir(gk[0], "#b8cfe0", 0.75), KZ.karistir(gk[1], "#e8eff4", 0.75)], bulut: "rgba(255,255,255,.93)", hiz: 0.5, once: kar };
    if (m === "yaz") return { gok: [KZ.karistir(gk[0], "#4fb0ee", 0.45), gk[1]], bulut: "rgba(255,255,255,.8)", hiz: 1,
      once: (c, ust, alt) => gunes(c, W * 0.82, Math.max(ust + 50, alt - 140), 30, "rgba(255,246,190,.95)") };
    if (m === "ilkbahar") return { gok: gk, bulut: "rgba(255,255,255,.8)", hiz: 1,
      once: (c, ust, alt) => {   // zaman zaman ince, durağan yağmur çizgileri (oyun dışı)
        if (az() || zaman % 40 > 9) return;
        c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 1;
        for (let i = 0; i < 30; i++) { const x = rs(i, 5) * (W + 60) - 30, y = ust + rs(i, 6) * Math.max(30, alt - ust - 30); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke(); }
      } };
    if (m === "sonbahar") return { gok: [KZ.karistir(gk[0], "#e7b088", 0.35), KZ.karistir(gk[1], "#f3dcc0", 0.35)], bulut: "rgba(255,244,232,.82)", hiz: 1.2, once: null };
    return null;
  }
  const cimBoyu = () => ({ kis: 0.45, yaz: 1.35 }[mevsim().ad] || 1);
  // yüzey: kar örtüsü · papatya ve gelincik · dökülmüş yaprak ve mantar (tohumun çevresi boş kalır)
  function yuzeyMevsim(c, Wd, Y) {
    const m = mevsim().ad, bos = x => Math.abs(x - TOHUM.x) < 38;
    if (m === "kis") {
      c.fillStyle = "#f5f9fc"; c.beginPath(); c.moveTo(-1000, Y - 4);
      for (let x = -1000; x <= Wd + 1000; x += 8) c.lineTo(x, Y - 11 - (x >= -40 && x <= Wd + 40 ? 2 + Math.sin(x * 0.09) * 1.6 + Math.sin(x * 0.023) * 1.2 : 2));
      c.lineTo(Wd + 1000, Y - 4); c.closePath(); c.fill();
      c.fillStyle = "rgba(170,195,220,.55)"; c.fillRect(-1000, Y - 5, Wd + 2000, 2);
      c.fillStyle = "rgba(255,255,255,.9)"; for (let x = 4; x < Wd; x += 23) if (!bos(x)) { c.beginPath(); c.arc(x, Y - 13 - (x % 5), 1.1, 0, TAM); c.fill(); }   // yer yer parıltı
    } else if (m === "ilkbahar") {
      for (let i = 0; i < 14; i++) { const x = 14 + ((i * 53) % Math.max(60, Wd - 28)); if (bos(x)) continue; i % 3 ? cicek(c, x, Y - 13, 4, "#fffaf0", "#ffcf3a") : cicek(c, x, Y - 13, 4.4, "#e8463c", "#3a2018"); }
    } else if (m === "sonbahar") {
      const renk = ["#d9772e", "#b8442a", "#e3a73a", "#8a5a2b"];
      for (let i = 0; i < 22; i++) { const x = 6 + ((i * 41) % Math.max(60, Wd - 12)); if (bos(x)) continue; c.fillStyle = renk[i % 4]; c.beginPath(); c.ellipse(x, Y - 9 + (i % 3), 4, 2, (i * 0.7) % 3, 0, TAM); c.fill(); }
      [0.18, 0.64, 0.86].forEach(f => { const x = Wd * f; if (bos(x)) return; c.fillStyle = "#f3e6cf"; c.fillRect(x - 1.5, Y - 15, 3, 6); c.fillStyle = "#c2452f"; c.beginPath(); c.arc(x, Y - 15, 5, Math.PI, 0); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 2, Y - 17, 0.9, 0, TAM); c.fill(); });
    }
  }
  // toprak: kışın üst 24 birimde hafif don bandı (oyun nesnesi değil)
  let donBenek = null;
  function toprakMevsim(c, Wd, Y, uzat) {
    if (mevsim().ad !== "kis") return;
    const g = c.createLinearGradient(0, Y, 0, Y + 24); g.addColorStop(0, "rgba(226,240,255,.34)"); g.addColorStop(1, "rgba(226,240,255,0)");
    c.fillStyle = g; c.fillRect(-uzat - 2, Y, Wd + 2 * uzat + 4, 24);
    if (!donBenek) { donBenek = []; for (let i = 0; i < 70; i++) donBenek.push([rs(i, 7) * Wd, Y + 2 + rs(i, 8) * 20, 0.6 + rs(i, 9) * 1.3]); }
    c.fillStyle = "rgba(235,246,255,.55)"; donBenek.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAM); c.fill(); });
  }

  // ------------------------------------------------------------------ kök ve su süsleri
  function kokSus() {
    const renk = takili("altin-kok") ? "altin" : takili("gokkusagi-kok") ? "gokkusagi" : null, uc = takili("ates-bocegi"), k = kontrast();
    return renk || uc || k ? { renk, uc, kontrast: k } : null;
  }
  function atesBocegi(c, x, y, p) {
    hale(c, x, y + 2, 7, `rgba(214,255,110,${0.55 * p})`);
    c.fillStyle = "#3a2a1a"; c.beginPath(); c.ellipse(x, y - 1.5, 2, 2.6, 0, 0, TAM); c.fill();
    c.fillStyle = `rgba(232,255,140,${0.6 + 0.4 * p})`; c.beginPath(); c.arc(x, y + 1.8, 1.9, 0, TAM); c.fill();
    c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.ellipse(x - 2.2, y - 2.6, 1.6, 0.9, -0.5, 0, TAM); c.ellipse(x + 2.2, y - 2.6, 1.6, 0.9, 0.5, 0, TAM); c.fill();
  }
  function ucCiz(c, uclar, aktif, engel) {
    const sabit = az();
    uclar.forEach((u, i) => {
      if (!u) return; const p = sabit ? 0.85 : 0.55 + 0.45 * Math.sin(zaman * 5 + i * 1.7);
      hale(c, u.x, u.y, 11, `rgba(214,255,120,${0.5 * p})`); c.fillStyle = `rgba(244,255,180,${0.7 + 0.3 * p})`; c.beginPath(); c.arc(u.x, u.y, 3, 0, TAM); c.fill();
    });
    const m = aktif || uclar[uclar.length - 1];
    if (!m || engel) return;
    for (let i = 0; i < 3; i++) { const a = sabit ? i * 2.1 : zaman * 1.6 + i * 2.1; atesBocegi(c, m.x + Math.cos(a) * 17, m.y - 6 + Math.sin(a * 1.3) * 10, sabit ? 0.9 : 0.5 + 0.5 * Math.abs(Math.sin(zaman * 4 + i))); }
  }
  function kristal(c, x, y, r, a, renk) {
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = renk; c.lineCap = "round"; c.lineWidth = r * 0.13;   // birim önizlemede de oranlı (sabit en az kalınlık önizlemeyi kaplıyordu)
    for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * 0.6); c.lineTo(r * 0.22, -r * 0.82); c.moveTo(0, -r * 0.6); c.lineTo(-r * 0.22, -r * 0.82); c.stroke(); }
    c.restore();
  }
  function suSus(c, s) {
    if (!takili("kristal-su")) return false;
    const d = s.dolu || 0, sabit = az();
    c.fillStyle = `rgba(170,230,255,${0.2 + d * 0.18})`; c.beginPath(); c.arc(s.x, s.y, s.r + 10, 0, TAM); c.fill();
    const g = c.createRadialGradient(s.x - s.r * 0.3, s.y - s.r * 0.3, 2, s.x, s.y, s.r + 4);
    g.addColorStop(0, `hsl(188, 95%, ${84 + d * 8}%)`); g.addColorStop(1, `hsl(204, 62%, ${52 + d * 10}%)`);
    c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAM); c.fill();
    c.strokeStyle = kontrast() ? "rgba(8,26,44,.95)" : "rgba(255,255,255,.75)"; c.lineWidth = kontrast() ? 3 : 1.6; c.stroke();
    kristal(c, s.x, s.y, s.r * 0.58, sabit ? 0.2 : zaman * 0.4 + (s.faz || 0), `rgba(255,255,255,${0.7 + d * 0.3})`);
    c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(s.x - s.r * 0.36, s.y - s.r * 0.42, s.r * 0.24, s.r * 0.12, -0.6, 0, TAM); c.fill();
    if (s.ulasildi) { hale(c, s.x, s.y, s.r + 16, "rgba(220,250,255,.55)"); c.strokeStyle = `rgba(220,250,255,${sabit ? 0.8 : 0.55 + Math.sin(zaman * 4) * 0.25})`; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, s.r + 5, 0, TAM); c.stroke(); }
    return true;
  }

  // ------------------------------------------------------------------ Filiz (tohum) süsleri: tohumun yerel koordinatında (game.js tohumCiz)
  // birim çizimler [-1, 1] karesinde: dükkân önizlemesi ve oyun aynı çizimi kullanır
  function yaprakSapka(c) {
    c.fillStyle = "#6fb24a"; c.strokeStyle = "#2f5a22"; c.lineWidth = 0.08;
    c.beginPath(); c.ellipse(-0.42, -0.2, 0.62, 0.3, -0.45, 0, TAM); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0.42, -0.2, 0.62, 0.3, 0.45, 0, TAM); c.fill(); c.stroke();
    c.strokeStyle = "rgba(47,90,34,.7)"; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.9, 0); c.lineTo(-0.1, -0.35); c.moveTo(0.9, 0); c.lineTo(0.1, -0.35); c.stroke();
    c.fillStyle = "#8a5a2b"; c.strokeStyle = "#4a2c12"; c.lineWidth = 0.08; c.beginPath(); c.arc(0, 0.12, 0.5, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#4a2c12"; c.fillRect(-0.06, -0.62, 0.12, 0.3);
  }
  function cicekTaci(c) {
    const renk = ["#ff8fb0", "#ffd84a", "#fffaf0", "#b48cff", "#ff8fb0"];
    c.strokeStyle = "#5a9a3a"; c.lineWidth = 0.1; c.beginPath(); c.arc(0, 0.55, 0.85, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.12 + i * 0.19); cicek(c, Math.cos(a) * 0.85, 0.55 + Math.sin(a) * 0.85, 0.32, renk[i], "#e3a73a"); }
  }
  function atki(c) {
    c.fillStyle = "#d8343f"; c.strokeStyle = "#7a1a22"; c.lineWidth = 0.07;
    c.beginPath(); c.roundRect(-1, -0.32, 2, 0.6, 0.28); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(0.28, -0.05, 0.42, 1.05, 0.14); c.fill(); c.stroke();
    c.fillStyle = "#fff6ee"; [-0.62, -0.18, 0.62].forEach(x => c.fillRect(x, -0.3, 0.16, 0.56)); c.fillRect(0.3, 0.38, 0.38, 0.14);
    c.strokeStyle = "#fff6ee"; c.lineWidth = 0.06; [0.36, 0.49, 0.62].forEach(x => { c.beginPath(); c.moveTo(x, 1); c.lineTo(x, 1.16); c.stroke(); });
  }
  function fener(c, x, y, p) {
    hale(c, x, y + 2, 20, `rgba(255,200,110,${0.5 * p})`);
    c.strokeStyle = "#3a2a1a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y - 7); c.stroke();
    c.fillStyle = "#3a2a1a"; c.fillRect(x - 5, y - 8, 10, 2.5); c.fillRect(x - 5, y + 7, 10, 2.5);
    c.fillStyle = `rgba(255,214,120,${0.75 + 0.25 * p})`; c.fillRect(x - 4, y - 5.5, 8, 12.5);
    c.strokeStyle = "rgba(58,42,26,.8)"; c.strokeRect(x - 4, y - 5.5, 8, 12.5);
  }
  function tohumSus(c) {
    const m = mevsim();
    if (m.ad === "ilkbahar" && durum !== "buyume") { c.fillStyle = "#9ad86e"; c.beginPath(); c.ellipse(5, -18, 5, 2.4, -0.9, 0, TAM); c.fill(); }   // ilkbaharda filize ek yaprak
    if (takili("kis-atkisi")) { c.save(); c.translate(0, 6.5); c.scale(10.5, 6.2); c.lineJoin = "round"; atki(c); c.restore(); }   // aşama 4: Filiz'in yüzünün altında (boyunda)
    const sapka = tak["tohum-sapka"];
    if (sapka === "yaprak-sapka") { c.save(); c.translate(0, -12); c.rotate(-0.12); c.scale(9, 9); c.lineJoin = "round"; yaprakSapka(c); c.restore(); }
    else if (sapka === "cicek-taci") { c.save(); c.translate(0, -9); c.scale(10, 10); cicekTaci(c); c.restore(); }
    if (m.yilbasi && durum === "giris") fener(c, 30, -4, az() ? 0.9 : 0.75 + 0.25 * Math.sin(zaman * 3));   // Ana: Filiz'in yanında fener
  }

  // ------------------------------------------------------------------ Ormanım: kış, gece ormanı, havai fişek, çit ve patika, kuş evi, ışık dizisi
  function tepeler(c, vw, vh, o, renk) {
    c.fillStyle = renk; c.beginPath(); c.moveTo(0, vh * 0.56);
    for (let x = 0; x <= vw; x += 20) c.lineTo(x, vh * 0.56 - 30 * o - Math.sin((x / o + ormanKaydir * 0.3) * 0.012) * 25 * o);
    c.lineTo(vw, vh * 0.56); c.fill();
  }
  function ormanArka(c, vw, vh, o, zemin) {
    const kis = mevsim().ad === "kis", gece = takili("gece-ormani");
    if (kis || gece) {   // game.js'in sabit gün batımı zeminini yeniden boyar
      const gok = gece ? ["#101b3d", "#2c3c6c"] : ["#cfd9e6", "#f3f1ea"], yer = kis ? (gece ? ["#c9d4e2", "#8b9ab0"] : ["#e9eef2", "#c9d3db"]) : ["#2f4a2c", "#1b2c19"];
      const g = c.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, gok[0]); g.addColorStop(0.55, gok[1]); g.addColorStop(0.56, yer[0]); g.addColorStop(1, yer[1]);
      c.fillStyle = g; c.fillRect(0, 0, vw, vh);
      if (gece) {
        for (let i = 0; i < 46; i++) { const p = az() ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(zaman * 0.9 + i)); c.fillStyle = `rgba(255,250,225,${p})`; c.beginPath(); c.arc(rs(i, 11) * vw, rs(i, 12) * vh * 0.5, 0.7 + rs(i, 13) * 1.3, 0, TAM); c.fill(); }
        const mx = vw * 0.78, my = vh * 0.2, mr = 24 * o; hale(c, mx, my, mr * 2.6, "rgba(255,248,210,.35)");
        c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(mx, my, mr, 0, TAM); c.fill(); c.fillStyle = gok[0]; c.beginPath(); c.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.85, 0, TAM); c.fill();
      } else gunes(c, vw * 0.75, vh * 0.3, 34 * o, "rgba(255,250,236,.8)");
      tepeler(c, vw, vh, o, kis ? "rgba(236,241,246,.95)" : "rgba(30,56,40,.75)");
      if (kis) { c.save(); c.globalAlpha = 0.5; c.translate(0, 6 * o); tepeler(c, vw, vh, o, "rgba(176,192,210,.5)"); c.restore(); tepeler(c, vw, vh, o, gece ? "rgba(214,224,238,.9)" : "rgba(246,249,252,.95)"); }
    }
    if (havaiFisek() && !az()) {   // 31 Aralık 23:00 – 1 Ocak: sessiz, yumuşak ışık halkaları
      const renk = ["255,216,74", "255,120,140", "120,220,140", "120,180,255"];
      for (let i = 0; i < 4; i++) { const p = ((zaman * 0.45 + i * 0.27) % 1), x = vw * (0.15 + ((i * 0.37 + Math.floor(zaman * 0.45 + i * 0.27) * 0.21) % 0.7)), y = vh * (0.12 + (i % 2) * 0.12), r = (12 + p * 46) * o;
        c.strokeStyle = `rgba(${renk[i]},${(1 - p) * 0.8})`; c.lineWidth = 2;
        for (let k = 0; k < 12; k++) { const a = k * TAM / 12; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } }
    }
    if (takili("cit-patika")) {   // ağaç sırasının arkasında tahta çit, önünde taş patika
      const adim = 34 * o, kay = (ormanKaydir * o) % adim;
      c.fillStyle = "#9a6a3e"; c.strokeStyle = "#5a3a1e"; c.lineWidth = 1.4;
      for (let x = -kay; x < vw + adim; x += adim) { c.beginPath(); c.roundRect(x - 3 * o, zemin - 30 * o, 6 * o, 30 * o, [3 * o, 3 * o, 0, 0]); c.fill(); c.stroke(); }
      c.fillRect(0, zemin - 24 * o, vw, 4 * o); c.fillRect(0, zemin - 13 * o, vw, 4 * o);
      if (kis) { c.fillStyle = "rgba(255,255,255,.9)"; for (let x = -kay; x < vw + adim; x += adim) { c.beginPath(); c.ellipse(x, zemin - 30 * o, 4.5 * o, 2.4 * o, 0, 0, TAM); c.fill(); } c.fillRect(0, zemin - 25.5 * o, vw, 1.6 * o); }
      for (let i = -1, x0 = -((ormanKaydir * o) % (26 * o)); x0 + i * 26 * o < vw + 30; i++) { const x = x0 + i * 26 * o; c.fillStyle = (i & 1) ? "#b9b1a4" : "#a39b8e"; c.beginPath(); c.ellipse(x, zemin + 10 * o, 10 * o, 4 * o, 0, 0, TAM); c.fill(); }
    }
  }
  function ormanOn(c, vw, vh, o, zemin, serce) {
    const m = mevsim().ad;
    if (m === "kis") karYagdir(c, 0, vw, 0, vh, 60);
    if (takili("gece-ormani")) { for (let i = 0; i < 12; i++) { const p = az() ? 0.8 : 0.4 + 0.6 * Math.abs(Math.sin(zaman * 1.3 + i * 2)); const x = rs(i, 21) * vw + (az() ? 0 : Math.sin(zaman * 0.5 + i) * 14 * o), y = zemin - (20 + rs(i, 22) * 120) * o + (az() ? 0 : Math.cos(zaman * 0.7 + i) * 8 * o); hale(c, x, y, 9 * o, `rgba(214,255,120,${0.55 * p})`); c.fillStyle = `rgba(240,255,170,${p})`; c.beginPath(); c.arc(x, y, 1.6 * o, 0, TAM); c.fill(); } }
  }
  const ISIK = ["#ffd84a", "#ff5a5a", "#6fd36b", "#4fa3ff"];
  function agacSus(c, x, y, a, olc, ilk, serce) {
    const yp = a.yapi, h = yp.yukseklik * olc, w = yp.genislik * olc, ms_ = mevsim(), L = yp.yapraklar || [];
    const cx = x, cy = y - h * 0.7, rw = Math.max(10, w * 0.36), rh = Math.max(8, h * 0.26);
    const ust = L.filter(l => l.y < -yp.yukseklik * 0.3);   // tacın yaprakları (ağacın kendi yapısından; eğik ağaçta da yerinde)
    if (ms_.ad === "kis" && ust.length) {   // yaprak kümelerinin üstünde kar
      c.fillStyle = "rgba(255,255,255,.92)";
      for (let i = 0; i < ust.length; i += 2) { const l = ust[i]; c.beginPath(); c.ellipse(x + l.x * olc, y + (l.y - l.r * 0.42) * olc, l.r * 0.82 * olc, l.r * 0.36 * olc, 0, Math.PI, TAM); c.fill(); }
    }
    if (ms_.yilbasi) {   // ışık dizisi: tacın kenarındaki 8 yaprakta küçük ışık, sırayla yanar (azaltılmış harekette sabit)
      const yer = ust.length >= 8 ? [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const l = ust[Math.floor(k * (ust.length - 1) / 7)]; return [x + l.x * olc, y + (l.y + l.r * 0.5) * olc]; })
        : [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const t = (k + 0.5) / 8; return [cx - rw + 2 * rw * t, cy + rh * 0.15 + Math.sin(t * Math.PI) * rh * 0.4 + 2]; });
      yer.sort((p, q) => p[0] - q[0]);
      c.strokeStyle = "rgba(60,40,22,.5)"; c.lineWidth = 1; c.beginPath(); yer.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
      yer.forEach(([px, py], k) => {
        const p = az() ? 1 : 0.4 + 0.6 * Math.max(0, Math.cos(zaman * 2.2 - k * 0.8 - x * 0.01));
        hale(c, px, py, 7, ISIK[k % 4] + Math.round(p * 150).toString(16).padStart(2, "0")); c.fillStyle = ISIK[k % 4]; c.globalAlpha = 0.6 + 0.4 * p; c.beginPath(); c.arc(px, py, 2.3, 0, TAM); c.fill(); c.globalAlpha = 1;
      });
    }
    if (ilk && takili("kus-evi")) {   // ilk ağaca asılı kuş evi; Serçe konuksa arada başını uzatır
      const s = Math.max(0.7, olc * 1.6), bx = cx + rw * 0.25, by = y - h * 0.4;
      c.save(); c.translate(bx, by); c.scale(s, s);
      c.strokeStyle = "#3a2a1a"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -11); c.stroke();
      c.fillStyle = "#c98a4e"; c.strokeStyle = "#5a3a1e"; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-7, -6, 14, 13, 2); c.fill(); c.stroke();
      c.fillStyle = "#b8442a"; c.beginPath(); c.moveTo(-10, -5); c.lineTo(0, -13); c.lineTo(10, -5); c.closePath(); c.fill(); c.stroke();
      if (ms_.ad === "kis") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-10, -6); c.lineTo(0, -14); c.lineTo(10, -6); c.lineTo(0, -11); c.closePath(); c.fill(); }
      c.fillStyle = "#3a2410"; c.beginPath(); c.arc(0, 0, 3, 0, TAM); c.fill();
      if (serce && (az() || zaman % 6 < 3)) { c.fillStyle = "#a8774a"; c.beginPath(); c.arc(0, -0.5, 2.6, 0, TAM); c.fill(); c.fillStyle = "#20140c"; c.beginPath(); c.arc(0.9, -1.2, 0.6, 0, TAM); c.fill(); c.fillStyle = "#f2b81e"; c.beginPath(); c.moveTo(2.4, -0.6); c.lineTo(4, 0); c.lineTo(2.4, 0.5); c.fill(); }
      c.restore();
    }
  }
  // paylaşım kartı: kışın üst köşede kar tanesi, yılbaşında küçük ışıklar
  function kartSusle(c, KW, KH, ZY) {
    const m = mevsim();
    if (m.ad === "kis") { karTanesi(c, KW - 104, 104, 46, "rgba(120,160,200,.45)"); karTanesi(c, KW - 108, 100, 46, "#ffffff"); karTanesi(c, 96, 150, 22, "rgba(255,255,255,.85)"); }
    if (m.yilbasi) for (let k = 0; k < 9; k++) { const x = 60 + k * (KW - 120) / 8, y = 30 + Math.sin(k / 8 * Math.PI) * 26; hale(c, x, y, 18, ISIK[k % 4] + "88"); c.fillStyle = ISIK[k % 4]; c.beginPath(); c.arc(x, y, 7, 0, TAM); c.fill(); }
  }

  // ------------------------------------------------------------------ dükkân önizlemeleri (birim kare)
  const kokYolu = c => { c.beginPath(); c.moveTo(0, -0.9); c.bezierCurveTo(0.1, -0.4, -0.25, -0.1, -0.1, 0.3); c.bezierCurveTo(0, 0.6, -0.4, 0.75, -0.55, 0.9); c.moveTo(-0.08, 0.1); c.bezierCurveTo(0.25, 0.25, 0.45, 0.4, 0.6, 0.85); c.moveTo(-0.04, -0.35); c.quadraticCurveTo(-0.45, -0.25, -0.7, 0); };
  const ONIZLEME = {
    "yaprak-sapka": c => { c.save(); c.scale(0.95, 0.95); yaprakSapka(c); c.restore(); },
    "cit-patika": c => {
      c.fillStyle = "#7fbf5a"; c.fillRect(-1, 0.3, 2, 0.7);
      c.fillStyle = "#9a6a3e"; c.strokeStyle = "#5a3a1e"; c.lineWidth = 0.05;
      [-0.75, -0.25, 0.25, 0.75].forEach(x => { c.beginPath(); c.roundRect(x - 0.09, -0.55, 0.18, 0.95, [0.08, 0.08, 0, 0]); c.fill(); c.stroke(); });
      c.fillRect(-0.95, -0.35, 1.9, 0.12); c.fillRect(-0.95, 0, 1.9, 0.12);
      c.fillStyle = "#b9b1a4"; [[-0.6, 0.72], [0, 0.66], [0.6, 0.74]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 0.24, 0.1, 0, 0, TAM); c.fill(); });
    },
    "cicek-taci": c => { c.save(); c.translate(0, 0.25); cicekTaci(c); c.restore(); },
    "altin-kok": c => { kokYolu(c); c.strokeStyle = "rgba(52,30,12,.85)"; c.lineWidth = 0.28; c.stroke(); const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, "#ffe08a"); g.addColorStop(0.45, "#ffd76a"); g.addColorStop(1, "#c99a2e"); kokYolu(c); c.strokeStyle = g; c.lineWidth = 0.18; c.stroke(); },
    "kus-evi": c => {
      c.strokeStyle = "#3a2a1a"; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -0.62); c.stroke();
      c.fillStyle = "#c98a4e"; c.strokeStyle = "#5a3a1e"; c.lineWidth = 0.07; c.beginPath(); c.roundRect(-0.45, -0.25, 0.9, 0.85, 0.08); c.fill(); c.stroke();
      c.fillStyle = "#b8442a"; c.beginPath(); c.moveTo(-0.65, -0.2); c.lineTo(0, -0.72); c.lineTo(0.65, -0.2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#3a2410"; c.beginPath(); c.arc(0, 0.12, 0.18, 0, TAM); c.fill();
      c.fillStyle = "#a8774a"; c.beginPath(); c.arc(0, 0.1, 0.14, 0, TAM); c.fill(); c.fillStyle = "#f2b81e"; c.beginPath(); c.moveTo(0.12, 0.08); c.lineTo(0.26, 0.13); c.lineTo(0.12, 0.17); c.fill();
    },
    "ates-bocegi": c => { c.save(); c.scale(0.9, 0.9); kokYolu(c); c.strokeStyle = "#ead2a2"; c.lineWidth = 0.16; c.stroke(); c.restore();
      hale(c, -0.5, 0.81, 0.35, "rgba(214,255,120,.8)"); c.fillStyle = "#f4ffb4"; c.beginPath(); c.arc(-0.5, 0.81, 0.08, 0, TAM); c.fill();
      c.save(); c.scale(0.055, 0.055); atesBocegi(c, 10, -6, 1); atesBocegi(c, -8, 4, 1); atesBocegi(c, 6, 12, 1); c.restore(); },
    "kristal-su": c => { const g = c.createRadialGradient(-0.25, -0.25, 0.05, 0, 0, 0.8); g.addColorStop(0, "#d8f8ff"); g.addColorStop(1, "#5aa7d6"); c.fillStyle = "rgba(170,230,255,.35)"; c.beginPath(); c.arc(0, 0, 0.95, 0, TAM); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.72, 0, TAM); c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.05; c.stroke(); kristal(c, 0, 0, 0.45, 0.2, "#ffffff"); },
    "gunbatimi": c => { c.save(); c.beginPath(); c.roundRect(-0.95, -0.95, 1.9, 1.9, 0.3); c.clip(); const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, "#ee8a62"); g.addColorStop(1, "#fcd8b8"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.fillStyle = "rgba(255,228,160,.95)"; c.beginPath(); c.arc(0.25, 0.75, 0.42, 0, TAM); c.fill(); c.fillStyle = "rgba(255,196,214,.9)"; c.beginPath(); c.ellipse(-0.35, -0.35, 0.4, 0.14, 0, 0, TAM); c.ellipse(-0.1, -0.45, 0.25, 0.14, 0, 0, TAM); c.fill(); c.fillStyle = "#7a5a3a"; c.fillRect(-1, 0.72, 2, 0.3); c.restore(); },
    "gece-ormani": c => { c.save(); c.beginPath(); c.roundRect(-0.95, -0.95, 1.9, 1.9, 0.3); c.clip(); const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, "#101b3d"); g.addColorStop(1, "#2c3c6c"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(0.45, -0.45, 0.25, 0, TAM); c.fill(); c.fillStyle = "#101b3d"; c.beginPath(); c.arc(0.56, -0.5, 0.21, 0, TAM); c.fill(); c.fillStyle = "#fffbe6"; [[-0.6, -0.6], [-0.2, -0.75], [0, -0.3], [-0.7, -0.15]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.035, 0, TAM); c.fill(); }); c.fillStyle = "#1b2c19"; c.beginPath(); c.moveTo(-1, 1); c.lineTo(-0.55, 0.1); c.lineTo(-0.1, 1); c.moveTo(-0.3, 1); c.lineTo(0.15, 0.25); c.lineTo(0.6, 1); c.fill(); hale(c, 0.55, 0.45, 0.16, "rgba(214,255,120,.9)"); c.restore(); },
    "gokkusagi-kok": c => { kokYolu(c); c.strokeStyle = "rgba(30,18,8,.9)"; c.lineWidth = 0.28; c.stroke(); const g = c.createLinearGradient(0, -1, 0, 1); ["#ff5a5a", "#ffb03a", "#ffe04a", "#6fd36b", "#4fa3ff", "#9a6bff"].forEach((r, i) => g.addColorStop(i / 5, r)); kokYolu(c); c.strokeStyle = g; c.lineWidth = 0.18; c.stroke(); },
    "kis-atkisi": c => { c.save(); c.scale(0.8, 0.8); c.translate(0, -0.3); atki(c); c.restore(); },
  };

  return {
    uygula, takili, mevsim, takvimMevsim, havaiFisek, simdi, saatAyarla, ONIZLEME,
    gokSus, cimBoyu, yuzeyMevsim, toprakMevsim, kokSus, ucCiz, suSus, tohumSus, kartSusle, ormanArka, ormanOn, agacSus,
  };
})();
