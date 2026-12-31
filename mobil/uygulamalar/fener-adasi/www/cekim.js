"use strict";
// Fener Adası · çekicilik aşama 1 — bölge haritası, yıldız sandığı, albüm, rozetler.
// Ortak çekirdek Cekicilik'e (cekicilik.js, DEĞİŞTİRİLMEZ) bağlanır. Yeni veriler YALNIZ çekirdeğin anahtarına
// ("fener-adasi-cekim-v1") yazılır; ana kayıt (fener-adasi-v1) okunur, yüklenirken hiç yazılmaz.
// Anıtlar, seyir defteri sayfaları, fener kartları ve gemi türleri ana kayıttan TÜRETİLİR (kayitDuzelt silmesin diye
// eski kayda yeni alan eklenmez). game.js'ten sonra, egitim/ornek-oynanis.js'ten önce yüklenir. Metinler: dil/cekim.js.

// ---------- bölge temaları (TASARIM § 1.A.1–1.A.2) ----------
const BOLGE_TEMA = ["sis", "kristal", "liman", "korsan", "kehribar", "gokkusagi", "marti", "liman", "mercan", "koy",
  "buzul", "yildiz", "firtina", "sis", "kristal", "korsan", "kehribar", "gokkusagi", "buzul", "mercan",
  "liman", "marti", "koy", "yildiz", "firtina", "sis", "kristal", "korsan", "kehribar", "gokkusagi",
  "buzul", "mercan", "liman", "marti", "koy", "yildiz", "firtina", "sis", "kristal", "korsan",
  "kehribar", "gokkusagi", "buzul", "mercan", "liman", "marti", "koy", "yildiz", "firtina", "yesil"];
// e: simge · vurgu: bölge rengi (kart kenarı, yol, düğüm) · su: temanın deniz tonları (kart zemini, kartpostal)
const TEMA = {
  sis: { e: "🔔", vurgu: "#cfd8e3", su: ["#2c4a63", "#132638"] },
  kristal: { e: "💎", vurgu: "#b79cff", su: ["#3a2f6b", "#16173a"] },
  liman: { e: "⚓", vurgu: "#e8ac42", su: ["#23465a", "#0f2433"] },
  korsan: { e: "⛵", vurgu: "#c8312c", su: ["#1f2c4d", "#0c1226"] },
  kehribar: { e: "📯", vurgu: "#ffbe40", su: ["#4a4a3a", "#1e2216"] },
  gokkusagi: { e: "🌈", vurgu: "#7fd4ff", su: ["#1e5a6e", "#0c2a3a"] },
  marti: { e: "🕊️", vurgu: "#f4f1ea", su: ["#2f5d7a", "#12304a"] },
  mercan: { e: "🐚", vurgu: "#ff8fa3", su: ["#1f6f7a", "#0d3a48"] },
  koy: { e: "🛶", vurgu: "#ff9a4d", su: ["#3a4f6e", "#1a2338"] },
  buzul: { e: "❄️", vurgu: "#dff4ff", su: ["#3d6d8c", "#16304a"] },
  yildiz: { e: "🔭", vurgu: "#ffe08a", su: ["#1a2550", "#070b22"] },
  firtina: { e: "⛈️", vurgu: "#9fd6c8", su: ["#2e4a4a", "#101e20"] },
  yesil: { e: "💚", vurgu: "#78ff96", su: ["#1e4a3a", "#0a2018"] },
};
const bolgeTemasi = i => BOLGE_TEMA[((i % 50) + 50) % 50];
const bitenBolge = () => Math.floor((kayit.seviye - 1) / 20);   // tamamlanan bölge sayısı (kayıttan türetilir)
const romen = n => { let s = ""; [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; };
function bolgeAdi(i) { const tur = Math.floor(i / 50); return t("bolge." + ((i % 50) + 1)) + (tur > 0 ? " " + romen(tur + 1) : ""); }
function bolgeYildiz(i) { let y = 0; for (let no = i * 20 + 1; no <= i * 20 + 20; no++) y += Number(kayit.yildiz[no]) || 0; return y; }

// ---------- gemi türleri (Albüm C; bölüm üretilmez, aynı bölüm hep aynı türleri verir) ----------
const GEMI_AGIRLIK = [["yelkenli", 30], ["balikci", 22], ["kayik", 15], ["vapur", 13], ["romorkor", 10], ["arastirma", 10]];
function gemiTur(no, i) {
  if (i === 0 && no % 50 === 0) return "kalyon";
  if (i === 0 && MEKTUP_BOLUM.includes(no)) return "posta";
  let a = (Math.imul(no, 2246822519) + Math.imul(i + 1, 3266489917) + 374761393) >>> 0;
  a = Math.imul(a ^ (a >>> 15), 2654435761) >>> 0; a = (a ^ (a >>> 13)) >>> 0;
  let x = (a / 4294967296) * 100;
  for (const [ad, w] of GEMI_AGIRLIK) if ((x -= w) < 0) return ad;
  return "yelkenli";
}
let gemiOnbellek = { seviye: -1, l: [] };
function gemiTurleri() {   // biten bölümlerde kurtarılan gemilerin türleri: her bölüm parametre(no).gemi kadar gemi
  if (gemiOnbellek.seviye === kayit.seviye) return gemiOnbellek.l;
  const s = new Set();
  for (let no = 1; no < kayit.seviye && s.size < CEKIM_GEMI.length; no++) { const n = parametre(no).gemi; for (let i = 0; i < n; i++) s.add(gemiTur(no, i)); }
  gemiOnbellek = { seviye: kayit.seviye, l: [...s] };
  return gemiOnbellek.l;
}

// ---------- yıldız sandığı içeriği (§ 1.B) ----------
// k (1'den): 6, 12, 18, 24 → Harita parçası I–IV (hazine 21–24); öbürleri sırayla 1–20; 25 ve sonrası hazine yok
const sandikHazine = k => (k > 24 ? 0 : k % 6 === 0 ? 20 + k / 6 : k - Math.floor(k / 6));
const ALTIN_HAZINE = [sandikHazine(5), sandikHazine(15)];   // nadir parıltı: altın çerçeve (30. sandıkta hazine kalmıyor)
const HAZINE_SIMGE = ["🐚", "🐌", "⭐", "🟣", "🌿", "🦪", "💚", "💙", "🧡", "🧭", "🔭", "📐", "⏳", "🔔", "➰", "📡", "⛑️", "🗼", "🍾", "⚓", "🗺️", "🗺️", "🗺️", "🗺️"];
function sandikOdulu(i) {
  const k = i + 1, hz = sandikHazine(k), l = [];
  if (hz) l.push({ tur: "hz" + hz, miktar: 1 });
  const yer = YAG_UST - kayit.yag;
  if (yer > 0) l.push({ tur: "yag", miktar: Math.min(k > 24 ? 2 : 1, yer) });
  else setTimeout(() => Cekicilik.bildir({ simge: "🕯️", baslik: t("yag.dolu") }), 0);   // kandil doluysa: kayıp vurgulanmaz
  if (k > 24) l.push({ tur: "kabuk", miktar: 1 });
  return l;
}
// çekirdek sandık, set ve bölge ödülünü buradan verir (oyunun kendi para birimi: yağ; kendi kaydet'iyle)
function odulVerOyun(tur, miktar) {
  if (tur === "yag") { yagEkle(miktar); return; }
  const m = /^hz(\d+)$/.exec(tur);
  if (m) {
    const kaz = Cekicilik.albumVer("hz" + m[1]).filter(g => g.tur !== "oge");   // öğe sandık penceresinde zaten yazıyor
    if (kaz.length) setTimeout(() => kazGoster(kaz), 0);                       // set kutlaması sandık kapanınca
  }
  // kabuk sayısı ve set ödüllerinin görünümü (altın fener, yavru, flama, final) kayıttan türetilir; ayrıca yazılmaz
}
const ODUL_TURLERI = Object.assign({
  yag: { simge: "🕯️", ad: "yag.ad" }, kabuk: { simge: "🐚", ad: "ck.altinKabuk" },
  altinLamba: { simge: "🏮", ad: "ck.odA" }, yavru: { simge: "🐾", ad: "ck.odB" }, flama: { simge: "🚩", ad: "ck.odC" },
  hazineHaritasi: { simge: "🗺️", ad: "ck.odD" }, final: { simge: "🏡", ad: "ck.odF" }, altinKapak: { simge: "📒", ad: "ck.odG" }, inci: { simge: "⚪", ad: "ck.odE" },
}, Object.fromEntries(HAZINE_SIMGE.map((e, i) => ["hz" + (i + 1), { simge: e, ad: "hz." + (i + 1) }])));

// ---------- küçük çizim yardımcıları ----------
function poli(c, renk, ...p) { c.fillStyle = renk; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
function elips(c, x, y, rx, ry, renk) { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 6.283); c.fill(); }
function yildizSekli(c, x, y, R, r, n, renk, don) {
  c.fillStyle = renk; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (don || 0) - Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function yuvarlakYol(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function yaziCiz(c, metin, x, y, boy, renk, agirlik) {
  c.fillStyle = renk; c.font = (agirlik || 800) + " " + Math.max(5, boy) + "px system-ui, 'Segoe UI', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(metin, x, y);
}

// ---------- bölge anıtları (13 tema; (x, y) taban ortası, s birim boy; kat 1–5 küçük altın noktalarla) ----------
function anitCiz(c, tema, kat, x, y, s, z, ip) {
  ip = ip || (() => {}); kat = Math.max(1, kat || 1); s *= 1 + .07 * (kat - 1); z = z || 0;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  switch (tema) {
    case "sis": {   // çanlı şamandıra
      const sal = Math.sin(z * 1.6) * .07;
      c.translate(x, y); c.rotate(sal);
      poli(c, "#c8312c", -s * .32, 0, s * .32, 0, s * .2, -s * .34, -s * .2, -s * .34);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .27, -s * .2, s * .54, s * .07);
      cizgi(c, Math.max(1, s * .05), "#3a3f4a", -s * .16, -s * .34, -s * .08, -s * .8, s * .08, -s * .8, s * .16, -s * .34);
      poli(c, "#e8b949", -s * .1, -s * .46, s * .1, -s * .46, s * .07, -s * .66, -s * .07, -s * .66);
      daire(c, 0, -s * .44, s * .035, "#7a5a1c");
      daire(c, 0, -s * .84, s * .055, "#ffe9a8");
      ip(x, y - s * .84, s * .7, [255, 233, 168]);
      break;
    }
    case "kristal": {   // kristal kule
      [[-.22, .62, "#8f6bff"], [.22, .5, "#c2a8ff"], [0, 1, "#a37fff"]].forEach(([dx, hh, r]) => {
        const w = s * .13, X = x + dx * s, H = s * hh;
        poli(c, r, X - w, y, X - w, y - H * .8, X, y - H, X + w, y - H * .8, X + w, y);
        poli(c, "rgba(255,255,255,.38)", X - w * .25, y - H * .08, X - w * .25, y - H * .8, X, y - H * .94, X + w * .1, y - H * .8, X + w * .1, y - H * .08);
      });
      daire(c, x, y - s * .9, s * .03 * (1 + Math.sin(z * 3)), "#ffffff");
      ip(x, y - s * .55, s * .9, [183, 156, 255]);
      break;
    }
    case "liman": {   // liman feneri (yeşil bantlı)
      const w = s * .14, H = s * .92;
      c.fillStyle = "#f4f1ea"; c.fillRect(x - w, y - H, w * 2, H);
      c.fillStyle = "#2f9a57"; for (let i = 0; i < 3; i++) c.fillRect(x - w, y - H * (.28 + i * .26), w * 2, H * .1);
      c.fillStyle = "#2f3340"; c.fillRect(x - w * 1.45, y - H - s * .04, w * 2.9, s * .05);
      daire(c, x, y - H - s * .13, s * .08, "#a8ffbe");
      poli(c, "#2f3340", x - w * 1.1, y - H - s * .21, x, y - H - s * .32, x + w * 1.1, y - H - s * .21);
      ip(x, y - H - s * .13, s * .8, [120, 255, 150]);
      break;
    }
    case "korsan": {   // uykucu korsan gemisi (kötü değil, yalnız uykucu)
      const sal = Math.sin(z * 1.4) * s * .03;
      poli(c, "#4a2c1e", x - s * .55, y - s * .25 + sal, x + s * .55, y - s * .25 + sal, x + s * .38, y + sal, x - s * .4, y + sal);
      c.fillStyle = "#e8b949"; c.fillRect(x - s * .5, y - s * .21 + sal, s, s * .045);
      cizgi(c, Math.max(1, s * .05), "#3a2a1c", x, y - s * .25 + sal, x, y - s * 1.05 + sal);
      poli(c, "#2b2b36", x + s * .04, y - s * .97 + sal, x + s * .44, y - s * .77 + sal, x + s * .4, y - s * .36 + sal, x + s * .04, y - s * .36 + sal);
      daire(c, x + s * .22, y - s * .64 + sal, s * .07, "#f4f1ea");
      const zz = (z * .7) % 1;
      c.globalAlpha = 1 - zz * .7;
      yaziCiz(c, "z", x - s * .3, y - s * .55 - zz * s * .3 + sal, s * .22, "#fff4de");
      yaziCiz(c, "Z", x - s * .48, y - s * .82 - zz * s * .3 + sal, s * .28, "#fff4de");
      c.globalAlpha = 1;
      break;
    }
    case "kehribar": {   // sis düdüğü evi
      c.fillStyle = "#e9dcc0"; c.fillRect(x - s * .36, y - s * .46, s * .6, s * .46);
      poli(c, "#a0522d", x - s * .44, y - s * .46, x - s * .06, y - s * .78, x + s * .32, y - s * .46);
      c.fillStyle = "#5a4636"; c.fillRect(x - s * .12, y - s * .26, s * .13, s * .26);
      c.fillStyle = "#ffd36e"; c.fillRect(x - s * .3, y - s * .36, s * .1, s * .09);
      poli(c, "#ffbe40", x + s * .22, y - s * .4, x + s * .62, y - s * .54, x + s * .62, y - s * .2, x + s * .22, y - s * .32);
      c.strokeStyle = `rgba(255,190,64,${.45 + .3 * Math.sin(z * 3)})`; c.lineWidth = Math.max(1, s * .04);
      for (let i = 1; i < 3; i++) { c.beginPath(); c.arc(x + s * .62, y - s * .37, s * .1 * i + ((z * .4) % 1) * s * .05, -.8, .8); c.stroke(); }
      ip(x - s * .25, y - s * .32, s * .5, [255, 190, 64]);
      break;
    }
    case "gokkusagi": {   // vitray köşk
      const R = ["#ff6b6b", "#ffd36e", "#7fe0a0", "#7fd4ff", "#b79cff"];
      R.forEach((r, i) => { c.fillStyle = r; c.globalAlpha = .88; c.fillRect(x - s * .4 + i * s * .16, y - s * .56, s * .16, s * .42); });
      c.globalAlpha = 1;
      c.fillStyle = "#f4f1ea"; for (let i = 0; i < 6; i++) c.fillRect(x - s * .42 + i * s * .16, y - s * .6, s * .035, s * .6);
      c.fillStyle = "#e9dcc0"; c.fillRect(x - s * .48, y - s * .06, s * .96, s * .06);
      c.beginPath(); c.moveTo(x - s * .52, y - s * .6); c.quadraticCurveTo(x, y - s * 1.12, x + s * .52, y - s * .6); c.closePath(); c.fillStyle = "#3d7fb8"; c.fill();
      c.lineWidth = Math.max(1, s * .045);
      R.forEach((r, i) => { c.strokeStyle = r; c.beginPath(); c.moveTo(x - s * (.46 - i * .06), y - s * .62); c.quadraticCurveTo(x, y - s * (1.02 - i * .07), x + s * (.46 - i * .06), y - s * .62); c.stroke(); });
      daire(c, x, y - s * .9, s * .05, "#ffd36e");
      ip(x, y - s * .4, s * .7, [255, 220, 150]);
      break;
    }
    case "marti": {   // martı yuvası kayası
      poli(c, "#7d8794", x - s * .5, y, x - s * .42, y - s * .38, x - s * .1, y - s * .6, x + s * .26, y - s * .5, x + s * .5, y);
      poli(c, "rgba(255,255,255,.2)", x - s * .42, y - s * .38, x - s * .1, y - s * .6, x + s * .05, y - s * .55, x - s * .25, y - s * .34);
      elips(c, x, y - s * .6, s * .21, s * .075, "#a0763a");
      const k = Math.sin(z * 2) * .05;
      elips(c, x + s * .02, y - s * .74, s * .14, s * .085, "#f4f1ea");
      daire(c, x + s * .15, y - s * (.82 + k), s * .065, "#f4f1ea");
      poli(c, "#ffbe40", x + s * .2, y - s * (.84 + k), x + s * .29, y - s * (.82 + k), x + s * .2, y - s * (.79 + k));
      poli(c, "#9aa3ae", x - s * .1, y - s * .78, x + s * .08, y - s * .76, x - s * .18, y - s * .68);
      daire(c, x + s * .16, y - s * (.84 + k), s * .014, "#13202e");
      break;
    }
    case "mercan": {   // gelgit havuzu
      elips(c, x, y - s * .08, s * .56, s * .15, "#7d8794");
      elips(c, x, y - s * .1, s * .47, s * .1, "#3fb6c4");
      elips(c, x - s * .1, y - s * .13, s * .2, s * .03, "rgba(255,255,255,.35)");
      c.strokeStyle = "#ff8fa3"; c.lineWidth = Math.max(1, s * .065);
      c.beginPath(); c.moveTo(x - s * .16, y - s * .12); c.lineTo(x - s * .16, y - s * .52); c.moveTo(x - s * .16, y - s * .32); c.lineTo(x - s * .32, y - s * .46);
      c.moveTo(x - s * .16, y - s * .4); c.lineTo(x - s * .02, y - s * .56); c.moveTo(x + s * .05, y - s * .12); c.lineTo(x + s * .05, y - s * .34); c.stroke();
      yildizSekli(c, x + s * .25, y - s * .14, s * .12, s * .05, 5, "#ffbe40", z * .2);
      ip(x, y - s * .22, s * .5, [255, 143, 163]);
      break;
    }
    case "koy": {   // balıkçı kulübesi + ağ
      c.fillStyle = "#8a5a3c"; c.fillRect(x - s * .4, y - s * .42, s * .6, s * .42);
      poli(c, "#5a3517", x - s * .48, y - s * .42, x - s * .1, y - s * .74, x + s * .28, y - s * .42);
      c.fillStyle = "#ffd36e"; c.fillRect(x - s * .27, y - s * .32, s * .12, s * .1);
      c.strokeStyle = "rgba(240,230,210,.85)"; c.lineWidth = Math.max(.6, s * .022);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + s * .26, y - s * .5 + i * s * .12); c.lineTo(x + s * .56, y - s * .46 + i * s * .12); c.stroke(); }
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + s * .28 + i * s * .09, y - s * .52); c.lineTo(x + s * .28 + i * s * .09, y - s * .08); c.stroke(); }
      cizgi(c, Math.max(1, s * .045), "#5a3517", x + s * .25, y, x + s * .25, y - s * .56);
      cizgi(c, Math.max(1, s * .045), "#5a3517", x + s * .57, y, x + s * .57, y - s * .52);
      ip(x - s * .21, y - s * .27, s * .4, [255, 211, 110]);
      break;
    }
    case "buzul": {   // kardan fener
      const w0 = s * .18, w1 = s * .11, H = s * .95;
      poli(c, "#eaf6ff", x - w0, y, x - w1, y - H, x + w1, y - H, x + w0, y);
      c.fillStyle = "#9fd0ee"; [.3, .62].forEach(a => { const wa = w0 + (w1 - w0) * a; c.fillRect(x - wa, y - H * a - s * .04, wa * 2, s * .08); });
      c.fillStyle = "#2f3340"; c.fillRect(x - w1 * 1.4, y - H - s * .03, w1 * 2.8, s * .04);
      daire(c, x, y - H - s * .1, s * .08, "#dff4ff");
      poli(c, "#ffffff", x - w1 * 1.6, y - H - s * .16, x, y - H - s * .34, x + w1 * 1.6, y - H - s * .16);
      elips(c, x, y, s * .36, s * .06, "#ffffff");
      ip(x, y - H - s * .1, s * .85, [210, 240, 255]);
      break;
    }
    case "yildiz": {   // küçük gözlemevi
      c.fillStyle = "#d9d2c3"; c.fillRect(x - s * .32, y - s * .36, s * .64, s * .36);
      c.beginPath(); c.arc(x, y - s * .36, s * .32, Math.PI, 0); c.fillStyle = "#b8c4d6"; c.fill();
      c.save(); c.translate(x, y - s * .46); c.rotate(-.6 + Math.sin(z * .4) * .15); c.fillStyle = "#3a4f6e"; c.fillRect(-s * .045, -s * .46, s * .09, s * .42); c.restore();
      c.fillStyle = "#5a4636"; c.fillRect(x - s * .07, y - s * .2, s * .14, s * .2);
      [[-.42, -.95], [.38, -1.02], [.12, -1.18]].forEach(([dx, dy], i) => yildizSekli(c, x + dx * s, y + dy * s, s * .06 * (1 + .4 * Math.sin(z * 3 + i)), s * .025, 4, "#ffe08a"));
      ip(x, y - s * .5, s * .5, [255, 224, 138]);
      break;
    }
    case "firtina": {   // rüzgâr kulesi (dönen kaplar + rüzgâr çorabı)
      const H = s * .95;
      cizgi(c, Math.max(1.2, s * .07), "#6f7a85", x, y, x, y - H);
      cizgi(c, Math.max(1, s * .04), "#6f7a85", x - s * .2, y, x, y - H * .6, x + s * .2, y);
      for (let i = 0; i < 3; i++) { const b = z * 6 + i * 2.094, ex = x + Math.cos(b) * s * .2, ey = y - H + Math.sin(b) * s * .06; cizgi(c, Math.max(.8, s * .025), "#9aa3ae", x, y - H, ex, ey); daire(c, ex, ey, s * .05, "#9fd6c8"); }
      const dal = Math.sin(z * 4) * s * .04;
      poli(c, "#ff8a3d", x, y - H * .76, x + s * .46, y - H * .72 + dal, x + s * .46, y - H * .64 + dal, x, y - H * .6);
      c.fillStyle = "#ffffff"; c.fillRect(x + s * .15, y - H * .745, s * .08, H * .13);
      daire(c, x, y - H - s * .02, s * .045, "#ff5a5a");
      ip(x, y - H, s * .45, [255, 90, 90]);
      break;
    }
    default: {   // yesil: yeşil fener (hikâyenin sonu)
      const w0 = s * .18, w1 = s * .11, H = s * 1.02;
      poli(c, "#f4f1ea", x - w0, y, x - w1, y - H, x + w1, y - H, x + w0, y);
      c.fillStyle = "#2f9a57"; [.22, .5, .78].forEach(a => { const wa = w0 + (w1 - w0) * a; c.fillRect(x - wa, y - H * a - s * .045, wa * 2, s * .09); });
      c.fillStyle = "#2f3340"; c.fillRect(x - w1 * 1.5, y - H - s * .03, w1 * 3, s * .04);
      daire(c, x, y - H - s * .1, s * .085, "#78ff96");
      poli(c, "#2f9a57", x - w1 * 1.3, y - H - s * .18, x, y - H - s * .32, x + w1 * 1.3, y - H - s * .18);
      ip(x, y - H - s * .1, s * 1.05, [120, 255, 150]);
    }
  }
  c.restore();
  for (let i = 1; i < kat; i++) daire(c, x + (i - kat / 2) * s * .14, y + s * .07, s * .04, "#ffd36e");
}

// ---------- deniz hazineleri (Albüm D, 24; (x, y) orta, s kutu boyu) ----------
function hazineCiz(c, n, x, y, s) {
  const r = s / 2, lw = Math.max(1, r * .07);
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = lw;
  switch (n) {
    case 1: {   // tarak kabuğu
      c.fillStyle = "#ffb38a"; c.beginPath(); c.moveTo(x, y + r * .5); c.lineTo(x - r * .78, y - r * .08); c.quadraticCurveTo(x, y - r * 1.05, x + r * .78, y - r * .08); c.closePath(); c.fill();
      c.strokeStyle = "#e07a52"; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x, y + r * .48); c.lineTo(x + i * r * .3, y - r * .6 + Math.abs(i) * r * .14); c.stroke(); }
      poli(c, "#f29a6e", x - r * .26, y + r * .48, x + r * .26, y + r * .48, x + r * .16, y + r * .72, x - r * .16, y + r * .72);
      break;
    }
    case 2: {   // salyangoz kabuğu
      c.fillStyle = "#ead2a6"; c.beginPath(); c.ellipse(x, y, r * .66, r * .6, 0, 0, 6.283); c.fill();
      c.strokeStyle = "#a0763a"; c.lineWidth = lw * 1.2; c.beginPath();
      for (let a = 0; a <= 12.6; a += .25) { const rr = r * .052 * a, px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .92; a === 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
      c.stroke();
      break;
    }
    case 3: yildizSekli(c, x, y + r * .05, r * .82, r * .34, 5, "#ff9a4d"); [0, 1, 2, 3, 4].forEach(i => { const a = -Math.PI / 2 + i * 1.2566; daire(c, x + Math.cos(a) * r * .38, y + r * .05 + Math.sin(a) * r * .38, r * .06, "#ffd1a6"); }); break;
    case 4: {   // denizkestanesi kabuğu
      c.fillStyle = "#9b6fc4"; c.beginPath(); c.ellipse(x, y + r * .15, r * .72, r * .52, 0, Math.PI, 0); c.closePath(); c.fill();
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const a = Math.PI + (i + .5) / 5 * Math.PI, rr = r * (.2 + j * .2); daire(c, x + Math.cos(a) * rr * 1.3, y + r * .15 + Math.sin(a) * rr, r * .05, "#e4cdf5"); }
      break;
    }
    case 5: {   // mercan dalı
      c.strokeStyle = "#ff5f7a"; c.lineWidth = r * .16;
      c.beginPath(); c.moveTo(x, y + r * .8); c.lineTo(x, y - r * .1); c.lineTo(x - r * .4, y - r * .55); c.moveTo(x, y + r * .2); c.lineTo(x + r * .45, y - r * .3); c.lineTo(x + r * .5, y - r * .75);
      c.moveTo(x, y - r * .1); c.lineTo(x + r * .05, y - r * .8); c.moveTo(x - r * .2, y - r * .3); c.lineTo(x - r * .62, y - r * .15); c.stroke();
      break;
    }
    case 6: {   // inci (açık istiridye)
      elips(c, x, y + r * .3, r * .8, r * .38, "#8d929c");
      elips(c, x, y + r * .26, r * .66, r * .28, "#e8e2ef");
      c.fillStyle = "#8d929c"; c.beginPath(); c.ellipse(x, y - r * .22, r * .78, r * .4, 0, Math.PI, 0); c.fill();
      daire(c, x, y + r * .18, r * .26, "#fffaf0"); daire(c, x - r * .08, y + r * .1, r * .08, "#ffffff");
      break;
    }
    case 7: case 8: case 9: {   // deniz camları
      const renk = n === 7 ? "rgba(95,207,138,.92)" : n === 8 ? "rgba(111,184,255,.92)" : "rgba(255,179,71,.92)";
      c.fillStyle = renk; c.beginPath(); c.moveTo(x - r * .6, y - r * .2); c.quadraticCurveTo(x - r * .4, y - r * .7, x + r * .15, y - r * .55);
      c.quadraticCurveTo(x + r * .75, y - r * .4, x + r * .6, y + r * .2); c.quadraticCurveTo(x + r * .4, y + r * .65, x - r * .2, y + r * .55); c.quadraticCurveTo(x - r * .75, y + r * .35, x - r * .6, y - r * .2); c.fill();
      elips(c, x - r * .18, y - r * .25, r * .2, r * .08, "rgba(255,255,255,.55)");
      break;
    }
    case 10: {   // pusula
      daire(c, x, y, r * .78, "#c9973e"); daire(c, x, y, r * .62, "#fff8e6");
      poli(c, "#d1403a", x, y - r * .55, x + r * .12, y, x - r * .12, y);
      poli(c, "#3a4f6e", x, y + r * .55, x + r * .12, y, x - r * .12, y);
      daire(c, x, y, r * .07, "#7a5a1c");
      break;
    }
    case 11: {   // dürbün
      c.save(); c.translate(x, y); c.rotate(-.5);
      c.fillStyle = "#c9973e"; c.fillRect(-r * .8, -r * .14, r * .5, r * .28);
      c.fillStyle = "#8a5a3c"; c.fillRect(-r * .32, -r * .18, r * .55, r * .36);
      c.fillStyle = "#c9973e"; c.fillRect(r * .2, -r * .24, r * .55, r * .48);
      daire(c, r * .76, 0, r * .2, "#7fd4ff");
      c.restore();
      break;
    }
    case 12: {   // sekstant
      c.strokeStyle = "#c9973e"; c.lineWidth = r * .12;
      c.beginPath(); c.arc(x, y - r * .6, r * 1.1, Math.PI * .36, Math.PI * .64); c.stroke();
      cizgi(c, r * .1, "#c9973e", x, y - r * .7, x - r * .38, y + r * .42); cizgi(c, r * .1, "#c9973e", x, y - r * .7, x + r * .38, y + r * .42);
      cizgi(c, r * .08, "#8a5a3c", x, y - r * .7, x + r * .12, y + r * .45);
      c.fillStyle = "#7fd4ff"; c.fillRect(x - r * .1, y - r * .45, r * .2, r * .16);
      break;
    }
    case 13: {   // kum saati
      c.fillStyle = "#8a5a3c"; c.fillRect(x - r * .52, y - r * .82, r * 1.04, r * .14); c.fillRect(x - r * .52, y + r * .68, r * 1.04, r * .14);
      poli(c, "rgba(220,240,255,.85)", x - r * .4, y - r * .68, x + r * .4, y - r * .68, x + r * .06, y, x + r * .4, y + r * .68, x - r * .4, y + r * .68, x - r * .06, y);
      poli(c, "#ffbe40", x - r * .22, y - r * .4, x + r * .22, y - r * .4, x, y - r * .08);
      poli(c, "#ffbe40", x - r * .34, y + r * .66, x + r * .34, y + r * .66, x, y + r * .3);
      break;
    }
    case 14: {   // gemi çanı
      cizgi(c, r * .1, "#5a3517", x - r * .55, y - r * .72, x + r * .55, y - r * .72);
      c.fillStyle = "#e0a93a"; c.beginPath(); c.moveTo(x - r * .2, y - r * .62); c.quadraticCurveTo(x - r * .3, y - r * .1, x - r * .6, y + r * .45); c.lineTo(x + r * .6, y + r * .45);
      c.quadraticCurveTo(x + r * .3, y - r * .1, x + r * .2, y - r * .62); c.closePath(); c.fill();
      c.fillStyle = "#b37e22"; c.fillRect(x - r * .62, y + r * .38, r * 1.24, r * .1);
      daire(c, x, y + r * .6, r * .12, "#7a5a1c");
      break;
    }
    case 15: {   // denizci düğümü (sekiz düğümü)
      c.strokeStyle = "#d9b98a"; c.lineWidth = r * .2;
      c.beginPath(); c.ellipse(x, y - r * .3, r * .38, r * .32, 0, 0, 6.283); c.stroke();
      c.beginPath(); c.ellipse(x, y + r * .32, r * .38, r * .32, 0, 0, 6.283); c.stroke();
      c.strokeStyle = "#b08a55"; c.lineWidth = r * .07; c.beginPath(); c.moveTo(x - r * .3, y - r * .05); c.lineTo(x + r * .3, y + r * .08); c.stroke();
      break;
    }
    case 16: {   // Mors anahtarı
      c.fillStyle = "#8a5a3c"; c.fillRect(x - r * .8, y + r * .25, r * 1.6, r * .3);
      cizgi(c, r * .1, "#c9973e", x - r * .55, y + r * .2, x + r * .45, y - r * .05);
      daire(c, x + r * .5, y - r * .12, r * .2, "#2f3340");
      daire(c, x - r * .55, y + r * .18, r * .1, "#c9973e");
      break;
    }
    case 17: {   // dalgıç kaskı
      daire(c, x, y - r * .05, r * .7, "#c87533"); c.fillStyle = "#a35a24"; c.fillRect(x - r * .62, y + r * .45, r * 1.24, r * .3);
      daire(c, x, y - r * .05, r * .34, "#3a4f6e"); daire(c, x, y - r * .05, r * .26, "#7fd4ff");
      [[-.5, -.4], [.5, -.4], [-.55, .25], [.55, .25]].forEach(([dx, dy]) => daire(c, x + dx * r, y + dy * r, r * .07, "#ffd36e"));
      elips(c, x - r * .08, y - r * .14, r * .1, r * .05, "rgba(255,255,255,.6)");
      break;
    }
    case 18: {   // fener minyatürü
      poli(c, "#f6f1e7", x - r * .3, y + r * .7, x - r * .16, y - r * .4, x + r * .16, y - r * .4, x + r * .3, y + r * .7);
      c.fillStyle = "#d1403a"; c.fillRect(x - r * .24, y + r * .1, r * .48, r * .16); c.fillRect(x - r * .2, y - r * .2, r * .4, r * .14);
      c.fillStyle = "#ffe9a8"; c.fillRect(x - r * .14, y - r * .6, r * .28, r * .2);
      poli(c, "#d1403a", x - r * .22, y - r * .6, x, y - r * .82, x + r * .22, y - r * .6);
      c.fillStyle = "#8a5a3c"; c.fillRect(x - r * .5, y + r * .7, r, r * .12);
      break;
    }
    case 19: {   // şişede gemi
      c.fillStyle = "rgba(200,235,255,.4)"; c.strokeStyle = "rgba(230,250,255,.9)"; c.lineWidth = lw;
      yuvarlakYol(c, x - r * .75, y - r * .35, r * 1.25, r * .75, r * .3); c.fill(); c.stroke();
      c.fillStyle = "rgba(200,235,255,.4)"; c.fillRect(x + r * .5, y - r * .14, r * .25, r * .3); c.strokeRect(x + r * .5, y - r * .14, r * .25, r * .3);
      c.fillStyle = "#a0763a"; c.fillRect(x + r * .72, y - r * .12, r * .14, r * .26);
      gemiYan(c, x - r * .12, y + r * .22, r * .5, 1, 0);
      break;
    }
    case 20: {   // çapa
      c.strokeStyle = "#5d6b7a"; c.lineWidth = r * .16;
      c.beginPath(); c.moveTo(x, y - r * .55); c.lineTo(x, y + r * .7); c.stroke();
      c.beginPath(); c.moveTo(x - r * .62, y + r * .2); c.quadraticCurveTo(x - r * .5, y + r * .78, x, y + r * .72); c.quadraticCurveTo(x + r * .5, y + r * .78, x + r * .62, y + r * .2); c.stroke();
      c.beginPath(); c.moveTo(x - r * .35, y - r * .3); c.lineTo(x + r * .35, y - r * .3); c.stroke();
      c.lineWidth = r * .1; c.beginPath(); c.arc(x, y - r * .7, r * .16, 0, 6.283); c.stroke();
      break;
    }
    default: {   // 21–24: harita parçası I–IV (dördü birleşince Yeşil Işık Kayası görünür)
      const q = n - 21, sx = q % 2 ? -1 : 1, sy = q < 2 ? 1 : -1;
      c.save(); c.translate(x, y); c.rotate((q - 1.5) * .08);
      c.fillStyle = "#ecd9a8"; c.beginPath(); c.moveTo(-r * .7, -r * .62); c.lineTo(r * .66, -r * .7); c.lineTo(r * .72, r * .6); c.lineTo(r * .1, r * .66); c.lineTo(-r * .05, r * .5); c.lineTo(-r * .68, r * .66); c.closePath(); c.fill();
      c.strokeStyle = "#b8925a"; c.lineWidth = lw; c.stroke();
      c.strokeStyle = "#c8312c"; c.setLineDash([r * .12, r * .1]); c.lineWidth = lw * 1.2;
      c.beginPath(); c.moveTo(-r * .5 * sx, r * .4 * sy); c.quadraticCurveTo(r * .1, -r * .3 * sy, r * .45 * sx, -r * .35 * sy); c.stroke(); c.setLineDash([]);
      if (q === 3) { cizgi(c, lw * 1.6, "#c8312c", r * .2, -r * .5, r * .5, -r * .2); cizgi(c, lw * 1.6, "#c8312c", r * .5, -r * .5, r * .2, -r * .2); }
      yaziCiz(c, romen(q + 1), -r * .32 * sx, -r * .3 * sy, r * .42, "#7a5a1c");
      c.restore();
    }
  }
  c.restore();
}

// ---------- gemi türleri, yan görünüş (Albüm C; (x, y) su çizgisi ortası) ----------
function gemiTurCiz(c, tur, x, y, s, z) {
  if (tur === "yelkenli") { gemiYan(c, x, y, s, 1, z); return; }
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.translate(x, y + Math.sin((z || 0) * 2.4) * s * .03);
  const govde = (renk, on, arka, dip) => poli(c, renk, -s * arka, -s * .18, s * on, -s * .18, s * (on - .2), s * dip, -s * (arka - .14), s * dip);
  switch (tur) {
    case "balikci":
      govde("#2f6fa8", .6, .55, .1);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .42, -s * .5, s * .34, s * .32);
      c.fillStyle = "#7fd4ff"; c.fillRect(-s * .36, -s * .44, s * .1, s * .1); c.fillRect(-s * .22, -s * .44, s * .1, s * .1);
      cizgi(c, Math.max(1, s * .045), "#5a3517", s * .15, -s * .18, s * .15, -s * .92);
      cizgi(c, Math.max(1, s * .035), "#5a3517", s * .15, -s * .86, s * .56, -s * .3);
      c.strokeStyle = "rgba(240,230,210,.85)"; c.lineWidth = Math.max(.6, s * .02);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * (.2 + i * .1), -s * (.8 - i * .14)); c.lineTo(s * (.24 + i * .1), -s * .18); c.stroke(); }
      poli(c, "#e63946", s * .15, -s * .92, s * .32, -s * .86, s * .15, -s * .8);
      break;
    case "kayik":
      c.fillStyle = "#9a6b42"; c.beginPath(); c.moveTo(-s * .58, -s * .22); c.quadraticCurveTo(0, s * .2, s * .58, -s * .22); c.closePath(); c.fill();
      c.fillStyle = "#6b4a2e"; c.fillRect(-s * .55, -s * .26, s * 1.1, s * .07);
      cizgi(c, Math.max(1, s * .045), "#c9a06a", -s * .2, -s * .24, -s * .62, s * .14);
      cizgi(c, Math.max(1, s * .045), "#c9a06a", s * .2, -s * .24, s * .62, s * .14);
      daire(c, 0, -s * .48, s * .11, "#f1c9a0"); poli(c, "#e63946", -s * .14, -s * .24, s * .14, -s * .24, s * .1, -s * .4, -s * .1, -s * .4);
      c.fillStyle = "#e63946"; c.beginPath(); c.arc(0, -s * .52, s * .11, Math.PI, 0); c.fill();
      break;
    case "vapur":
      govde("#26303d", .74, .7, .12);
      c.fillStyle = "#c8312c"; c.fillRect(-s * .56, s * .02, s * 1.08, s * .07);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .48, -s * .42, s * .72, s * .24);
      c.fillStyle = "#3a6f9e"; for (let i = 0; i < 5; i++) daire(c, -s * .38 + i * s * .13, -s * .3, s * .035, "#3a6f9e");
      c.fillStyle = "#c8312c"; c.fillRect(-s * .06, -s * .76, s * .18, s * .34); c.fillStyle = "#26303d"; c.fillRect(-s * .06, -s * .76, s * .18, s * .08);
      for (let i = 0; i < 3; i++) { const u = ((z || 0) * .5 + i / 3) % 1; daire(c, s * (.03 - u * .3), -s * (.84 + u * .4), s * (.07 + u * .08), `rgba(200,205,215,${.75 * (1 - u)})`); }
      break;
    case "romorkor":
      poli(c, "#c8312c", -s * .5, -s * .18, s * .42, -s * .3, s * .3, s * .1, -s * .38, s * .1);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .3, -s * .52, s * .38, s * .3);
      c.fillStyle = "#7fd4ff"; c.fillRect(-s * .22, -s * .46, s * .22, s * .1);
      c.fillStyle = "#26303d"; c.fillRect(-s * .44, -s * .7, s * .14, s * .5);
      [-.25, .02, .26].forEach(dx => daire(c, s * dx, -s * .1, s * .07, "#1f2228"));
      break;
    case "arastirma":
      govde("#f4f1ea", .72, .66, .1);
      c.fillStyle = "#ff8a3d"; c.fillRect(-s * .6, -s * .1, s * 1.2, s * .06);
      c.fillStyle = "#3a6f9e"; c.fillRect(-s * .46, -s * .46, s * .42, s * .28);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .4, -s * .4, s * .3, s * .08);
      daire(c, -s * .25, -s * .58, s * .1, "#ffffff"); cizgi(c, Math.max(1, s * .03), "#9aa3ae", -s * .25, -s * .5, -s * .25, -s * .46);
      cizgi(c, Math.max(1, s * .05), "#ffbe40", s * .25, -s * .18, s * .25, -s * .7, s * .58, -s * .5);
      cizgi(c, Math.max(.6, s * .02), "#3a3f4a", s * .58, -s * .5, s * .58, -s * .26);
      break;
    case "posta":
      govde("#1f3a68", .7, .64, .1);
      c.fillStyle = "#f4f1ea"; c.fillRect(-s * .4, -s * .46, s * .5, s * .28);
      c.fillStyle = "#ffd36e"; c.fillRect(-s * .6, -s * .18, s * 1.18, s * .04);
      cizgi(c, Math.max(1, s * .04), "#5a3517", s * .25, -s * .18, s * .25, -s * .92);
      poli(c, "#2f7fc4", s * .25, -s * .92, s * .62, -s * .86, s * .62, -s * .62, s * .25, -s * .66);
      c.fillStyle = "#fff8e6"; c.fillRect(s * .33, -s * .84, s * .22, s * .14);
      cizgi(c, Math.max(.6, s * .02), "#c8312c", s * .33, -s * .84, s * .44, -s * .76, s * .55, -s * .84);
      break;
    default: {   // kalyon
      poli(c, "#5a3517", -s * .7, -s * .5, -s * .45, -s * .5, -s * .4, -s * .2, s * .7, -s * .22, s * .5, s * .12, -s * .55, s * .12);
      c.fillStyle = "#e8b949"; c.fillRect(-s * .62, -s * .24, s * 1.25, s * .05);
      [-.3, .08, .42].forEach((dx, i) => {
        cizgi(c, Math.max(1, s * .04), "#3a2a1c", s * dx, -s * .2, s * dx, -s * (1.05 - i * .1));
        const top = -s * (.98 - i * .1);
        poli(c, "#f2e6c9", s * (dx - .14), top + s * .08, s * (dx + .14), top + s * .08, s * (dx + .16), top + s * .36, s * (dx - .16), top + s * .36);
        poli(c, "#f2e6c9", s * (dx - .16), top + s * .42, s * (dx + .16), top + s * .42, s * (dx + .18), top + s * .7, s * (dx - .18), top + s * .7);
        poli(c, "#e63946", s * dx, top - s * .06, s * (dx + .14), top - s * .02, s * dx, top + s * .02);
      });
    }
  }
  c.restore();
}

// ---------- albüm küçük resimleri ----------
function kediCiz(c, w, h, j) {   // j: 0 Fitil (tekir, altın çıngırak) · 1–4 kedi hediyesinin renk çeşidi
  const s = w * .58, x = w / 2 - s * .08, y = h * .88;
  if (j === 3) { c.save(); c.shadowColor = "rgba(255,244,222,.75)"; c.shadowBlur = Math.max(2, w * .05); }   // kömür kedi koyu zeminde seçilsin
  HEDIYE.kedi.ciz(c, x, y, s, 0, () => {}, j === 0 ? .1 : (j - .5) / 4);
  if (j === 3) c.restore();
  if (j === 0) {
    c.strokeStyle = "rgba(140,70,20,.6)"; c.lineWidth = Math.max(1, s * .05); c.lineCap = "round";
    [[-.14, -.42], [0, -.44], [.13, -.4]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + dx * s, y + dy * s); c.lineTo(x + dx * s + s * .04, y + (dy + .16) * s); c.stroke(); });
    daire(c, x - s * .05, y - s * .47, s * .075, "#ffd36e"); daire(c, x - s * .05, y - s * .45, s * .022, "#7a5a1c");
  }
}
function mektupZarfCiz(c, w, h, n) {
  const x = w * .12, y = h * .26, W = w * .76, H = h * .5;
  c.fillStyle = "#f6ecd2"; c.fillRect(x, y, W, H);
  c.strokeStyle = "#c9ab7a"; c.lineWidth = Math.max(1, w * .025);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + W / 2, y + H * .58); c.lineTo(x + W, y); c.moveTo(x, y + H); c.lineTo(x + W * .38, y + H * .45); c.moveTo(x + W, y + H); c.lineTo(x + W * .62, y + H * .45); c.stroke();
  daire(c, x + W / 2, y + H * .58, w * .12, "#c8312c");
  yaziCiz(c, String(n), x + W / 2, y + H * .6, w * .15, "#fff4de");
}
function sayfaCiz(c, w, h, n) {
  c.save(); c.translate(w / 2, h / 2); c.rotate(-.06);
  c.fillStyle = "#efe2c0"; c.fillRect(-w * .32, -h * .4, w * .64, h * .8);
  c.fillStyle = "rgba(160,118,58,.25)"; c.fillRect(-w * .32, -h * .4, w * .06, h * .8);
  c.strokeStyle = "rgba(120,90,50,.45)"; c.lineWidth = Math.max(.8, w * .015);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w * .2, -h * .2 + i * h * .1); c.lineTo(w * .24, -h * .2 + i * h * .1); c.stroke(); }
  yildizSekli(c, w * .14, -h * .29, w * .07, w * .025, 4, "#c8312c");
  yaziCiz(c, String(n), -w * .1, -h * .29, w * .14, "#7a5a1c");
  c.restore();
}
function kartpostalCiz(c, w, h, tema) {
  const T = TEMA[tema], x = w * .08, y = h * .14, W = w * .84, H = h * .72, r = w * .09;
  c.save(); yuvarlakYol(c, x, y, W, H, r); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, T.su[0]); g.addColorStop(1, T.su[1]); c.fillStyle = g; c.fillRect(x, y, W, H);
  c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(x, y + H * .72, W, H * .28);
  daire(c, x + W * .8, y + H * .24, w * .06, T.vurgu);
  anitCiz(c, tema, 1, x + W * .42, y + H * .88, H * .78, 0);
  c.restore();
  c.strokeStyle = "#fff4de"; c.lineWidth = Math.max(1.5, w * .035); yuvarlakYol(c, x, y, W, H, r); c.stroke();
}
function altinCerceve(c, w, h) {
  c.strokeStyle = "#ffd36e"; c.lineWidth = Math.max(1.5, w * .045); c.beginPath(); c.arc(w / 2, h / 2, w * .46, 0, 6.283); c.stroke();
  [[.12, .18], [.86, .22], [.8, .86]].forEach(([u, v]) => yildizSekli(c, w * u, h * v, w * .06, w * .02, 4, "#fff1b0"));
}

// ---------- E "Haftanın Kabukları" (aşama 2): Pzt Midye · Sal Tarak · Çar Salyangoz · Per Deniz kulağı · Cum Denizyıldızı · Cmt İnci istiridyesi · Paz Deniz kestanesi ----------
const KABUK_EMOJI = ["🐚", "🐚", "🐌", "🐚", "⭐", "🦪", "🟣"];
function kabukCiz(c, gun, x, y, s) {   // gun: 0 Pzt … 6 Paz; (x, y) merkez, s boy
  c.save(); c.translate(x, y);
  const r = s / 2;
  if (gun === 0) {          // midye: koyu lacivert uzun kabuk, büyüme çizgileri
    c.rotate(-.5);
    c.fillStyle = "#24314f"; c.beginPath(); c.ellipse(0, 0, r * .95, r * .45, 0, 0, 6.283); c.fill();
    c.fillStyle = "#3d5a8a"; c.beginPath(); c.ellipse(-r * .1, -r * .08, r * .75, r * .28, 0, 0, 6.283); c.fill();
    c.strokeStyle = "rgba(160,190,230,.55)"; c.lineWidth = Math.max(.8, s * .025);
    for (let i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(-r * .55, 0, r * .35 * i, r * .14 * i, 0, -1.2, 1.2); c.stroke(); }
  } else if (gun === 1) {   // tarak: yelpaze, kaburgalar, kulakçıklar
    c.fillStyle = "#f08a5d"; c.beginPath(); c.moveTo(0, r * .7);
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + .84 * i / 12), rr = r * (i % 2 ? .86 : .92); c.lineTo(Math.cos(a) * rr, r * .3 + Math.sin(a) * rr); }
    c.closePath(); c.fill();
    poli(c, "#e0703f", -r * .3, r * .7, r * .3, r * .7, r * .2, r * .48, -r * .2, r * .48);
    c.strokeStyle = "rgba(255,230,200,.7)"; c.lineWidth = Math.max(.8, s * .025);
    for (let i = 1; i < 6; i++) { const a = Math.PI * (1.08 + .84 * i / 6); c.beginPath(); c.moveTo(0, r * .6); c.lineTo(Math.cos(a) * r * .82, r * .3 + Math.sin(a) * r * .82); c.stroke(); }
  } else if (gun === 2) {   // salyangoz: sarmal
    c.fillStyle = "#d9b27c"; c.beginPath(); c.arc(0, 0, r * .8, 0, 6.283); c.fill();
    c.strokeStyle = "#8a5a33"; c.lineWidth = Math.max(1, s * .05); c.lineCap = "round"; c.beginPath();
    for (let t = 0; t < 14; t += .2) { const rr = r * .75 * (1 - t / 15), a = t * 1.1; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.stroke();
    daire(c, -r * .25, -r * .3, r * .12, "rgba(255,245,220,.5)");
  } else if (gun === 3) {   // deniz kulağı: kulak biçimi, sedef iç, delik sırası
    c.rotate(.3);
    c.fillStyle = "#8a6a55"; c.beginPath(); c.ellipse(0, 0, r * .9, r * .62, 0, 0, 6.283); c.fill();
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#9fe3d6"); g.addColorStop(.5, "#c7a6ef"); g.addColorStop(1, "#8fd0ff");
    c.fillStyle = g; c.beginPath(); c.ellipse(r * .08, r * .05, r * .68, r * .42, 0, 0, 6.283); c.fill();
    for (let i = 0; i < 5; i++) daire(c, -r * .62 + i * r * .28, -r * .42 - Math.sin(i * .6) * r * .06, r * .06, "#4a3a30");
  } else if (gun === 4) {   // denizyıldızı: beş kollu, benekli
    c.fillStyle = "#f2803a"; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .4 : r * .95; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; daire(c, Math.cos(a) * r * .5, Math.sin(a) * r * .5, r * .07, "#ffd0a0"); }
    daire(c, 0, 0, r * .12, "#ffd0a0");
  } else if (gun === 5) {   // inci istiridyesi: açık kabuk, beyaz inci
    c.fillStyle = "#7d8a96"; c.beginPath(); c.ellipse(0, r * .25, r * .9, r * .45, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#e9e1f0"; c.beginPath(); c.ellipse(0, r * .25, r * .75, r * .32, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#6b7884"; c.beginPath(); c.ellipse(0, r * .1, r * .85, r * .55, 0, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    daire(c, 0, r * .3, r * .22, "#fbfbff"); daire(c, -r * .07, r * .23, r * .07, "#ffffff"); daire(c, r * .05, r * .36, r * .1, "rgba(200,190,230,.5)");
  } else {                  // deniz kestanesi: mor top, dikenler
    c.strokeStyle = "#5b2a7a"; c.lineWidth = Math.max(1, s * .035); c.lineCap = "round";
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); c.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.stroke(); }
    daire(c, 0, 0, r * .55, "#7b3fa0"); daire(c, -r * .15, -r * .18, r * .16, "rgba(255,255,255,.25)");
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; daire(c, Math.cos(a) * r * .3, Math.sin(a) * r * .3, r * .05, "#c79be0"); }
  }
  c.restore();
}

// ---------- süsler (aşama 2, § 2.E): yıldızla açılır; yalnız ÇİZİMİ değiştirir, oyun bilgisi taşıyan renge dokunmaz ----------
// Aynı yuvadaki süsler birbirinin yerini alır (fener boyası, Fitil'in giysisi, harita süsü, ada süsü, gece göğü).
const SUS_YUVA = ["fener", "fitil", "harita", "ada", "gok"];
const SUS_LISTE = [["kubbeYesil", "fener", 20, "🟢"], ["seritMavi", "fener", 30, "🔵"], ["aynaOyma", "harita", 45, "🪞"], ["cerceveHalat", "harita", 60, "🪢"],
  ["fular", "fitil", 80, "🧣"], ["kaptanSapka", "fitil", 100, "🧢"], ["zerreYildiz", "harita", 120, "✨"], ["iskeleFener", "ada", 150, "🏮"],
  ["marti", "ada", 180, "🕊️"], ["kayanYildiz", "gok", 220, "🌠"], ["kuzeyIsigi", "gok", 260, "🌌"], ["cicekYol", "ada", 300, "🌼"]];
// dükkândaki küçük önizleme (44 px): süsün oyunda nasıl göründüğü
function susOnizleme(c, id, w, h) {
  const gece = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#0b1530"); g.addColorStop(1, "#24366a"); c.fillStyle = g; yuvarlakYol(c, 0, 0, w, h, w * .2); c.fill(); };
  const fenerMini = (kubbe, serit) => {
    const fx = w / 2, fy = h * .95, fh = h * .62, alt = fh * .2, ust = fh * .12;   // süs önizlemesi: kubbe ve şeritler okunacak kadar büyük
    poli(c, "#f6f1e7", fx - alt, fy, fx - ust, fy - fh, fx + ust, fy - fh, fx + alt, fy);
    c.fillStyle = serit;
    for (let i = 0; i < 3; i++) { const a = .16 + i * .27, b = a + .12, wa = alt + (ust - alt) * a, wb = alt + (ust - alt) * b; poli(c, serit, fx - wa, fy - fh * a, fx - wb, fy - fh * b, fx + wb, fy - fh * b, fx + wa, fy - fh * a); }
    c.fillStyle = "#2f3340"; c.fillRect(fx - ust * 1.5, fy - fh - fh * .03, ust * 3, fh * .04);
    c.fillStyle = "#ffe9a8"; c.fillRect(fx - ust, fy - fh - fh * .14, ust * 2, fh * .11);
    c.fillStyle = kubbe; c.beginPath(); c.ellipse(fx, fy - fh - fh * .14, ust * 1.7, fh * .2, 0, Math.PI, 0); c.fill();
    c.fillStyle = "#ffd36e"; c.beginPath(); c.arc(fx, fy - fh - fh * .36, Math.max(1.2, fh * .035), 0, 6.283); c.fill();
  };
  switch (id) {
    case "kubbeYesil": fenerMini("#3d8b5a", "#d1403a"); break;
    case "seritMavi": fenerMini("#d1403a", "#2a6fdb"); break;
    case "aynaOyma": {
      const x = w / 2, y = h / 2, s = w * 1.05;
      daire(c, x, y, s * .37, "#7b5434"); daire(c, x, y, s * .3, "#9a6b42");
      for (let k = 0; k < 8; k++) { const a = k * .7854 + .3927; daire(c, x + Math.cos(a) * s * .335, y + Math.sin(a) * s * .335, s * .03, "#5a3920"); }
      c.save(); c.lineWidth = Math.max(1.2, s * .035); c.setLineDash([s * .05, s * .04]); c.strokeStyle = "#d2a565"; c.beginPath(); c.arc(x, y, s * .285, 0, 6.283); c.stroke(); c.restore();
      c.save(); c.translate(x, y); c.rotate(-.785); c.fillStyle = "#2b3440"; c.fillRect(-s * .4, -s * .06, s * .8, s * .12); c.fillStyle = "#cfe3f2"; c.fillRect(-s * .38, -s * .04, s * .76, s * .08); c.restore();
      break;
    }
    case "cerceveHalat": c.fillStyle = "#2c6f97"; yuvarlakYol(c, w * .14, h * .14, w * .72, h * .72, w * .14); c.fill(); halatCerceve(c, w * .12, h * .12, w * .76, h * .76, w * .16); break;
    case "fular": case "kaptanSapka": fitilCiz(c, w * .48, h * .95, w * .78, 0, { fular: id === "fular", sapka: id === "kaptanSapka" }); break;
    case "zerreYildiz": {
      c.fillStyle = "#123a5c"; yuvarlakYol(c, 0, 0, w, h, w * .2); c.fill();
      c.strokeStyle = "rgba(255,248,220,.75)"; c.lineWidth = w * .1; c.beginPath(); c.moveTo(w * .1, h * .85); c.lineTo(w * .9, h * .15); c.stroke();
      [.25, .5, .75].forEach((u, i) => zerreYildizCiz(c, w * (.1 + .8 * u), h * (.85 - .7 * u), w * .12, i * .5, "#fffbe8"));
      break;
    }
    case "iskeleFener": {
      c.fillStyle = "#1e4f78"; yuvarlakYol(c, 0, 0, w, h, w * .2); c.fill();
      c.fillStyle = "#9a6b42"; c.fillRect(0, h * .72, w, h * .08);
      for (let i = 0; i < 3; i++) { const x = w * (.2 + i * .3); cizgi(c, 1.5, "#4a3424", x, h * .72, x, h * .4); c.fillStyle = "#ffd678"; c.fillRect(x - w * .06, h * .3, w * .12, h * .1); daire(c, x, h * .35, w * .14, "rgba(255,210,120,.3)"); }
      break;
    }
    case "marti": c.fillStyle = "#8fd0f0"; yuvarlakYol(c, 0, 0, w, h, w * .2); c.fill(); martiCiz(c, w * .42, h * .82, w * .9, 0, 1); break;
    case "kayanYildiz": gece(0, h); YILDIZ.slice(0, 10).forEach(s => daire(c, s.x * w, s.y * h * 1.4, .9, "rgba(255,252,235,.8)")); kayanYildizCiz(c, 0, 0, w * 1.4, h * 1.6, 26 * 3 + .45, 1); break;
    case "kuzeyIsigi": gece(0, h); kuzeyIsigiCiz(c, 0, 0, w, h * 1.2, 0, 1); break;
    case "cicekYol": {
      c.fillStyle = "#5aa84a"; yuvarlakYol(c, 0, 0, w, h, w * .2); c.fill();
      c.strokeStyle = "#ead3a2"; c.lineWidth = w * .16; c.lineCap = "round"; c.beginPath(); c.moveTo(w * .15, h * .2); c.quadraticCurveTo(w * .8, h * .4, w * .35, h * .85); c.stroke();
      [[.2, .45], [.62, .2], [.78, .62], [.18, .78], [.6, .88]].forEach(([u, v], i) => { for (let k = 0; k < 5; k++) { const a = k * 1.2566; daire(c, w * u + Math.cos(a) * w * .05, h * v + Math.sin(a) * w * .05, w * .04, ["#ff6f91", "#ffd166", "#c77dff"][i % 3]); } daire(c, w * u, h * v, w * .035, "#ffe066"); });
      break;
    }
  }
}

// ---------- albüm setleri (§ 1.C.1; aşama 1'de 80 öğe — E "Haftanın Kabukları" günlük bulmacayla aşama 2'de) ----------
const ALBUM_SETLER = [
  { id: "ada", ad: "ck.setA", simge: "🏝️", odul: { tur: "altinLamba", miktar: 1 },
    ogeler: HEDIYE_SIRA.map(tur => ({ id: "a-" + tur, ad: "o." + tur, emoji: HEDIYE[tur].e,
      ciz: (c, w, h) => { const d = HEDIYE[tur], s = w * (d.b ? .62 : .56); d.ciz(c, w / 2 - (tur === "kedi" ? s * .1 : 0), h * .86, s, 0, () => {}, .2); } })) },
  { id: "kedi", ad: "ck.setB", simge: "🐈", odul: { tur: "yavru", miktar: 1 },
    ogeler: CEKIM_KEDI.map((k, j) => ({ id: "k-" + k, ad: "kedi." + k, emoji: "🐈", ciz: (c, w, h) => kediCiz(c, w, h, j) })) },
  { id: "gemi", ad: "ck.setC", simge: "⛵", odul: { tur: "flama", miktar: 1 },
    ogeler: CEKIM_GEMI.map(g => ({ id: "g-" + g, ad: "gt." + g, emoji: "🚢", ciz: (c, w, h) => gemiTurCiz(c, g, w / 2, h * .74, w * .6, 0) })) },
  { id: "hazine", ad: "ck.setD", simge: "💎", odul: { tur: "hazineHaritasi", miktar: 1 },
    ogeler: HAZINE_SIMGE.map((e, i) => ({ id: "hz" + (i + 1), ad: "hz." + (i + 1), emoji: e, altin: ALTIN_HAZINE.includes(i + 1),
      ciz: (c, w, h, o) => { hazineCiz(c, i + 1, w / 2, h / 2, w * .76); if (o.altin) altinCerceve(c, w, h); } })) },
  { id: "kabuk", ad: "ck.setE", simge: "🐚", odul: { tur: "inci", miktar: 1 },   // aşama 2: hafta gününün günlük bulmacası (gunluk.js)
    ogeler: KABUK_EMOJI.map((e, i) => ({ id: "e" + (i + 1), ad: "kb." + (i + 1), emoji: e, ciz: (c, w, h) => kabukCiz(c, i, w / 2, h * .54, w * .74) })) },
  { id: "hikaye", ad: "ck.setF", simge: "✉️", odul: { tur: "final", miktar: 1 },
    ogeler: [...MEKTUP_BOLUM.map((b, i) => ({ id: "m" + (i + 1), ad: "m." + (i + 1) + ".baslik", emoji: "✉️", ciz: (c, w, h) => mektupZarfCiz(c, w, h, i + 1) })),
      ...Array.from({ length: 10 }, (_, i) => ({ id: "sd" + (i + 1), ad: "sd." + (i + 1) + ".baslik", emoji: "📜", ciz: (c, w, h) => sayfaCiz(c, w, h, i + 1) }))] },
  { id: "kart", ad: "ck.setG", simge: "🖼️", odul: { tur: "altinKapak", miktar: 1 },
    ogeler: CEKIM_TEMA.map(tm => ({ id: "fk-" + tm, ad: "fk." + tm + ".baslik", emoji: TEMA[tm].e, ciz: (c, w, h) => kartpostalCiz(c, w, h, tm) })) },
];

// ---------- rozetler (§ 1.D; aşama 1'de verisi olan 15 rozet — seri, günlük, bilgi kartı, Mors ve Fitil rozetleri o özelliklerle gelir) ----------
function enIyiBolgeUc() {   // bir bölgede en çok ★★★ (biten bölgeler ve içinde bulunulan bölge)
  const son = Math.floor((kayit.seviye - 1) / 20); let en = 0;
  for (let b = 0; b <= son && en < 20; b++) { let n = 0; for (let no = b * 20 + 1; no <= b * 20 + 20; no++) if (Number(kayit.yildiz[no]) === 3) n++; en = Math.max(en, n); }
  return en;
}
function kendiIsigimSay(d) {   // son biten bölümün bölgesinde, izleme başından ve son ipucundan sonra üst üste biten bölüm sayısı
  const s = d.sayac, bas = s.fIz || 0, biten = d.seviye - 1;
  if (!bas || biten < 1) return 0;
  const r0 = Math.floor((biten - 1) / 20) * 20 + 1;
  return Math.max(0, Math.min(20, biten - Math.max(s.fIpucuSon || 0, r0 - 1, bas - 1)));
}
const karanlikSeri = d => Math.max(0, (d.sayac.fKaranlikSay || 0) - (d.sayac.fKaranlikKirik || 0));
const ROZET_LISTE = (() => {
  const r = (id, simge, o) => Object.assign({ id, simge, ad: "rz." + id + ".ad", aciklama: "rz." + id + ".kosul" }, o);
  const es = (n, h) => [Math.min(h, Math.max(0, n)), h];
  return [
    r("ilkIsik", "💡", { kosul: d => d.seviye > 1, ilerleme: d => es(d.seviye - 1, 1) }),
    r("geceNobet", "🌙", { kosul: d => d.seviye > 11, ilerleme: d => es(d.seviye - 1, 11) }),
    r("bolgeKasif", "🧭", { kosul: d => d.seviye > 20, ilerleme: d => es(d.seviye - 1, 20) }),
    r("takimada", "🏝️", { kosul: d => d.seviye > 200, ilerleme: d => es(Math.floor((d.seviye - 1) / 20), 10) }),
    r("yuzlerceGemi", "⛵", { kosul: () => kayit.gemi >= 500, ilerleme: () => es(kayit.gemi, 500) }),
    r("binIsik", "🌟", { kosul: d => d.seviye > 1000, ilerleme: d => es(d.seviye - 1, 1000) }),
    r("ilkYakista", "🔥", { sayac: "fIlkYak", hedef: 10 }),
    r("tamIsik", "☀️", { kosul: () => enIyiBolgeUc() >= 20, ilerleme: () => es(enIyiBolgeUc(), 20) }),
    r("firtinaUstasi", "⚡", { kosul: d => Math.floor((d.seviye - 1) / 50) >= 5, ilerleme: d => es(Math.floor((d.seviye - 1) / 50), 5) }),
    r("kendiIsigim", "🕯️", { kosul: d => kendiIsigimSay(d) >= 20, ilerleme: d => es(kendiIsigimSay(d), 20) }),
    r("sabirliFenerci", "🐢", { sayac: "fIpsiz", hedef: 100 }),
    r("zihindeFener", "🧠", { kosul: d => karanlikSeri(d) >= 3, ilerleme: d => es(karanlikSeri(d), 3) }),
    r("adiVar", "✏️", { kosul: () => !!kayit.adaAd, ilerleme: () => es(kayit.adaAd ? 1 : 0, 1) }),
    r("mektupAvcisi", "✉️", { kosul: () => kayit.mektup.length >= 8, ilerleme: () => es(kayit.mektup.length, 8) }),
    r("koleksiyoncu", "📔", { kosul: d => d.set >= 1, ilerleme: d => es(d.set, 1) }),
    // aşama 2: fener nöbeti (günlük seri, dinlenme günlü; gunluk.js sayaçları) ve günlük bulmaca rozetleri
    r("ucGun", "🔆", { kosul: d => (d.sayac.fgEnUzun || 0) >= 3, ilerleme: d => es(d.sayac.fgEnUzun || 0, 3) }),
    r("birHafta", "📅", { kosul: d => (d.sayac.fgEnUzun || 0) >= 7, ilerleme: d => es(d.sayac.fgEnUzun || 0, 7) }),
    r("birAy", "🌕", { kosul: d => (d.sayac.fgEnUzun || 0) >= 30, ilerleme: d => es(d.sayac.fgEnUzun || 0, 30) }),
    r("haftaninIncisi", "🦪", { sayac: "fgTamHafta", hedef: 1 }),
    r("cumartesiKaptani", "⚓", { sayac: "fgCmtIlk", hedef: 1 }),
  ];
})();

// ---------- ada: anıtlar ve set ödüllerinin görünümü (ada.js adaCiz → adaEkCiz) ----------
const ANIT_U = [.5, -.76, .2, .78, -.1, .35, -.92, .63];   // arka sırada anıt yerleri (en yenisi önde), fener çevresi boş
let adaEkOnbellek = null, adaEkZaman = 0;
function cekimAdaEk(taze) {
  const simdi = performance.now();
  if (!taze && adaEkOnbellek && adaEkOnbellek.seviye === kayit.seviye && simdi - adaEkZaman < 1500) return adaEkOnbellek;
  adaEkZaman = simdi;
  const kb = bitenBolge(), sayi = {}, sira = [];
  for (let b = 0; b < kb; b++) { const tm = bolgeTemasi(b); sayi[tm] = (sayi[tm] || 0) + 1; }
  for (let b = kb - 1; b >= 0 && sira.length < ANIT_U.length; b--) { const tm = bolgeTemasi(b); if (!sira.includes(tm)) sira.push(tm); }
  let setler = [];
  try { setler = Cekicilik.album().setler.filter(s => s.tamam).map(s => s.id); } catch (e) { setler = []; }
  const final = setler.includes("hikaye");
  adaEkOnbellek = { seviye: kayit.seviye, anitlar: sira.map(tm => ({ tema: tm, kat: Math.min(5, sayi[tm] + (tm === "yesil" && final ? 1 : 0)) })),
    altinLamba: setler.includes("ada"), yavru: setler.includes("kedi"), flama: setler.includes("gemi"), final };
  return adaEkOnbellek;
}
function adaEkCiz(c, g, ek, z, ip, katman) {
  if (!ek) return;
  if (katman === "arka") {
    const l = ek.anitlar || [];
    for (let j = Math.min(l.length, ANIT_U.length) - 1; j >= 0; j--) {
      const a = l[j], u = ANIT_U[j], x = g.cx + u * g.rx, y = adaYuzey(g, u) + g.U * .45, s = g.U * 2;
      const buyu = a.buyu == null ? 1 : a.buyu;
      if (buyu > 0) {
        c.save();
        if (buyu < 1) { c.translate(x, y); c.scale(1, buyu); c.translate(-x, -y); }
        anitCiz(c, a.tema, a.kat, x, y, s, z, buyu < 1 ? null : ip);
        c.restore();
      }
      if (a.parla != null && a.parla > 1) {   // bölge sonu sahnesi: yeni anıtın çevresinde pırıltı
        for (let i = 0; i < 6; i++) { const b = i * 1.047 + a.parla * .8, rr = s * (.75 + .15 * Math.sin(a.parla * 3 + i)); yildizSekli(c, x + Math.cos(b) * rr, y - s * .55 + Math.sin(b) * rr * .7, s * .12 * (.6 + .4 * Math.sin(a.parla * 5 + i)), s * .04, 4, "rgba(255,241,176,.9)"); }
      }
    }
    if (ek.yavru) {   // benekli yavru (Kediler seti ödülü): fenerin dibinde
      const u = FENER_U - .16, x = g.cx + u * g.rx, y = g.y0 - (g.y0 - adaYuzey(g, u)) * .25, s = g.U * .72;
      HEDIYE.kedi.ciz(c, x, y, s, z, () => {}, .9);
      [[-.1, -.3], [.08, -.2], [-.04, -.64]].forEach(([dx, dy]) => daire(c, x + dx * s, y + dy * s, s * .075, "#8a5a3c"));
    }
    return;
  }
  const isk = adaIskele(g);
  if (ek.flama) {   // işaret flamaları (Gemiler seti ödülü): iskelede
    const x0 = g.cx + g.rx * .84, x1 = isk.x + g.H * .05, yt = g.y0 - 4, ph = g.H * .2;
    cizgi(c, Math.max(1, g.H * .012), "#5a3517", x0, yt, x0, yt - ph); cizgi(c, Math.max(1, g.H * .012), "#5a3517", x1, yt, x1, yt - ph);
    c.strokeStyle = "rgba(255,244,222,.65)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, yt - ph); c.quadraticCurveTo((x0 + x1) / 2, yt - ph * .7, x1, yt - ph); c.stroke();
    const R = ["#e63946", "#ffd36e", "#2f6fa8", "#f4f1ea", "#2f9a57", "#ff8a3d"], fw = (x1 - x0) / 14;
    R.forEach((r, i) => { const u = (i + .6) / 6.2, x = x0 + (x1 - x0) * u, y = yt - ph + 2 * u * (1 - u) * ph * .3, dal = Math.sin(z * 3 + i) * fw * .25; poli(c, r, x - fw, y, x + fw, y, x + dal, y + fw * 1.8); });
  }
  if (ek.altinLamba) {   // altın sokak feneri (Adanın Hediyeleri seti ödülü): fenerin yanında
    const u = FENER_U + .17, x = g.cx + u * g.rx, y = g.y0 - (g.y0 - adaYuzey(g, u)) * .3, s = g.U * 1.3;
    cizgi(c, Math.max(1.2, s * .08), "#d9a520", x, y, x, y - s * 1.1);
    c.fillStyle = "#b8860b"; c.fillRect(x - s * .14, y - s * 1.12, s * .28, s * .06);
    c.fillStyle = "#fff1b0"; c.fillRect(x - s * .1, y - s * 1.3, s * .2, s * .18);
    poli(c, "#d9a520", x - s * .16, y - s * 1.3, x, y - s * 1.46, x + s * .16, y - s * 1.3);
    daire(c, x, y - s * 1.21, s * .26 * (1 + .1 * Math.sin(z * 3)), "rgba(255,220,120,.28)");
    ip(x, y - s * 1.21, s * 1.4, [255, 214, 110]);
  }
  if (ek.final) {   // Meltem ile Yusuf adada (Mektuplar ve Seyir Defteri seti ödülü): iskelede el sallarlar
    const s = g.U * .95, yb = g.y0 - 4;
    [[isk.x - g.H * .13, "#c8312c", "#3b2a1a"], [isk.x - g.H * .04, "#2f6fa8", "#d9d2c3"]].forEach(([x, giysi, sac], i) => {
      poli(c, giysi, x - s * .16, yb, x + s * .16, yb, x + s * .1, yb - s * .5, x - s * .1, yb - s * .5);
      daire(c, x, yb - s * .62, s * .13, "#f1c9a0");
      c.fillStyle = sac; c.beginPath(); c.arc(x, yb - s * .66, s * .13, Math.PI, 0); c.fill();
      cizgi(c, Math.max(1, s * .06), "#f1c9a0", x + s * .1, yb - s * .45, x + s * .26, yb - s * (.74 + .06 * Math.sin(z * 4 + i * 2)));
    });
  }
}

// ---------- bölge sonu sahnesi (çekirdeğin kutlama penceresinde, 300×150): yeni anıt alttan büyür, pırıldar ----------
let sahneTema = null, sahneT0 = null;
function bolgeSahne(c, w, h, t) {
  if (t > 0 && (sahneT0 == null || t < sahneT0)) sahneT0 = t;
  const u = t > 0 ? t - sahneT0 : 9;   // azaltılmış harekette t = 0: son kare (anıt yerinde)
  const ek = Object.assign({}, cekimAdaEk(true));
  ek.anitlar = ek.anitlar.map(a => (a.tema === sahneTema ? Object.assign({}, a, { buyu: yumusak(sinirla((u - .4) / 1.4, 0, 1)), parla: u }) : a));
  adaCiz(c, 0, 0, w, h, { liste: kayit.ada, n: kayit.ada.length, zaman: u, ek });
}
const BOLGE_LISTE = BOLGE_TEMA.map((tm, i) => ({
  ad: "bolge." + (i + 1), simge: TEMA[tm].e, renk: TEMA[tm].vurgu, sahne: bolgeSahne,
  zemin: tm === "gokkusagi" ? "linear-gradient(135deg, #ff8a8a, #ffd36e 30%, #8fe3a0 55%, #7fd4ff 78%, #b79cff)"
    : "linear-gradient(160deg, " + TEMA[tm].vurgu + " 0%, " + TEMA[tm].su[0] + " 55%, " + TEMA[tm].su[1] + " 100%)",
}));

// ---------- sesler (oyunun ton() motoru; ses kapalıysa ton hiç çalmaz) ----------
function cekimSes(tur) {
  // yüklenirken gelen bildirim (ör. yeni yıl selamı, geçersiz bağlantı) sesi: kullanıcı henüz dokunmadıysa tarayıcı sesi açmaz; uyarı da üretme
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  sesBaslat();
  switch (tur) {
    case "dokun": ton(660, .07, "triangle", .045); ton(990, .05, "sine", .02, .03); break;
    case "ac": if (typeof sesRozet === "function") sesRozet(); else sesHediye(3); break;
    case "kazan": [1, 3, 5, 8].forEach((p, i) => ton(PENTA[p], .45, "sine", .05, i * .09)); ton(PENTA[8], .9, "triangle", .022, .42); break;
    case "hata": if (typeof sesYanlis === "function") sesYanlis(); else ton(220, .16, "triangle", .045); break;
    case "tik": if (typeof sesTik === "function") sesTik(); else ton(880, .05, "sine", .03); break;
    case "sandik": ton(170, .07, "square", .03); ton(140, .07, "square", .03, .14); [5, 6, 7, 8].forEach((p, i) => ton(PENTA[p], .35, "sine", .035, .3 + i * .07)); titre([20, 40, 20]); break;
    default: ton(880, .05, "sine", .03);
  }
}

// ---------- albüm eşitleme: kayıttan türetilebilen her öğe verilir (albumVer aynı öğeyi iki kez vermez) ----------
function albumSahip() { const s = new Set(); Cekicilik.album().setler.forEach(x => x.sahip.forEach(id => s.add(id))); return s; }
function senkron() {
  const kaz = [], al = albumSahip();
  const ekle = id => { if (al.has(id)) return; al.add(id); const k = Cekicilik.albumVer(id); if (k && k.length) kaz.push(...k); };
  const turler = new Set(kayit.ada.map(o => o.t));
  HEDIYE_SIRA.forEach(tr => { if (turler.has(tr)) ekle("a-" + tr); });
  if (kayit.seviye > 1) ekle("k-fitil");   // Fitil 1. bölümde gelir
  kayit.ada.forEach((o, k) => { if (o.t === "kedi") ekle("k-" + CEKIM_KEDI[1 + ((cesit(o.no, k) * 4) | 0)]); });   // adadaki kedinin rengi
  gemiTurleri().forEach(g => ekle("g-" + g));
  Cekicilik.sandik().acilan.forEach(i => { const hz = sandikHazine(i + 1); if (hz) ekle("hz" + hz); });
  kayit.mektup.forEach(n => ekle("m" + n));
  const kb = bitenBolge();
  for (let k = 5; k <= Math.min(50, kb); k += 5) ekle("sd" + k / 5);
  for (let b = 0; b < Math.min(50, kb); b++) ekle("fk-" + bolgeTemasi(b));
  return kaz;
}

// ---------- kazanımları göster: büyükler (set) ve rozetler kutlama penceresi, öbürleri alttan bildirim ----------
function kazGoster(kaz) {
  if (!kaz || !kaz.length) return;
  const ogeler = kaz.filter(g => g.tur === "oge"), rozetler = kaz.filter(g => g.tur === "rozet");
  kaz.filter(g => g.buyuk).forEach(g => Cekicilik.kutla(g));
  if (rozetler.length) Cekicilik.kutla({ tur: "rozet", simge: "🏅", baslik: Cekicilik.metin("yeniRozet"), metin: rozetler.length === 1 ? rozetler[0].metin : "",
    odul: rozetler.map(r => ({ simge: r.simge, metin: rozetler.length === 1 ? t("rz." + r.id + ".kosul") : r.metin })) });
  if (ogeler.length > 2) Cekicilik.bildir({ tur: "oge", simge: "📔", baslik: t("ck.yenilik"), metin: ogeler.slice(0, 3).map(g => g.metin).join(" · ") + (ogeler.length > 3 ? " …" : "") });
  else ogeler.forEach(g => Cekicilik.bildir(g));
  kaz.filter(g => !g.buyuk && g.tur !== "oge" && g.tur !== "rozet").forEach(g => Cekicilik.bildir(g));
}
// eski oyuncu, ilk dokunuşta (yüklenirken DEĞİL): kayıttan türetilenler sessizce verilir, hepsi tek "Adana yenilikler geldi!" ekranında
function gecmisGoster(kaz, yagEk) {
  const tur = x => kaz.filter(g => g.tur === x), rozetler = tur("rozet"), setler = tur("set"), ogeler = tur("oge");
  let sandikSay = 0; try { sandikSay = Cekicilik.sandik().acilmamis.length; } catch (e) {}
  const odul = rozetler.length ? [{ simge: "🏅", metin: rozetler.map(r => r.simge + " " + r.metin).join("  ·  ") }] : [];   // tek satır: liste uzamasın, düğme görünsün
  if (setler.length) odul.push({ simge: setler[0].simge, metin: setler[0].baslik + " " + setler.map(s => s.metin).join(" · ") });
  if (ogeler.length) odul.push({ simge: "📔", metin: "+" + ogeler.length + " · " + Cekicilik.metin("album") });
  if (yagEk > 0) odul.push({ simge: "🕯️", metin: "+" + yagEk + " " + t("yag.ad") });
  else if (yagEk < 0) odul.push({ simge: "🕯️", metin: t("yag.dolu") });
  if (sandikSay) odul.push({ simge: "🎁", metin: sandikSay > 1 ? t("ck.sandikBekliyor", { n: sandikSay }) : Cekicilik.metin("sandikHazir") });
  if (odul.length) Cekicilik.kutla({ tur: "gecmis", simge: "✨", baslik: t("ck.yenilik"), metin: rozetler.length ? t("ck.gecmis", { n: rozetler.length }) : "", odul });
  kazGoster(kaz.filter(g => g.tur !== "rozet" && g.tur !== "set" && g.tur !== "oge" && !(sandikSay && g.tur === "sandik")));
}
let ilkYapildi = false;
function cekimIlk(topla) {
  if (ilkYapildi || demo) return [];
  ilkYapildi = true;
  let kaz = [], ilkKez = false, yagEk = 0;
  try {
    ilkKez = !Cekicilik.durum().sayac.fGoc;
    kaz = senkron();
    kaz.push(...varsayilanErisim());
    kaz.push(...(ilkKez ? Cekicilik.olay("fGoc", { miktar: 1 }) : Cekicilik.yenile()));
    if (kayit.seviye > 1 && !Cekicilik.durum().sayac.fBecGoc) {   // beceri puanları eski bölümlerden bir kez türetilir (sessiz; yeni oynanış puanı varsa dokunulmaz)
      kaz.push(...Cekicilik.olay("fBecGoc", { miktar: 1 }));
      if (typeof bkGocBeceri === "function" && !Cekicilik.beceriler().some(b => b.puan > 0)) kaz.push(...bkGocBeceri());
    }
    if (ilkKez && bitenBolge() > 0) { yagEk = yagEkle(2); if (!yagEk) yagEk = -1; }   // -1: yağ zaten dolu, ekran bunu söyler. TASARIM "eski oyuncuya geçiş": yağ toplu verilmez, bir kez +2 (üst sınıra saygılı)
  } catch (e) { kaz = []; }
  if (topla === true) return kaz;
  const goster = () => { if (ilkKez) gecmisGoster(kaz, yagEk); else kazGoster(kaz); };
  if (topla === 1) setTimeout(goster, 80); else goster();   // 1: aynı dokunuşla açılan sayfa / sandığın ÜSTÜNDE görünsün
  return [];
}
function cekimYenile() { try { kazGoster(Cekicilik.yenile()); } catch (e) {} }

// ---------- bölüm sonu (game.js kazandi() çağırır; ana kayıt ÖNCE yazılmıştır) ----------
let bekleyen = [], bolgeOdulu = null;
function bolgeOdulHazirla(k) {   // k: biten bölgenin sırası (1'den); ödül yalnız ilk tamamlanışta (§ 1.A.4)
  const i = k - 1, tema = bolgeTemasi(i), al = albumSahip();
  const odul = [{ simge: TEMA[tema].e, metin: t("ck.anit", { ad: t("anit." + tema) }) }];
  const eklenen = yagEkle(2);
  odul.push(eklenen > 0 ? { simge: "🕯️", metin: "+" + eklenen + " " + t("yag.ad") } : { simge: "🕯️", metin: t("yag.dolu") });
  const ogeler = [];
  if (!al.has("fk-" + tema)) { ogeler.push("fk-" + tema); odul.push({ simge: "🖼️", metin: t("ck.kart", { ad: t("fk." + tema + ".baslik") }) }); }
  if (k % 5 === 0 && k <= 50 && !al.has("sd" + k / 5)) { ogeler.push("sd" + k / 5); odul.push({ simge: "📜", metin: t("ck.sayfa", { ad: t("sd." + k / 5 + ".baslik") }) }); }
  return { i, tema, odul, ogeler, yildiz: bolgeYildiz(i) };
}
function cekimBolumBitti(d) {
  try {
    const kaz = cekimIlk(true);
    const s = Cekicilik.durum().sayac;
    const ol = (ad, miktar) => { if (miktar > 0) kaz.push(...Cekicilik.olay(ad, { miktar })); };
    if (!d.tekrar) {   // rozet sayaçları yalnız ilk bitirişte (tekrar oynayarak toplanmasın)
      if (!s.fIz) ol("fIz", d.no);   // ipucusuz bölge izlemesinin başladığı bölüm
      if (d.ipucu) ol("fIpucuSon", d.no - (s.fIpucuSon || 0)); else ol("fIpsiz", 1);
      if (d.karanlik) {
        if (d.yakma === 1) ol("fIlkYak", 1);
        const say = (s.fKaranlikSay || 0) + 1;
        ol("fKaranlikSay", 1);
        if (!(d.yakma === 1 && !d.ipucu)) ol("fKaranlikKirik", say - (s.fKaranlikKirik || 0));
      }
    }
    const bo = d.no % 20 === 0 && !d.tekrar ? bolgeOdulHazirla(d.no / 20) : null;
    const al = senkron().filter(g => !(bo && g.tur === "oge" && bo.ogeler.includes(g.id)));   // bölge kartı ve sayfası bölge kutlamasında
    // bölge sonu bölümü çekirdeğe no: 0 ile bildirilir: çekirdeğin rastgele albüm öğesi oyunun belirlenimci albümünü bozmasın
    kaz.push(...Cekicilik.olay("bolumBitti", { no: d.no % 20 === 0 ? 0 : d.no, yildiz: d.yildiz, ipucu: d.ipucu ? 1 : 0, hamle: d.hamle }));
    bekleyen.push(...al, ...kaz);
    bolgeOdulu = bo;
    adaEkOnbellek = null;
  } catch (e) {}
}
// kazanma kartı kapanınca: önce bölge sonu kutlaması, sonra bekleyen kazanımlar (rozet, set, sandık)
function cekimKartKapandi() {
  const bo = bolgeOdulu; bolgeOdulu = null;
  if (bo) {
    sahneTema = bo.tema; sahneT0 = null;
    Cekicilik.kutla({ tur: "bolge", i: bo.i, simge: TEMA[bo.tema].e, baslik: t("ck.aydinlandi", { ad: bolgeAdi(bo.i) }), metin: "★ " + bo.yildiz + " / 60", odul: bo.odul });
    if (kayit.ses) setTimeout(sesDuduk, 350);
  }
  const l = bekleyen; bekleyen = [];
  kazGoster(l);
}

// ---------- haritadan bölüm aç (bitmiş bölüm = tekrar; kayit.seviye değişmez) ----------
function haritadanAc(no) {
  sesBaslat();
  ["giris", "album", "kazandi", "mektup", "dil-liste"].forEach(k => $(k).classList.add("gizli"));
  if (bolum && bolum.no === no && !bitti && hamle > 0) return;   // ◀ ile çıkılan bölüm kaldığı yerden sürer
  bolumBaslat(no);
}

// ---------- ana ekran (🏠 Fener) ----------
function cekimGirisGuncelle() {
  const k = Math.floor((kayit.seviye - 1) / 20), b = $("giris-bolge");
  if (b) b.textContent = t("ck.bolgeSatir", { n: k + 1, ad: bolgeAdi(k) }) + " · ★ " + bolgeYildiz(k) + "/60";
  const a = $("giris-ada"); if (a) a.textContent = kayit.adaAd ? kayit.adaAd : t("ek.adsiz");
  const tn = $("giris-tanit"); if (tn) tn.classList.toggle("gizli", kayit.seviye > 1);
  sandikSeritGuncelle(true);
}
function sandikSeritGuncelle(zorla) {
  const e = $("b-sandik"); if (!e) return;
  let d; try { d = Cekicilik.sandik(); } catch (er) { return; }
  const hazir = d.acilmamis.length, kabuk = Math.max(0, d.acilan.length - 24);
  const anahtar = hazir + "|" + d.toplam + "|" + kabuk + "|" + DIL;
  if (!zorla && e._a === anahtar) return;
  e._a = anahtar;
  const oran = hazir ? 1 : sinirla((d.toplam - d.sonraki.onceki) / Math.max(1, d.sonraki.esik - d.sonraki.onceki), 0, 1);
  e.classList.toggle("hazir", hazir > 0);
  const baslik = hazir > 1 ? t("ck.sandikBekliyor", { n: hazir }) : hazir ? Cekicilik.metin("sandikHazir") : Cekicilik.metin("sandik");
  e.querySelector(".serit-baslik").textContent = baslik;
  e.querySelector(".serit-sayi").textContent = (hazir ? Cekicilik.metin("sandikAc") : "★ " + d.toplam + " / " + d.sonraki.esik) + (kabuk ? "  ·  🐚 " + kabuk : "");
  e.querySelector(".serit-cubuk i").style.width = Math.round(oran * 100) + "%";
  e.setAttribute("aria-label", baslik + (hazir ? "" : ". " + Cekicilik.metin("sonrakiSandik", { n: Math.max(0, d.sonraki.kalan) })));
}
function cekimGirisCiz() {   // game.js dongu() her karede çağırır; yalnız ana ekran açıkken çizer
  const k = $("giris-tuval");
  if (!k || $("giris").classList.contains("gizli") || document.querySelector(".ck-perde-sayfa")) return;   // harita / albüm açıkken çizme
  const w = k.clientWidth, h = k.clientHeight; if (!w || !h) return;
  const d = Math.min(devicePixelRatio || 1, 2.5);
  if (k.width !== Math.round(w * d) || k.height !== Math.round(h * d)) { k.width = Math.round(w * d); k.height = Math.round(h * d); }
  const c = k.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
  adaCiz(c, 0, 0, w, h, { liste: kayit.ada, n: kayit.ada.length, zaman: Cekicilik.azHareket() ? 2 : zaman, ek: cekimAdaEk(), fitilOran: .5 });
}
function cekimDilYenile() { try { Cekicilik.dilDegisti(); } catch (e) {} cekimGirisGuncelle(); }

// ---------- denetim düzeltmesi: bildirimler (toast) pencerenin ve oynanan bölümün üstüne binmez; bırakılıp kapanınca gösterilir ----------
const bildirimKuyruk = [];
function bildirimEngel() {
  try {
    return !!document.querySelector(".ck-perde-pencere")                                   // kutlama, bilgi kartı, mola, sandık
      || !$("kazandi").classList.contains("gizli") || !$("mektup").classList.contains("gizli")
      || !!document.querySelector(".katman.ozel:not(.gizli)")                                // günlük, bağlantı, paylaş
      || (!!bolum && !bitti && !demo && $("giris").classList.contains("gizli") && $("album").classList.contains("gizli"));   // ızgara başında
  } catch (e) { return false; }
}
function bildirimTutKur() {
  const orj = Cekicilik.bildir.bind(Cekicilik);
  Cekicilik.bildir = g => {
    if (!bildirimEngel()) return orj(g);
    const imza = g ? [g.baslik, g.metin].join("|") : "";
    if (bildirimKuyruk.length < 6 && !bildirimKuyruk.some(x => x.imza === imza)) bildirimKuyruk.push({ g, imza });
  };
  setInterval(() => { if (bildirimKuyruk.length && !bildirimEngel() && !document.querySelector(".ck-toast")) orj(bildirimKuyruk.shift().g); }, 500);
}
// ---------- denetim düzeltmesi: renk işaretleri ve (cihaz isterse) yüksek karşıtlık ilk açılışta açık gelir; sonra oyuncunun seçimi geçerli ----------
function varsayilanErisim() {
  const C = Cekicilik, s = C.durum().sayac;
  if (s.fErisimVar) return [];
  const mm = q => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  C.ayarla("renkKoru", true);   // renk tek başına bilgi taşımasın: cam, korsan ve zincirde biçim işareti (kare, daire, ▲…)
  if (mm("(prefers-contrast: more)")) C.ayarla("yuksekKarsitlik", true);
  return C.olay("fErisimVar", { miktar: 1 });   // olay rozet de verebilir: kazanımlar çağıran yerde gösterilir
}
// eski oyuncu ya da yeni oyuncu: yenilikler ekranı ana ekran açılırken (ilk dokunuşta, başka ekranın üstünde değil) çıkar
function acilistaIlk() {
  if (ilkYapildi || demo) return;
  if ($("giris").classList.contains("gizli") || document.querySelector(".ck-perde-pencere, .ck-perde-sayfa, .katman.ozel:not(.gizli)")) return;   // başka şey açıksa ilk dokunuşa kalır
  cekimIlk();
}

// ---------- kurulum ----------
try {
  Cekicilik.kur({
    oyun: "fener-adasi", anaKayit: KAYIT, ad: "ui.baslik", simge: "🗼",
    dil: () => DIL, t: (k, v) => t(k, v),
    // salt okunur; toplam yıldız = bölüm yıldızları + günlük bulmaca yıldızları (gunluk.js sayacı; misafir yıldızı sayılmaz)
    ilerleme: () => ({ seviye: kayit.seviye, yildizlar: kayit.yildiz, toplamYildiz: toplamYildiz() + (typeof gunlukYildiz === "function" ? gunlukYildiz() : 0) }),
    odul: odulVerOyun, odulTurleri: ODUL_TURLERI,
    bolumAc: haritadanAc,
    bolgeler: BOLGE_LISTE,
    sandik: { odul: sandikOdulu },
    album: { setler: ALBUM_SETLER },
    // aşama 3 (bilgi.js): eğitim rozetleri Işık Bilgini · Meraklı Fenerci
    rozetler: ROZET_LISTE.concat(typeof BILGI_ROZET !== "undefined" ? BILGI_ROZET : []), varsayilanRozetler: false,
    otomatikBildir: false,   // kazanımları oyun gösterir (kazanma kartı kapanınca, sırayla)
    sandikAlbum: false,      // sandık rastgele değil, sabit sırayla hazine verir
    albumAraligi: 1000,      // çekirdeğin "her 5 bölümde rastgele öğe"si kapalı (albüm kayıttan türetilir)
    baglanti: false,         // ?bolum= / ?gun= oyunun kendisinde (gunluk.js): misafir kuralı, geçersiz numara bildirimi, açılış kartı
    yuvalar: SUS_YUVA.map(id => ({ id, ad: "susy." + id, konum: "oyun" })),   // konum "oyun": çekirdeğin rehberine takılmaz, oyunun çiziminde görünür
    susler: SUS_LISTE.map(([id, yuva, fiyat, emoji]) => ({ id, yuva, fiyat, emoji, ad: "sus." + id, ciz: (c, w, h) => susOnizleme(c, id, w, h) })),
    susDegisti: () => { if (typeof susOnbellekSil === "function") susOnbellekSil(); },
    sesAyari: { oku: () => kayit.ses, yaz: b => { if (kayit.ses !== b) { kayit.ses = b; kaydet(); sesDugme(); if (anaSes) anaSes.gain.value = b ? 1 : 0; } } },
    sesCal: cekimSes,
    // aşama 3 (bilgi.js): 14 bilgi kartı, beş beceri ve puanları, Fitil maskotu, erişilebilirlik ayarı değişince tuvalin yenilenmesi
    ...(typeof bilgiKurEk === "function" ? bilgiKurEk() : {}),
  });
  const nav = $("sekmeler");
  if (nav) {
    nav.append(Cekicilik.dugme("harita", { etiket: true, sinif: "sekme" }), Cekicilik.dugme("album", { etiket: true, sinif: "sekme" }),
      Cekicilik.dugme("susler", { etiket: true, sinif: "sekme" }));   // aşama 2: 🎀 Süsler
    nav.addEventListener("click", () => cekimIlk(1), true);   // çekirdeğin düğmesinden önce: albüm güncel açılsın
  }
  $("sekme-fener").onclick = () => cekimSes("tik");
  $("b-sandik").onclick = () => {
    cekimSes("dokun"); cekimIlk(1);
    const d = Cekicilik.sandik();
    if (d.acilmamis.length) Cekicilik.sandikPenceresi(); else Cekicilik.ac("harita");
  };
  setInterval(() => { if (!$("giris").classList.contains("gizli")) sandikSeritGuncelle(); }, 700);
  cekimGirisGuncelle();
  bildirimTutKur();
  setTimeout(acilistaIlk, 700);   // yenilikler ekranı açılışta (ilk dokunuşu beklemez; ses yine dokunuşa kadar kapalı)
} catch (e) {}
