"use strict";
// Gece Treni · ortak çekicilik çekirdeğine (cekicilik.js) bağlantı — Aşama 1: bölge haritası, yıldız sandığı, albüm, rozetler.
// Kayıt kuralları: ana kayıt "gece-treni-v1" yalnız oyunun bugünkü akışında (kampanya) ve oyunun kendi kaydet()'iyle yazılır.
// Çekirdek kendi anahtarına ("gece-treni-cekim-v1"), oyun yeni verisini "gece-treni-ek-v1"e yazar. Açılışta HİÇBİR anahtara yazılmaz.
// Tekrar kipinde (haritadan geçilmiş bölüm) ana kayıt hiç değişmez; o sırada kazanılan hak ek kayıtta bekler, kampanyada eklenir.

const CK = Cekicilik;
const EMOJI_YAZI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';
const ckM = (k, v) => CK.metin(k, v);
const azHareketMi = () => { try { return !!CK.azHareket(); } catch (e) { return false; } };

// ================================================================ küçük çizim yardımcıları
function ckRng(t) { let a = t >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function yd(c, x, y, w, h, r) { c.beginPath(); yuvarlakDortgen(c, x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function emojiCiz(c, s, x, y, boy) {   // birleşik emoji (ör. 👩‍🍼) bazı sistemlerde iki glif çizilir: genişliğe sığdırılır
  c.save(); c.globalAlpha = 1; c.fillStyle = "#000"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = Math.round(boy) + "px " + EMOJI_YAZI; const g = c.measureText(s).width;
  if (g > boy * 1.2) c.font = Math.max(6, Math.floor(boy * boy * 1.2 / g)) + "px " + EMOJI_YAZI;
  c.fillText(s, x, y); c.restore();
}
function daire(c, x, y, r, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); c.fill(); }
function kalpYolu(c, x, y, s) {   // ortası (x, y), genişliği ~2s
  c.beginPath(); c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.4, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .35);
  c.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.4, y - s * .1, x, y + s * .9); c.closePath();
}
const yumusak = p => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);

// ================================================================ bölgeler (10 tema × 5 tur = 50)
const BOLGE_TUR = [   // gökyüzü (üst → alt), vurgu, siluet rengi, simge
  { gok: ["#2b2350", "#e98a5c"], vurgu: "#ffb26b", siluet: "#1c1230", simge: "🌆" },
  { gok: ["#0b1430", "#2a2350"], vurgu: "#cfd8ff", siluet: "#070a18", simge: "🌙" },
  { gok: ["#060a1f", "#1d2b5c"], vurgu: "#ffe08a", siluet: "#04060f", simge: "✨" },
  { gok: ["#1d1840", "#8a5a9e", "#e7a0b8"], vurgu: "#ffb3c4", siluet: "#1a1230", simge: "🌌" },
  { gok: ["#3a6fb0", "#ffd27a"], vurgu: "#ffcf70", siluet: "#26324d", simge: "🌅" },
];
const TEMA_SIMGE = ["🚉", "🌾", "🦢", "🌲", "⛰️", "🌉", "🌊", "🍎", "🎈", "🔭"];
const ROMEN = ["", " II", " III", " IV", " V"];
const BOLGE_YENI = [["↔️", "c.m.yon"], ["🤫", "c.m.sessiz"], ["↘️↔️", "c.m.capraz"], ["👋", "c.m.koridor"], ["🔼🔽", "c.m.sira"], ["✋🙈", "c.m.degil"]];
const bolgeNoBul = no => Math.floor((Math.max(1, no) - 1) / 20);
function bolgeAdi(i) { i = ((i % 50) + 50) % 50; return i === 49 ? t("c.final") : t("c.tema." + (i % 10 + 1)) + ROMEN[Math.floor(i / 10)]; }
const bolgeTur = i => Math.floor((((i % 50) + 50) % 50) / 10);

function gokCiz(c, w, h, tur) {
  const l = BOLGE_TUR[tur].gok, g = c.createLinearGradient(0, 0, 0, h);
  l.forEach((r, k) => g.addColorStop(k / (l.length - 1), r)); c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function gokSusu(c, w, h, tur, t, r) {   // yıldızlar, ay ya da güneş
  const n = [8, 26, 40, 18, 0][tur];
  for (let k = 0; k < n; k++) {
    const x = r() * w, y = r() * h * .55, s = .5 + r() * 1.1, f = r() * 6;
    c.fillStyle = `rgba(255,250,235,${.45 + .35 * Math.sin(t * 2 + f)})`; c.beginPath(); c.arc(x, y, s * Math.max(.6, w / 300), 0, 7); c.fill();
  }
  const ol = Math.max(.35, w / 300);
  if (tur === 0) { daire(c, w * .2, h * .66, 16 * ol, "#ffcf8a"); daire(c, w * .2, h * .66, 24 * ol, "rgba(255,190,120,.25)"); }
  else if (tur === 1 || tur === 2) { daire(c, w * .42, h * .17, 13 * ol, "#fff3cf"); daire(c, w * .42 + 6 * ol, h * .17 - 4 * ol, 11 * ol, BOLGE_TUR[tur].gok[0]); }
  else if (tur === 3) { daire(c, w * .42, h * .17, 9 * ol, "rgba(255,240,230,.75)"); }
  else { const y = h * (.66 - .04 * Math.sin(t * .3)); daire(c, w * .78, y, 30 * ol, "rgba(255,230,150,.35)"); daire(c, w * .78, y, 20 * ol, "#ffe7a0"); }
}
// 10 temanın siluetleri ve canlı öğesi (y0: ufuk çizgisi)
const TEMA_CIZ = [
  (c, w, h, y0, s, t) => {   // Gar Işıkları: gar binası, yanan pencereler, lambalar
    c.fillStyle = s; c.fillRect(w * .3, y0 - h * .26, w * .4, h * .26);
    c.beginPath(); c.moveTo(w * .27, y0 - h * .26); c.lineTo(w * .5, y0 - h * .42); c.lineTo(w * .73, y0 - h * .26); c.fill();
    daire(c, w * .5, y0 - h * .31, h * .05, "#ffe9b0");
    for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(255,211,107,${.75 + .25 * Math.sin(t * 3 + k * 1.7)})`; c.fillRect(w * (.34 + k * .09), y0 - h * .19, w * .05, h * .09); }
    [.16, .84].forEach(x => { c.fillStyle = s; c.fillRect(w * x - 1.5, y0 - h * .3, 3, h * .3); daire(c, w * x, y0 - h * .31, h * .06, "rgba(255,211,107,.3)"); daire(c, w * x, y0 - h * .31, h * .025, "#ffd36b"); });
  },
  (c, w, h, y0, s, t) => {   // Buğday Ovası: tepeler, sallanan başaklar, yel değirmeni
    c.fillStyle = "#3a2a18"; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(w * .3, y0 - h * .16, w * .6, y0 - h * .03); c.quadraticCurveTo(w * .8, y0 - h * .1, w, y0 - h * .02); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.strokeStyle = "#c9a24a"; c.lineWidth = Math.max(1, w / 220);
    for (let k = 0; k < 26; k++) { const x = (k + .5) * w / 26, e = Math.sin(t * 2 + k) * 3 * (w / 300); c.beginPath(); c.moveTo(x, y0 + h * .02); c.lineTo(x + e, y0 - h * .07); c.stroke(); }
    const mx = w * .74, my = y0 - h * .14; c.fillStyle = s; c.beginPath(); c.moveTo(mx - w * .025, y0 - h * .04); c.lineTo(mx - w * .012, my); c.lineTo(mx + w * .012, my); c.lineTo(mx + w * .025, y0 - h * .04); c.fill();
    c.save(); c.translate(mx, my); c.rotate(t * 1.2); c.strokeStyle = s; c.lineWidth = Math.max(1.5, w / 120);
    for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h * .16); c.stroke(); }
    c.restore();
  },
  (c, w, h, y0, s, t) => {   // Ay Gölü: göl, ay yansıması, süzülen kuğu
    c.fillStyle = s; c.beginPath(); c.moveTo(0, y0 - h * .06); c.quadraticCurveTo(w * .25, y0 - h * .14, w * .45, y0 - h * .02); c.lineTo(0, y0); c.fill();
    const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, "rgba(160,200,255,.35)"); g.addColorStop(1, "rgba(20,30,70,.6)"); c.fillStyle = g; c.fillRect(0, y0, w, h - y0);
    c.fillStyle = "rgba(255,243,207,.5)"; for (let k = 0; k < 4; k++) c.fillRect(w * .78 - (8 - k * 2) * (w / 300) + Math.sin(t * 2 + k) * 2, y0 + h * (.04 + k * .045), (16 - k * 4) * (w / 300), 1.5);
    const kx = w * (.38 + .06 * Math.sin(t * .4)), ky = y0 + h * .07, o = w / 300;
    c.fillStyle = "#f4efe6"; c.beginPath(); c.ellipse(kx, ky, 12 * o, 5 * o, 0, 0, 7); c.fill();
    c.strokeStyle = "#f4efe6"; c.lineWidth = 3 * o; c.beginPath(); c.moveTo(kx + 8 * o, ky - 2 * o); c.quadraticCurveTo(kx + 14 * o, ky - 14 * o, kx + 8 * o, ky - 16 * o); c.stroke();
    daire(c, kx + 6 * o, ky - 16 * o, 1.6 * o, "#f39c3c");
  },
  (c, w, h, y0, s, t, r) => {   // Çam Ormanı: çam ağaçları, ateş böcekleri (yılbaşında bir çam ışıklı)
    let isikli = null;
    for (let k = 0; k < 11; k++) { const x = (k + .3 + r() * .4) * w / 10.5, th = h * (.22 + r() * .14); c.fillStyle = k % 2 ? s : "#0d1a14"; c.beginPath(); c.moveTo(x, y0 - th); c.lineTo(x - th * .32, y0); c.lineTo(x + th * .32, y0); c.fill(); if (k === 6) isikli = [x, th]; }
    if (isikli && typeof gtMevsim === "function" && gtMevsim().yilbasi) {
      const [x, th] = isikli, az = gtMevsim().az, RENK = ["#ffd36b", "#ff6b6b", "#6fd08c", "#7fb0ff"];
      for (let k = 0; k < 9; k++) { const q = .25 + (k % 3) * .27 + Math.floor(k / 3) * .06, yy = y0 - th + th * q, gen = th * .32 * q; daire(c, x + (((k * 37) % 7) / 6 - .5) * gen * 1.4, yy, Math.max(1, h / 90), RENK[k % 4]); }
      c.globalAlpha = az ? 1 : .7 + .3 * Math.sin(t * 2); c.fillStyle = "#ffe08a"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? .45 : 1) * Math.max(2.5, h * .04); c.lineTo(x + Math.cos(a) * rr, y0 - th + Math.sin(a) * rr); } c.fill(); c.globalAlpha = 1;
    }
    for (let k = 0; k < 7; k++) { const x = w * ((k * .143 + .07 + .02 * Math.sin(t + k)) % 1), y = y0 - h * (.05 + .1 * ((k * .37) % 1)) + Math.sin(t * 1.3 + k) * 3; daire(c, x, y, Math.max(1, w / 160), `rgba(220,255,140,${.4 + .5 * Math.abs(Math.sin(t * 1.7 + k))})`); }
  },
  (c, w, h, y0, s, t) => {   // Tünel Dağları: dağlar, tünel ağzı, duman
    c.fillStyle = s; c.beginPath(); c.moveTo(0, y0); c.lineTo(w * .18, y0 - h * .34); c.lineTo(w * .36, y0 - h * .1); c.lineTo(w * .58, y0 - h * .46); c.lineTo(w * .82, y0 - h * .14); c.lineTo(w, y0 - h * .3); c.lineTo(w, y0); c.fill();
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(w * .58, y0 - h * .46); c.lineTo(w * .54, y0 - h * .38); c.lineTo(w * .62, y0 - h * .38); c.fill();
    c.fillStyle = "#000"; c.beginPath(); c.arc(w * .86, y0, h * .1, Math.PI, 0); c.fill();
    for (let k = 0; k < 3; k++) { const p = ((t * .4 + k / 3) % 1); daire(c, w * (.86 - .02 * k), y0 - h * (.12 + p * .25), h * (.03 + p * .04), `rgba(220,220,230,${.35 * (1 - p)})`); }
  },
  (c, w, h, y0, s, t) => {   // Taş Köprüler: kemerli viyadük, parıldayan ırmak
    c.fillStyle = "rgba(120,170,230,.28)"; c.fillRect(0, y0 + h * .02, w, h - y0);
    for (let k = 0; k < 6; k++) { c.fillStyle = `rgba(255,255,255,${.2 + .2 * Math.sin(t * 2 + k)})`; c.fillRect(w * (.1 + k * .15), y0 + h * (.06 + (k % 2) * .05), w * .06, 1.5); }
    c.fillStyle = s; c.fillRect(0, y0 - h * .26, w, h * .06);
    for (let k = 0; k < 5; k++) { const x = k * w / 4; c.fillRect(x - w * .03, y0 - h * .22, w * .06, h * .24); }
    for (let k = 0; k < 4; k++) {   // kemerler: iki ayak arası, tabliyeye kadar dolu
      const x0 = k * w / 4 + w * .03, x1 = (k + 1) * w / 4 - w * .03, cx = (x0 + x1) / 2, r = (x1 - x0) / 2, cy = y0 - h * .02, ust = y0 - h * .2;
      c.fillStyle = s; c.beginPath(); c.moveTo(x0, ust); c.lineTo(x1, ust); c.lineTo(x1, cy); c.arc(cx, cy, r, 0, Math.PI, true); c.lineTo(x0, ust); c.fill();
    }
  },
  (c, w, h, y0, s, t) => {   // Fener Kıyısı: dalgalar, fener ve dönen ışık
    c.fillStyle = "rgba(60,110,170,.45)"; c.fillRect(0, y0, w, h - y0);
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1;
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, y0 + h * (.05 + k * .05) + Math.sin(x / 14 + t * 2 + k) * 1.5); c.stroke(); }
    c.fillStyle = s; c.beginPath(); c.ellipse(w * .2, y0, w * .12, h * .05, 0, Math.PI, 0); c.fill();
    const fx = w * .2, ft = y0 - h * .42;
    c.fillStyle = "#f4efe6"; c.beginPath(); c.moveTo(fx - w * .03, y0 - h * .03); c.lineTo(fx - w * .018, ft); c.lineTo(fx + w * .018, ft); c.lineTo(fx + w * .03, y0 - h * .03); c.fill();
    c.fillStyle = "#c8323c"; c.fillRect(fx - w * .026, y0 - h * .16, w * .052, h * .05); c.fillRect(fx - w * .022, y0 - h * .29, w * .044, h * .05);
    c.save(); c.translate(fx, ft - h * .03); c.rotate(Math.sin(t * .8) * .9);
    const g = c.createLinearGradient(0, 0, w * .5, 0); g.addColorStop(0, "rgba(255,240,170,.55)"); g.addColorStop(1, "rgba(255,240,170,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .55, -h * .08); c.lineTo(w * .55, h * .08); c.fill(); c.restore();
    daire(c, fx, ft - h * .03, h * .025, "#ffe9a0");
  },
  (c, w, h, y0, s, t) => {   // Meyve Bahçeleri: yuvarlak ağaçlar, kırmızı meyveler
    c.fillStyle = "#1f2a14"; c.fillRect(0, y0 - h * .02, w, h);
    for (let k = 0; k < 6; k++) {
      const x = (k + .5) * w / 6, y = y0 - h * .2 - (k % 2) * h * .04, rr = h * .12;
      c.fillStyle = s; c.fillRect(x - 1.5, y, 3, y0 - y); daire(c, x, y, rr, k % 2 ? "#1d3a1c" : "#244a22");
      for (let m = 0; m < 4; m++) daire(c, x + Math.cos(m * 1.7 + k) * rr * .55, y + Math.sin(m * 2.3 + k) * rr * .45 + Math.sin(t * 2 + m) * .6, Math.max(1, h * .022), "#e2453c");
    }
  },
  (c, w, h, y0, s, t) => {   // Peri Bacaları: şapkalı kayalar, yüzen balonlar
    for (let k = 0; k < 6; k++) {
      const x = (k + .4) * w / 6, th = h * (.22 + (k % 3) * .07);
      c.fillStyle = "#5a3e33"; c.beginPath(); c.moveTo(x - w * .05, y0); c.quadraticCurveTo(x - w * .02, y0 - th * .6, x - w * .012, y0 - th); c.lineTo(x + w * .012, y0 - th); c.quadraticCurveTo(x + w * .02, y0 - th * .6, x + w * .05, y0); c.fill();
      c.fillStyle = s; c.beginPath(); c.ellipse(x, y0 - th, w * .028, h * .03, 0, 0, 7); c.fill();
    }
    [[.18, "#e2453c", 0], [.5, "#f3c96b", 2], [.74, "#6fb8e0", 4]].forEach(([bx, renk, f]) => {
      const x = w * bx, y = h * (.28 + .05 * Math.sin(t * .7 + f)), rr = h * .07;
      daire(c, x, y, rr, renk); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x - 1, y - rr, 2, rr * 2);
      c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - rr * .5, y + rr * .8); c.lineTo(x - rr * .25, y + rr * 1.5); c.moveTo(x + rr * .5, y + rr * .8); c.lineTo(x + rr * .25, y + rr * 1.5); c.stroke();
      c.fillStyle = "#6b4a35"; c.fillRect(x - rr * .3, y + rr * 1.45, rr * .6, rr * .4);
    });
  },
  (c, w, h, y0, s, t) => {   // Yıldız Gözlemevi: kubbe, teleskop, kayan yıldız
    c.fillStyle = s; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(w * .5, y0 - h * .14, w, y0); c.fill();
    c.fillRect(w * .44, y0 - h * .2, w * .14, h * .12); c.beginPath(); c.arc(w * .51, y0 - h * .2, w * .07, Math.PI, 0); c.fill();
    c.save(); c.translate(w * .51, y0 - h * .24); c.rotate(-.7); c.fillRect(0, -2, w * .1, 4); c.restore();
    c.fillStyle = "#ffd36b"; c.fillRect(w * .495, y0 - h * .16, w * .03, h * .05);
    const p = (t * .25) % 1;
    if (p < .3) { const q = p / .3, x = w * (.15 + q * .4), y = h * (.12 + q * .14); c.strokeStyle = `rgba(255,255,230,${1 - q})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - w * .06, y - h * .03); c.stroke(); }
  },
];
function rayCiz(c, w, h, y) {
  c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, y, w, h - y);
  c.fillStyle = "#6b4a35"; const ad = Math.max(8, w / 22); for (let x = 0; x < w; x += ad) c.fillRect(x, y + 1, ad * .45, 3);
  c.fillStyle = "#c9c1b0"; c.fillRect(0, y, w, 1.5);
}
function trenCiz(c, x, y, s, renk) {   // y: ray üstü; tren sağa gider
  const tek = (bx, uz) => {
    c.fillStyle = renk; yd(c, bx, y - 17 * s, uz * s, 14 * s, 3 * s); c.fill();
    c.fillStyle = "#ffd36b"; for (let k = 0; k < Math.floor(uz / 11); k++) c.fillRect(bx + (4 + k * 11) * s, y - 14 * s, 6 * s, 5 * s);
    daire(c, bx + 6 * s, y - 2 * s, 3 * s, "#1a1220"); daire(c, bx + (uz - 6) * s, y - 2 * s, 3 * s, "#1a1220");
  };
  tek(x - 80 * s, 36); tek(x - 41 * s, 36);
  c.fillStyle = typeof gtLokRenk === "function" ? gtLokRenk() : "#7a2e3a"; yd(c, x, y - 18 * s, 34 * s, 15 * s, 4 * s); c.fill();   // 🚂 Zümrüt lokomotif süsü
  c.fillRect(x + 3 * s, y - 27 * s, 13 * s, 10 * s); c.fillStyle = "#2a1d30"; c.fillRect(x + 22 * s, y - 26 * s, 6 * s, 9 * s);
  if (takiliSus.el === "fener") { const g = c.createLinearGradient(x + 34 * s, 0, x + 64 * s, 0); g.addColorStop(0, "rgba(255,240,170,.6)"); g.addColorStop(1, "rgba(255,240,170,0)");   // 🏮 fener süsü: lokomotif feneri
    c.fillStyle = g; c.beginPath(); c.moveTo(x + 34 * s, y - 11 * s); c.lineTo(x + 64 * s, y - 18 * s); c.lineTo(x + 64 * s, y - 4 * s); c.closePath(); c.fill(); }
  c.fillStyle = "#ffd36b"; c.fillRect(x + 6 * s, y - 24 * s, 7 * s, 5 * s); daire(c, x + 34 * s, y - 11 * s, 2.2 * s, "#fff3b0");
  daire(c, x + 8 * s, y - 2 * s, 3.5 * s, "#1a1220"); daire(c, x + 24 * s, y - 2 * s, 3.5 * s, "#1a1220");
}
function damgaCiz(c, x, y, r, metin, alfa, olcek) {
  if (alfa <= 0) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.translate(x, y); c.rotate(-.22); c.scale(olcek, olcek);
  c.strokeStyle = "#c8323c"; c.lineWidth = Math.max(1, r * .12); c.setLineDash([r * .25, r * .14]);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(0, 0, r * .74, 0, 7); c.stroke();
  c.fillStyle = "#c8323c"; c.font = "800 " + Math.round(r * .78 * gtTuvalYazi()) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(metin, 0, r * .04);
  c.restore();
}
// Bölge sahnesi: p = 0..1 (tren gelir, sonra kartpostala damga vurulur), t = canlı öğeler için saniye
function bolgeSahnesi(c, w, h, i, p, t, cerceve) {
  i = ((i % 50) + 50) % 50;
  const tur = bolgeTur(i), tema = i % 10, s = BOLGE_TUR[tur].siluet, r = ckRng(1000 + i * 7), y0 = h * .74;
  c.save();
  if (cerceve) { c.fillStyle = "#f7ecd6"; yd(c, 0, 0, w, h, Math.min(16, h * .12)); c.fill(); const k = Math.max(3, w * .02); c.beginPath(); yuvarlakDortgen(c, k, k, w - 2 * k, h - 2 * k, Math.min(10, h * .08)); c.clip(); }
  gokCiz(c, w, h, tur); gokSusu(c, w, h, tur, t, r);
  if (i === 49) {   // büyük final: Şafak Garı — güneş doğar, yolcular peronda el sallar, Pamuk şapkasını çıkarır
    TEMA_CIZ[0](c, w, h, y0, s, t, r);
    if (typeof gtBolgeKar === "function") gtBolgeKar(c, w, h, y0);
    rayCiz(c, w, h, h * .86);
    const bo = Math.min(h * .16, w / 13);   // 12 yolcu peronda el sallar (çizilmiş portreler), Pamuk şapkasını çıkarır
    Object.keys(KARAKTERLER).forEach((id, k) => { const yy = h * .8 + Math.sin(t * 4 + k) * (azHareketMi() ? 0 : 1.5); if (!portreTuvale(c, id, w * (.06 + k * .074), yy - bo * .2, bo * 1.5, "mutlu")) emojiCiz(c, KARAKTERLER[id].yuz, w * (.06 + k * .074), yy, bo); });
    try { c.save(); c.translate(w * .93 - bo * .8, h * .84 - bo * 1.5); pamukCiz(c, bo * 1.6, { ifade: "mutlu", t, susler: {}, mevsim: {} }); c.restore(); } catch (e) { emojiCiz(c, "🐈", w * .93, h * .8, bo * 1.1); }
  } else {
    TEMA_CIZ[tema](c, w, h, y0, s, t, r);
    if (typeof gtBolgeKar === "function") gtBolgeKar(c, w, h, y0);   // kışın kar örtüsü
    rayCiz(c, w, h, h * .86);
    const ts = Math.max(.35, h / 150), x = -40 * ts + (w * .62 + 40 * ts) * yumusak(p / .7);
    trenCiz(c, x, h * .86, ts, BOLGE_TUR[tur].vurgu);
  }
  c.restore();
  const dp = (p - .72) / .2;   // damga: büyükten oturur
  if (dp > 0) damgaCiz(c, w * .86, h * .2, Math.min(h * .14, 22), String(i + 1), dp * 1.4, 1 + Math.max(0, 1 - dp) * .9);
}
// Çekirdeğin bölge sonu penceresi için (300 × 150). Az harekette t = 0: son kare. Dokununca son kareye atlar.
const SAHNE_BAS = new WeakMap();
function bolgeSahneCiz(i) {
  return (c, w, h, t) => {
    let p = 1;
    if (!document.documentElement.classList.contains("ck-az-hareket")) {
      let bas = SAHNE_BAS.get(c);
      if (t > 0 && bas == null) { bas = t; SAHNE_BAS.set(c, bas); }
      p = bas == null ? 0 : Math.min(1, (t - bas) / 3.2);   // en çok ~3,5 sn
    }
    bolgeSahnesi(c, w, h, i, p, t, true);
  };
}

// ================================================================ ek kayıt yardımcıları
let ekSurum = 0, ilerOnb = null;
function ekDegisti() { ekSurum++; ilerOnb = null; ekKaydet(); }
// Kazanılan yıldızlar: ek kayıttaki değerler; seviyeden küçük olup kaydı olmayan bölüm 1 sayılır (kayda yazılmaz)
function ilerlemeVer() {
  if (ilerOnb && ilerOnb.s === kayit.seviye && ilerOnb.v === ekSurum) return ilerOnb.d;
  const yildizlar = {}; let top = 0;
  for (let n = 1; n < kayit.seviye; n++) { const v = ekVeri.yildiz[n] || 1; yildizlar[n] = v; top += v; }
  const d = { seviye: kayit.seviye, yildizlar, toplamYildiz: top };
  ilerOnb = { s: kayit.seviye, v: ekSurum, d };
  return d;
}
const bekleyenHak = () => Math.max(0, Math.min(HAK_UST, Math.floor(Number(ekVeri.bekleyenHak) || 0)));
const hakDolu = () => kayit.hak + bekleyenHak() >= HAK_UST;
const kampanyaKipi = () => !demo && kip === "kampanya";
function hakEkle(n) {
  if (kampanyaKipi()) { kayit.hak = Math.min(HAK_UST, kayit.hak + n); kaydet(); hakGoster("artti"); }
  else { ekVeri.bekleyenHak = Math.min(HAK_UST - kayit.hak, bekleyenHak() + n); ekDegisti(); }
}
// tekrar kipinde biriken hak, kampanyada (bolumBaslat) eklenir
function cekimBekleyenUygula() {
  const n = bekleyenHak();
  if (ekVeri.bekleyenHak == null) return;
  delete ekVeri.bekleyenHak; ekDegisti();
  if (n > 0) { kayit.hak = Math.min(HAK_UST, kayit.hak + n); kaydet(); }
}

// ================================================================ albüm (çekirdeğe yalnız rastgele-güvenli 3 set)
const PUL_TUR = ["acik", "bulut", "yagmur", "firtina", "kar", "sis"];
const BILET_MOTIF = [["🌙", "#3b4a8a"], ["☀️", "#d9822b"], ["☄️", "#5a3d8a"], ["❄️", "#3f87b5"], ["🧭", "#2f6b5a"], ["🎸", "#a0522d"],
  ["🖌️", "#b03a5b"], ["🧶", "#c0587a"], ["🩺", "#3a7ca5"], ["⛑️", "#b8901f"], ["🖋️", "#2c3e50"], ["⛵", "#2a7f9e"]];
const YOLCU_RENK = ["#e98a5c", "#6fb8e0", "#9b7fd1", "#6fd08c", "#f3c96b", "#ff8fab", "#5cc6b8", "#d9a066", "#8ea6c8", "#c48bd6", "#e2735f", "#7fc77a"];
const yolcuRenk = id => YOLCU_RENK[Math.max(0, Object.keys(KARAKTERLER).indexOf(id)) % YOLCU_RENK.length];

function sozKartiCiz(c, w, h, y, i) {
  const r = ckRng(y.length * 97 + i * 13 + y.charCodeAt(0));
  c.fillStyle = "#f7ecd6"; yd(c, w * .06, h * .08, w * .88, h * .6, w * .12); c.fill();
  c.beginPath(); c.moveTo(w * .22, h * .64); c.lineTo(w * .2, h * .8); c.lineTo(w * .38, h * .66); c.fill();
  c.fillStyle = "#b0465a"; c.font = "900 " + Math.round(h * .32) + "px Georgia, serif"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("“", w * .12, h * .06);
  c.fillStyle = "rgba(42,29,48,.45)"; for (let k = 0; k < 3; k++) { const uz = w * (.4 + r() * .3) * (k === 2 ? .7 : 1); yd(c, w * .3, h * (.22 + k * .13), uz * .9, h * .055, h * .03); c.fill(); }
  daire(c, w * .74, h * .78, w * .2, yolcuRenk(y)); if (!portreTuvale(c, y, w * .74, h * .79, w * .42)) emojiCiz(c, KARAKTERLER[y].yuz, w * .74, h * .79, w * .3);
  daire(c, w * .86, h * .14, w * .1, "#f3c96b"); c.fillStyle = "#1a1220"; c.font = "800 " + Math.round(w * .13 * gtTuvalYazi()) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), w * .86, h * .15);
}
function pulCiz(c, w, h, tur, gunduz) {
  const m = w * .07, r = w * .035;
  c.fillStyle = "#fbf6ea"; c.fillRect(m, m, w - 2 * m, h - 2 * m);
  c.save(); c.globalCompositeOperation = "destination-out";
  const ad = (w - 2 * m) / 7;
  for (let k = 0; k <= 7; k++) { [[m + k * ad, m], [m + k * ad, h - m], [m, m + k * ad], [w - m, m + k * ad]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); }
  c.restore();
  const ix = w * .17, iw = w - 2 * ix, renk = HAVA_GOK[tur][gunduz ? 1 : 0];
  const g = c.createLinearGradient(0, ix, 0, ix + iw); g.addColorStop(0, renk[0]); g.addColorStop(1, renk[1]);
  c.save(); c.beginPath(); c.rect(ix, ix, iw, iw); c.clip(); c.fillStyle = g; c.fillRect(ix, ix, iw, iw);
  const o = iw / 100;
  if (tur === "acik" || tur === "bulut") {
    if (gunduz) { daire(c, ix + iw * .68, ix + iw * .32, 16 * o, "#ffe17a"); daire(c, ix + iw * .68, ix + iw * .32, 22 * o, "rgba(255,225,122,.3)"); }
    else { daire(c, ix + iw * .68, ix + iw * .3, 14 * o, "#fff3cf"); daire(c, ix + iw * .68 + 6 * o, ix + iw * .3 - 4 * o, 12 * o, renk[0]); for (let k = 0; k < 6; k++) daire(c, ix + iw * ((k * .17 + .08) % 1), ix + iw * (.1 + (k * .23) % .4), 1.4 * o, "#fff"); }
  }
  const bulutRenk = tur === "firtina" ? "#3a3f4b" : tur === "yagmur" ? "#8a95a3" : gunduz ? "#ffffff" : "#5a5f78";
  if (tur !== "acik") { bulutCiz(c, ix + iw * .12, ix + iw * .45, .55 * o * 2, bulutRenk); if (tur !== "sis") bulutCiz(c, ix + iw * .45, ix + iw * .32, .45 * o * 2, bulutRenk); }
  if (tur === "yagmur" || tur === "firtina") { c.strokeStyle = "rgba(200,225,255,.85)"; c.lineWidth = 2 * o; for (let k = 0; k < 7; k++) { const x = ix + iw * (.15 + k * .11); c.beginPath(); c.moveTo(x, ix + iw * .66); c.lineTo(x - 4 * o, ix + iw * .82); c.stroke(); } }
  if (tur === "firtina") { c.fillStyle = "#ffe14a"; c.beginPath(); c.moveTo(ix + iw * .55, ix + iw * .5); c.lineTo(ix + iw * .45, ix + iw * .72); c.lineTo(ix + iw * .53, ix + iw * .72); c.lineTo(ix + iw * .46, ix + iw * .92); c.lineTo(ix + iw * .64, ix + iw * .64); c.lineTo(ix + iw * .56, ix + iw * .64); c.fill(); }
  if (tur === "kar") for (let k = 0; k < 12; k++) daire(c, ix + iw * ((k * .29 + .06) % 1), ix + iw * (.62 + (k * .13) % .32), 2.4 * o, "#fff");
  if (tur === "sis") { c.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 4; k++) { yd(c, ix + iw * (.05 + (k % 2) * .15), ix + iw * (.42 + k * .13), iw * .75, iw * .07, iw * .035); c.fill(); } }
  c.restore();
  c.strokeStyle = "rgba(42,29,48,.25)"; c.lineWidth = 1; c.strokeRect(ix, ix, iw, iw);
}
function biletCiz(c, w, h, k) {
  const [motif, renk] = BILET_MOTIF[k % BILET_MOTIF.length], y = h * .2, bh = h * .6;
  c.fillStyle = "#f7ecd6"; yd(c, w * .04, y, w * .92, bh, w * .06); c.fill();
  c.fillStyle = renk; c.save(); c.beginPath(); yuvarlakDortgen(c, w * .04, y, w * .92, bh, w * .06); c.clip(); c.fillRect(w * .04, y, w * .3, bh); c.restore();
  c.save(); c.globalCompositeOperation = "destination-out"; [[w * .04, h * .5], [w * .96, h * .5]].forEach(([x, yy]) => { c.beginPath(); c.arc(x, yy, h * .07, 0, 7); c.fill(); }); c.restore();
  c.strokeStyle = "rgba(42,29,48,.35)"; c.setLineDash([2, 2]); c.lineWidth = 1; c.beginPath(); c.moveTo(w * .34, y + 3); c.lineTo(w * .34, y + bh - 3); c.stroke(); c.setLineDash([]);
  daire(c, w * .19, h * .38, w * .035, "rgba(255,255,255,.7)"); daire(c, w * .19, h * .62, w * .035, "rgba(255,255,255,.7)");
  emojiCiz(c, motif, w * .64, h * .5, h * .34);
}
function portreCiz(c, w, h, id) { daire(c, w / 2, h / 2, w * .44, yolcuRenk(id)); daire(c, w / 2, h * .42, w * .32, "rgba(255,255,255,.18)"); if (!portreTuvale(c, id, w / 2, h * .55, w * .84)) emojiCiz(c, KARAKTERLER[id].yuz, w / 2, h * .53, w * .6); }
function hikayeSayfasiCiz(c, w, h, hk, k, acik) {
  c.save(); c.translate(w / 2, h / 2); c.rotate((k - 1) * .05); c.translate(-w / 2, -h / 2);
  c.fillStyle = "#f7ecd6"; yd(c, w * .1, h * .06, w * .8, h * .88, w * .06); c.fill();
  c.strokeStyle = "rgba(160,120,90,.35)"; c.lineWidth = 1; for (let m = 0; m < 4; m++) { c.beginPath(); c.moveTo(w * .2, h * (.5 + m * .1)); c.lineTo(w * .8, h * (.5 + m * .1)); c.stroke(); }
  c.restore();
  [[hk.a, .3], [hk.b, .7]].forEach(([id, x]) => { if (!portreTuvale(c, id, w * x, h * .68, w * .4, acik ? "mutlu" : "normal")) emojiCiz(c, KARAKTERLER[id].yuz, w * x, h * .7, w * .26); });
  c.fillStyle = acik ? "#ff6f91" : "rgba(255,111,145,.35)"; kalpYolu(c, w / 2, h * .32, w * .16); c.fill();
  c.fillStyle = "#fff"; c.font = "800 " + Math.round(w * .15 * gtTuvalYazi()) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(k + 1), w / 2, h * .3);
}
const HATIRA_CIZ = [
  (c, w, h) => {   // Köprü eskizi
    c.fillStyle = "#f3e6c8"; yd(c, w * .08, h * .14, w * .84, h * .72, 4); c.fill();
    c.strokeStyle = "#5b4a3a"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(w * .14, h * .52); c.lineTo(w * .86, h * .52); c.stroke();
    for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(w * (.26 + k * .24), h * .72, w * .1, Math.PI, 0); c.stroke(); }
    c.strokeStyle = "#7a2e3a"; c.beginPath(); c.moveTo(w * .6, h * .8); c.quadraticCurveTo(w * .68, h * .74, w * .72, h * .8); c.quadraticCurveTo(w * .76, h * .86, w * .84, h * .78); c.stroke();
  },
  (c, w, h) => {   // Cenova deniz kabuğu ve lacivert atkı ucu
    c.fillStyle = "#25336b"; c.beginPath(); c.moveTo(w * .12, h * .8); c.lineTo(w * .42, h * .62); c.lineTo(w * .46, h * .72); c.lineTo(w * .2, h * .9); c.fill();
    const g = c.createRadialGradient(w * .58, h * .48, 2, w * .58, h * .5, w * .32); g.addColorStop(0, "#fff2ea"); g.addColorStop(1, "#f2a8b8");
    c.fillStyle = g; c.beginPath(); c.moveTo(w * .58, h * .16); c.quadraticCurveTo(w * .95, h * .5, w * .62, h * .84); c.quadraticCurveTo(w * .26, h * .5, w * .58, h * .16); c.fill();
    c.strokeStyle = "rgba(160,70,90,.5)"; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(w * .6, h * .2); c.quadraticCurveTo(w * (.6 + k * .1), h * .5, w * .6, h * .8); c.stroke(); }
  },
  (c, w, h) => {   // "Son Vagon" plağı
    daire(c, w / 2, h / 2, w * .4, "#151018");
    c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1; for (let k = 1; k < 5; k++) { c.beginPath(); c.arc(w / 2, h / 2, w * (.16 + k * .055), 0, 7); c.stroke(); }
    daire(c, w / 2, h / 2, w * .14, "#c8323c"); daire(c, w / 2, h / 2, w * .025, "#151018");
    c.fillStyle = "#fff"; c.font = "800 " + Math.round(w * .2) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("♪", w * .78, h * .22);
  },
  (c, w, h) => {   // Vişne reçeli kavanozu
    c.fillStyle = "rgba(200,230,255,.45)"; yd(c, w * .22, h * .3, w * .56, h * .6, w * .1); c.fill();
    c.fillStyle = "#8e1b2c"; yd(c, w * .26, h * .42, w * .48, h * .44, w * .08); c.fill();
    c.fillStyle = "#f7ecd6"; c.fillRect(w * .32, h * .54, w * .36, h * .14);
    for (let k = 0; k < 6; k++) for (let m = 0; m < 2; m++) { c.fillStyle = (k + m) % 2 ? "#e2453c" : "#fff"; c.fillRect(w * (.18 + k * .107), h * (.16 + m * .07), w * .107, h * .07); }
  },
  (c, w, h) => {   // "Yıldız" kitabı: ay ve tren resimli kapak
    c.fillStyle = "#26336e"; yd(c, w * .18, h * .1, w * .64, h * .8, 4); c.fill(); c.fillStyle = "#f3c96b"; c.fillRect(w * .18, h * .1, w * .07, h * .8);
    daire(c, w * .62, h * .32, w * .12, "#fff3cf"); daire(c, w * .67, h * .29, w * .1, "#26336e");
    c.fillStyle = "#e98a5c"; c.fillRect(w * .34, h * .62, w * .36, h * .1); daire(c, w * .4, h * .74, w * .035, "#151018"); daire(c, w * .62, h * .74, w * .035, "#151018");
    for (let k = 0; k < 4; k++) daire(c, w * (.32 + k * .13), h * (.2 + (k % 2) * .12), 1.3, "#fff");
  },
  (c, w, h) => {   // Sınıf kapısı tabelası
    c.fillStyle = "#9a6b42"; yd(c, w * .1, h * .3, w * .8, h * .42, 5); c.fill();
    c.strokeStyle = "#6b4a2b"; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(w * .14, h * (.4 + k * .1)); c.lineTo(w * .86, h * (.4 + k * .1)); c.stroke(); }
    c.fillStyle = "#f7ecd6"; yd(c, w * .2, h * .42, w * .6, h * .18, 3); c.fill();
    c.fillStyle = "#2a1d30"; for (let k = 0; k < 2; k++) { yd(c, w * .26, h * (.46 + k * .07), w * (.48 - k * .16), h * .035, 2); c.fill(); }
    daire(c, w * .16, h * .36, 2, "#c9c1b0"); daire(c, w * .84, h * .36, 2, "#c9c1b0");
  },
];
function kartpostalCiz(c, w, h, i, acik) {
  const kh = h * .66, ky = (h - kh) / 2;
  c.save(); c.translate(0, ky);
  if (acik) bolgeSahnesi(c, w, kh, i, 1, 0, true);
  else { c.fillStyle = "#f7ecd6"; yd(c, 0, 0, w, kh, 6); c.fill(); c.save(); c.beginPath(); yuvarlakDortgen(c, 3, 3, w - 6, kh - 6, 4); c.clip(); gokCiz(c, w, kh, bolgeTur(i)); c.restore(); emojiCiz(c, "🔒", w / 2, kh / 2, kh * .45); }
  c.restore();
}
const SOZ_OGE = [], PUL_OGE = [], BILET_OGE = [];
Object.keys(KARAKTERLER).forEach(y => (SOZLER[y] || []).forEach((s, i) => SOZ_OGE.push({ id: `soz-${y}-${i}`, y, i, emoji: "💬", ad: () => kisa(y) + " " + (i + 1), ciz: (c, w, h, o) => sozKartiCiz(c, w, h, o.y, o.i) })));
PUL_TUR.forEach(tur => [true, false].forEach(g => PUL_OGE.push({ id: `pul-${tur}-${g ? "g" : "n"}`, tur, g, emoji: HAVA_IKON[tur][g ? 1 : 0],
  ad: () => havaAdi({ tur, gunduz: g }) + " · " + t(g ? "c.gunduz" : "c.gece"), ciz: (c, w, h, o) => pulCiz(c, w, h, o.tur, o.g) })));
BILET_MOTIF.forEach((b, k) => BILET_OGE.push({ id: `bilet-${k + 1}`, k, emoji: b[0], ad: () => t("c.bilet." + (k + 1)), ciz: (c, w, h, o) => biletCiz(c, w, h, o.k) }));

function eksikBiletler() {
  const a = CK.album(), s = a && a.setler.find(x => x.id === "bilet");
  return BILET_OGE.map(o => o.id).filter(id => !s || !s.sahip.includes(id));
}
let toplayici = null;   // varış kartı hazırlanırken iç içe kazanımlar burada toplanır
// varış dışındaki kazanımlar (ör. sandık ödülü olan Eski Bilet) açık pencerenin üstüne binmesin: pencere kapanınca gösterilir
let ertelenen = [];
function kazanimEkle(l) {
  if (!l || !l.length) return;
  if (toplayici) { toplayici.push(...l); return; }
  const ilk = !ertelenen.length; ertelenen.push(...l);
  if (ilk) setTimeout(() => pencereBosken(() => { const x = ertelenen; ertelenen = []; kazanimGoster(x); }), 0);
}
function biletVer(cepDolu) {
  const e = eksikBiletler(); if (!e.length) return [];
  const g = CK.albumVer(e[Math.floor(Math.random() * e.length)]);
  if (cepDolu) g.unshift({ tur: "cep", simge: "🐈", baslik: t("c.cepDolu") });
  kazanimEkle(g);
  return g;
}
// Çekirdeğin ödül geri çağrısı: oyunun tek "güç" birimi 🎫 hak (tavan 9; tavandaysa Eski Bilet)
function odulAl(tur, miktar) {
  for (let k = 0; k < miktar; k++) {
    if (tur === "hak") { if (hakDolu()) biletVer(true); else hakEkle(1); }
    else if (tur === "bilet") biletVer(false);
    else if (tur === "cepBilet") biletVer(true);
  }   // "kartpostal" yalnız gösterimdir: Defter bölge tamamlanmasından türetir
}
let biletAyrilan = 0;
function hakYaDaBilet() {   // gösterim doğru olsun diye: cep doluysa ödül baştan bilet olarak görünür
  if (hakDolu() && eksikBiletler().length > biletAyrilan) { biletAyrilan++; return { tur: "cepBilet", miktar: 1 }; }
  return { tur: "hak", miktar: 1 };
}
function bolgeOdulu(i) {
  biletAyrilan = 0;
  const l = [hakYaDaBilet(), { tur: "kartpostal", miktar: 1 }];
  if (i % 10 === 9 && eksikBiletler().length > biletAyrilan) { biletAyrilan++; l.push({ tur: "bilet", miktar: 1 }); }   // tur finali
  return l;
}

// ================================================================ rozetler (25; çekirdeğin varsayılan "ck-" rozetleri kapalı)
const hikayeTamamSayi = () => HIKAYELER.filter(h => (kayit.hikaye[h.id] || 0) >= h.adimlar.length).length;
function havaTurSayisi() { const a = CK.album(), s = a && a.setler.find(x => x.id === "pul"); return s ? new Set(s.sahip.map(id => id.split("-")[1])).size : 0; }
function kartDogruSayi() { const d = CK.durum(); return d && d.kart ? Object.values(d.kart).filter(x => x && x.d).length : 0; }
const R = (id, simge, o) => Object.assign({ id: "gt-" + id, simge, ad: "c.r." + id + ".ad", aciklama: "c.r." + id + ".ac" }, o);
const ROZETLER = [
  R("ilkBilet", "🎫", { sayac: "bolum", hedef: 1 }), R("garSefi", "🚉", { sayac: "bolge", hedef: 1 }), R("sessiz", "🤫", { sayac: "bolum", hedef: 21 }),
  R("uzunYol", "🛤️", { sayac: "bolum", hedef: 100 }), R("safak", "🌅", { sayac: "bolum", hedef: 500 }), R("ucYildiz", "⭐", { sayac: "ucYildiz", hedef: 25 }),
  R("tekSefer", "🔔", { sayac: "ilkKalkis", hedef: 10 }), R("zorHat", "⚡", { sayac: "zorBolum", hedef: 10 }), R("kendi", "🧠", { sayac: "ipucusuz", hedef: 10 }),
  R("pirlanta", "💎", { sayac: "ipucusuz", hedef: 100 }), R("geceKusu", "🦉", { sayac: "tamKadroKusursuz", hedef: 1 }),
  R("ucGece", "🔥", { sayac: "seri", hedef: 3 }), R("birHafta", "🚂", { sayac: "seri", hedef: 7 }), R("ayBoyu", "🌙", { sayac: "seri", hedef: 30 }),
  R("gununSeferi", "📅", { sayac: "gunluk", hedef: 1 }), R("gunlukYolcu", "🗓️", { sayac: "gunluk", hedef: 30 }), R("cumartesi", "🏆", { sayac: "cumartesiUc", hedef: 1 }),
  R("merakli", "💡", { kosul: () => kartDogruSayi() >= 5, ilerleme: () => [Math.min(5, kartDogruSayi()), 5] }),
  R("yonBulucu", "🧭", { kosul: d => (d.beceri.uzamsal || 0) >= 150, ilerleme: d => [Math.min(150, Math.floor(d.beceri.uzamsal || 0)), 150] }),
  R("degil", "✋", { sayac: "olumsuzVagon", hedef: 10 }),
  R("hikaye", "💞", { kosul: () => hikayeTamamSayi() >= 1, ilerleme: () => [Math.min(1, hikayeTamamSayi()), 1] }),
  R("hikayeler", "📚", { kosul: () => hikayeTamamSayi() >= 6, ilerleme: () => [hikayeTamamSayi(), 6] }),
  R("hava", "🌦️", { kosul: () => havaTurSayisi() >= 6, ilerleme: () => [havaTurSayisi(), 6] }),
  R("arkadas", "🤝", { sayac: "misafir", hedef: 1 }), R("sandik", "🎁", { sayac: "sandik", hedef: 5 }),
];

// ================================================================ kurulum
function katmanlariKapat() {
  menuKapat(); ["giris", "varis", "defter", "dil-liste", "misafir"].forEach(id => $(id).classList.add("gizli"));
  sesBaslat(); hizHedef = 1; kartSonrasi = null;
}
// Haritadan ya da ?bolum= bağlantısından (çekirdek: { misafir, kaynak, tekrar }). Seviye = N → kampanya; N < seviye → tekrar;
// N > seviye → misafir (yalnız bağlantıyla; önce kısa kart). Geçersiz numara yok sayılır (çekirdek de ayıklar).
function bolumAc(no, o) {
  o = o || {};
  const n = Math.floor(Number(no));
  if (!Number.isFinite(n) || n < 1 || n > 100000) return;
  if (n > kayit.seviye && o.kaynak !== "baglanti") { bolumAc(kayit.seviye); return; }   // haritadan seviyenin ötesi açılmaz
  if (demo && typeof window.ornekOynanisKapat === "function") window.ornekOynanisKapat();
  katmanlariKapat();
  if (n > kayit.seviye) { misafirKartAc(n); return; }
  bolumBaslat(n, null, n < kayit.seviye ? "tekrar" : "kampanya");
}
// Misafir kartı: "Arkadaşının gönderdiği sefer · Bölüm 342. Kendi yolculuğun değişmez." Tek birincil düğme ▶ Bu seferi dene.
let misafirNo = 0;
function misafirKartYaz() {
  $("misafir-ust").textContent = t("c.misafirBaslik");
  $("misafir-baslik").textContent = ckM("bolum", { n: misafirNo });
  $("misafir-not").textContent = t("c.misafirNot");
  $("b-misafir-dene").textContent = "▶ " + t("c.dene");
  $("b-misafir-don").textContent = t("c.kendim");
}
function misafirKartAc(n) {
  misafirNo = n; misafirKartYaz();
  const m = $("misafir-maskot"); m.textContent = "";
  try { m.appendChild(CK.maskot(88, "mutlu")); } catch (e) { m.textContent = "🤝"; }
  $("misafir").classList.remove("gizli");
  $("b-misafir-dene").focus({ preventScroll: true });
}
$("b-misafir-dene").onclick = () => { CK.sesCal("ac"); $("misafir").classList.add("gizli"); sesBaslat(); bolumBaslat(misafirNo, null, "misafir"); };
$("b-misafir-don").onclick = () => { CK.sesCal("dokun"); $("misafir").classList.add("gizli"); $("giris").classList.remove("gizli"); };
// Günün Seferi (çekirdeğin günlük ekranındaki ▶ Oyna): bilgi = { anahtar, no, tohum, haftaGunu, nokta, gecmis … }
function gunlukBaslat(bilgi) {
  if (!bilgi || !bilgi.anahtar) return;
  if (demo && typeof window.ornekOynanisKapat === "function") window.ornekOynanisKapat();
  katmanlariKapat();
  bolumBaslat(bilgi.no, null, "gunluk", bilgi);
}
// Varış kartının günlük biçiminde "Sonucu gör": çekirdeğin günlük ekranı (birincil düğmesi 📤 Paylaş)
function cekimGunlukSonuc(gun) { try { CK.ac("gunluk", { gun }); } catch (e) {} }
// Varış kartına küçük eklemeler: yılbaşı şeridi, "Arkadaşına gönder" metni (çekirdeğin 16 dilli metni)
function cekimVarisEk() {
  $("arkadas-yazi").textContent = ckM("arkadasaGonder");
  const yb = typeof gtMevsim === "function" && gtMevsim().yilbasi;
  $("varis-mevsim").textContent = yb ? "✨ " + t("c.yeniYil") + " ❄️🎁" : "";
  $("varis-mevsim").classList.toggle("gizli", !yb);
}
// Sandık ödülü: her 5. sandıkta (i = 4, 9, 14 …) sırayla ödül süsü (önce Kalpli zımba, sonra Altın düdük); çift sırada 🎫 hak
function sandikOdulu(i) {
  biletAyrilan = 0;
  const l = [];
  if (i % 2 === 0) l.push(hakYaDaBilet());
  if (i % 5 === 4) {
    const acik = (CK.durum() || { sus: { acik: [] } }).sus.acik, sus = ["zimba", "duduk"].find(id => !acik.includes(id));
    if (sus) l.push({ sus });
  }
  return l.length ? l : null;   // tek sıradakiler: yalnız albüm parçası
}
// Ödül süsünü (zımba, düdük) Defter setiyle vermek: çekirdekte "satılık değil" süs ya da susVer yok (çekirdek önerisi).
// Geçici çözüm: süs bir anlığına fiyatsız tanımlanıp takılır (çekirdek onu açılmışlara ekler), sonra asıl tanımlar geri yüklenir.
// Çekirdek kaydı önce yazılır (kur yeniden okur); ana kayda ve ek kayda dokunulmaz.
let KUR_AYAR = null;
function susHediye(id) {
  try {
    const d = CK.durum(); if (!d || d.sus.acik.includes(id) || !KUR_AYAR) return false;
    CK.ayarla("buyukYazi", !!CK.ayar("buyukYazi"));   // bellekteki çekirdek verisini diske yaz
    CK.kur(Object.assign({}, KUR_AYAR, { baglanti: false, susler: GT_SUSLER.map(s => s.id === id ? Object.assign({}, s, { fiyat: 0 }) : s) }));
    CK.susTak(id);
    CK.kur(Object.assign({}, KUR_AYAR, { baglanti: false }));
    return CK.durum().sus.acik.includes(id);
  } catch (e) { return false; }
}
const SES_TON = {
  dokun: () => ton(520, .08, "triangle", .04), tik: () => ton(880, .05, "sine", .03), hata: () => sesHata(),
  // Aşama 4: pentatonik sesler. Albüm parıltısı (az harekette susar), sandık yükselen arpej, kazanım kısa ezgi.
  ac: () => { if (azHareketMi()) ton(660, .1, "sine", .04); else { ton(1568, .14, "sine", .035); ton(2093, .2, "sine", .03, .08); } },
  kazan: () => { ton(523, .18, "triangle", .05); ton(659, .18, "triangle", .05, .12); ton(784, .3, "triangle", .05, .24); },
  sandik: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, i === 3 ? .35 : .16, "triangle", .05, i * .11)); },
};
KUR_AYAR = {
  oyun: "gece-treni", ad: "ui.baslik", simge: "🚂", anaKayit: KAYIT,
  dil: () => DIL, t: (k, v) => t(k, v),
  ilerleme: ilerlemeVer,
  odul: odulAl,
  odulTurleri: { hak: { simge: "🎫", ad: "c.hakOdul" }, bilet: { simge: "🎟️", ad: "c.biletOdul" }, cepBilet: { simge: "🎟️", ad: "c.biletOdul" }, kartpostal: { simge: "🖼️", ad: "c.kartpostal" } },
  bolumAc,
  gunlukBaslat,   // çekirdeğin varsayılan bandı (Pzt 8 · Sal 20 · Çar 40 · Per 70 · Cum 110 · Cmt 160 · Paz 50) mekanik sırasına oturur
  bolgeler: Array.from({ length: 50 }, (_, i) => ({
    ad: () => bolgeAdi(i), simge: i === 49 ? "🌅" : TEMA_SIMGE[i % 10], renk: BOLGE_TUR[bolgeTur(i)].vurgu,
    zemin: "linear-gradient(180deg, " + BOLGE_TUR[bolgeTur(i)].gok.join(", ") + ")", sahne: bolgeSahneCiz(i), odul: bolgeOdulu,
  })),
  sandik: { odul: sandikOdulu },
  yuvalar: GT_YUVALAR, susler: GT_SUSLER,
  susDegisti: susUygula,
  maskot: { ad: "c.pamuk", ciz: (c, w, h, d) => pamukCiz(c, Math.min(w, h), Object.assign({}, d, { arka: true })) },
  album: { setler: [
    { id: "soz", ad: () => t("c.set.soz"), simge: "💬", odul: { tur: "hak", miktar: 1 }, ogeler: SOZ_OGE },
    { id: "pul", ad: () => t("c.set.pul"), simge: "🌦️", odul: { tur: "hak", miktar: 1 }, ogeler: PUL_OGE },
    { id: "bilet", ad: () => t("c.set.bilet"), simge: "🎫", odul: { tur: "hak", miktar: 1 }, ogeler: BILET_OGE },
  ] },
  albumAraligi: 10,
  rozetler: ROZETLER, varsayilanRozetler: false,
  otomatikBildir: false,   // kazanımları oyun gösterir: küçükler varış şeridinde, büyükler kart kapanınca
  // baglanti: varsayılan (açık) — ?bolum=N ve ?gun=YYYY-AA-GG çekirdekte ayıklanır, adres çubuğundan temizlenir (Aşama 2: sabit üretim)
  sesAyari: { oku: () => kayit.ses !== false, yaz: b => { kayit.ses = !!b; kaydet(); menuYenile(); } },
  sesCal: tur => { try { sesBaslat(); (SES_TON[tur] || SES_TON.tik)(); } catch (e) {} },
  // Aşama 3 (egitim.js): 14 bilgi kartı (Pamuk sunar), 6 beceri (💞 empati oyuna özgü), beceri puan tablosu (TASARIM 3.2)
  bilgiKartlari: GT_EGITIM.bilgiKartlari, beceriler: GT_EGITIM.beceriler, beceriPuani: GT_EGITIM.beceriPuani,
};
CK.kur(KUR_AYAR);
susUygula(CK.susTakililar());   // açılışta takılı süsler oyuna uygulanır (yalnız görünüm; hiçbir anahtara yazılmaz)

// ================================================================ kazanım gösterimi
function rozetKutla(l) {
  if (!l.length) return;
  CK.kutla({ tur: "rozet", simge: l.length === 1 ? l[0].simge : "🏅", baslik: ckM("yeniRozet"), odul: l.map(g => ({ simge: g.simge, metin: g.metin })) });
}
function kazanimDuzelt(g) {   // bölge sonu: kartpostal metni; büyük final teşekkür kartı
  if (g && g.tur === "bolge") g.metin = g.i % 50 === 49 ? t("c.finalMetin") : t("c.kartEklendi", { ad: bolgeAdi(g.i) });
  return g;
}
function kazanimGoster(l) {
  const rozet = [];
  (l || []).forEach(g => {
    if (!g) return;
    if (g.tur === "rozet") rozet.push(g);
    else if (g.buyuk) CK.kutla(kazanimDuzelt(g));
    else CK.bildir(g.tur === "oge" ? Object.assign({}, g, { baslik: t("c.albumYeni", { ad: g.metin }), metin: "" }) : g);
  });
  rozetKutla(rozet);
  noktalariGuncelle();
}
// Çekirdek penceresi (kutlama, sandık) kapanınca çalıştır
function pencereBosken(f) {
  const bos = () => !document.querySelector(".ck-perde-pencere");
  if (bos()) { f(); return; }
  const kok = document.querySelector(".ck-kok") || document.body;
  const mo = new MutationObserver(() => { if (bos()) { mo.disconnect(); setTimeout(() => { if (bos()) f(); else pencereBosken(f); }, 60); } });
  mo.observe(kok, { childList: true, subtree: true });
}
// Öğretici balonlar (ör. sessiz vagonun ilk tanıtımı) bölge sonu/rozet/sandık penceresinin arkasında görünmeden geçmesin:
// "Yola devam"da yeni bölüm, pencerelerden önce başlar; balon sırası pencereler kapanınca başlar (bölüm değiştiyse ya da bittiyse hiç).
if (typeof balonKuyruk === "function") {
  const balonKuyrukAsil = balonKuyruk;
  balonKuyruk = l => { const b = bolum; setTimeout(() => pencereBosken(() => { if (bolum === b && !bitti) balonKuyrukAsil(l); }), 0); };
}
function cekirdekAc(ekran) {
  menuKapat(); sesBaslat();
  let kaz = [];
  try { kaz = CK.yenile(); } catch (e) {}   // açılışta yazılmaz; ilk ekran açılışında eski ilerlemenin rozet/sandığı denetlenir
  CK.ac(ekran);
  kazanimGoster(kaz);
}

// ================================================================ varış (game.js varisGoster'dan)
let kartSonrasi = null;
function cekimVaris(o) {
  const kampanya = o.kip === "kampanya", gunluk = o.kip === "gunluk" && o.gunluk, misafir = o.kip === "misafir";
  const once = gunluk || misafir ? 0 : ekVeri.yildiz[o.no] || 0;
  const gorunen = kampanya ? once : once || (o.no < kayit.seviye ? 1 : 0);
  // yıldız hiç düşmez; ilk bitişte ek kayıt burada doğar. Günlük ve misafir yıldızı çekirdeğe gider (bölüm yıldızı değildir).
  if (!gunluk && !misafir && o.yildiz > once) { ekVeri.yildiz[o.no] = o.yildiz; ekDegisti(); }
  const kaz = []; toplayici = kaz;
  // beceri puanları: çekirdeğin bolumBitti verisi yalnız {no, yildiz, ipucu, hamle, sure} taşır; vagonun ayrıntısı bağlamdan (egitim.js)
  gtBeceriBaglam = typeof gtBolumOzeti === "function" ? gtBolumOzeti(o) : null;
  const varisKart = typeof gtVarisKarti === "function" ? gtVarisKarti() : null;   // temel mekaniğin ilk geçtiği bölüm: kart varış kapanınca
  try {
    if (bolum.sessiz) {   // öğretmen ekranı: sessiz vagonda ilk denemede kalkış oranı (bütün kiplerde; çekirdeğin anahtarındaki sayaç)
      kaz.push(...CK.olay("gtSessiz"));
      if (kalkisDeneme === 1 && !ipucuAlindi) kaz.push(...CK.olay("gtSessizIlk"));
    }
    if (kampanya) {   // oyuna özgü sayaçlar (yalnız kampanyada; tekrar ile şişirilmez)
      const zb = zorlukBilgi(o.no), kusursuz = !ipucuAlindi && (bolum.sessiz ? kalkisDeneme === 1 : seferHata === 0);
      if (bolum.sessiz && kalkisDeneme === 1 && !ipucuAlindi) kaz.push(...CK.olay("ilkKalkis"));
      if (zb.tur === "zor" || zb.tur === "cokZor") kaz.push(...CK.olay("zorBolum"));
      if (bolum.yolcular.some(y => bolum.istekler[y].some(i => i.tur === "yanindaDegil" || i.tur === "karsiDegil"))) kaz.push(...CK.olay("olumsuzVagon"));
      if (bolum.yolcular.length >= 12 && kusursuz) kaz.push(...CK.olay("tamKadroKusursuz"));
    }
    // Misafir (arkadaşın gönderdiği ileri bölüm) hiçbir şeyin kilidini açmaz: albüm parçası (söz/pul) yalnız kendi seferlerinde verilir
    if (o.sozId && !misafir) kaz.push(...CK.albumVer(o.sozId));
    if (o.hava && HAVA_IKON[o.hava.tur] && !misafir) kaz.push(...CK.albumVer(`pul-${o.hava.tur}-${o.hava.gunduz ? "g" : "n"}`));
    const sonuc = { no: o.no, yildiz: o.yildiz, ipucu: o.ipucu, hamle: o.hamle, sure: o.sure };
    if (kampanya) kaz.push(...CK.olay("bolumBitti", sonuc));
    else if (gunluk) {   // Günün Seferi: seri ve günlük kayıt çekirdekte (geçmiş gün seriyi etkilemez)
      kaz.push(...CK.olay("bolumBitti", Object.assign(sonuc, { gunluk: o.gunluk.anahtar })));
      if (!o.gunluk.gecmis && o.gunluk.haftaGunu === 6 && o.yildiz === 3) kaz.push(...CK.olay("cumartesiUc"));   // 🏆 Cumartesi rozeti
    }
    else if (misafir) kaz.push(...CK.olay("bolumBitti", Object.assign(sonuc, { misafir: true })));   // yıldız çekirdeğin misafir kaydına
    else if (typeof gtTekrarPuanVerilsin === "function" && gtTekrarPuanVerilsin(o.no)) kaz.push(...CK.olay("gtTekrarBitti", { no: o.no }));   // tekrar: aynı bölüm günde bir kez beceri puanı
    else kaz.push(...CK.yenile());
  } catch (e) { if (typeof console !== "undefined") console.warn(e); }
  gtBeceriBaglam = null;
  toplayici = null;
  // Defter (deterministik setler): yalnız kampanyada değişebilir
  const yeniDefter = kampanya && o.defterOnce ? defterFark(o.defterOnce) : [];
  const defterSet = kampanya ? defterSetDenetle(kaz) : [];
  // şerit: en önemliler önce, en çok 2 satır; sığmayanlar 2. satırın sonunda "+N" (hepsi Albüm/Defter noktalarında da görünür)
  const serit = [], ekle = (p, s) => serit.push({ p, s });
  if (o.kip === "tekrar" && o.yildiz > gorunen) ekle(4, "✨ " + t("c.enIyi") + " " + "★".repeat(o.yildiz));
  kaz.forEach(g => {
    if (g.tur === "seri" || g.tur === "gunluk") ekle(1, g.simge + " " + g.baslik);   // 🔥 Seri: n gün! / 📅 Günün bulmacası çözüldü!
    else if (g.tur === "oge") ekle(5, (g.simge || "🧩") + " " + t("c.albumYeni", { ad: g.metin }));
    else if (g.tur === "bolge") ekle(0, (g.simge || "🗺️") + " " + ckM("bolgeTamam"));
    else if (g.tur === "set") ekle(1, "📔 " + ckM("setTamam") + " " + g.metin);
    else if (g.tur === "rozet") ekle(3, g.simge + " " + g.metin + " 🏅");
    else if (g.tur === "sandik") ekle(2, "🎁 " + ckM("sandikHazir"));
    else if (g.tur === "cep") ekle(5, "🐈 " + g.baslik);
  });
  const grup = {};
  yeniDefter.forEach(x => (grup[x.simge] = grup[x.simge] || []).push(x.ad));
  Object.entries(grup).forEach(([s, l]) => ekle(6, s + " " + t("c.defterYeni", { ad: l.slice(0, 3).join(", ") + (l.length > 3 ? " +" + (l.length - 3) : "") })));
  defterSet.forEach(g => ekle(1, g.simge + " " + ckM("setTamam") + " " + g.metin));
  const sirali = serit.sort((a, b) => a.p - b.p).map(x => x.s);
  const gosterilen = sirali.slice(0, 2);
  if (sirali.length > 2) gosterilen[1] = { metin: gosterilen[1], ek: "+" + (sirali.length - 2) };
  kartSonrasi = { buyuk: kaz.filter(g => g.buyuk).map(kazanimDuzelt).concat(defterSet), rozet: kaz.filter(g => g.tur === "rozet"), sandik: kaz.some(g => g.tur === "sandik"), kart: varisKart };
  return { serit: gosterilen };
}
function cekimVarisKapandi() {
  const k = kartSonrasi; kartSonrasi = null;
  if (k) {
    k.buyuk.forEach(g => CK.kutla(g));
    rozetKutla(k.rozet);
    if (k.kart && typeof gtKartAc === "function") gtKartAc(k.kart);   // bilgi kartı: büyük kutlamalardan sonra, sandıktan önce
    if (k.sandik) pencereBosken(() => { if (CK.sandik().acilmamis.length && !demo) CK.sandikPenceresi(); });
  }
  noktalariGuncelle();
}

// ================================================================ Kondüktör Defteri (Yolcular · Hikâye Sayfaları · Hatıralar · Kartpostallar)
// Geçici düzen (TASARIM 1.4.1): çekirdekte sete "rastgele: false" bayrağı yok; bu dört set rastgele düşmesin diye oyunda kalır.
const DEFTER_SET = [{ id: "yolcu", simge: "🧳", ad: "c.set.yolcu", odul: true }, { id: "hikaye", simge: "💞", ad: "c.set.hikaye", odul: true, sus: "zimba" },
  { id: "hatira", simge: "🎁", ad: "c.set.hatira", odul: true, sus: "duduk" }, { id: "kart", simge: "🖼️", ad: "c.set.kart", odul: false }];
// Defter setinin ödül süsü (Hikâye Sayfaları → 💞 Kalpli zımba, Hatıralar → 🎺 Altın düdük); süs zaten açıksa 🎫 +1
function defterOdulSusu(s) {
  if (!s.sus) return null;
  const d = CK.durum(), su = GT_SUSLER.find(x => x.id === s.sus);
  return su && d && !d.sus.acik.includes(su.id) ? su : null;
}
function defterOgeler(set) {
  if (set === "yolcu") return Object.keys(KARAKTERLER).map(id => "y-" + id);
  if (set === "hikaye") return HIKAYELER.flatMap(h => h.adimlar.map((_, k) => `h-${h.id}-${k}`));
  if (set === "hatira") return HIKAYELER.map(h => "m-" + h.id);
  return Array.from({ length: 50 }, (_, i) => "k-" + i);
}
function cekimDefterDurum() {
  const s = new Set();
  kayit.tanisilan.forEach(id => { if (KARAKTERLER[id]) s.add("y-" + id); });
  HIKAYELER.forEach(h => { const n = Math.min(h.adimlar.length, kayit.hikaye[h.id] || 0); for (let k = 0; k < n; k++) s.add(`h-${h.id}-${k}`); if (n >= h.adimlar.length) s.add("m-" + h.id); });
  const bolge = Math.min(50, Math.floor((kayit.seviye - 1) / 20)); for (let i = 0; i < bolge; i++) s.add("k-" + i);
  return s;
}
function defterOgeAdi(id) {
  const [tur, ...p] = id.split("-");
  if (tur === "y") return adi(p[0]);
  if (tur === "h") { const k = +p.pop(); return t(`h.${p.join("-")}.baslik`) + " · " + (k + 1) + "/3"; }
  if (tur === "m") return t("c.hatira." + (HIKAYELER.findIndex(h => h.id === p.join("-")) + 1));
  return bolgeAdi(+p[0]);
}
const DEFTER_SIMGE = { y: "🧳", h: "💞", m: "🎁", k: "🖼️" };
function defterFark(once) { const s = cekimDefterDurum(), l = []; s.forEach(id => { if (!once.has(id)) l.push({ simge: DEFTER_SIMGE[id[0]], ad: defterOgeAdi(id) }); }); return l; }
function defterSetDenetle(kaz) {
  const d = cekimDefterDurum(), out = [];
  DEFTER_SET.forEach(s => {
    if (ekVeri.setOdul.includes(s.id) || !defterOgeler(s.id).every(id => d.has(id))) return;
    ekVeri.setOdul.push(s.id); ekDegisti();
    let odul = [];
    const su = defterOdulSusu(s);
    if (su && susHediye(su.id)) odul = [{ simge: su.emoji, metin: t(su.ad) }];
    else if (s.odul) {
      biletAyrilan = 0; const o = hakYaDaBilet();
      toplayici = kaz; odulAl(o.tur, 1); toplayici = null;
      odul = [{ simge: o.tur === "hak" ? "🎫" : "🎟️", metin: "+1 " + t(o.tur === "hak" ? "c.hakOdul" : "c.biletOdul") }];
    } else odul = [{ simge: "🌅", metin: t("c.final") }];
    out.push({ tur: "set", buyuk: true, simge: s.simge, baslik: ckM("setTamam"), metin: t(s.ad), odul });
  });
  return out;
}
function ogeTuvali(boy, ciz, acik, golgele) {
  const d = Math.min(3, window.devicePixelRatio || 1), c = document.createElement("canvas");
  c.width = Math.round(boy * d); c.height = Math.round(boy * d); c.style.width = c.style.height = boy + "px"; c.setAttribute("aria-hidden", "true");
  const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0);
  try { ciz(x, boy, boy); } catch (e) {}
  if (!acik && golgele !== false) { x.globalCompositeOperation = "source-in"; x.fillStyle = "rgba(247,236,214,.22)"; x.fillRect(0, 0, boy, boy); }
  return c;
}
function defterOge(id, acik, ciz, ad, ayrinti, golgele) {
  const e = document.createElement(acik ? "button" : "div");
  e.className = "d-oge" + (acik ? "" : " d-golge");
  if (acik) { e.type = "button"; e.onclick = () => { CK.sesCal("dokun"); CK.bildir({ simge: DEFTER_SIMGE[id[0]], baslik: ad, metin: ayrinti || "" }); }; }
  e.setAttribute("aria-label", acik ? ad : ckM("gizliParca"));
  e.appendChild(ogeTuvali(52, ciz, acik, golgele));
  return e;
}
function defterBolum(s, sahip, toplam, icerik) {
  const b = document.createElement("section"); b.className = "d-set" + (sahip === toplam ? " d-tamam" : "");
  const su = defterOdulSusu(s);
  const odul = ekVeri.setOdul.includes(s.id) ? "✓ " + ckM("odul") : "🎁 " + ckM("odul") + ": " + (su ? su.emoji + " " + t(su.ad) : s.odul ? "🎫 +1" : "🌅 " + t("c.final"));
  b.innerHTML = `<header class="d-set-ust"><span class="d-set-simge" aria-hidden="true">${s.simge}</span><h3></h3><span class="d-set-sayi">${sahip === toplam ? "✓ " : ""}${sahip}/${toplam}</span></header><p class="d-set-odul"></p>`;
  b.querySelector("h3").textContent = t(s.ad); b.querySelector(".d-set-odul").textContent = odul;
  b.appendChild(icerik); return b;
}
function cekimDefterCiz(kap) {
  if (!kap) return;
  const d = cekimDefterDurum(); kap.textContent = "";
  const say = set => defterOgeler(set).filter(id => d.has(id)).length;
  const ozet = document.createElement("p"); ozet.className = "defter-ozet";
  ozet.textContent = DEFTER_SET.map(s => s.simge + " " + say(s.id) + "/" + defterOgeler(s.id).length).join("  ·  ");
  kap.appendChild(ozet);
  // Yolcular
  let iz = document.createElement("div"); iz.className = "d-izgara";
  Object.keys(KARAKTERLER).forEach(id => {
    const acik = d.has("y-" + id), e = defterOge("y-" + id, acik, (c, w, h) => portreCiz(c, w, h, id), adi(id), ozellik(id));
    const a = document.createElement("span"); a.className = "d-oge-ad"; a.textContent = acik ? kisa(id) : "?"; a.setAttribute("aria-hidden", "true"); e.appendChild(a); iz.appendChild(e);
  });
  kap.appendChild(defterBolum(DEFTER_SET[0], say("yolcu"), 12, iz));
  // Hikâye Sayfaları: hikâye başına bir satır (3 sayfa)
  iz = document.createElement("div"); iz.className = "d-hikayeler";
  HIKAYELER.forEach(h => {
    const n = Math.min(h.adimlar.length, kayit.hikaye[h.id] || 0), bilinen = n > 0 || (kayit.tanisilan.includes(h.a) && kayit.tanisilan.includes(h.b));
    const sat = document.createElement("div"); sat.className = "d-hikaye-satir";
    const bas = document.createElement("div"); bas.className = "d-hikaye-ad";
    bas.innerHTML = `<b></b><small></small>`; bas.querySelector("b").textContent = n ? t(`h.${h.id}.baslik`) : "???";
    bas.querySelector("small").textContent = bilinen ? kisa(h.a) + " & " + kisa(h.b) : t("ui.karsilasmadi");
    sat.appendChild(bas);
    const sy = document.createElement("div"); sy.className = "d-sayfalar";
    h.adimlar.forEach((_, k) => { const id = `h-${h.id}-${k}`, acik = d.has(id); sy.appendChild(defterOge(id, acik, (c, w, hh) => hikayeSayfasiCiz(c, w, hh, h, k, acik), defterOgeAdi(id), "")); });
    sat.appendChild(sy); iz.appendChild(sat);
  });
  kap.appendChild(defterBolum(DEFTER_SET[1], say("hikaye"), 18, iz));
  // Hatıralar
  iz = document.createElement("div"); iz.className = "d-izgara d-genis";
  HIKAYELER.forEach((h, k) => {
    const id = "m-" + h.id, acik = d.has(id), e = defterOge(id, acik, (c, w, hh) => HATIRA_CIZ[k](c, w, hh), defterOgeAdi(id), acik ? t(`h.${h.id}.baslik`) : "");
    const a = document.createElement("span"); a.className = "d-oge-ad"; a.textContent = acik ? defterOgeAdi(id) : "?"; a.setAttribute("aria-hidden", "true"); e.appendChild(a); iz.appendChild(e);
  });
  kap.appendChild(defterBolum(DEFTER_SET[2], say("hatira"), 6, iz));
  // Kartpostallar (kilitli: yalnız turun gökyüzü + 🔒)
  iz = document.createElement("div"); iz.className = "d-izgara d-kartlar";
  for (let i = 0; i < 50; i++) {
    const id = "k-" + i, acik = d.has(id), e = defterOge(id, acik, (c, w, hh) => kartpostalCiz(c, w, hh, i, acik), bolgeAdi(i), ckM("bolge", { n: i + 1 }), false);
    if (!acik) e.setAttribute("aria-label", ckM("bolge", { n: i + 1 }) + " · " + ckM("kilitli"));
    const a = document.createElement("span"); a.className = "d-oge-ad"; a.textContent = String(i + 1); a.setAttribute("aria-hidden", "true"); e.appendChild(a); iz.appendChild(e);
  }
  kap.appendChild(defterBolum(DEFTER_SET[3], say("kart"), 50, iz));
}

// ================================================================ ☰ menü (alttan açılan sayfa)
const menu = document.createElement("div");
menu.id = "menu"; menu.className = "katman alt-sayfa gizli";
menu.innerHTML = `<div class="alt-kutu" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="menu-baslik"><h2 id="menu-baslik" class="menu-baslik"></h2><div class="menu-satirlar"></div><button type="button" class="ikincil menu-kapat"></button></div>`;
$("uygulama").appendChild(menu);
const MENU = [
  { id: "harita", simge: () => "🗺️", ad: () => ckM("harita"), is: () => cekirdekAc("harita"), nokta: () => CK.yeniSayisi("harita") },
  { id: "album", simge: () => "📔", ad: () => ckM("album"), is: () => cekirdekAc("album"), nokta: () => CK.yeniSayisi("album") + CK.yeniSayisi("rozetler") },
  { id: "gunluk", simge: () => "📅", ad: () => t("c.gunSefer"), is: () => cekirdekAc("gunluk"), nokta: () => CK.yeniSayisi("gunluk") },
  { id: "susler", simge: () => "🎀", ad: () => ckM("susler"), is: () => cekirdekAc("susler") },
  { id: "defter", simge: () => "📒", ad: () => t("ui.defter"), is: () => { menuKapat(); defterAc(); } },
  { id: "bilgi", simge: () => "💡", ad: () => ckM("bilgiKosesi"), is: () => cekirdekAc("bilgi") },   // Aşama 3: bilgi kartları yeniden açılır
  { id: "ses", simge: () => (kayit.ses ? "🔊" : "🔈"), ad: () => t("ui.ses"), is: () => { sesDegistir(); CK.sesCal("dokun"); }, basili: () => !!kayit.ses },
  { id: "dil", simge: () => "🌐", ad: () => t("c.dil") + " · " + DIL_ADLARI[DIL], is: () => { menuKapat(); dilListeAc(); } },
  { id: "ayarlar", simge: () => "⚙️", ad: () => t("ui.ayarlar"), is: () => { menuKapat(); ayarlarAc(); } },
  { id: "nasil", simge: () => "❔", ad: () => t("c.nasil"), is: () => { menuKapat(); $("varis").classList.add("gizli"); window.ornekOynanisBaslat(); } },
];
let menuAcilis = 0;
function menuYenile() {
  menu.querySelector(".menu-baslik").textContent = t("c.menu");
  menu.querySelector(".menu-kapat").textContent = t("ui.kapat");
  const kap = menu.querySelector(".menu-satirlar");
  if (!kap.childElementCount) MENU.forEach(m => {
    const b = document.createElement("button"); b.type = "button"; b.className = "menu-satir"; b.dataset.menu = m.id;
    b.innerHTML = `<span class="ms" aria-hidden="true"></span><span class="ma"></span><span class="nokta" hidden></span>`;
    b.onclick = () => { CK.sesCal("dokun"); m.is(); }; kap.appendChild(b);
  });
  MENU.forEach(m => {
    const b = kap.querySelector(`[data-menu="${m.id}"]`); if (!b) return;
    b.querySelector(".ms").textContent = m.simge(); b.querySelector(".ma").textContent = m.ad();
    if (m.basili) b.setAttribute("aria-pressed", m.basili() ? "true" : "false");
    const n = m.nokta ? m.nokta() : 0, e = b.querySelector(".nokta"); e.hidden = !n;
  });
  $("b-menu").setAttribute("aria-label", t("c.menu"));
}
function menuAc(klavye) {
  if (demo) return;
  menuYenile(); menu.classList.remove("gizli"); menuAcilis = performance.now();
  const ilk = menu.querySelector(".menu-satir"), kutu = menu.querySelector(".alt-kutu");   // dokunuşta odak halkası gösterilmez; klavyede ilk satıra gider
  if (klavye && ilk) ilk.focus({ preventScroll: true }); else kutu.focus({ preventScroll: true });
}
function menuKapat() {
  if (menu.classList.contains("gizli")) return;
  menu.classList.add("gizli");
  if (menuAcilis) { seferBasi += performance.now() - menuAcilis; menuAcilis = 0; }   // menü açıkken geçen süre sefere sayılmaz
  if (!$("ust").closest(".gizli")) $("b-menu").focus({ preventScroll: true });
}
$("b-menu").onclick = e => { CK.sesCal("dokun"); menuAc(e.detail === 0); };
menu.querySelector(".menu-kapat").onclick = () => { CK.sesCal("dokun"); menuKapat(); };
menu.addEventListener("click", e => { if (e.target === menu) menuKapat(); });
document.addEventListener("keydown", e => {
  if (menu.classList.contains("gizli")) return;
  if (e.key === "Escape") { e.preventDefault(); menuKapat(); return; }
  if (e.key === "Tab") {   // odak menüde kalır
    const l = [...menu.querySelectorAll("button")], i = l.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0].focus(); }
  }
});

// ================================================================ giriş ekranı (tek birincil: Sefere devam · Bölüm N)
function noktalariGuncelle() {
  let h = 0, a = 0, g = 0;
  try { h = CK.yeniSayisi("harita"); a = CK.yeniSayisi("album") + CK.yeniSayisi("rozetler"); g = CK.yeniSayisi("gunluk"); } catch (e) {}
  const yaz = (sec, n) => { const e = document.querySelector(sec); if (e) e.hidden = !n; };
  // 📅 noktası: bugünün bulmacası henüz çözülmediyse (yalnız giriş karesinde ve menü satırında; ☰ düğmesini sürekli işaretlemez)
  yaz("#b-giris-harita .nokta", h); yaz("#b-giris-album .nokta", a); yaz("#b-giris-gunluk .nokta", g); yaz("#b-menu .nokta", h + a);
  if (!menu.classList.contains("gizli")) menuYenile();
}
function girisGuncelle() {
  const ilk = !kayitVardi && kayit.seviye === 1 && !Object.keys(ekVeri.yildiz).length;
  $("basla-yazi").textContent = "▶ " + (ilk ? t("ui.basla") : t("c.devam", { n: kayit.seviye }));
  const alt = $("basla-alt");
  alt.textContent = ilk ? "" : bolgeAdi(bolgeNoBul(kayit.seviye)) + " · ★ " + ilerlemeVer().toplamYildiz;
  alt.classList.toggle("gizli", ilk);
  $("kare-harita").textContent = ckM("harita"); $("kare-album").textContent = ckM("album"); $("kare-gunluk").textContent = t("c.gunSefer"); $("nasil-yazi").textContent = t("c.nasil");
  noktalariGuncelle();
}
$("b-giris-harita").onclick = () => cekirdekAc("harita");
$("b-giris-album").onclick = () => cekirdekAc("album");
$("b-giris-gunluk").onclick = () => cekirdekAc("gunluk");
function cekimDilYenile() {
  try { CK.dilDegisti(); } catch (e) {}
  girisGuncelle(); menuYenile();
  if (misafirNo) misafirKartYaz();
  if (!$("varis").classList.contains("gizli") && !demo) cekimVarisEk();
}
function cekimMenuYenile() { menuYenile(); }

// ================================================================ çekirdek ekranlarına küçük eklemeler (çekirdek dosyası değişmez)
// Harita: bölge kartına tur adı ve "Bu bölgede yeni"; bulunulan bölümde lokomotif. Albüm: Defter kartı. Bölge sahnesine dokununca son kare.
function haritaEkle(g) {
  g.querySelectorAll(".ck-bolge:not(.gt-hazir)").forEach(b => {
    b.classList.add("gt-hazir");
    const i = b._ckI; if (typeof i !== "number") return;
    const ad = b.querySelector(".ck-bolge-ad");
    if (ad) { const s = document.createElement("span"); s.className = "gt-tur"; s.textContent = BOLGE_TUR[bolgeTur(i)].simge + " " + t("c.tur." + (bolgeTur(i) + 1)); ad.appendChild(s); }
    if (i < BOLGE_YENI.length) {
      const p = document.createElement("p"); p.className = "gt-bolge-yeni";
      p.textContent = t("c.yeniBolge", { m: BOLGE_YENI[i][0] + " " + t(BOLGE_YENI[i][1]) });
      const ust = b.querySelector(".ck-bolge-ust"); if (ust) ust.after(p);
    }
  });
  g.querySelectorAll(".ck-dugum.ck-simdi:not(.gt-lok-var)").forEach(d => { d.classList.add("gt-lok-var"); const l = document.createElement("span"); l.className = "gt-lok"; l.setAttribute("aria-hidden", "true"); l.textContent = "🚂"; d.appendChild(l); });
}
function albumEkle(g) {
  if (g.querySelector(".gt-defter-kart")) return;
  const d = cekimDefterDurum(), top = DEFTER_SET.reduce((a, s) => a + defterOgeler(s.id).length, 0), sahip = DEFTER_SET.reduce((a, s) => a + defterOgeler(s.id).filter(id => d.has(id)).length, 0);
  const k = document.createElement("section"); k.className = "ck-kart-kutu gt-defter-kart";
  k.innerHTML = `<header class="ck-set-ust"><span class="ck-set-simge" aria-hidden="true">📒</span><h3></h3><span class="ck-set-sayi"></span></header><p class="ck-set-odul"></p><button type="button" class="ck-dugme ck-ikincil ck-genis"></button>`;
  k.querySelector("h3").textContent = t("ui.defterBaslik"); k.querySelector(".ck-set-sayi").textContent = sahip + "/" + top;
  k.querySelector(".ck-set-odul").textContent = t("c.defterNot");
  const b = k.querySelector("button"); b.textContent = "📒 " + t("c.defterAc");
  b.onclick = e => { e.stopPropagation(); CK.sesCal("ac"); CK.kapat(); defterAc(); };
  const ozet = g.querySelector(".ck-ozet"); if (ozet) ozet.after(k); else g.prepend(k);
}
let ekleZaman = 0;
function cekirdekGozle(kok) {
  new MutationObserver(() => {
    if (ekleZaman) return;
    ekleZaman = requestAnimationFrame(() => {
      ekleZaman = 0;
      kok.querySelectorAll(".ck-govde-harita").forEach(haritaEkle);
      kok.querySelectorAll(".ck-govde-album").forEach(albumEkle);
      if (typeof gtOgretmenEkle === "function") kok.querySelectorAll(".ck-govde-ogretmen").forEach(gtOgretmenEkle);   // öğretmen ekranı: oyuna özgü bölüm
      if (typeof gtKartPenceresiEkle === "function") kok.querySelectorAll(".ck-pencere.ck-kart:not(.gt-hazir)").forEach(gtKartPenceresiEkle);   // kart: ödül rozeti
      kok.querySelectorAll("canvas.ck-sahne:not(.gt-dokun)").forEach(c => { c.classList.add("gt-dokun"); c.addEventListener("click", () => { try { SAHNE_BAS.set(c.getContext("2d"), -1e9); } catch (e) {} }); });
      noktalariGuncelle();
    });
  }).observe(kok, { childList: true, subtree: true });
}
(() => {
  const k = document.querySelector(".ck-kok");
  if (k) { cekirdekGozle(k); return; }
  const mo = new MutationObserver(() => { const x = document.querySelector(".ck-kok"); if (x) { mo.disconnect(); cekirdekGozle(x); } });
  mo.observe(document.body, { childList: true });
})();

// Giriş ekranı her görünür olduğunda (ör. oyun içinden "Nasıl oynanır?" bitince) bölüm ve yıldız güncel yazılsın (yalnız DOM)
new MutationObserver(() => { if (!$("giris").classList.contains("gizli")) girisGuncelle(); }).observe($("giris"), { attributes: true, attributeFilter: ["class"] });

// ================================================================ açılış (hiçbir anahtara yazmaz)
menuYenile();
girisGuncelle();

// Çekirdek geçici çözümü: "6 ⭐ daha topla" bildirimi simge olarak da ⭐ taşıyor (çift yıldız); metinde zaten ⭐ varsa simge gizlenir.
try {
  new MutationObserver(l => l.forEach(r => r.addedNodes.forEach(n => {
    if (!n || n.nodeType !== 1 || !n.classList || !n.classList.contains("ck-toast")) return;
    const s = n.querySelector(".ck-toast-simge"), m = n.querySelector(".ck-toast-metin");
    if (s && m && s.textContent.trim() === "⭐" && m.textContent.includes("⭐")) s.style.display = "none";
  }))).observe(document.body, { childList: true, subtree: true });
} catch (e) {}
