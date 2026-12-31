"use strict";
// Simit Sarayı — İstanbul'da bir simit tezgâhı: aynı ürünleri birleştir, müşterilere zamanında yetiştir.
// Tahta 5×6 · her birleştirme ve satışta fırından yeni malzeme düşer · 90 sn'lik mesai · müdavim hikâyeleri.
// Bütün çizimler koddan (tuval); dış görsel yok.

// ---------- Yardımcılar ----------
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const rnd = Math.random;
const sec = (l, r = rnd) => l[(r() * l.length) | 0];
const karistir = (l, r = rnd) => { for (let i = l.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
function agirlikli(o, r = rnd) { const e = Object.entries(o); let x = r() * e.reduce((a, [, w]) => a + w, 0); for (const [k, w] of e) if ((x -= w) <= 0) return k; return e[e.length - 1][0]; }
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const urunAdi = lv => t(`u.${lv}.ad`);
const adi = id => t(`k.${id}.ad`);
const kisa = id => t(`k.${id}.kisa`);
function elips(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, Math.abs(rx)), Math.max(.01, Math.abs(ry)), rot, 0, TAU); }
function yuvarlakDortgen(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// Kart ve tuval yazıları: CJK, Arapça ve Devanagari için yedekli yazı tipi
const KART_FONT = "'Segoe UI', system-ui, -apple-system, 'Noto Sans', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Yu Gothic', 'Malgun Gothic', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";
const renkOnbellek = {};
function hexRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(x => x + x).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function karisim(a, b, o) {
  const k = a + b + o; if (renkOnbellek[k]) return renkOnbellek[k];
  const x = hexRgb(a), y = hexRgb(b);
  return (renkOnbellek[k] = "#" + x.map((v, i) => Math.round(v + (y[i] - v) * o).toString(16).padStart(2, "0")).join(""));
}
const koyu = gece => gece ? (r => karisim(r, "#141a33", .58)) : (r => r);

// ---------- Kayıt ----------
// Eksik ya da bozuk alanlara dayanıklı: her alan tek tek doğrulanır.
const KAYIT = "simit-sarayi-v1";
const CAY_BASLANGIC = 2, CAY_UST = 9, CAY_EK = 10, SERI_ODUL = 5, MESAI_SURE = 90;
const ILK_HEDEF = { musteri: 5, para: 20 };   // ilk mesainin (öğretici) hedefi
function kayitYukle() {
  // usta: usta bulmacalarında en iyi yıldızlar { "bulmaca no": 1–3 } · ustaCay: usta yıldızlarından verilmiş çay molası sayısı
  // (eski kayıtlarda bu alanlar yoktur: varsayılanla eklenir, mevcut alanlara dokunulmaz)
  const v = { surum: 1, mesai: 0, kalp: 0, para: 0, enIyi: 0, musteri: 0, yildiz: 0, cay: CAY_BASLANGIC, ses: true,
    ipucu: {}, hikaye: {}, tanisilan: [], tezgahAd: "", mahalle: "balat", usta: {}, ustaCay: 0 };
  let k = null;
  try { k = JSON.parse(localStorage.getItem(KAYIT)); } catch (e) {}
  if (!k || typeof k !== "object") return v;
  const sayi = (x, d, ust = 1e9) => typeof x === "number" && isFinite(x) ? sinirla(Math.floor(x), 0, ust) : d;
  ["mesai", "kalp", "para", "enIyi", "musteri", "yildiz"].forEach(a => v[a] = sayi(k[a], 0));
  v.cay = sayi(k.cay, CAY_BASLANGIC, CAY_UST);
  v.ses = k.ses !== false;
  if (k.ipucu && typeof k.ipucu === "object") Object.keys(k.ipucu).forEach(a => { if (k.ipucu[a] === true) v.ipucu[a] = true; });
  if (k.hikaye && typeof k.hikaye === "object") Object.keys(MUDAVIMLER).forEach(id => { const n = sayi(k.hikaye[id], 0, 3); if (n) v.hikaye[id] = n; });
  if (Array.isArray(k.tanisilan)) v.tanisilan = k.tanisilan.filter((id, i, l) => typeof id === "string" && MUDAVIMLER[id] && l.indexOf(id) === i);
  if (typeof k.tezgahAd === "string") v.tezgahAd = k.tezgahAd.trim().slice(0, 24);
  if (typeof k.mahalle === "string" && MAHALLELER[k.mahalle]) v.mahalle = k.mahalle;
  if (k.usta && typeof k.usta === "object" && !Array.isArray(k.usta)) Object.keys(k.usta).forEach(a => {
    const n = Number(a), y = k.usta[a];
    if (Number.isInteger(n) && n >= 1 && n <= 1000 && typeof y === "number" && y >= 1) v.usta[n] = sinirla(Math.floor(y), 1, 3);
  });
  v.ustaCay = sayi(k.ustaCay, 0, 999);
  return v;
}
let kayit = kayitYukle();
let demo = null;   // örnek oynanış çalışırken egitim/ornek-oynanis.js nesnesi; o sırada kayda hiçbir şey yazılmaz
let usta = null;   // usta bulmacası açıkken usta.js'in bulmaca durumu (durum === "usta")
function kaydet() { if (demo) return; try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} }
const mahalleAcik = id => kayit.kalp >= MAHALLELER[id].kalp;
// ---------- Çekicilik çekirdeği köprüsü (cekim.js kurar). Örnek oynanışta (demo) hiçbir olay gönderilmez, hiçbir şey kaydedilmez. ----------
let ckHazir = false;
function ckOlay(ad, veri) { if (demo || !ckHazir) return []; try { return Cekicilik.olay(ad, veri); } catch (e) { return []; } }
function ckAlbum(id) { if (demo || !ckHazir) return; try { Cekicilik.albumVer(id); } catch (e) {} }
function ckBekle(b) { if (!ckHazir) return; try { Cekicilik.bekle(b); } catch (e) {} }
const ckAcik = () => !!document.querySelector(".ck-kok .ck-perde");   // çekirdeğin bir sayfası ya da penceresi açık mı
// Erişilebilirlik (çekicilik aşama 3; TASARIM § 3.5): çekirdeğin <html> sınıflarından okunur, oyunun kendi ekranlarına (tuval dahil) uygulanır.
// az: az hareket (işletim sistemi tercihi dahil) · yk: yüksek karşıtlık · rk: renk koruma · olcek: büyük yazı (--simit-olcek, style.css)
const ERIS = { az: false, yk: false, rk: false, olcek: 1 };
function erisimOku() {   // her karede (sınıf okumak ucuz)
  const h = document.documentElement.classList;
  let az = false;
  try { az = window.ckAzH ? !!ckAzH() : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
  ERIS.az = az; ERIS.yk = h.contains("ck-yuksek-karsitlik"); ERIS.rk = h.contains("ck-renk-koru");
}
function olcekOku() {   // büyük yazı ölçeği: bir kez okunur, ayar değişince yenilenir (cekim.js ayarDegisti → simitErisimYenile)
  let o = 1;
  try { o = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--simit-olcek")) || 1; } catch (e) {}
  ERIS.olcek = sinirla(o, 1, 1.6);
}
window.simitErisimYenile = function () { erisimOku(); olcekOku(); urunOnbellek = {}; if (G) boyutla(); arkaYenile(); };
const hikayeAdim = id => kayit.hikaye[id] || 0;
const hikayeBul = id => HIKAYELER.find(h => h.id === id);
const tezgahAdi = () => kayit.tezgahAd || t("ui.tezgahVarsayilan");

// ---------- Ses (Web Audio) ----------
let ses = null;
function sesBaslat() { try { if (!ses) ses = new (window.AudioContext || window.webkitAudioContext)(); if (ses.state === "suspended") ses.resume(); } catch (e) {} }
function ton(f, sure = .2, tur = "sine", h = .08, gec = 0, f2 = 0) {
  if (!ses || !kayit.ses) return; const t0 = ses.currentTime + gec;
  const o = ses.createOscillator(), g = ses.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + sure * .8);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(h, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
  o.connect(g).connect(ses.destination); o.start(t0); o.stop(t0 + sure + .05);
}
function hisirti(sure, h, gec = 0, frek = 1200) {
  if (!ses || !kayit.ses) return; const t0 = ses.currentTime + gec;
  const n = ses.createBufferSource(), b = ses.createBuffer(1, Math.ceil(ses.sampleRate * sure), ses.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const f = ses.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = frek; f.Q.value = .8;
  const g = ses.createGain(); g.gain.value = h; n.buffer = b; n.connect(f).connect(g).connect(ses.destination); n.start(t0);
}
const sesBirles = lv => { const f = 300 + lv * 75; ton(f, .12, "triangle", .07); ton(f * 1.5, .24, "sine", .05, .06); if (lv >= 5) ton(f * 2, .3, "sine", .03, .14); };
function sesBardak(gec = 0) { ton(2380, .09, "sine", .05, gec); ton(3150, .13, "sine", .035, gec + .09); }   // çay bardağı tıkırtısı
const sesServis = () => { sesBardak(); ton(1320, .07, "square", .018, .2); ton(1760, .12, "square", .018, .25); };
const sesTasi = () => ton(430, .07, "triangle", .04);
const sesDus = () => ton(190, .1, "sine", .045, 0, 95);
const sesHata = () => ton(170, .16, "square", .03);
const sesGitti = () => { ton(392, .18, "triangle", .05); ton(294, .32, "triangle", .05, .16); };
function sesVapur(gec = 0) {   // vapur düdüğü: alçak, süzgeçten geçmiş testere akoru
  if (!ses || !kayit.ses) return; const t0 = ses.currentTime + gec;
  [98, 123.5, 147].forEach(f => {
    const o = ses.createOscillator(), fl = ses.createBiquadFilter(), g = ses.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f, t0); fl.type = "lowpass"; fl.frequency.value = 540;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.032, t0 + .18); g.gain.setValueAtTime(.032, t0 + 1.05); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.7);
    o.connect(fl).connect(g).connect(ses.destination); o.start(t0); o.stop(t0 + 1.8);
  });
}
function sesMarti(gec = 0) { [0, .19, .34].forEach((d, i) => ton(1500 - i * 90, .15, "triangle", .02, gec + d, 2250 - i * 150)); }
const sesCay = () => { hisirti(.55, .06, 0, 900); sesBardak(.55); };
const sesTik = s => ton(s <= 2 ? 990 : 740, .06, "square", .025);
function sesBitti() { sesVapur(); [523, 659, 784].forEach((f, i) => ton(f, .4, "sine", .05, .35 + i * .14)); }
const titre = d => { try { navigator.vibrate && navigator.vibrate(d); } catch (e) {} };

// ---------- Ürün çizimi ----------
// 1 susam · 2 simit · 3 açma · 4 poğaça tepsisi · 5 börek tepsisi · 6 çay tepsisi · 7 saray tepsisi
function halka(c, D, d, duraklar) {
  const g = c.createRadialGradient(0, 0, d, 0, 0, D);
  duraklar.forEach((r, i) => g.addColorStop(i / (duraklar.length - 1), r));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, D, 0, TAU); c.arc(0, 0, d, 0, TAU, true); c.fill();
}
function simitCiz(c, D, R) {
  const d = D * .4;
  halka(c, D, d, ["#6e3311", "#b8642a", "#d38a45", "#a8551f", "#6e3311"]);
  c.strokeStyle = "rgba(85,38,10,.42)"; c.lineWidth = D * .055; c.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * d * 1.08, Math.sin(a) * d * 1.08);
    c.quadraticCurveTo(Math.cos(a + .22) * (d + D) / 2, Math.sin(a + .22) * (d + D) / 2, Math.cos(a + .42) * D * .95, Math.sin(a + .42) * D * .95); c.stroke();
  }
  for (let i = 0; i < 50; i++) {
    const a = R() * TAU, rr = d * 1.15 + R() * (D * .9 - d * 1.15);
    c.fillStyle = R() < .8 ? "#fbefcf" : "#e4c88e"; elips(c, Math.cos(a) * rr, Math.sin(a) * rr, D * .05, D * .024, a + 1.3 + R() * .6); c.fill();
  }
  c.strokeStyle = "rgba(255,236,200,.35)"; c.lineWidth = (D - d) * .22; c.beginPath(); c.arc(0, 0, (D + d) / 2, 3.5, 4.5); c.stroke();
}
function bardakCiz(c, x, y, h, sus) {   // ince belli çay bardağı ve tabağı · sus: "bardak-lale" | "bardak-yaldiz" (çekicilik aşama 2)
  const yaldiz = sus === "bardak-yaldiz";
  if (yaldiz) { const tg = c.createLinearGradient(x - h * .44, 0, x + h * .44, 0); tg.addColorStop(0, "#b8862e"); tg.addColorStop(.5, "#ffe7a0"); tg.addColorStop(1, "#a8761e"); c.fillStyle = tg; }
  else c.fillStyle = "#ffffff";
  elips(c, x, y + h * .5, h * .44, h * .14); c.fill();
  c.strokeStyle = yaldiz ? "#8a6414" : "#c0392b"; c.lineWidth = h * .045; elips(c, x, y + h * .5, h * .36, h * .1); c.stroke();
  const a = h * .25, b = h * .15, k = h * .2, ust = y - h * .45, alt = y + h * .45;
  const yol = () => {
    c.beginPath(); c.moveTo(x - a, ust); c.bezierCurveTo(x - a, ust + h * .3, x - b, y - h * .08, x - b, y + h * .04);
    c.bezierCurveTo(x - b, y + h * .25, x - k, alt - h * .1, x - k, alt); c.lineTo(x + k, alt);
    c.bezierCurveTo(x + k, alt - h * .1, x + b, y + h * .25, x + b, y + h * .04); c.bezierCurveTo(x + b, y - h * .08, x + a, ust + h * .3, x + a, ust); c.closePath();
  };
  c.save(); yol(); c.clip();
  const g = c.createLinearGradient(x - a, 0, x + a, 0); g.addColorStop(0, "#7d1d0a"); g.addColorStop(.5, "#cf4a1f"); g.addColorStop(1, "#7d1d0a");
  c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x - a, ust, a * 2, h);
  c.fillStyle = g; c.fillRect(x - a, ust + h * .15, a * 2, h);
  c.restore();
  yol(); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = h * .035; c.stroke();
  c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = h * .04; c.beginPath(); c.moveTo(x - a * .55, ust + h * .1); c.quadraticCurveTo(x - b * .55, y, x - k * .5, alt - h * .08); c.stroke();
  if (sus === "bardak-lale") {   // bardağın göbeğinde beyaz kenarlı kırmızı lale
    const s = h * .2, ly = y + h * .1;
    c.fillStyle = "#3f8a3f"; c.fillRect(x - h * .012, ly + s * .3, h * .024, s * .5);
    c.beginPath(); c.moveTo(x - s * .38, ly - s * .3); c.lineTo(x - s * .19, ly - s * .06); c.lineTo(x, ly - s * .42); c.lineTo(x + s * .19, ly - s * .06); c.lineTo(x + s * .38, ly - s * .3);
    c.quadraticCurveTo(x + s * .42, ly + s * .36, x, ly + s * .38); c.quadraticCurveTo(x - s * .42, ly + s * .36, x - s * .38, ly - s * .3); c.closePath();
    c.fillStyle = "#e8324f"; c.fill(); c.strokeStyle = "#fff4f0"; c.lineWidth = h * .025; c.stroke();
  }
  if (yaldiz) { c.strokeStyle = "#f6c453"; c.lineWidth = h * .055; c.beginPath(); c.moveTo(x - a, ust + h * .01); c.lineTo(x + a, ust + h * .01); c.stroke(); c.strokeStyle = "#ffe7a0"; c.lineWidth = h * .022; c.beginPath(); c.moveTo(x - a * .7, ust + h * .01); c.lineTo(x + a * .2, ust + h * .01); c.stroke(); }
}
function pogacaCiz(c, x, y, rr, R) {
  c.fillStyle = "rgba(70,40,10,.25)"; elips(c, x, y + rr * .55, rr * .95, rr * .3); c.fill();
  const g = c.createRadialGradient(x - rr * .35, y - rr * .4, rr * .1, x, y, rr * 1.05);
  g.addColorStop(0, "#fde6ad"); g.addColorStop(.55, "#e8a64b"); g.addColorStop(1, "#b56c24");
  c.fillStyle = g; elips(c, x, y, rr, rr * .78); c.fill();
  c.fillStyle = "rgba(255,255,255,.35)"; elips(c, x - rr * .35, y - rr * .38, rr * .28, rr * .12, -.5); c.fill();
  c.fillStyle = "#2a1d14"; for (let i = 0; i < 6; i++) { elips(c, x + (R() - .5) * rr * 1.1, y - rr * (.1 + R() * .45), rr * .07, rr * .045, R() * 3); c.fill(); }
}
function kupCiz(c, x, y, s, renk) { c.fillStyle = renk; yuvarlakDortgen(c, x - s / 2, y - s / 2, s, s, s * .22); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x - s * .3, y - s * .3, s * .25, s * .2); }
function yildiz4(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * .18, y - r * .18, x + r, y); c.quadraticCurveTo(x + r * .18, y + r * .18, x, y + r);
  c.quadraticCurveTo(x - r * .18, y + r * .18, x - r, y); c.quadraticCurveTo(x - r * .18, y - r * .18, x, y - r); c.fill();
}
function urunCizHam(c, lv, s) {
  const r = s * .42, R = rastgele(lv * 7919 + 13);
  const golge = (y, rx, ry) => { c.fillStyle = "rgba(60,30,10,.22)"; elips(c, 0, y, rx, ry); c.fill(); };
  c.lineCap = "round"; c.lineJoin = "round";
  if (lv === 1) {   // susam: tahta kâsede susam yığını
    golge(r * .66, r * .8, r * .16);
    const g = c.createLinearGradient(0, -r * .1, 0, r * .7); g.addColorStop(0, "#b47a45"); g.addColorStop(1, "#6b4122");
    c.fillStyle = g; c.beginPath(); c.moveTo(-r * .92, -r * .02); c.bezierCurveTo(-r * .86, r * .78, r * .86, r * .78, r * .92, -r * .02); c.closePath(); c.fill();
    c.fillStyle = "#f4e3b6"; c.beginPath(); c.moveTo(-r * .84, 0); c.quadraticCurveTo(-r * .35, -r * .8, 0, -r * .72); c.quadraticCurveTo(r * .35, -r * .8, r * .84, 0); c.closePath(); c.fill();
    c.strokeStyle = "#7a4a24"; c.lineWidth = r * .09; elips(c, 0, 0, r * .9, r * .17); c.stroke();
    for (let i = 0; i < 38; i++) {
      const a = R() * 2 - 1, x = a * r * .74, ymax = (1 - a * a) * r * .6;
      c.fillStyle = ["#fff7de", "#ead196", "#d9b97c"][(R() * 3) | 0]; elips(c, x, -R() * ymax - r * .03, r * .065, r * .034, R() * 3); c.fill();
    }
    c.fillStyle = "rgba(255,255,255,.2)"; elips(c, -r * .48, r * .3, r * .1, r * .2, .5); c.fill();
  } else if (lv === 2) {   // simit
    golge(r * .86, r * .86, r * .18);
    simitCiz(c, r, R);
  } else if (lv === 3) {   // açma: yumuşak, parlak, burgulu halka
    const D = r, d = D * .3, kr = (D + d) / 2;
    golge(D * .86, D * .86, D * .18);
    halka(c, D, d, ["#a9692a", "#e2a04c", "#f6cf85", "#e8ac58", "#a9692a"]);
    const ka = .75, g = c.createRadialGradient(Math.cos(ka) * kr - D * .08, Math.sin(ka) * kr - D * .08, 1, Math.cos(ka) * kr, Math.sin(ka) * kr, (D - d) * .62);
    g.addColorStop(0, "#fbd894"); g.addColorStop(1, "#c98738"); c.fillStyle = g; elips(c, Math.cos(ka) * kr, Math.sin(ka) * kr, (D - d) * .58, (D - d) * .48, ka); c.fill();
    c.strokeStyle = "rgba(150,88,28,.4)"; c.lineWidth = D * .045;
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; c.beginPath(); c.arc(Math.cos(a) * kr, Math.sin(a) * kr, (D - d) * .34, a + 2.2, a + 4.2); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.38)"; elips(c, -D * .45, -D * .5, D * .2, D * .08, -.7); c.fill(); elips(c, D * .55, -D * .22, D * .08, D * .04, .9); c.fill();
  } else if (lv === 4) {   // poğaça tepsisi
    golge(r * .8, r * .98, r * .18);
    let g = c.createLinearGradient(0, -r * .4, 0, r * .85); g.addColorStop(0, "#f4f6f9"); g.addColorStop(.6, "#b9c0c9"); g.addColorStop(1, "#8a939e");
    c.fillStyle = g; elips(c, 0, r * .22, r * 1.02, r * .62); c.fill();
    c.strokeStyle = "#6f7883"; c.lineWidth = r * .05; elips(c, 0, r * .22, r * 1.0, r * .6); c.stroke();
    c.fillStyle = "rgba(120,130,140,.35)"; elips(c, 0, r * .24, r * .84, r * .48); c.fill();
    [[-.46, -.06], [0, -.18], [.46, -.06], [-.25, .27], [.25, .27]].forEach(([x, y]) => pogacaCiz(c, x * r, y * r, r * .28, R));
  } else if (lv === 5) {   // börek tepsisi
    golge(r * .88, r * 1.0, r * .18);
    c.fillStyle = "#3e302a"; c.beginPath(); c.arc(0, 0, r * .98, 0, TAU); c.fill();
    c.fillStyle = "#5e4b42"; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.clip();
    const g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * .9); g.addColorStop(0, "#fbd780"); g.addColorStop(.6, "#eaa846"); g.addColorStop(1, "#c27a2a");
    c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
    c.strokeStyle = "rgba(255,244,210,.5)"; c.lineWidth = r * .03;
    for (let i = 0; i < 16; i++) { const x = (R() * 2 - 1) * r * .7, y = (R() * 2 - 1) * r * .7; c.beginPath(); c.moveTo(x - r * .12, y); c.quadraticCurveTo(x, y - r * .06, x + r * .12, y); c.stroke(); }
    c.strokeStyle = "rgba(115,58,16,.62)"; c.lineWidth = r * .045; const ar = r * .46;
    for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(-r + k * ar, -r); c.lineTo(r + k * ar, r); c.stroke(); c.beginPath(); c.moveTo(-r + k * ar, r); c.lineTo(r + k * ar, -r); c.stroke(); }
    c.fillStyle = "#2a1d14"; for (let i = 0; i < 10; i++) { elips(c, (R() * 2 - 1) * r * .6, (R() * 2 - 1) * r * .6, r * .03, r * .02, R() * 3); c.fill(); }
    c.restore();
    c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = r * .05; c.beginPath(); c.arc(0, 0, r * .95, 3.6, 4.8); c.stroke();
  } else if (lv === 6) {   // çay tepsisi: bakır tepsi, iki ince belli bardak, simit, şeker
    golge(r * .88, r * 1.0, r * .18);
    const g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, "#f2b16a"); g.addColorStop(.7, "#c8742f"); g.addColorStop(1, "#8f4b1b");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .98, 0, TAU); c.fill();
    c.strokeStyle = "rgba(255,214,150,.8)"; c.setLineDash([r * .05, r * .07]); c.lineWidth = r * .04; c.beginPath(); c.arc(0, 0, r * .86, 0, TAU); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(-r * .42, r * .36); simitCiz(c, r * .32, R); c.restore();
    kupCiz(c, r * .42, r * .48, r * .15, "#fffdf6"); kupCiz(c, r * .6, r * .3, r * .15, "#fffdf6");
    bardakCiz(c, -r * .2, -r * .16, r * .62); bardakCiz(c, r * .3, -r * .04, r * .62);
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * .04;
    [[-r * .2, -r * .6], [r * .3, -r * .48]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * .1, y - r * .1, x + r * .1, y - r * .16, x, y - r * .28); c.stroke(); });
  } else {   // saray tepsisi: altın tepsi, boncuklu kenar, simit, börek, çay, lokum
    golge(r * .9, r * 1.02, r * .18);
    let g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * 1.02); g.addColorStop(0, "#fff1b0"); g.addColorStop(.6, "#f0c24b"); g.addColorStop(1, "#b98a22");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.0, 0, TAU); c.fill();
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; c.fillStyle = i % 2 ? "#fff6cf" : "#c4922a"; c.beginPath(); c.arc(Math.cos(a) * r * .9, Math.sin(a) * r * .9, r * .05, 0, TAU); c.fill(); }
    g = c.createRadialGradient(0, -r * .2, r * .1, 0, 0, r * .8); g.addColorStop(0, "#fae08b"); g.addColorStop(1, "#d7a53a");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .78, 0, TAU); c.fill();
    c.save(); c.translate(-r * .38, r * .1); simitCiz(c, r * .3, R); c.restore();
    c.save(); c.translate(r * .4, r * .14); c.rotate(-.2);
    c.fillStyle = "#e9a744"; yuvarlakDortgen(c, -r * .24, -r * .17, r * .48, r * .34, r * .05); c.fill();
    c.strokeStyle = "rgba(255,240,200,.6)"; c.lineWidth = r * .025; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(-r * .2, k * r * .08); c.lineTo(r * .2, k * r * .08); c.stroke(); }
    c.restore();
    bardakCiz(c, 0, -r * .3, r * .5);
    [[-r * .16, r * .5], [0, r * .56], [r * .16, r * .5]].forEach(([x, y]) => { kupCiz(c, x, y, r * .17, "#f08fb0"); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(x - r * .06, y - r * .08, r * .03, r * .03); });
    yildiz4(c, -r * .74, -r * .7, r * .15, "#ffffff"); yildiz4(c, r * .78, -r * .62, r * .11, "#fff7c0"); yildiz4(c, r * .7, r * .74, r * .08, "#ffffff");
  }
}
let urunOnbellek = {};
function urunGorsel(lv, px) {
  const yk = ERIS.yk, k = lv + "|" + Math.round(px) + (yk ? "|yk" : "");
  if (urunOnbellek[k]) return urunOnbellek[k];
  const c = document.createElement("canvas"), s = Math.max(8, Math.round(px * dpr)); c.width = c.height = s;
  const g = c.getContext("2d");
  if (yk) {   // yüksek karşıtlık: ürünün dış çizgisi koyu ve kalın (silüet sekiz yöne kaydırılıp altına basılır)
    const o = document.createElement("canvas"); o.width = o.height = s;
    const og = o.getContext("2d"); og.translate(s / 2, s / 2); urunCizHam(og, lv, s * .9);
    og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = "source-in"; og.fillStyle = "#120804"; og.fillRect(0, 0, s, s);
    const d = Math.max(1.5, s * .03);
    for (let a = 0; a < 8; a++) g.drawImage(o, Math.cos(a * TAU / 8) * d, Math.sin(a * TAU / 8) * d);
    g.translate(s / 2, s / 2); urunCizHam(g, lv, s * .9);
  } else { g.translate(s / 2, s / 2); urunCizHam(g, lv, s); }
  return (urunOnbellek[k] = c);
}
function urunCiz(c, lv, x, y, px, alfa = 1) { c.globalAlpha = alfa; c.drawImage(urunGorsel(lv, px), x - px / 2, y - px / 2, px, px); c.globalAlpha = 1; }
const urunResimOnbellek = {};
function urunResim(lv) {
  if (urunResimOnbellek[lv]) return urunResimOnbellek[lv];
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.translate(64, 64); urunCizHam(g, lv, 128);
  return (urunResimOnbellek[lv] = c.toDataURL());
}

// ---------- Kişi çizimi (müşteriler, müdavimler, simitçi) ----------
// (x, y): tezgâh kenarında kişinin ortası · boy: başın tepesinden tezgâha görünen yükseklik
const TENLER = ["#f6d5b8", "#f1c9a5", "#e7b78f", "#d6a07a", "#b97f57", "#8f5c3c"];
const SACLAR = ["#2b2018", "#4a3222", "#6b4426", "#9a5f2c", "#d6ad66", "#1d1d1d", "#a33a1f"];
const GRILER = ["#9b9b9b", "#c9c9cf", "#e6e6ea"];
const USTLER = ["#d9534f", "#f0ad4e", "#5bc0de", "#5cb85c", "#8e6cc0", "#e67e22", "#2c7fb8", "#c0392b", "#16a085", "#f39c12", "#7f8c8d", "#e84393", "#3d5a80", "#9c6644"];
const SIMITCI = { ten: "#f1c6a0", sac: "#3a2618", sacTip: "asci", ust: "#fbf6ee", fular: "#d6453d", yas: "orta", sen: true };
// Başlık süsü (çekicilik aşama 2) oyuncunun portresinde: kırmızı bere · aşçı başlığı (bugünkü görünüş) · altın usta başlığı
function simitciGorunus() {
  const id = window.ckSus ? ckSus("baslik") : null;
  if (id === "bere-kirmizi") return Object.assign({}, SIMITCI, { sacTip: "bere", sapka: "#d6453d" });
  if (id === "basl-usta") return Object.assign({}, SIMITCI, { sacTip: "usta" });
  return SIMITCI;
}
// Kışın atkı, müşterinin üstüne karşıt renkte seçilir (açık ceket → koyu atkı, koyu ceket → açık atkı)
function karsitAtki(ust) {
  const n = parseInt(String(ust).slice(1), 16), l = ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255, k = (n >> 3) % 3;
  return l > .55 ? ["#b8322b", "#24365e", "#6b2f86"][k] : ["#f6c453", "#fff4e2", "#9be3c9"][k];
}
function rastgeleGorunus(r = rnd) {
  const yas = agirlikli({ genc: 4, orta: 4, yasli: 2, cocuk: 1.3 }, r);
  const sac = yas === "yasli" ? sec(GRILER, r) : sec(SACLAR, r);
  const tipler = { cocuk: ["kisa", "atkuyrugu", "kasket", "kivircik"], genc: ["kisa", "uzun", "atkuyrugu", "kivircik", "basortu", "topuz", "bere"],
    orta: ["kisa", "uzun", "kel", "basortu", "kivircik", "sapka", "topuz"], yasli: ["kel", "kisa", "topuz", "basortu", "sapka", "bere"] }[yas];
  const g = { ten: sec(TENLER, r), sac, sacTip: sec(tipler, r), ust: sec(USTLER, r), yas };
  if (g.sacTip === "basortu") g.basortu = sec(["#c0392b", "#8e44ad", "#16a085", "#d35400", "#2c3e50", "#e8a0b4", "#f1c40f"], r);
  if (["kasket", "bere", "sapka"].includes(g.sacTip)) g.sapka = sec(["#2c3e50", "#7f4f24", "#c0392b", "#34495e", "#556b2f", "#8e44ad"], r);
  if (r() < (yas === "yasli" ? .5 : .16)) g.gozluk = true;
  const erkeksi = ["kisa", "kel", "kasket", "sapka"].includes(g.sacTip) && yas !== "cocuk";
  if (erkeksi && r() < .33) g.biyik = true;
  if (erkeksi && r() < .2) g.sakal = yas === "yasli" ? sec(GRILER, r) : sac;
  if (r() < .15) g.atki = sec(["#f2b134", "#e74c3c", "#3498db", "#27ae60"], r);
  else if (yas === "orta" && r() < .2) g.kravat = sec(["#c0392b", "#2980b9", "#8e44ad"], r);
  if (yas === "cocuk" && r() < .5) g.cil = true;
  // mevsim (çekicilik aşama 2): kışın müşterilerin yarısında atkı, yazın bazılarında güneş gözlüğü (yeni çekilişler en sonda)
  const ms = window.ckMevsim ? ckMevsim().ad : null;
  if (ms === "kis" && (g.atki || r() < .41)) { g.atki = karsitAtki(g.ust); delete g.kravat; }
  if (ms === "yaz" && !g.gozluk && yas !== "yasli" && r() < .3) { g.gozluk = true; g.gunes = true; }
  return g;
}
function sacArka(c, g, hy) {
  c.fillStyle = g.sacTip === "basortu" ? g.basortu : g.sac;
  if (g.sacTip === "uzun") { c.beginPath(); c.moveTo(-19, hy - 4); c.quadraticCurveTo(-24, hy + 18, -18, hy + 26); c.lineTo(18, hy + 26); c.quadraticCurveTo(24, hy + 18, 19, hy - 4); c.closePath(); c.fill(); }
  else if (g.sacTip === "topuz") { c.beginPath(); c.arc(0, hy - 20, 8, 0, TAU); c.fill(); }
  else if (g.sacTip === "atkuyrugu") { c.beginPath(); c.moveTo(12, hy - 14); c.quadraticCurveTo(30, hy - 8, 24, hy + 16); c.quadraticCurveTo(18, hy + 4, 10, hy - 4); c.fill(); }
  else if (g.sacTip === "kivircik") { for (let a = -.3; a <= Math.PI + .3; a += .42) { c.beginPath(); c.arc(Math.cos(a + Math.PI) * 19, hy + Math.sin(a + Math.PI) * 17 + 3, 7.5, 0, TAU); c.fill(); } c.beginPath(); c.arc(-17, hy + 9, 6.5, 0, TAU); c.arc(17, hy + 9, 6.5, 0, TAU); c.fill(); }
  else if (g.sacTip === "basortu") { c.beginPath(); c.moveTo(-23, hy - 2); c.quadraticCurveTo(-26, hy + 22, -30, hy + 34); c.lineTo(30, hy + 34); c.quadraticCurveTo(26, hy + 22, 23, hy - 2); c.closePath(); c.fill(); c.beginPath(); c.arc(0, hy - 1, 23, 0, TAU); c.fill(); }
}
function sacOn(c, g, hy) {
  const tip = g.sacTip;
  c.fillStyle = g.sac;
  if (tip === "kisa" || tip === "uzun" || tip === "atkuyrugu" || tip === "topuz") {
    c.beginPath(); c.arc(0, hy, 19.2, Math.PI * 1.04, Math.PI * 1.96);
    if (tip === "kisa") { c.lineTo(15, hy - 7); c.quadraticCurveTo(5, hy - 14, -5, hy - 10); c.quadraticCurveTo(-12, hy - 8, -18.6, hy - 4); }
    else { c.lineTo(17.5, hy + (tip === "uzun" ? 10 : 2)); c.lineTo(14, hy - 6); c.quadraticCurveTo(2, hy - 13, -2, hy - 11); c.quadraticCurveTo(-10, hy - 12, -14, hy - 6); c.lineTo(-17.5, hy + (tip === "uzun" ? 10 : 2)); }
    c.closePath(); c.fill();
  } else if (tip === "kivircik") {
    for (let a = Math.PI * 1.05; a <= Math.PI * 1.96; a += .3) { c.beginPath(); c.arc(Math.cos(a) * 15.5, hy + Math.sin(a) * 14, 6.2, 0, TAU); c.fill(); }
  } else if (tip === "kel") {
    c.beginPath(); c.arc(-15.5, hy - 1, 5, Math.PI * .5, Math.PI * 1.5); c.fill(); c.beginPath(); c.arc(15.5, hy - 1, 5, Math.PI * 1.5, Math.PI * .5); c.fill();
    c.fillStyle = "rgba(255,255,255,.22)"; elips(c, -6, hy - 13, 5, 2.5, -.4); c.fill();
  } else if (tip === "basortu") {
    c.fillStyle = g.basortu; c.beginPath(); c.arc(0, hy - 1, 21.5, Math.PI * .98, Math.PI * 2.02); c.quadraticCurveTo(12, hy - 13, 0, hy - 14); c.quadraticCurveTo(-12, hy - 13, -21.5, hy - 1); c.fill();
    c.fillStyle = "rgba(255,255,255,.15)"; c.beginPath(); c.arc(0, hy - 1, 21.5, Math.PI * 1.15, Math.PI * 1.45); c.lineTo(0, hy - 14); c.fill();
  } else if (tip === "kasket") {
    c.fillStyle = g.sac; c.fillRect(-18, hy - 6, 5, 7); c.fillRect(13, hy - 6, 5, 7);
    c.fillStyle = g.sapka; c.beginPath(); c.arc(0, hy - 4, 19.5, Math.PI, 0); c.fill();
    c.fillStyle = karisim(g.sapka, "#000000", .25); elips(c, 9, hy - 4, 16, 4.2); c.fill();
    c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(0, hy - 4, 19.5, Math.PI * 1.2, Math.PI * 1.45); c.lineTo(0, hy - 4); c.fill();
  } else if (tip === "bere") {
    c.fillStyle = g.sapka; c.beginPath(); c.arc(0, hy - 3, 20, Math.PI, 0); c.fill();
    c.fillStyle = karisim(g.sapka, "#000000", .22); yuvarlakDortgen(c, -20.5, hy - 7, 41, 7, 3); c.fill();
    c.fillStyle = karisim(g.sapka, "#ffffff", .35); c.beginPath(); c.arc(0, hy - 24, 4.6, 0, TAU); c.fill();
  } else if (tip === "sapka") {
    c.fillStyle = g.sac; c.fillRect(-18, hy - 5, 4, 6); c.fillRect(14, hy - 5, 4, 6);
    c.fillStyle = g.sapka; elips(c, 0, hy - 9, 25, 5); c.fill(); yuvarlakDortgen(c, -14, hy - 26, 28, 18, 6); c.fill();
    c.fillStyle = karisim(g.sapka, "#000000", .35); c.fillRect(-14, hy - 13, 28, 4);
  } else if (tip === "asci") {
    c.fillStyle = g.sac; c.fillRect(-18, hy - 6, 4, 7); c.fillRect(14, hy - 6, 4, 7);
    c.fillStyle = "#ffffff"; c.strokeStyle = "#d9d2c6"; c.lineWidth = 1.2;
    [[-10, hy - 23, 9], [10, hy - 23, 9], [0, hy - 28, 10.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); });
    yuvarlakDortgen(c, -17, hy - 17, 34, 9, 2); c.fill(); c.stroke();
  } else if (tip === "usta") {   // altın usta başlığı (süs): uzun aşçı başlığı, altın şerit, önünde küçük simit işareti
    c.fillStyle = g.sac; c.fillRect(-18, hy - 6, 4, 7); c.fillRect(14, hy - 6, 4, 7);
    c.fillStyle = "#ffffff"; c.strokeStyle = "#d9d2c6"; c.lineWidth = 1.2;
    yuvarlakDortgen(c, -14, hy - 34, 28, 22, 3); c.fill(); c.stroke();
    [[-9, hy - 33, 7], [9, hy - 33, 7], [0, hy - 36, 7.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); });
    c.fillStyle = "#f6c453"; c.strokeStyle = "#b8862e"; yuvarlakDortgen(c, -17, hy - 17, 34, 9, 2); c.fill(); c.stroke();
    c.strokeStyle = "#a0521d"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, hy - 25, 4.4, 0, TAU); c.stroke();
  }
}
// ---------- Karakter duruşu (çekicilik aşama 4; TASARIM § 4.1) ----------
// Kollar (yan · al · salla · alkis · cene · eller …), yeni yüzler (saskin · dusunceli · nazik), 3–5 sn'de bir göz kırpma,
// bekleme hareketleri (müdavime özgü ya da müşteriye rastgele verilen) ve sevinç / üzüntü tepkileri.
// Az harekette bekleme hareketi, zıplama ve dans yoktur; göz kırpma ve yüz ifadesi kalır.
const MUDAVIM_BEKLE = { nevin: "gozluk", kerem: "zipla", melis: "keman", sinan: "saat", rasim: "sakal" };
const BEKLE_TURLER = ["bakin", "gazete", "saat", "egil"];
function kisiPoz(ruh, m) {
  const p = { yuz: ruh, kol: "yan", kt: 0, bak: 0, asagi: 0, zip: 0, egil: 0, dans: 0, bas: 0, tepki: null };
  if (!m) return p;
  const az = ERIS.az;
  if (ruh === "bekle") {
    if (m.kizgin > 0) { p.yuz = "saskin"; p.kol = "eller"; p.kt = 1 - m.kizgin; return p; }   // yanlış ürün: şaşkın yüz (sarsıntının yerine)
    const h = m.hareket;
    if (h && !az) {
      const o = Math.sin(Math.min(1, h.t / h.sure) * Math.PI);   // 0 → 1 → 0
      p.kt = h.t; p.o = o;
      if (h.tur === "bakin") { p.bak = Math.sin(h.t * 5.2) * 2.4; p.bas = p.bak * .018; }
      else if (h.tur === "egil") { p.egil = o * 4; p.asagi = o; }
      else if (h.tur === "dusun") { p.yuz = "dusunceli"; p.kol = "cene"; }
      else if (h.tur === "zipla") { p.zip = Math.abs(Math.sin(h.t * 8)) * 4.5; p.bak = 2.2; p.yuz = "mutlu"; }
      else { p.kol = h.tur; if (h.tur === "gazete" || h.tur === "saat") { p.asagi = 1; p.bak = h.tur === "saat" ? -1.6 : 0; } }
    }
    return p;
  }
  if (ruh === "mutlu" && m.durum === "mutlu") {   // servis sevinci: iki kol öne (al, 0,3 sn), sonra el sallar; müdavimin kendi tepkisi
    const t = m.t; p.kt = t;
    if (t < .3) p.kol = "al";
    else if (t < 1.6) {
      p.kol = { kerem: "kaldir", sinan: "kravat", rasim: "yan", melis: "yan" }[m.id] || "salla"; p.tepki = m.id || null;
      if (m.id === "melis" && !az) p.dans = Math.sin(t * 8) * 3;
    }
    return p;
  }
  if (ruh === "uzgun") {   // kaçarken: müdavimin kendi üzüntüsü (Nevin gülümseyip başını sallar; Kaptan gibi kimse ağlamaz demiyoruz, sıradan müşteri dudak büker)
    p.kt = m.t;
    if (m.id === "nevin") { p.yuz = "nazik"; p.bas = az ? 0 : Math.sin(m.t * 6) * .07; }
    else if (m.id === "melis") p.kol = "saril";
    else if (m.id === "rasim" && m.t < 1.4) p.kol = "sapka";
    else if (m.id === "kerem") p.tepki = "keremUzgun";
  }
  return p;
}
// omuzdan ele kalın, yuvarlak uçlu kol ve ten renginde el (ceket renginin biraz koyusu: gövdeden ayrılsın)
function kolCiz(c, g, sx, sy, kx, ky, hx, hy, el) {
  c.strokeStyle = karisim(g.ust, "#000000", .16); c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(kx, ky, hx, hy); c.stroke();
  c.fillStyle = g.ten; c.strokeStyle = karisim(g.ten, "#6a3a1a", .4); c.lineWidth = 1.2;
  c.beginPath(); c.arc(hx, hy, el || 4.6, 0, TAU); c.fill(); c.stroke();
}
function kisiCiz(c, g, x, y, boy, ruh, zm, m, poz) {
  const cocuk = g.yas === "cocuk", u = boy / 100 * (cocuk ? .82 : 1);
  const p = poz ? Object.assign(kisiPoz(ruh, null), poz) : kisiPoz(ruh, m), yuz = p.yuz;
  const nefes = ERIS.az ? 0 : Math.sin(zm * 2.2) * .8, endise = yuz === "bekle" && m && m.sabir / m.sabirTop < .3;   // az harekette nefes yok, göz kırpma kalır
  c.save(); c.translate(x + p.dans * u, y - p.zip * u); c.scale(u, u); c.lineJoin = "round"; c.lineCap = "round";
  const hy = -64 + nefes * .25 + p.egil, gy = -42 + nefes * .3 + p.egil * .4;
  // arka eşyalar (olta ucu hafifçe sallanır; şaşkınken seğirir; Rasim'in sevincinde oltaya küçük bir balık takılır)
  if (g.olta) {
    const sal = ERIS.az ? 0 : Math.sin(zm * 1.7) * 2 + (yuz === "saskin" ? Math.sin(zm * 40) * 2.5 : 0);
    c.strokeStyle = "#5b4630"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-24, 8); c.lineTo(36 + sal * .4, -118); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = .8; c.beginPath(); c.moveTo(36 + sal * .4, -118); c.quadraticCurveTo(48 + sal, -86, 45 + sal, -60); c.stroke();
    if (p.tepki === "rasim") {   // balık adlandırılmaz (hikâyeyi ele vermez)
      const k = ERIS.az ? 0 : Math.sin(zm * 14) * .35;
      c.save(); c.translate(45 + sal, -56); c.rotate(1.4 + k); c.fillStyle = "#9fc4d8"; elips(c, 0, 0, 7, 3.6); c.fill();
      c.beginPath(); c.moveTo(-6, 0); c.lineTo(-11, -4); c.lineTo(-11, 4); c.closePath(); c.fill(); c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(4, -1, .9, 0, TAU); c.fill(); c.restore();
    }
  }
  if (g.keman && p.kol !== "keman") {
    c.save(); c.translate(24, -50); c.rotate(.42);
    c.fillStyle = "#8a4318"; elips(c, 0, 14, 10, 15); c.fill(); c.fillStyle = "#5a2a0e"; c.fillRect(-1.8, -30, 3.6, 30); c.beginPath(); c.arc(0, -32, 3.6, 0, TAU); c.fill();
    c.restore();
  }
  sacArka(c, g, hy);
  // gövde
  c.fillStyle = g.ust;
  c.beginPath(); c.moveTo(-31, 14); c.lineTo(-31, gy + 16); c.quadraticCurveTo(-31, gy, -15, gy - 1); c.lineTo(15, gy - 1); c.quadraticCurveTo(31, gy, 31, gy + 16); c.lineTo(31, 14); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.moveTo(10, gy - 1); c.quadraticCurveTo(31, gy, 31, gy + 16); c.lineTo(31, 14); c.lineTo(15, 14); c.closePath(); c.fill();
  const ten = g.ten, koyuTen = karisim(ten, "#7a4a2a", .22);
  c.fillStyle = koyuTen; c.fillRect(-6, gy - 11, 12, 12);
  if (g.kravat) {
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(-9, gy - 1); c.lineTo(0, gy + 8); c.lineTo(9, gy - 1); c.closePath(); c.fill();
    c.fillStyle = g.kravat; c.beginPath(); c.moveTo(-3, gy + 1); c.lineTo(3, gy + 1); c.lineTo(2, gy + 4); c.lineTo(4.5, gy + 24); c.lineTo(0, gy + 29); c.lineTo(-4.5, gy + 24); c.lineTo(-2, gy + 4); c.closePath(); c.fill();
  }
  if (g.fular) { c.fillStyle = g.fular; c.beginPath(); c.moveTo(-11, gy - 1); c.lineTo(11, gy - 1); c.lineTo(0, gy + 12); c.closePath(); c.fill(); c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(-26, gy + 18, 52, 2); }
  if (g.atki) { c.fillStyle = g.atki; yuvarlakDortgen(c, -13, gy - 5, 26, 9, 4); c.fill(); yuvarlakDortgen(c, 4, gy + 1, 7, 20, 3); c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(5, gy + 14, 5, 2); }
  if (g.kolye) { c.fillStyle = "#fffaf0"; for (let k = -4; k <= 4; k++) { c.beginPath(); c.arc(k * 3, gy + 4 + (16 - k * k) * .25, 1.4, 0, TAU); c.fill(); } }
  // kollar: el boynun altındaysa başın arkasında kalır, yüze uzanan el (çene, gözlük, sakal) yüzün üstüne çizilir
  const kt = p.kt, sy = gy + 7, yanY = -11 + nefes * .3;
  const kollar = [];   // [omuzX, kontrolX, kontrolY, elX, elY, elYarıçap]
  const yan = s => [s * 25, s * 34, gy + 24, s * 31, yanY, 4.6];
  const L = yan(-1), R = yan(1);
  if (p.kol === "al") { const a = Math.min(1, kt / .3), e = a * (2 - a); [L, R].forEach((k, i) => { const s = i ? 1 : -1; k[1] = s * (34 - 4 * e); k[2] = gy + 24 + 2 * e; k[3] = s * (31 - 19 * e); k[4] = yanY + 5 * e; k[5] = 4.6 + e; }); }
  else if (p.kol === "salla") { const w = ERIS.az ? 0 : Math.sin(kt * 16) * 5; R[1] = 38; R[2] = gy + 4; R[3] = 31 + w; R[4] = hy - 10; }
  else if (p.kol === "kaldir") { R[1] = 34; R[2] = gy - 4; R[3] = 24; R[4] = hy - 26; }
  else if (p.kol === "kravat") { R[1] = 24; R[2] = gy + 22; R[3] = 3; R[4] = gy + 5; }
  else if (p.kol === "alkis") { const a = ERIS.az ? .5 : Math.abs(Math.sin(kt * 14)); [L, R].forEach((k, i) => { const s = i ? 1 : -1; k[1] = s * 30; k[2] = gy + 26; k[3] = s * (3 + a * 7); k[4] = gy + 14; k[5] = 4.8; }); }
  else if (p.kol === "cene") { R[1] = 30; R[2] = gy + 16; R[3] = 8; R[4] = hy + 17; }
  else if (p.kol === "eller") { [L, R].forEach((k, i) => { const s = i ? 1 : -1; k[1] = s * 35; k[2] = gy + 14; k[3] = s * 33; k[4] = gy - 3; }); }
  else if (p.kol === "saat") { L[1] = -30; L[2] = gy + 24; L[3] = -7; L[4] = gy + 8; }
  else if (p.kol === "gazete") { const o = .35 + .65 * (p.o || 0); [L, R].forEach((k, i) => { const s = i ? 1 : -1; k[1] = s * 32; k[2] = gy + 24; k[3] = s * 21 * o; k[4] = gy + 15; }); }
  else if (p.kol === "gozluk") { R[1] = 26; R[2] = gy + 10; R[3] = 1; R[4] = hy - 3; R[5] = 3.8; }
  else if (p.kol === "keman") { const w = ERIS.az ? 0 : Math.sin(kt * 10) * 6; L[1] = -34; L[2] = gy; L[3] = -27; L[4] = gy - 10; R[1] = 28; R[2] = gy + 20; R[3] = 12 + w; R[4] = gy + 9; }
  else if (p.kol === "sakal") { R[1] = 28; R[2] = gy + 14; R[3] = 5; R[4] = hy + 19 + (ERIS.az ? 0 : Math.sin(kt * 7) * 2.5); }
  else if (p.kol === "saril") { [L, R].forEach((k, i) => { const s = i ? 1 : -1; k[1] = s * 30; k[2] = gy + 24; k[3] = -s * 6; k[4] = gy + 16; }); }
  else if (p.kol === "sapka") { R[1] = 34; R[2] = gy + 2; R[3] = 15; R[4] = hy - 16; }
  kollar.push(L, R);
  const kolBas = k => kolCiz(c, g, k[0], sy, k[1], k[2], k[3], k[4], k[5]);
  if (p.kol === "gazete") {   // gazete: iki elin arasında açılıp kapanır
    const o = .35 + .65 * (p.o || 0), gw = 21 * o;
    c.fillStyle = "#f1ece1"; c.fillRect(-gw, gy + 3, gw * 2, 25); c.fillStyle = "rgba(60,50,40,.45)";
    for (let k = 0; k < 5; k++) c.fillRect(-gw + 3, gy + 7 + k * 4, gw * 2 - 6 - (k % 2) * 6, 1.6);
    c.fillStyle = "rgba(60,50,40,.7)"; c.fillRect(-gw + 3, gy + 4.5, gw * 1.2, 2);
  }
  if (p.kol === "keman") {   // keman çenenin altında, yay sağ elde
    c.save(); c.translate(-13, gy + 4); c.rotate(-.95); c.fillStyle = "#8a4318"; elips(c, 0, 8, 7, 10); c.fill(); c.fillStyle = "#5a2a0e"; c.fillRect(-1.4, -18, 2.8, 18); c.restore();
  }
  kollar.forEach(k => { if (k[4] > gy) kolBas(k); });
  if (p.kol === "saat") { c.fillStyle = "#3a2a20"; c.fillRect(-10.5, gy + 4.5, 4, 7); c.fillStyle = "#f6f1e4"; c.beginPath(); c.arc(-8.5, gy + 8, 2.6, 0, TAU); c.fill(); c.strokeStyle = "#3a2a20"; c.lineWidth = .8; c.stroke(); }
  if (p.kol === "keman") { c.strokeStyle = "#e9dcc0"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(R[3] + 4, R[4] - 3); c.lineTo(R[3] - 26, R[4] - 12); c.stroke(); }
  // baş (başını sallarken ya da etrafa bakınırken boyundan hafifçe döner)
  if (p.bas) { c.save(); c.translate(0, gy); c.rotate(p.bas); c.translate(0, -gy); }
  c.fillStyle = ten; c.beginPath(); c.arc(-18, hy + 1, 4.2, 0, TAU); c.arc(18, hy + 1, 4.2, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, hy, 18.5, 0, TAU); c.fill();
  if (g.sakal) { c.fillStyle = g.sakal; c.beginPath(); c.moveTo(-17.5, hy + 1); c.quadraticCurveTo(-16, hy + 23, 0, hy + 26); c.quadraticCurveTo(16, hy + 23, 17.5, hy + 1); c.quadraticCurveTo(10, hy + 10, 0, hy + 9); c.quadraticCurveTo(-10, hy + 10, -17.5, hy + 1); c.fill(); }
  // şaşkınken şapka / kasket / bere havaya kalkar
  const sapkaZip = yuz === "saskin" && ["kasket", "bere", "sapka"].includes(g.sacTip) ? -5 * Math.sin(Math.min(1, p.kt * 3) * Math.PI) : 0;
  if (sapkaZip) { c.save(); c.translate(0, sapkaZip); sacOn(c, g, hy); c.restore(); } else sacOn(c, g, hy);
  // yüz · göz kırpma: her karakter kendi aralığıyla (3–5 sn), 0,12 sn (portre ve resimli panelde kırpmaz)
  const goz = 6.5, gzy = hy - 1, kAra = 3 + (m ? (m.faz * 7.3) % 2 : 0), kirp = m && yuz !== "mutlu" && yuz !== "nazik" ? (zm % kAra) < .12 : false;
  const bx = sinirla(p.bak * .5, -1.3, 1.3) + (yuz === "dusunceli" ? 1.5 : 0), by = p.asagi * 1.1 - (yuz === "dusunceli" ? 1 : 0);
  c.fillStyle = "#2b1d14"; c.strokeStyle = "#2b1d14"; c.lineWidth = 1.9;
  if (yuz === "mutlu") { [-1, 1].forEach(s => { c.beginPath(); c.arc(s * goz, gzy + 1.5, 3, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }); }
  else if (yuz === "nazik") { [-1, 1].forEach(s => { c.beginPath(); c.arc(s * goz, gzy + .5, 2.6, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }); }
  else if (kirp) { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * goz - 2.5, gzy); c.lineTo(s * goz + 2.5, gzy); c.stroke(); }); }
  else if (yuz === "saskin") { [-1, 1].forEach(s => { c.fillStyle = "#ffffff"; elips(c, s * goz, gzy, 3.7, 4.3); c.fill(); c.lineWidth = 1; c.stroke(); c.fillStyle = "#2b1d14"; c.beginPath(); c.arc(s * goz, gzy, 2.1, 0, TAU); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(s * goz + .8, gzy - 1, .7, 0, TAU); c.fill(); }); }
  else { [-1, 1].forEach(s => { c.fillStyle = "#2b1d14"; elips(c, s * goz + bx, gzy + by, 2.3, 2.8); c.fill(); c.fillStyle = "#ffffff"; elips(c, s * goz + bx + .8, gzy + by - 1, .8, .8); c.fill(); }); }
  c.lineWidth = 1.6; c.strokeStyle = karisim(g.sacTip === "basortu" ? "#3a2618" : g.sac, "#000000", .3);
  [-1, 1].forEach(s => {
    const ic = endise || yuz === "uzgun";
    let a = gzy - (ic ? 7.6 : 6.4), b = gzy - (ic ? 5.4 : yuz === "mutlu" ? 7 : 6.4);
    if (yuz === "saskin") { a = gzy - 9.6; b = gzy - 9.2; }
    else if (yuz === "dusunceli" && s < 0) { a = gzy - 9; b = gzy - 8.6; }   // tek kaş yukarıda
    c.beginPath(); c.moveTo(s * (goz - 3.2), a); c.lineTo(s * (goz + 3.4), b); c.stroke();
  });
  c.fillStyle = "rgba(240,110,110,.3)"; elips(c, -11, hy + 5, 3.6, 2.4); c.fill(); elips(c, 11, hy + 5, 3.6, 2.4); c.fill();
  if (g.cil) { c.fillStyle = "rgba(150,80,40,.45)"; [[-12, 3], [-9.5, 5], [-13, 6.5], [12, 3], [9.5, 5], [13, 6.5]].forEach(([a, b]) => { c.beginPath(); c.arc(a, hy + b, .8, 0, TAU); c.fill(); }); }
  c.strokeStyle = "rgba(120,60,30,.55)"; c.lineWidth = 1.4; c.beginPath(); c.arc(bx * .4, hy + 3, 2.2, .2 * Math.PI, .8 * Math.PI); c.stroke();
  c.strokeStyle = "#5a2a1a"; c.lineWidth = 1.8;
  if (yuz === "mutlu") { c.fillStyle = "#7a2a1e"; c.beginPath(); c.moveTo(-5.5, hy + 8); c.quadraticCurveTo(0, hy + 16, 5.5, hy + 8); c.closePath(); c.fill(); c.fillStyle = "#e86a6a"; elips(c, 0, hy + 11.8, 2.6, 1.4); c.fill(); }
  else if (yuz === "saskin") { c.fillStyle = "#7a2a1e"; elips(c, 0, hy + 10.5, 2.7, 3.5); c.fill(); }   // "o" ağız
  else if (yuz === "dusunceli") { c.beginPath(); c.moveTo(-1.5, hy + 9.5); c.quadraticCurveTo(2, hy + 8.6, 5, hy + 8.2); c.stroke(); }   // ağız yana kaymış
  else if (yuz === "nazik") { c.beginPath(); c.arc(0, hy + 6.5, 3.6, .25 * Math.PI, .75 * Math.PI); c.stroke(); }   // "Bir dahakine!" gülümsemesi
  else if (yuz === "uzgun") { c.beginPath(); c.arc(0, hy + 14, 4.6, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); c.fillStyle = "#8fd3ff"; c.beginPath(); c.moveTo(goz + 1, gzy + 3); c.quadraticCurveTo(goz + 3.4, gzy + 7, goz + 1, gzy + 8.4); c.quadraticCurveTo(goz - 1.4, gzy + 7, goz + 1, gzy + 3); c.fill(); }
  else if (endise) { c.beginPath(); c.moveTo(-3.6, hy + 10.5); c.quadraticCurveTo(0, hy + 9, 3.6, hy + 10.5); c.stroke(); }
  else { c.beginPath(); c.arc(bx * .4, hy + 7, 4.6, .2 * Math.PI, .8 * Math.PI); c.stroke(); }
  if (g.biyik) { c.fillStyle = g.sakal || g.sac; c.beginPath(); c.moveTo(-7.5, hy + 7); c.quadraticCurveTo(-3.5, hy + 3.6, 0, hy + 5.6); c.quadraticCurveTo(3.5, hy + 3.6, 7.5, hy + 7); c.quadraticCurveTo(3.5, hy + 8.4, 0, hy + 7); c.quadraticCurveTo(-3.5, hy + 8.4, -7.5, hy + 7); c.fill(); }
  if (g.gozluk) {   // Nevin Öğretmen şaşırınca gözlüğü burnunun ucuna kayar; gözlüğünü iterken biraz yukarı kalkar
    const gk = yuz === "saskin" ? 3.6 : p.kol === "gozluk" ? -1.2 * (p.kt < .6 ? 1 : 0) : 0, gg = gzy + gk;
    if (g.gunes) { c.fillStyle = "rgba(24,24,34,.88)"; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * goz, gg, 5.2, 0, TAU); c.fill(); }); }
    c.strokeStyle = "#3a2a20"; c.lineWidth = 1.5; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * goz, gg, 5.2, 0, TAU); c.stroke(); }); c.beginPath(); c.moveTo(-1.4, gg - .5); c.lineTo(1.4, gg - .5); c.stroke();
    c.fillStyle = "rgba(255,255,255,.18)"; elips(c, -goz - 1.5, gg - 1.5, 1.8, 1, -.6); c.fill();
  }
  if (g.kalem) { c.strokeStyle = "#d6453d"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-11, hy - 26); c.lineTo(9, hy - 16); c.stroke(); c.strokeStyle = "#f3d3a0"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(9, hy - 16); c.lineTo(12, hy - 14.5); c.stroke(); }
  if (g.ter && (ruh === "bekle")) { const sy = ERIS.az ? .3 : (zm * 1.4) % 1; c.fillStyle = `rgba(150,215,255,${.9 - sy * .6})`; c.beginPath(); c.moveTo(19, hy - 10 + sy * 6); c.quadraticCurveTo(22.5, hy - 4 + sy * 6, 19, hy - 2 + sy * 6); c.quadraticCurveTo(15.5, hy - 4 + sy * 6, 19, hy - 10 + sy * 6); c.fill(); }
  if (g.marti) {   // omzundaki martı: Kerem sevinince kanat çırpar, üzülünce başını onun omzuna yaslar
    const by = gy - 4 + (ERIS.az ? 0 : Math.sin(zm * 3) * .8), cirp = p.tepki === "kerem" && !ERIS.az, yasla = p.tepki === "keremUzgun";
    const bbx = yasla ? 27 : 31, bby = yasla ? by - 2.5 : by - 5;
    c.fillStyle = "#ffffff"; elips(c, 25, by, 9, 5.5); c.fill(); c.beginPath(); c.arc(bbx, bby, 4, 0, TAU); c.fill();
    c.fillStyle = "#9aa4ae"; elips(c, 22, by - 1.5 - (cirp ? 3 : 0), 7, 3.4, cirp ? -.25 - .6 - Math.sin(zm * 30) * .5 : -.25); c.fill();
    c.fillStyle = "#f2b134"; c.beginPath(); c.moveTo(bbx + 3.5, bby - .5); c.lineTo(bbx + 8, bby + .6); c.lineTo(bbx + 3.5, bby + 1.6); c.fill();
    c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(bbx + 1.2, bby - 1, .9, 0, TAU); c.fill();
  }
  if (p.bas) c.restore();
  // yüze uzanan eller (çene, gözlük, sakal, şapka, el sallama) yüzün üstünde
  kollar.forEach(k => { if (k[4] <= gy) kolBas(k); });
  if (p.kol === "kaldir") { c.strokeStyle = "#c98a3e"; c.lineWidth = 4; c.beginPath(); c.arc(R[3], R[4] - 8, 6.5, 0, TAU); c.stroke(); }
  // müdavim tepkileri: Nevin havaya kırmızı ✓ çizer (0,8 sn) · Melis'in notaları yükselir (♪ ♫)
  if (p.tepki === "nevin" && p.kt > .3) {
    const a = Math.min(1, (p.kt - .3) / .45), x0 = 38, y0 = hy - 26;
    c.strokeStyle = "#d6453d"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x0, y0);
    if (a < .35) c.lineTo(x0 + 6 * a / .35, y0 + 6 * a / .35); else { c.lineTo(x0 + 6, y0 + 6); c.lineTo(x0 + 6 + 12 * (a - .35) / .65, y0 + 6 - 17 * (a - .35) / .65); }
    c.stroke();
  }
  if ((p.kol === "keman" || p.tepki === "melis") && !ERIS.az) {
    c.fillStyle = "#fff4e2"; c.strokeStyle = "rgba(40,20,10,.6)"; c.lineWidth = 2; c.font = `900 13px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
    ["♪", "♫"].forEach((n, i) => { const lt = p.kt - i * .35; if (lt < 0 || lt > 1.1) return; c.globalAlpha = 1 - lt / 1.1; const nx = -26 - i * 8 + Math.sin(lt * 6) * 3, ny = hy - 18 - lt * 22; c.strokeText(n, nx, ny); c.fillText(n, nx, ny); });
    c.globalAlpha = 1;
  }
  c.restore();
}
const portreOnbellek = {};
function portreCiz(g, ruh, poz) {
  const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d");
  x.fillStyle = g.sen ? "#ffe3b0" : "#f6e2c4"; x.beginPath(); x.arc(56, 56, 56, 0, TAU); x.fill();
  x.save(); x.beginPath(); x.arc(56, 56, 56, 0, TAU); x.clip();
  // duruşlu portre (özette simitçi: alkış ya da elini çenesine koymuş) biraz uzaktan çizilir, eller görünsün
  if (poz) kisiCiz(x, g, 56, g.yas === "cocuk" ? 116 : 126, 120, ruh || "mutlu", 0, null, poz);
  else kisiCiz(x, g, 56, g.yas === "cocuk" ? 132 : 148, 142, ruh || "mutlu", 0, null);
  x.restore();
  return c.toDataURL();
}
function portre(id) {
  if (!portreOnbellek[id]) portreOnbellek[id] = portreCiz(id === "sen" ? simitciGorunus() : MUDAVIMLER[id].gorunus);
  return portreOnbellek[id];
}

// ---------- Sahne: gökyüzü, mahalle manzarası, tente ----------
function gokCiz(c, w, h, mh, hv) {
  const renk = HAVA_GOK[hv.tur][hv.gunduz ? 1 : 0];
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, renk[0]); g.addColorStop(1, renk[1]);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const acik = hv.tur === "acik" || hv.tur === "bulut", vakit = MAHALLELER[mh].vakit;
  if (hv.gunduz && acik) {
    const ton2 = { sabah: "rgba(255,196,170,.5)", aksam: "rgba(255,140,70,.6)", ogle: "rgba(255,250,225,.25)" }[vakit];
    const t2 = c.createLinearGradient(0, h * .2, 0, h * .75); t2.addColorStop(0, "rgba(255,255,255,0)"); t2.addColorStop(1, ton2); c.fillStyle = t2; c.fillRect(0, 0, w, h);
    const [gx, gy] = { sabah: [w * .18, h * .34], ogle: [w * .55, h * .2], aksam: [w * .84, h * .4] }[vakit], gr = Math.max(10, w * .04);
    const hale = c.createRadialGradient(gx, gy, gr * .4, gx, gy, gr * 3.2); hale.addColorStop(0, vakit === "aksam" ? "rgba(255,190,120,.9)" : "rgba(255,244,180,.9)"); hale.addColorStop(1, "rgba(255,240,170,0)");
    c.fillStyle = hale; c.beginPath(); c.arc(gx, gy, gr * 3.2, 0, TAU); c.fill();
    c.fillStyle = vakit === "aksam" ? "#ffcf8a" : "#fff6c4"; c.beginPath(); c.arc(gx, gy, gr, 0, TAU); c.fill();
  }
  if (!hv.gunduz && acik) {
    const R = rastgele(17), parlak = hv.tur === "acik" ? 1 : .4;
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,240,${(.35 + R() * .5) * parlak})`; c.beginPath(); c.arc(R() * w, R() * h * .55, R() * 1.2 + .3, 0, TAU); c.fill(); }
    const ax = w * .8, ay = h * .26, ar = Math.max(8, w * .03);
    c.fillStyle = "rgba(255,243,207,.15)"; c.beginPath(); c.arc(ax, ay, ar * 2.4, 0, TAU); c.fill();
    c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(ax, ay, ar, 0, TAU); c.fill();
    c.fillStyle = renk[0]; c.beginPath(); c.arc(ax + ar * .45, ay - ar * .25, ar * .85, 0, TAU); c.fill();
  }
}
function pencereCiz(c, l, gece, R) {
  l.forEach(([x, y, pw, ph]) => {
    const yanik = gece && R() < .62;
    if (yanik) { c.fillStyle = "rgba(255,210,122,.22)"; c.fillRect(x - 2, y - 2, pw + 4, ph + 4); }
    c.fillStyle = yanik ? "#ffd27a" : gece ? "#262b45" : "#cde7f3"; c.fillRect(x, y, pw, ph);
    c.fillStyle = gece ? "rgba(0,0,0,.25)" : "rgba(80,60,40,.35)"; c.fillRect(x + pw / 2 - .5, y, 1, ph);
  });
}
function kaldirimCiz(c, w, h, taban, gece, kar, R) {
  const K = koyu(gece);
  c.fillStyle = K(kar ? "#e9eef2" : "#8f857a"); c.fillRect(0, taban, w, h - taban);
  const tas = Math.max(7, (h - taban) / 2.6);
  for (let y = taban + 2, sira = 0; y < h; y += tas * .72, sira++) for (let x = (sira % 2) * tas * .5 - tas; x < w; x += tas) {
    c.fillStyle = K(kar ? (R() < .5 ? "#f7f9fb" : "#dde4ea") : (R() < .5 ? "#a39888" : "#7d7368"));
    yuvarlakDortgen(c, x + 1, y, tas - 2, tas * .6, tas * .2); c.fill();
  }
}
function balatCiz(c, w, h, gece, kar, R) {   // renkli cumbalı evler, tepede Kırmızı Mektep
  const K = koyu(gece), o = w / 400, taban = h * .84, pencereler = [];
  c.fillStyle = K("#8fae96");
  c.beginPath(); c.moveTo(0, h * .6); c.quadraticCurveTo(w * .35, h * .45, w * .62, h * .4); c.quadraticCurveTo(w * .85, h * .37, w, h * .5); c.lineTo(w, taban); c.lineTo(0, taban); c.fill();
  const ox = w * .62, oy = h * .41, ow = 70 * o, oh = 26 * o;
  c.fillStyle = K("#b4442f"); c.fillRect(ox - ow / 2, oy - oh, ow, oh + 4 * o);
  c.fillRect(ox - ow / 2 - 5 * o, oy - oh - 9 * o, 10 * o, oh + 13 * o); c.fillRect(ox + ow / 2 - 5 * o, oy - oh - 9 * o, 10 * o, oh + 13 * o);
  c.beginPath(); c.arc(ox, oy - oh, 13 * o, Math.PI, 0); c.fill(); c.fillRect(ox - 2.5 * o, oy - oh - 19 * o, 5 * o, 7 * o);
  for (let k = 0; k < 6; k++) pencereler.push([ox - ow / 2 + 8 * o + k * 10 * o, oy - oh + 8 * o, 4 * o, 7 * o]);
  const renkler = ["#e8574b", "#f2b84b", "#5aa3d9", "#7cc08a", "#e98fb0", "#f08a4b", "#9b7fd1", "#4fb3a9"];
  let x = -8 * o;
  while (x < w) {
    const ew = (40 + R() * 26) * o, eh = h * (.24 + R() * .16), ust = taban - eh, renk = renkler[(R() * renkler.length) | 0];
    c.fillStyle = K(renk); c.fillRect(x, ust, ew, eh);
    c.fillStyle = K("#a9472f"); c.beginPath(); c.moveTo(x - 4 * o, ust); c.lineTo(x + ew / 2, ust - 14 * o); c.lineTo(x + ew + 4 * o, ust); c.closePath(); c.fill();
    if (kar) { c.fillStyle = gece ? "#c9d2e6" : "#ffffff"; c.beginPath(); c.moveTo(x - 4 * o, ust); c.lineTo(x + ew / 2, ust - 14 * o); c.lineTo(x + ew + 4 * o, ust); c.lineTo(x + ew, ust + 3 * o); c.lineTo(x + ew / 2, ust - 9 * o); c.lineTo(x, ust + 3 * o); c.closePath(); c.fill(); }
    const cy = ust + eh * .16, ch = eh * .32;
    c.fillStyle = K(karisim(renk, "#000000", .14)); c.fillRect(x + ew * .12, cy, ew * .76, ch);
    c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(x + ew * .12, cy + ch, ew * .76, 3 * o);
    const n = ew > 52 * o ? 3 : 2;
    for (let k = 0; k < n; k++) pencereler.push([x + ew * .18 + k * (ew * .64 / n) + 1 * o, cy + ch * .18, ew * .64 / n - 3 * o, ch * .58]);
    for (let k = 0; k < 2; k++) pencereler.push([x + ew * (.14 + k * .44), cy + ch + eh * .12, ew * .2, eh * .16]);
    c.fillStyle = K("#6b3d22"); c.fillRect(x + ew * .62, taban - eh * .2, ew * .2, eh * .2);
    x += ew + 3 * o;
  }
  pencereCiz(c, pencereler, gece, R);
  kaldirimCiz(c, w, h, taban, gece, kar, R);
}
const KADIKOY_DENIZ = .5;
function kadikoyCiz(c, w, h, gece, kar, R, hv) {   // iskele, deniz, karşıda Tarihi Yarımada silueti
  const K = koyu(gece), o = w / 400, deniz = h * KADIKOY_DENIZ, taban = h * .84;
  c.fillStyle = K("#7d86a6");
  c.beginPath(); c.moveTo(0, deniz); for (let x = 0; x <= w; x += 10 * o) c.lineTo(x, deniz - (6 + Math.sin(x / (40 * o)) * 3) * o); c.lineTo(w, deniz); c.fill();
  [[.2, 1], [.48, 1.3], [.76, .9]].forEach(([fx, s]) => {
    const x = w * fx, y = deniz - 8 * o;
    c.beginPath(); c.arc(x, y, 9 * s * o, Math.PI, 0); c.fill(); c.fillRect(x - 13 * s * o, y, 26 * s * o, 5 * o);
    [-1, 1].forEach(k => { const mx = x + k * 16 * s * o; c.fillRect(mx - 1.2 * o, y - 24 * s * o, 2.4 * o, 24 * s * o); c.beginPath(); c.moveTo(mx - 1.8 * o, y - 24 * s * o); c.lineTo(mx, y - 31 * s * o); c.lineTo(mx + 1.8 * o, y - 24 * s * o); c.fill(); });
  });
  if (gece) { c.fillStyle = "#ffd98a"; for (let i = 0; i < 30; i++) c.fillRect(R() * w, deniz - (2 + R() * 8) * o, 1.6 * o, 1.6 * o); }
  const aksam = hv.gunduz && (hv.tur === "acik" || hv.tur === "bulut");
  const g = c.createLinearGradient(0, deniz, 0, taban);
  g.addColorStop(0, gece ? "#1b2747" : aksam ? "#e59a6b" : "#6d9ab8"); g.addColorStop(1, gece ? "#0d1530" : "#2f6f9c");
  c.fillStyle = g; c.fillRect(0, deniz, w, taban - deniz);
  if (aksam) { c.fillStyle = "rgba(255,210,140,.35)"; for (let i = 0; i < 12; i++) c.fillRect(w * .84 - (8 + R() * 22) * o, deniz + i * (taban - deniz) / 13, (16 + R() * 40) * o, 1.6 * o); }
  c.strokeStyle = gece ? "rgba(255,220,150,.25)" : "rgba(255,255,255,.35)"; c.lineWidth = 1.2 * o;
  for (let i = 0; i < 26; i++) { const x = R() * w, y = deniz + 6 * o + R() * (taban - deniz - 20 * o); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (6 + R() * 10) * o, y); c.stroke(); }
  const ky = taban - 14 * o;
  c.fillStyle = K("#4a5560"); c.fillRect(0, ky, w, 3 * o); c.fillRect(0, ky + 7 * o, w, 2 * o);
  for (let x = 6 * o; x < w; x += 22 * o) c.fillRect(x, ky, 3 * o, 14 * o);
  kaldirimCiz(c, w, h, taban, gece, kar, R);
}
function eminonuCiz(c, w, h, gece, kar, R) {   // Yeni Cami, Galata Köprüsü'nde oltalar, karşıda Galata Kulesi
  const K = koyu(gece), o = w / 400, deniz = h * .52, taban = h * .84, pencereler = [];
  const tepe = x => deniz - h * .17 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (x / w - .32) / .68)) * Math.PI * .85));
  c.fillStyle = K("#8d97a8"); c.beginPath(); c.moveTo(w * .3, deniz); for (let x = w * .3; x <= w; x += 6 * o) c.lineTo(x, tepe(x)); c.lineTo(w, deniz); c.fill();
  for (let x = w * .36; x < w; x += (9 + R() * 7) * o) {
    const y = tepe(x), bh = (6 + R() * 7) * o, bw = (7 + R() * 5) * o;
    c.fillStyle = K(["#c9b79c", "#d8c6a8", "#b9a98f", "#e0d2b8"][(R() * 4) | 0]); c.fillRect(x, y - bh + 3 * o, bw, bh + (deniz - y));
    if (R() < .5) pencereler.push([x + bw * .3, y - bh + 5 * o, bw * .3, 2.4 * o]);
  }
  const gx = w * .78, gy = tepe(w * .78);
  c.fillStyle = K("#d7c7a6"); c.fillRect(gx - 6 * o, gy - 36 * o, 12 * o, 38 * o);
  c.fillStyle = K("#c2b08e"); c.fillRect(gx - 7.5 * o, gy - 40 * o, 15 * o, 5 * o);
  c.fillStyle = K("#5b6b7d"); c.beginPath(); c.moveTo(gx - 7 * o, gy - 40 * o); c.lineTo(gx, gy - 58 * o); c.lineTo(gx + 7 * o, gy - 40 * o); c.fill();
  for (let k = -1; k <= 1; k++) pencereler.push([gx + k * 3.4 * o - .9 * o, gy - 33 * o, 1.8 * o, 4 * o]);
  const g = c.createLinearGradient(0, deniz, 0, taban); g.addColorStop(0, gece ? "#1b2747" : "#5fa3c9"); g.addColorStop(1, gece ? "#0d1530" : "#2c6d92");
  c.fillStyle = g; c.fillRect(0, deniz, w, taban - deniz);
  c.strokeStyle = gece ? "rgba(255,220,150,.22)" : "rgba(255,255,255,.35)"; c.lineWidth = 1.2 * o;
  for (let i = 0; i < 22; i++) { const x = R() * w, y = deniz + 4 * o + R() * (taban - deniz - 10 * o); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (6 + R() * 10) * o, y); c.stroke(); }
  const ky = deniz + (taban - deniz) * .3;
  c.fillStyle = K("#59606b"); c.fillRect(0, ky, w, 5 * o);
  for (let x = 10 * o; x < w; x += 48 * o) c.fillRect(x, ky + 5 * o, 4 * o, (taban - ky) * .45);
  c.strokeStyle = K("#2c2f36"); c.fillStyle = K("#2c2f36");
  for (let x = 12 * o; x < w; x += (24 + R() * 22) * o) {
    c.fillRect(x, ky - 7 * o, 3 * o, 7 * o); c.beginPath(); c.arc(x + 1.5 * o, ky - 8.6 * o, 1.8 * o, 0, TAU); c.fill();
    c.lineWidth = .9 * o; c.beginPath(); c.moveTo(x + 2 * o, ky - 6 * o); c.lineTo(x + 14 * o, ky - 17 * o); c.stroke();
    c.lineWidth = .5 * o; c.beginPath(); c.moveTo(x + 14 * o, ky - 17 * o); c.lineTo(x + 15 * o, ky + 14 * o); c.stroke();
  }
  const cx0 = w * .2, cyb = taban - 2 * o, s = o * 1.05;
  const tas = K("#ddd0b8"), kursun = K("#97a3ae");
  c.fillStyle = tas; c.fillRect(cx0 - 50 * s, cyb - 30 * s, 100 * s, 30 * s);
  c.fillStyle = kursun; [[-36, 11], [36, 11], [-47, 6], [47, 6]].forEach(([dx, r]) => { c.beginPath(); c.ellipse(cx0 + dx * s, cyb - 30 * s, r * 1.25 * s, r * s, 0, Math.PI, 0); c.fill(); });
  c.fillStyle = tas; c.fillRect(cx0 - 22 * s, cyb - 42 * s, 44 * s, 12 * s);
  c.fillStyle = kursun; [[-26, 12], [26, 12]].forEach(([dx, r]) => { c.beginPath(); c.ellipse(cx0 + dx * s, cyb - 36 * s, r * s, r * .8 * s, 0, Math.PI, 0); c.fill(); });
  c.beginPath(); c.ellipse(cx0, cyb - 42 * s, 22 * s, 20 * s, 0, Math.PI, 0); c.fill();
  c.fillStyle = K("#c9a54a"); c.fillRect(cx0 - .8 * s, cyb - 70 * s, 1.6 * s, 8 * s); c.beginPath(); c.arc(cx0, cyb - 70 * s, 1.8 * s, 0, TAU); c.fill();
  if (kar) { c.fillStyle = gece ? "#c9d2e6" : "#ffffff"; c.beginPath(); c.ellipse(cx0, cyb - 42 * s, 22 * s, 20 * s, 0, Math.PI * 1.15, Math.PI * 1.85); c.lineTo(cx0, cyb - 50 * s); c.fill(); }
  [-1, 1].forEach(k => {
    const mx = cx0 + k * 58 * s;
    c.fillStyle = K("#e3d7c0"); c.fillRect(mx - 3 * s, cyb - 92 * s, 6 * s, 92 * s);
    c.fillRect(mx - 4.6 * s, cyb - 64 * s, 9.2 * s, 2.6 * s); c.fillRect(mx - 4.6 * s, cyb - 80 * s, 9.2 * s, 2.6 * s);
    c.fillStyle = K("#7f8a96"); c.beginPath(); c.moveTo(mx - 3.3 * s, cyb - 92 * s); c.lineTo(mx, cyb - 108 * s); c.lineTo(mx + 3.3 * s, cyb - 92 * s); c.fill();
  });
  c.fillStyle = K("#6b5a48");
  for (let k = -3; k <= 3; k++) { const px = cx0 + k * 12 * s; c.beginPath(); c.moveTo(px - 3 * s, cyb - 6 * s); c.lineTo(px - 3 * s, cyb - 16 * s); c.arc(px, cyb - 16 * s, 3 * s, Math.PI, 0); c.lineTo(px + 3 * s, cyb - 6 * s); c.fill(); }
  pencereCiz(c, pencereler, gece, R);
  kaldirimCiz(c, w, h, taban, gece, kar, R);
}
function manzaraCiz(c, w, h, mh, hv) {
  // kışın (çekicilik aşama 2) manzara hep karlı çizilir: çatılarda kar, sokak lambası halesi
  const R = rastgele({ balat: 11, kadikoy: 23, eminonu: 37 }[mh]), gece = !hv.gunduz, kar = hv.tur === "kar" || (!!window.ckMevsim && ckMevsim().ad === "kis");
  if (mh === "kadikoy") kadikoyCiz(c, w, h, gece, kar, R, hv);
  else if (mh === "eminonu") eminonuCiz(c, w, h, gece, kar, R);
  else balatCiz(c, w, h, gece, kar, R);
}
function vapurCiz(c, x, y, s, gece) {
  c.fillStyle = gece ? "#9aa3b8" : "#ffffff";
  c.beginPath(); c.moveTo(x - 46 * s, y - 8 * s); c.lineTo(x + 46 * s, y - 8 * s); c.lineTo(x + 40 * s, y + 4 * s); c.lineTo(x - 40 * s, y + 4 * s); c.closePath(); c.fill();
  c.fillStyle = gece ? "#5a2a2a" : "#c0392b"; c.fillRect(x - 41 * s, y + 1 * s, 82 * s, 3 * s);
  c.fillStyle = gece ? "#8a93a8" : "#f1f1f1"; c.fillRect(x - 34 * s, y - 16 * s, 68 * s, 8 * s); c.fillRect(x - 24 * s, y - 22 * s, 48 * s, 6 * s);
  c.fillStyle = gece ? "#ffd27a" : "#2f4b66"; for (let k = -30; k <= 26; k += 7) c.fillRect(x + k * s, y - 14 * s, 4 * s, 3 * s);
  c.fillStyle = "#1e1e1e"; c.fillRect(x - 3 * s, y - 34 * s, 7 * s, 12 * s); c.fillStyle = "#f2b134"; c.fillRect(x - 3 * s, y - 30 * s, 7 * s, 3 * s);
  c.fillStyle = "rgba(225,225,225,.5)"; c.beginPath(); c.arc(x - 6 * s, y - 40 * s, 4 * s, 0, TAU); c.arc(x - 13 * s, y - 45 * s, 5 * s, 0, TAU); c.fill();
}
const TENTE_RENK = { balat: ["#d6453d", "#fff1de"], kadikoy: ["#1f8a8a", "#fff1de"], eminonu: ["#2b4a9b", "#f6d27a"] };
function tenteCiz(c, w, yuk, mh, gece, ad, yaziBoy) {
  const [r1, r2] = TENTE_RENK[mh], n = Math.max(6, Math.round(w / 46)), sw = w / n;
  const sus = window.ckTenteSus ? ckTenteSus() : null;   // takılı tente süsü (çekicilik aşama 2): dilim rengi + deseni
  c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(0, 0, w, yuk + sw * .5);
  for (let i = 0; i < n; i++) {
    c.fillStyle = sus ? sus.renk(i) : i % 2 ? r2 : r1;
    c.beginPath(); c.moveTo(i * sw, 0); c.lineTo((i + 1) * sw, 0); c.lineTo((i + 1) * sw, yuk); c.quadraticCurveTo((i + .5) * sw, yuk + sw * .42, i * sw, yuk); c.closePath(); c.fill();
    if (sus && sus.desen) { c.save(); c.clip(); sus.desen(c, i, i * sw, sw, yuk); c.restore(); }
  }
  const g = c.createLinearGradient(0, 0, 0, yuk); g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(.35, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.08)"); c.fillStyle = g; c.fillRect(0, 0, w, yuk);
  const ampul = window.ckTenteMevsim ? ckTenteMevsim(c, w, yuk, n, sw, gece) : false;   // kışın kar şeridi ve buz sarkıtları, yılbaşında ampuller
  if (gece && !ampul) for (let i = 0; i < n; i++) {
    const x = (i + .5) * sw, y = yuk + sw * .3, r = Math.max(2.5, sw * .07);
    const hl = c.createRadialGradient(x, y, 0, x, y, r * 5); hl.addColorStop(0, "rgba(255,220,140,.55)"); hl.addColorStop(1, "rgba(255,220,140,0)");
    c.fillStyle = hl; c.beginPath(); c.arc(x, y, r * 5, 0, TAU); c.fill(); c.fillStyle = "#ffe7a3"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  if (ad) {   // ortada tabela
    c.font = `800 ${yaziBoy}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
    let metin = ad; while (metin.length > 3 && c.measureText(metin).width > w * .7) metin = metin.slice(0, -2) + "…";
    const tw = c.measureText(metin).width + yaziBoy * 1.4, th = yaziBoy * 1.55, ty = yuk * .52;
    c.fillStyle = "rgba(0,0,0,.25)"; yuvarlakDortgen(c, w / 2 - tw / 2 + 2, ty - th / 2 + 3, tw, th, th * .3); c.fill();
    const ts = window.ckTabela ? ckTabela.stil() : null;   // takılı tabela süsü (çini · pirinç)
    if (ts) ts.zemin(c, w / 2 - tw / 2, ty - th / 2, tw, th);
    else {
      c.fillStyle = "#3a2216"; yuvarlakDortgen(c, w / 2 - tw / 2, ty - th / 2, tw, th, th * .3); c.fill();
      c.strokeStyle = "#e9b949"; c.lineWidth = Math.max(1.5, yaziBoy * .1); yuvarlakDortgen(c, w / 2 - tw / 2 + c.lineWidth, ty - th / 2 + c.lineWidth, tw - c.lineWidth * 2, th - c.lineWidth * 2, th * .26); c.stroke();
    }
    c.fillStyle = ts ? ts.yazi : "#ffe08a"; c.fillText(metin, w / 2, ty + yaziBoy * .04);
    if (window.ckTabela) ckTabela.ek(c, w / 2 - tw / 2, ty - th / 2, tw, th, r1);   // tente süsünde mahalle şeridi; yılbaşında çam dalı ve fiyonk
  }
}

// ---------- Tuval ve yerleşim ----------
const tuval = $("tuval"), cx = tuval.getContext("2d");
let dpr = 1, W = 360, H = 560, G = null;
let SUT = 5, SAT = 6;   // tahta: sütun × satır (mesaide 5×6; usta bulmacasında bulmacaya göre)
function tahtaBoyut(s, t) { if (s === SUT && t === SAT) return; SUT = s; SAT = t; boyutla(); }
function boyutla() {
  const r = $("sahne").getBoundingClientRect();
  W = Math.max(220, r.width); H = Math.max(300, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
  const pad = 10;
  // kare en az 44 px (dokunma hedefi; TASARIM § 3.5.2): kısa ekranda önce sahne (müşteri alanı) küçülür, en çok 140 px'e dek
  let h = Math.floor(sinirla(Math.min((W - pad * 2) / SUT, Math.max((H - 200) / SAT, Math.min(44, (H - 140) / SAT))), 34, 96));
  // müşteriler büyük ve balonları yüzlerini örtmesin (çekicilik aşama 4; TASARIM § 4.1.1): büyük tahtada sahneye ~236 px bırakılır,
  // kare bunun için en çok 56 px'e (kısa ekranda 44 px'e) iner
  if (SAT >= 5) h = Math.max(Math.min(h, Math.floor((H - 236) / SAT)), Math.min(h, 56, Math.max(44, Math.floor((H - 200) / SAT))));
  const tw = h * SUT, th = h * SAT, tx = Math.round((W - tw) / 2), ty = Math.round(H - th - pad - 2);
  const tezY = ty - 14;
  const tente = Math.round(sinirla(tezY * .11, 18, 30));
  const boy = Math.min((tezY - tente) * .64, 132);
  // büyük yazıda sipariş balonu da büyür; üç parçalık takım balonu yan müşterinin balonuna binmesin (genişlik ≈ 1,98 × bub ≤ W/3)
  let bub = Math.round(Math.min(sinirla(boy * .42, 34, 58) * ERIS.olcek, Math.max(sinirla(boy * .42, 34, 58), (W / 3 - 6) / 1.98)));
  // balon + kuyruğu + sabır çubuğu tente ile alnın arasına sığmalı; sığmazsa balon küçülür (en çok %90'a), yüz yine örtülmez (balonY)
  bub = Math.max(Math.round(bub * .9), Math.min(bub, Math.floor((tezY + 6 - boy * .78 - tente - 10) / 1.3)));
  G = { h, tw, th, tx, ty, tezY, tente, boy, slot: [W / 6, W / 2, W * 5 / 6], bub };
  urunOnbellek = {}; arkaAnahtar = ""; tezgahAnahtar = "";
}
const musteriBoy = m => G.boy * (m.gorunus.yas === "cocuk" ? .82 : 1);
// Sipariş balonu başın ÜSTÜNDE (TASARIM § 4.1.1): kuyruğun ucu başın tepesinin 6 px üstünde; tente sınırına dayanırsa
// alnın üstüne kadar iner, yüzü (kaşlar ve aşağısı) hiç örtmez. Sabır çubuğu balonun üstünde, tentenin altında kalır.
const balonY = m => {
  const b = G.bub, boy = musteriBoy(m), taban = G.tezY + 6;
  const ust = G.tente + (usta ? 4 : Math.max(5, b * .11) * 1.3 + 8) + b * .5;
  return Math.max(Math.min(ust, taban - boy * .78 - b * .66), Math.min(taban - boy * .84 - 6 - b * .66, taban - boy * .78 - b * .66));
};
function hucreBul(x, y) { const k = Math.floor((x - G.tx) / G.h), s = Math.floor((y - G.ty) / G.h); return k >= 0 && k < SUT && s >= 0 && s < SAT ? s * SUT + k : -1; }
function hucreMerkezi(i) { return { x: G.tx + (i % SUT + .5) * G.h, y: G.ty + (Math.floor(i / SUT) + .5) * G.h }; }
const balonEn = m => m.takim ? G.bub * (.56 * m.takim.length + .3) : G.bub;   // takım siparişinin balonu daha geniş
function musteriBul(x, y) {
  for (let s = 0; s < 3; s++) {
    const m = musteriler[s]; if (!m || m.durum !== "bekle") continue;
    const w = Math.max(balonEn(m) * .56, G.boy * .38), ust = balonY(m) - G.bub * .65;
    if (Math.abs(x - m.x) < w && y > ust && y < G.tezY + 8) return s;
  }
  return -1;
}
// ekran (sayfa) koordinatı: örnek oynanıştaki el imleci için
function ekranNoktasi(p) { const r = tuval.getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y }; }
const hucreEkran = i => ekranNoktasi(hucreMerkezi(i));
const musteriEkran = s => { const m = musteriler[s]; return m ? ekranNoktasi({ x: m.x, y: balonY(m) }) : null; };

// ---------- Durum ----------
let durum = "giris";   // giris · hazir · oyun · kapanis · ozet
let mahalle = mahalleAcik(kayit.mahalle) ? kayit.mahalle : "balat";
let mesai = null, tahta = new Array(30).fill(null), musteriler = [null, null, null], gidenler = [];
let secili = -1, tut = null, efektler = [], ipucuVurgu = null, cayAnim = 0, zaman = 0, sonOzet = null, duzenleniyor = false;
let martilar = [], martiZaman = 3, vapurX = -120;
const ustSeviye = () => usta ? URUN_SAYI : MAHALLELER[mahalle].ust;
const doluSay = () => tahta.filter(Boolean).length;
function oyunDurdu() { return duzenleniyor || ckAcik() || ["mola", "defter", "ayarlar", "dil-liste", "ayar-menu"].some(id => { const e = $(id); return e && !e.classList.contains("gizli"); }); }

function tahtaKur(ilk) {
  tahta = new Array(30).fill(null);
  const dagilim = ilk ? [6, 4] : { balat: [6, 3, 1], kadikoy: [5, 3, 2], eminonu: [4, 3, 2, 1] }[mahalle];
  const bos = karistir([...Array(30).keys()]);
  dagilim.forEach((n, k) => { for (let j = 0; j < n; j++) tahta[bos.pop()] = { s: k + 1, pop: 0, dus: 0 }; });
}
// ---------- Fırın sırası ----------
// Fırından düşecek malzemeler baştan bellidir ve sıradaki en az 2 tanesi hep görünür: oyuncu yerleştirmeyi ona göre planlar.
// Her mesainin üretimi bir tohumdan gelir; sıra da düştüğü kare de bu tohumla tutarlıdır.
const SIRA_GORUNEN = 2;
function siraHazirla() {
  const M = mesai; if (!M) return null;
  if (!M.sira) {
    if (M.tohum == null) M.tohum = (Math.random() * 4294967296) >>> 0;
    M.uretim = rastgele(M.tohum); M.yerRnd = rastgele((M.tohum ^ 0x9E3779B9) >>> 0); M.sira = [];
  }
  while (M.sira.length < SIRA_GORUNEN + 1) {
    const d = M.ilk ? [1, 0, 0] : MAHALLELER[mahalle].dusme, x = M.uretim();
    M.sira.push(x < d[0] ? 1 : x < d[0] + d[1] ? 2 : 3);
  }
  return M.sira;
}
// fırından yeni malzeme: sıranın başındaki malzeme boş bir hücreye düşer (her hamlede bir tane; tezgâh doluysa uyarı)
const FIRIN_UST = 18;   // fırın kendiliğinden ancak tahtada bundan az ürün varken atar
let doluUyari = -99;
function dusur() {
  const bos = []; tahta.forEach((u, i) => { if (!u) bos.push(i); });
  if (!bos.length) {
    if (durum === "oyun" && !demo && zaman - doluUyari > 6) { doluUyari = zaman; balon(t("b.dolu"), 2.2); sesHata(); }
    return -1;
  }
  const sira = siraHazirla(); if (!sira) return -1;
  const s = sira.shift(), i = bos[(mesai.yerRnd() * bos.length) | 0];
  siraHazirla(); siraGoster(true);
  tahta[i] = { s, pop: 0, dus: 1 };
  sesDus();
  return i;
}
// sıra çubuğu: mesaide sıradaki 2 malzeme, usta bulmacasında sıranın tamamı
let siraAnahtar = "";
function siraGoster(kay) {
  const kutu = $("sira"); if (!kutu) return;
  const oyunda = (durum === "oyun" || durum === "kapanis") && mesai, l = usta ? usta.siraListe() : oyunda ? siraHazirla().slice(0, SIRA_GORUNEN) : [];
  const etiket = t(usta ? "ui.siraUsta" : "ui.sira"), anahtar = (usta ? "u" : "m") + l.join("") + "|" + etiket + "|" + (usta ? usta.dur.d + "|" + Math.round(W) : "");
  kutu.classList.toggle("bos", !usta && !oyunda);
  if (anahtar === siraAnahtar) return;
  siraAnahtar = anahtar;
  $("sira-etiket").textContent = etiket;
  const liste = $("sira-liste");
  liste.innerHTML = l.length ? l.map((lv, k) => `<img class="${k ? "" : "ilk"}${kay && k === l.length - 1 ? " yeni" : ""}" src="${urunResim(lv)}" alt="${esc(urunAdi(lv))}" title="${esc(urunAdi(lv))}">`).join("")
    : `<span class="sira-bos">—</span>`;
  liste.classList.toggle("cok", l.length > 6);
  if (usta && l.length > 1 && liste.scrollWidth > liste.clientWidth + 1) {   // uzun bulmaca sırası sığmazsa sondakiler "+N" olur (yarım resim görünmez)
    let gizli = 0;
    while (liste.children.length > 2 && liste.scrollWidth > liste.clientWidth + 1) {
      if (gizli) liste.lastElementChild.remove();
      liste.lastElementChild.remove(); gizli++;
      const f = document.createElement("span"); f.className = "sira-fazla"; f.textContent = "+" + gizli; liste.appendChild(f);
    }
  }
  if (kay) { liste.classList.remove("kaydi"); void liste.offsetWidth; liste.classList.add("kaydi"); }
}
function siraVurgula() { const e = $("sira"); if (!e) return; e.classList.remove("vurgu"); void e.offsetWidth; e.classList.add("vurgu"); }
// takım: sipariş edilen ürünlerin seviyeleri (ör. [2, 3] = 1 simit + 1 açma). Mesaide tek takım müşterisi bekleyebilir.
function yeniMusteri(slot, lv, gorunus, id, carpan, takim) {
  const temel = takim ? takim.reduce((s, x) => s + 16 + 6.5 * (x - 2), 0) * .72 : 16 + 6.5 * (lv - 2);
  const top = temel * MAHALLELER[mahalle].sabir * carpan * (mesai && mesai.ilk ? 1.5 : 1) + rnd() * 3;
  return { slot, siparis: takim ? 0 : lv, takim: takim || null, gorunus, id, sabir: top, sabirTop: top, x: -70 - rnd() * 30, durum: "gel", t: 0, faz: rnd() * 10, kizgin: 0, adim: 0 };
}
const TAKIM_MESAI = 3;   // takım siparişleri 3 mesai tamamlandıktan sonra gelmeye başlar
function takimUret(mh) {
  const n = mahalle !== "balat" && rnd() < .3 ? 3 : 2, ag = {};
  Object.keys(mh.siparis).forEach(lv => { if (+lv < URUN_SAYI && (n < 3 || +lv <= 4)) ag[lv] = mh.siparis[lv]; });
  const l = [];
  for (let k = 0; k < n; k++) l.push(+agirlikli(ag));
  l.sort((a, b) => a - b);
  if (l.every(x => x === l[0])) { l[l.length - 1] = l[0] < 4 ? l[0] + 1 : l[0] - 1; l.sort((a, b) => a - b); }   // hepsi aynı olmasın
  return l;
}
const takimAdi = l => l.map(urunAdi).join(" + ");
const seviyeler = () => tahta.map(u => u ? u.s : 0);
// takımda tahtada olmayan parçalar (seviye listesi)
function takimEksik(l) {
  const say = {}; tahta.forEach(u => { if (u) say[u.s] = (say[u.s] || 0) + 1; });
  return l.filter(x => !(say[x]-- > 0));
}

// ---------- Mesai ----------
function mesaiBaslat(mh) {
  mahalle = mh; kayit.mahalle = mh; kaydet();
  tahtaBoyut(5, 6);
  const ilk = kayit.mesai === 0;
  mesai = { ilk, kalan: MESAI_SURE, top: MESAI_SURE, gecen: 0, kazanc: 0, bahsis: 0, musteri: 0, kalp: 0, kacan: 0, hata: 0, seri: 0, seriOdul: false,
    cayKullanildi: false, firin: 2.4, sonrakiMusteri: 1.0, sonOn: false, sonSaniye: 99, mudavim: null, mudavimSonuc: null, yeniTanis: [], servisIpucu: false,
    tohum: (Date.now() ^ Math.imul(kayit.mesai + 1, 2654435761)) >>> 0, takim: 0, enUst: 0, birlesen: {} };   // fırın üretiminin tohumu: sıra bu mesai boyunca tutarlı · enUst: bu mesaide yapılan en üst ürün (beceri ve bilgi kartı)
  ckBekle(true); ckAlbum("u1"); ckAlbum("mh-balat");   // bildirimler mesai sonuna kadar bekler
  if (window.ckKediSifirla) ckKediSifirla();   // sokak kedisi mesainin ortalarında bir kez, sonra 30–40 sn'de bir geçer
  const adaylar = Object.keys(MUDAVIMLER).filter(id => MUDAVIMLER[id].mahalle === mh);
  const eksik = adaylar.filter(id => hikayeAdim(id) < 3);
  if (eksik.length) {
    const enAz = Math.min(...eksik.map(hikayeAdim));
    mesai.mudavim = { id: sec(eksik.filter(id => hikayeAdim(id) === enAz)), zaman: ilk ? 30 + rnd() * 10 : 12 + rnd() * 28, geldi: false };
  } else if (adaylar.length && rnd() < .6) mesai.mudavim = { id: sec(adaylar), zaman: 15 + rnd() * 40, geldi: false };
  tahtaKur(ilk); musteriler = [null, null, null]; gidenler = []; secili = -1; tut = null; efektler = []; ipucuVurgu = null; cayAnim = 0; sozGizle();
  durum = "oyun";
  ["hazir", "ozet", "giris", "mola"].forEach(id => $(id).classList.add("gizli"));
  havaAyarla(MAHALLELER[mh].hava);
  ustYaz(); hudYaz(); cayGoster(); arkaYenile(); siraGoster();
  sesVapur(.1);
  let tanitim = true;
  if (ilk && !kayit.ipucu.birlestir) { balon(t("b.birlestir"), 5); const ip = ipucuBul(); if (ip) ipucuVurgu = Object.assign(ip, { t: 5 }); }
  else if (!kayit.ipucu.cay) { balon(t("b.cayTanit", { n: kayit.cay }), 5); kayit.ipucu.cay = true; kaydet(); }
  else { balon(t("b.acildi", { m: t(`m.${mh}.baslik`) }), 2); tanitim = false; }
  // sıra çubuğu ilk kez (öğretici mesaiden sonraki ilk mesaide) bir kez anlatılır
  if (!ilk && !kayit.ipucu.sira) {
    kayit.ipucu.sira = true; kaydet();
    const no = kayit.mesai;
    setTimeout(() => { if (durum === "oyun" && mesai && kayit.mesai === no && !demo) { balon(t("b.sira"), 4.5); siraVurgula(); } }, tanitim ? 5300 : 2200);
  }
}
function musteriGetir(slot) {
  const M = mesai, mh = MAHALLELER[mahalle], md = M.mudavim;
  let m;
  if (md && !md.geldi && M.gecen >= md.zaman) {
    md.geldi = true;
    const D = MUDAVIMLER[md.id];
    m = yeniMusteri(slot, Math.min(mh.ust, D.sever + Math.min(2, hikayeAdim(md.id))), D.gorunus, md.id, D.sabir);
    if (!kayit.tanisilan.includes(md.id) && !M.yeniTanis.includes(md.id)) M.yeniTanis.push(md.id);
    if (!demo && !kayit.ipucu.mudavim) { balon(t("b.mudavim"), 4); kayit.ipucu.mudavim = true; kaydet(); }
    m.soz = t(`s.${md.id}.${(rnd() * 3) | 0}`);
  } else {
    const takimOlur = !M.ilk && !demo && kayit.mesai >= TAKIM_MESAI && !musteriler.some(x => x && x.takim) && rnd() < (mh.takim || 0);
    if (takimOlur) m = yeniMusteri(slot, 0, rastgeleGorunus(), null, 1, takimUret(mh));
    else m = yeniMusteri(slot, +agirlikli(M.ilk ? { 2: 3, 3: 1.2 } : mh.siparis), rastgeleGorunus(), null, 1);
  }
  musteriler[slot] = m;
}
// müşteri tezgâha varınca: müdavimse selam verir; ilk mesaide servis ipucu
function musteriVardi(m) {
  if (m.soz) { sozGoster(m, m.soz, 3); m.soz = null; }
  if (durum === "oyun" && !demo) {
    if (m.takim && !kayit.ipucu.takim) { kayit.ipucu.takim = true; kaydet(); balon(t("b.takim"), 5.5); return; }
    servisIpucu();
  }
}
function servisIpucu() {
  if (!mesai || mesai.servisIpucu || kayit.ipucu.servis || !kayit.ipucu.birlestir) return;
  for (const m of musteriler) {
    if (!m || m.durum !== "bekle") continue;
    const i = tahta.findIndex(u => u && u.s === m.siparis);
    if (i >= 0) { mesai.servisIpucu = true; balon(t("b.servis"), 4); ipucuVurgu = { tur: "servis", a: i, musteri: m.slot, t: 4 }; return; }
  }
}
function hamle(a, b) {
  if (a === b || !tahta[a]) return;
  const A = tahta[a], B = tahta[b];
  if (!B) { tahta[b] = A; tahta[a] = null; A.pop = .5; sesTasi(); dusur(); return; }   // her hamle fırından bir malzeme düşürür
  if (A.s === B.s) {
    if (A.s >= ustSeviye()) { balon(t("b.ustSinir"), 2.4); sesHata(); return; }
    tahta[a] = null; B.s++; B.pop = 1;
    if (mesai) { mesai.enUst = Math.max(mesai.enUst || 0, B.s); mesai.birlesen = mesai.birlesen || {}; }   // örnek oynanışın mesai nesnesinde bu alanlar yok
    ckAlbum("u" + B.s);   // ürün ilk kez yapılınca albüme (örnek oynanışta değil)
    const p = hucreMerkezi(b);
    halkaEfekt(p.x, p.y, "#ffe08a"); parcaEfekt(p.x, p.y, 10, ["#fff3c4", "#f6c453", "#ffffff"], 110);
    sesBirles(B.s); titre(10);
    if (mesai) birlesmeYazisi(p, B.s, mesai);   // "2 + 2 = 4" (TASARIM § 3.6.2)
    if (!demo && !kayit.ipucu.birlestir) { kayit.ipucu.birlestir = true; kaydet(); ipucuVurgu = null; }
    dusur();
    if (!demo) servisIpucu();
    return;
  }
  tahta[a] = B; tahta[b] = A; A.pop = .5; B.pop = .5; sesTasi(); dusur();
}
function servisEt(i, slot) {
  const u = tahta[i], m = musteriler[slot];
  if (!u || !m || m.durum !== "bekle") return;
  if (m.takim ? m.takim.indexOf(u.s) < 0 : u.s !== m.siparis) {   // yanlış ürün: müşteri başını sallar, sabrı azalır, seri bozulur
    m.kizgin = 1; m.sabir = Math.max(.5, m.sabir - 3); mesai.hata++; mesai.seri = 0;
    sesHata(); titre([40, 40, 40]); balon(t("b.yanlis", { u: m.takim ? takimAdi(m.takim) : urunAdi(m.siparis) }), 1.8);
    hataIsareti(m);   // renk tek başına bilgi taşımasın: ✗ işareti (az harekette sarsıntı yok, ✗ kalır)
    return;
  }
  // takım: parçaların hepsi aynı anda tahtada olmalı; öbür parçalar sürüklenen ürüne en yakın eşlerden alınır
  const alinan = m.takim ? takimSec(seviyeler(), SUT, i, m.takim) : [i];
  if (!alinan) { sesHata(); balon(t("b.takimEksik", { u: takimAdi(takimEksik(m.takim)) }), 2.4); return; }
  const fiyat = alinan.reduce((s, j) => s + FIYAT[tahta[j].s], 0);
  alinan.forEach(j => { if (j !== i) { const p = hucreMerkezi(j); parcaEfekt(p.x, p.y, 8, ["#ffe08a", "#fff7d6"], 90); } tahta[j] = null; });
  const oran = sinirla(m.sabir / m.sabirTop, 0, 1), bahsis = Math.ceil(fiyat * .5 * oran) + (m.id ? 2 : 0) + (m.takim ? Math.ceil(fiyat * .25) : 0), kalp = m.id || m.takim ? 2 : 1;
  mesai.kazanc += fiyat + bahsis; mesai.bahsis += bahsis; mesai.musteri++; mesai.kalp += kalp; mesai.seri++;
  if (m.takim && !demo) { mesai.takim = (mesai.takim || 0) + 1; ckAlbum("a-oklava"); }
  m.durum = "mutlu"; m.t = 0; musteriler[slot] = null; gidenler.push(m);
  if (m.id) mesai.mudavimSonuc = { id: m.id, durum: "mutlu" };
  const by = balonY(m);
  yaziEfekt(m.x, by - G.bub * .2, `+${fiyat + bahsis} 💰`, "#ffe08a", 17);
  yaziEfekt(m.x + 22, by + G.bub * .45, `❤ +${kalp}`, "#ff8fa3", 14);
  parcaEfekt(m.x, by, 12, ["#ffe08a", "#ffd04d", "#fff7d6"], 150);
  sesServis(); titre([15, 30, 15]);
  hudYaz(true);
  if (!demo) {
    if (!kayit.ipucu.servis) { kayit.ipucu.servis = true; kaydet(); if (!kayit.ipucu.sabir) { kayit.ipucu.sabir = true; kaydet(); setTimeout(() => { if (durum === "oyun") balon(t("b.sabir"), 4); }, 900); } }
    if (!mesai.seriOdul && mesai.seri >= SERI_ODUL) {
      mesai.seriOdul = true; kayit.cay = Math.min(CAY_UST, kayit.cay + 1); kaydet(); cayGoster("artti"); balon(t("b.caySeri"), 2.2); ckAlbum("a-tekne");
    }
    if (!m.id) {   // sıradan müşteri bazen havadan, bazen tezgâhtan söz eder
      const x = rnd();
      if (x < .38) sozGoster(m, t(`y.${havaYorumTuru()}.${(rnd() * 2) | 0}`), 2.6);
      else if (x < .62) sozGoster(m, t(`g.mutlu.${(rnd() * 4) | 0}`), 2);
    }
  }
  dusur();
  mesai.sonrakiMusteri = Math.min(mesai.sonrakiMusteri, 2.2 + rnd() * 1.5);
}
function musteriGitti(slot) {
  const m = musteriler[slot]; if (!m) return;
  m.durum = "uzgun"; m.t = 0; musteriler[slot] = null; gidenler.push(m);
  mesai.kacan++; mesai.seri = 0;
  if (m.id) mesai.mudavimSonuc = { id: m.id, durum: "uzgun" };
  sesGitti(); titre([30, 50, 30]);
  sozGoster(m, t(`g.uzgun.${(rnd() * 2) | 0}`), 2.2);
  if (!m.id) balon(t("b.gitti"), 1.6);
  mesai.sonrakiMusteri = Math.min(mesai.sonrakiMusteri, 1.8);
}
// süre bitti: çay molası hakkı varsa bir kez +10 sn, yoksa mesai biter
function sureBitti() {
  if (!demo && !mesai.cayKullanildi && kayit.cay > 0) {
    mesai.cayKullanildi = true; kayit.cay--; kaydet(); ckAlbum("a-demlik");
    mesai.kalan = CAY_EK; mesai.sonSaniye = 99; mesai.sonOn = true;
    cayGoster("azaldi"); balon(t("b.cayMolasi", { n: kayit.cay }), 2.6); cayAnim = 2.2; sesCay(); titre([20, 30, 20]);
    hudYaz(); return;
  }
  mesaiBitir();
}
function mesaiBitir() {
  durum = "kapanis"; mesai.kalan = 0; hudYaz(); secili = -1; tut = null; ipucuVurgu = null;
  musteriler.forEach((m, k) => { if (m) { m.durum = "kapali"; m.t = 0; gidenler.push(m); musteriler[k] = null; } });
  balon(t("b.bitti"), 1.6); sesBitti();
  const M = mesai, mh = MAHALLELER[mahalle];
  const hedef = M.ilk ? ILK_HEDEF : mh.hedef;
  const yildiz = [M.musteri >= hedef.musteri, M.kazanc >= hedef.para, M.kacan === 0 && M.hata === 0 && M.musteri >= 3];
  const onceAcik = MAHALLE_SIRA.filter(mahalleAcik);
  const s = { no: kayit.mesai + 1, mahalle, musteri: M.musteri, kazanc: M.kazanc, bahsis: M.bahsis, kalp: M.kalp, kacan: M.kacan, yildiz, hedef,
    cay: 0, seriCay: M.seriOdul, yeniMahalle: null, hikaye: null, soz: null, mudavimGitti: null, rekor: false, yorum: null, yorumKisi: null };
  kayit.mesai++; kayit.kalp += M.kalp; kayit.para += M.kazanc; kayit.musteri += M.musteri; kayit.yildiz += yildiz.filter(Boolean).length;
  if (M.kazanc > kayit.enIyi && kayit.mesai > 1 && M.kazanc > 0) s.rekor = true;
  kayit.enIyi = Math.max(kayit.enIyi, M.kazanc);
  if (yildiz[2]) { const once = kayit.cay; kayit.cay = Math.min(CAY_UST, kayit.cay + 2); s.cay = kayit.cay - once; }
  M.yeniTanis.forEach(id => { if (!kayit.tanisilan.includes(id)) kayit.tanisilan.push(id); });
  if (M.mudavimSonuc) {
    const { id, durum: d } = M.mudavimSonuc;
    if (d === "mutlu" && hikayeAdim(id) < 3) { const adim = hikayeAdim(id); kayit.hikaye[id] = adim + 1; s.hikaye = { id, adim }; }
    else if (d === "mutlu") s.soz = { id, i: (rnd() * 3) | 0 };
    else s.mudavimGitti = id;
  }
  const yeni = MAHALLE_SIRA.filter(mahalleAcik).find(x => !onceAcik.includes(x));
  if (yeni) { s.yeniMahalle = yeni; kayit.mahalle = yeni; }
  if (!s.hikaye && !s.soz && !s.mudavimGitti) { s.yorum = `y.${havaYorumTuru()}.${(rnd() * 2) | 0}`; s.yorumKisi = rastgeleGorunus(); }
  kaydet(); cayGoster();
  if (!demo) {   // çekirdeğe: önce oyun kendi kaydını yazdı; sonra sayaçlar ve albüm (bildirimler özet açılınca gelir)
    const kusursuz = yildiz[2];
    // beceri puanı için hedefler, takım ve en üst ürün de gider (cekim-egitim.js beceriPuani; TASARIM § 3.2)
    ckOlay("mesai", { yildiz: yildiz.filter(Boolean).length, musteri: M.musteri, kazanc: M.kazanc, kacan: M.kacan, hata: M.hata,
      hedefMusteri: hedef.musteri, hedefPara: hedef.para, takim: M.takim || 0, enUst: M.enUst || 0 });
    if (kusursuz) { ckOlay("kusursuz"); ckAlbum("a-pekmez"); }
    if (M.takim) ckOlay("takimServis", { miktar: M.takim });
    kayit.tanisilan.forEach(id => ckAlbum("m-" + id));
    if (s.hikaye) ckAlbum(`h-${s.hikaye.id}-${s.hikaye.adim + 1}`);
    MAHALLE_SIRA.filter(mahalleAcik).forEach(id => ckAlbum("mh-" + id));
    ckAlbum("a-kurek"); if (kayit.mesai >= 5) ckAlbum("a-tabla"); if (kayit.mesai >= 10) ckAlbum("a-zil");
    if (s.rekor) ckAlbum("a-terazi");
  }
  sonOzet = s;
  // bilgi kartı yalnız özet açıldıktan sonra sıraya girer (mesai bölünmez; TASARIM § 0.5 "Bilgi kartı zamanlaması")
  const kartIz = { tur: "mesai", enBuyuk: M.enUst || 0, bahsis: M.bahsis, cay: M.cayKullanildi, takim: M.takim || 0 };
  setTimeout(() => { if (durum === "kapanis") { durum = "ozet"; ozetGoster(s, true); if (window.ckKartDene) ckKartDene(kartIz); ckBekle(false); } }, 1500);
}

// ---------- İpucu ----------
function ipucuBul() {
  const bekleyen = musteriler.filter(m => m && m.durum === "bekle").sort((a, b) => a.sabir - b.sabir);
  for (const m of bekleyen) {
    if (m.takim) {   // takım: bütün parçalar tahtadaysa
      const sev = seviyeler(), i = sev.findIndex((s, j) => s && m.takim.indexOf(s) >= 0 && takimSec(sev, SUT, j, m.takim));
      if (i >= 0) return { tur: "servis", a: i, musteri: m.slot };
      continue;
    }
    const i = tahta.findIndex(u => u && u.s === m.siparis); if (i >= 0) return { tur: "servis", a: i, musteri: m.slot };
  }
  const ust = ustSeviye(), istenen = new Set(bekleyen.flatMap(m => m.takim || [m.siparis])), gruplar = {};
  tahta.forEach((u, i) => { if (u && u.s < ust) (gruplar[u.s] = gruplar[u.s] || []).push(i); });
  let enIyi = null;
  Object.entries(gruplar).forEach(([s, l]) => {
    if (l.length < 2) return;
    const lv = +s, puan = (istenen.has(lv + 1) ? 100 : 0) + ([...istenen].some(x => x > lv + 1) ? 20 : 0) + (10 - lv);
    if (!enIyi || puan > enIyi.puan) enIyi = { tur: "birles", a: l[0], b: l[1], puan };
  });
  return enIyi;
}
function ipucuVer() {
  if (usta) { usta.ipucu(); return; }
  if (durum !== "oyun" || demo || oyunDurdu()) return;
  const ip = ipucuBul();
  if (!ip) { balon(t("b.ipucuYok"), 1.8); return; }
  ipucuVurgu = Object.assign(ip, { t: 2.8 });
  balon(t(ip.tur === "servis" ? "b.ipucuServis" : "b.ipucuBirlestir"), 1.8);
  ton(880, .08, "triangle", .04); ton(1175, .1, "triangle", .03, .07);
}

// ---------- Efektler ----------
// Az harekette (TASARIM § 3.5.1): yazı yükselmez, 0,8 sn yerinde görünüp söner; pırıltı ve halka çizilmez.
// gec: yazı bu kadar saniye sonra belirir (birleşme yazısı servis yazısının üstüne binmesin)
function yaziEfekt(x, y, metin, renk, boy = 16, gec = 0) { efektler.push({ tur: "yazi", x, y, metin, renk, boy, t: -gec, omur: ERIS.az ? .8 : 1.25 }); }
function parcaEfekt(x, y, n, renkler, hiz = 120) {
  if (ERIS.az) return;
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = hiz * (.4 + rnd() * .8); efektler.push({ tur: "parca", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - hiz * .5, r: 1.5 + rnd() * 2.4, renk: sec(renkler), t: 0, omur: .55 + rnd() * .4 }); }
}
function halkaEfekt(x, y, renk) { if (!ERIS.az) efektler.push({ tur: "halka", x, y, renk, t: 0, omur: .45 }); }
// Yanlış ürün: müşterinin balonunun üstünde ✗ (kırmızıya ek biçim; ses sesHata)
function hataIsareti(m) { yaziEfekt(m.x, balonY(m) - G.bub * .1, "✗", "#ffb0a6", 30); }
// Birleşebilecek kare: yeşil parıltıya ek olarak sol üst köşede ＋ rozeti (renk koruma ve yüksek karşıtlıkta daha büyük)
function birlesIsareti(c, p, h) {
  const r = Math.max(7, h * .12) * (ERIS.rk || ERIS.yk ? 1.2 : 1), x = p.x - h / 2 + r + 3, y = p.y - h / 2 + r + 3;
  c.fillStyle = ERIS.yk ? "#000" : ERIS.rk ? "#0072b2" : "#2f9e57"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * .2); c.stroke();
  c.lineWidth = Math.max(2, r * .3); c.lineCap = "round"; c.beginPath(); c.moveTo(x - r * .5, y); c.lineTo(x + r * .5, y); c.moveTo(x, y - r * .5); c.lineTo(x, y + r * .5); c.stroke();
}
// Birleşme yazısı "2 + 2 = 4" (değer zinciri 1, 2, 4 … 64): ilk mesailerde ya da ilk 10 bulmacada her birleşmede;
// sonra yalnız o mesai ya da bulmacada o ürün ilk kez yapılınca (lv ≥ 4). Krem renkte, 15 px × yazı ölçeği.
const urunDeger = lv => Math.pow(2, lv - 1);
function birlesmeYazisi(p, lv, iz) {
  const yeni = !iz.birlesen[lv]; iz.birlesen[lv] = true;
  const ilkler = iz === mesai ? kayit.mesai < 3 : ustaEnBuyuk() < 10;   // her kip kendi sınırına bakar: mesaide ilk 3 mesai, ustada ilk 10 bulmaca
  if (!(ilkler || (yeni && lv >= 4))) return;
  const v = urunDeger(lv - 1), sonYazi = efektler.some(e => e.tur === "yazi" && e.t < .3);
  yaziEfekt(p.x, p.y - G.h * .42, `${v} + ${v} = ${v * 2}`, "#fff4e2", 15, sonYazi ? .3 : 0);
}

// ---------- Güncelleme ----------
function yuru(m, dt) {
  const gidiyor = !(m.durum === "gel" || m.durum === "bekle");
  // sevinen müşteri el sallamak için biraz daha durur (1 sn); Sinan Bey kaçarken vapura koşar
  const hedef = gidiyor ? (m.t > (m.durum === "kapali" ? .2 : m.durum === "mutlu" ? 1 : .75) ? W + 110 : m.x) : G.slot[m.slot];
  const fark = hedef - m.x, adim = (gidiyor ? (m.durum === "uzgun" && m.id === "sinan" ? 380 : 230) : 260) * dt;
  if (Math.abs(fark) <= adim) {
    m.x = hedef; m.yuruyor = false;
    if (m.durum === "gel") { m.durum = "bekle"; m.t = 0; musteriVardi(m); }
  } else { m.x += Math.sign(fark) * adim; m.yuruyor = true; m.adim += dt * 11; }
}
// Bekleme hareketi (TASARIM § 4.1.2–4.1.3): müdavim 4–7 sn'de bir kendi hareketini yapar; sıradan müşteriye bir hareket rastgele verilir
// (etrafına bakınır · gazetesini açıp kapar · saatine bakar · simitlere eğilir), arada bir de düşünceli olur. Az harekette yoktur.
function bekleHareket(m, dt) {
  if (m.hareket) { m.hareket.t += dt; if (m.hareket.t >= m.hareket.sure) m.hareket = null; return; }
  if (ERIS.az || m.kizgin > 0) return;
  if (m.hareketSonra == null) m.hareketSonra = 1.2 + rnd() * 2.5;
  if ((m.hareketSonra -= dt) > 0) return;
  m.hareketSonra = m.id ? 4 + rnd() * 3 : 4.5 + rnd() * 4;
  if (!m.bekleTur) m.bekleTur = m.id ? MUDAVIM_BEKLE[m.id] || "bakin" : sec(BEKLE_TURLER);
  const tur = !m.id && rnd() < .3 ? "dusun" : m.bekleTur;
  m.hareket = { tur, t: 0, sure: tur === "gazete" ? 1.8 : 1.2 };
}
function guncelle(dt) {
  zaman += dt;
  tahta.forEach(u => { if (u) { if (u.pop > 0) u.pop = Math.max(0, u.pop - dt * 3.2); if (u.dus > 0) u.dus = Math.max(0, u.dus - dt * 3.4); } });
  efektler.forEach(e => { e.t += dt; if (e.tur === "parca") { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 300 * dt; } });
  efektler = efektler.filter(e => e.t < e.omur);
  if (ipucuVurgu && (ipucuVurgu.t -= dt) <= 0) ipucuVurgu = null;
  if (cayAnim > 0) cayAnim -= dt;
  const durdu = oyunDurdu();
  if (!durdu) {
    musteriler.concat(gidenler).forEach(m => { if (!m) return; m.t += dt; if (m.kizgin > 0) m.kizgin = Math.max(0, m.kizgin - dt * 1.6); yuru(m, dt); if (m.durum === "bekle") bekleHareket(m, dt); });
    gidenler = gidenler.filter(m => m.x < W + 100);
    if (!ERIS.az) martiGuncelle(dt);   // az harekette martılar ve vapur yerinde durur
    if (!ERIS.az) { vapurX += dt * 13 * (W / 400); if (vapurX > W + 130) vapurX = -130; } else if (vapurX < 0) vapurX = W * .58;
  }
  sozGuncelle(dt);
  if (durum !== "oyun" || demo || durdu) return;
  const M = mesai;
  M.gecen += dt; M.kalan -= dt;
  const s = Math.ceil(M.kalan);
  if (s !== M.sonSaniye) {
    M.sonSaniye = s; hudYaz();
    if (s <= 5 && s > 0) { sesTik(s); titre(8); }
    if (s === 10 && !M.sonOn) { M.sonOn = true; balon(t("b.sonOn"), 1.5); }
  }
  sureCubukYaz();
  if (M.kalan <= 0) { sureBitti(); return; }
  M.firin -= dt;
  if (M.firin <= 0) {
    const n = doluSay();
    if (n < FIRIN_UST) dusur();
    M.firin = n < 7 ? 1.0 : MAHALLELER[mahalle].firin;
  }
  musteriler.forEach((m, k) => { if (m && m.durum === "bekle") { m.sabir -= dt; if (m.sabir <= 0) musteriGitti(k); } });
  M.sonrakiMusteri -= dt;
  if (M.sonrakiMusteri <= 0) {
    const bos = [0, 1, 2].filter(k => !musteriler[k]);
    if (bos.length && musteriler.filter(Boolean).length < (M.ilk ? 2 : 3)) { musteriGetir(sec(bos)); M.sonrakiMusteri = M.ilk ? 3.5 + rnd() * 2.5 : 2.2 + rnd() * 2.8; }
    else M.sonrakiMusteri = .5;
  }
}
function martiGuncelle(dt) {
  martiZaman -= dt;
  if (martiZaman <= 0 && martilar.length < (window.ckMevsim && ckMevsim().ad === "yaz" ? 4 : 3)) {   // yazın martı çoğalır
    martiZaman = 6 + rnd() * 10; const yon = rnd() < .5 ? 1 : -1;
    martilar.push({ x: yon > 0 ? -30 : W + 30, y: G.tezY * (.16 + rnd() * .26), v: (38 + rnd() * 30) * yon, f: rnd() * 6, s: .7 + rnd() * .5 });
    if (durum === "oyun" && !demo && rnd() < .4) sesMarti();
  }
  martilar.forEach(m => { m.x += m.v * dt; m.f += dt * 8; m.y += Math.sin(m.f * .3) * dt * 6; });
  martilar = martilar.filter(m => m.x > -40 && m.x < W + 40);
}

// ---------- Çizim ----------
let arka = null, arkaAnahtar = "", tezgahOn = null, tezgahAnahtar = "";
function arkaYenile() { arkaAnahtar = ""; }
function arkaHazirla() {
  const ms = window.ckMevsim ? ckMevsim() : null;   // mevsim değişince arka yeniden çizilir (kışın kar, ilkbaharda lale, sonbaharda yaprak)
  const anahtar = [W, H, dpr, mahalle, HAVA.tur, HAVA.gunduz, ms ? ms.ad : ""].join("|");
  if (anahtar === arkaAnahtar && arka) return;
  arkaAnahtar = anahtar;
  arka = arka || document.createElement("canvas");
  arka.width = Math.round(W * dpr); arka.height = Math.round((G.tezY + 2) * dpr);
  const c = arka.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, G.tezY + 2);
  gokCiz(c, W, G.tezY + 2, mahalle, HAVA); manzaraCiz(c, W, G.tezY + 2, mahalle, HAVA);
  if (window.ckMevsimSahne) ckMevsimSahne(c, W, G.tezY + 2);
}
function tezgahHazirla() {
  const ts = window.ckTezgah ? ckTezgah.stil() : null;   // takılı tezgâh süsü (çini · ceviz): tahtanın zemini ve kenarı
  const anahtar = [W, H, dpr, SUT, SAT, ts ? ts.id : "", ERIS.yk].join("|");
  if (anahtar === tezgahAnahtar && tezgahOn) return;
  tezgahAnahtar = anahtar;
  tezgahOn = tezgahOn || document.createElement("canvas");
  const yuk = H - G.tezY; tezgahOn.width = Math.round(W * dpr); tezgahOn.height = Math.round(yuk * dpr);
  const c = tezgahOn.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, yuk);
  const tz = ts ? ts.tezgah : ["#8a5a36", "#4f321d"], kn = ts ? ts.kenar : ["#d39a63", "#a06a3d"];
  let g = c.createLinearGradient(0, 0, 0, yuk); g.addColorStop(0, tz[0]); g.addColorStop(1, tz[1]); c.fillStyle = g; c.fillRect(0, 0, W, yuk);
  const R = rastgele(5); c.strokeStyle = ts ? ts.damar : "rgba(40,20,8,.18)"; c.lineWidth = 1;
  for (let i = 0; i < (ts && ts.damarSay || 26); i++) { const y = R() * yuk; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * .3, y + (R() - .5) * 8, W * .7, y + (R() - .5) * 8, W, y + (R() - .5) * 4); c.stroke(); }
  g = c.createLinearGradient(0, 0, 0, 10); g.addColorStop(0, kn[0]); g.addColorStop(1, kn[1]); c.fillStyle = g; c.fillRect(0, 0, W, 10);
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(0, 0, W, 1.5); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, 10, W, 3);
  if (ts && ts.ek) ts.ek(c, W);
  const { tx, h, tw, th } = G, ty = G.ty - G.tezY;
  c.fillStyle = "rgba(0,0,0,.3)"; yuvarlakDortgen(c, tx - 7, ty - 5, tw + 14, th + 14, 14); c.fill();
  c.fillStyle = ts ? ts.cerceve : "#3d2616"; yuvarlakDortgen(c, tx - 7, ty - 7, tw + 14, th + 14, 14); c.fill();
  c.fillStyle = ts ? ts.ic : "#f6e6c8"; yuvarlakDortgen(c, tx - 2, ty - 2, tw + 4, th + 4, 10); c.fill();
  for (let i = 0; i < SUT * SAT; i++) {
    const x = tx + (i % SUT) * h, y = ty + Math.floor(i / SUT) * h, cift = ((i % SUT) + Math.floor(i / SUT)) % 2;
    c.fillStyle = ts ? ts.hucre[cift] : cift ? "#efd9b3" : "#f6e6c8"; yuvarlakDortgen(c, x + 2, y + 2, h - 4, h - 4, h * .16); c.fill();
    if (ts && ts.desen) { c.save(); yuvarlakDortgen(c, x + 2, y + 2, h - 4, h - 4, h * .16); c.clip(); ts.desen(c, x, y, h); c.restore(); }
    c.strokeStyle = ts ? ts.cizgi : "rgba(150,100,50,.18)"; c.lineWidth = 1; yuvarlakDortgen(c, x + 2.5, y + 2.5, h - 5, h - 5, h * .16); c.stroke();
    if (ERIS.yk) { c.strokeStyle = "#ffffff"; c.lineWidth = 2; yuvarlakDortgen(c, x + 1.5, y + 1.5, h - 3, h - 3, h * .16); c.stroke(); }   // yüksek karşıtlık: kare 2 px beyaz çizgiyle çevrilir
  }
}
function ciz() {
  const c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  arkaHazirla(); c.drawImage(arka, 0, 0, W, arka.height / dpr);
  // bulutlar
  const bulutRenk = HAVA.gunduz ? (HAVA.tur === "acik" || HAVA.tur === "bulut" || HAVA.tur === "kar" ? "rgba(255,255,255,.88)" : HAVA.tur === "firtina" ? "rgba(70,76,88,.95)" : "rgba(150,158,168,.92)")
    : (HAVA.tur === "firtina" ? "rgba(28,30,40,.95)" : "rgba(58,62,86,.85)");
  const bz = ERIS.az ? 0 : zaman;   // az harekette bulutlar yerinde durur
  for (let i = 0; i < HAVA_BULUT_SAYI[HAVA.tur]; i++) {
    const b = bulutlar[i], x = ((b.x - bz * 9 * b.h) % 1400 + 1400) % 1400 - 120;
    if (x < W + 20) bulutCiz(c, x * W / 400, G.tente + 10 + b.y * G.tezY * .3, b.s * (W / 400) * (HAVA.tur === "acik" ? .8 : 1.1), bulutRenk);
  }
  if (mahalle === "kadikoy") { const dz = (G.tezY + 2) * KADIKOY_DENIZ, tb = (G.tezY + 2) * .84; vapurCiz(c, vapurX, dz + (tb - dz) * .38, W / 400 * .9, !HAVA.gunduz); }
  martilar.forEach(m => {
    const k = Math.sin(m.f) * 5 * m.s, s = 10 * m.s;
    [["rgba(40,50,60,.55)", 3.6], [HAVA.gunduz ? "#ffffff" : "#d4d9e6", 2]].forEach(([r, l]) => {
      c.strokeStyle = r; c.lineWidth = l * m.s; c.beginPath(); c.moveTo(m.x - s, m.y - k); c.quadraticCurveTo(m.x - s * .4, m.y - s * .5 - k * .3, m.x, m.y);
      c.quadraticCurveTo(m.x + s * .4, m.y - s * .5 - k * .3, m.x + s, m.y - k); c.stroke();
    });
  });
  yagisCiz(c);
  tenteCiz(c, W, G.tente, mahalle, !HAVA.gunduz, tezgahAdi(), Math.round(sinirla(G.tente * .5, 10, 14) * ERIS.olcek));   // tabela yazısı büyük yazıda büyür
  // müşteriler (az harekette yürürken sekmez, yanlış üründe sarsılmaz)
  const sek = m => m.yuruyor && !ERIS.az ? Math.abs(Math.sin(m.adim)) * 3 : 0;
  if (window.ckKediSahne) ckKediSahne(c, zaman);   // sokak kedisi kaldırımda müşterilerin ARKASINDAN geçer (tahtanın ve balonların altında)
  gidenler.forEach(m => kisiCiz(c, m.gorunus, m.x, G.tezY + 6 - sek(m), G.boy, m.durum === "uzgun" ? "uzgun" : "mutlu", zaman + m.faz, m));
  // yanlış üründe sarsıntı yerine şaşkın yüz (kisiPoz: m.kizgin > 0); az harekette de yüz değişir, yerinden oynamaz
  musteriler.forEach(m => { if (m) kisiCiz(c, m.gorunus, m.x, G.tezY + 6 - sek(m), G.boy, "bekle", zaman + m.faz, m); });
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  musteriler.forEach(m => { if (m && m.durum === "bekle") siparisBalonu(c, m); });
  // tezgâh ve tahta
  tezgahHazirla(); c.drawImage(tezgahOn, 0, G.tezY, W, tezgahOn.height / dpr);
  if (window.ckTezgahKedi) ckTezgahKedi(c, zaman);   // Sokak Kedileri seti bitince tezgâhın sağ köşesinde uyuyan tekir
  const ust = ustSeviye(), suruklenen = tut && tut.surukle ? tahta[tut.i] : null;
  let hedefHucre = -1;
  if (suruklenen) { hedefHucre = hucreBul(tut.x, tut.y); }
  if (usta) usta.cizAlt(c);   // usta bulmacası: tutulan ürünün gidebileceği komşu kareler
  for (let i = 0; i < SUT * SAT; i++) {
    const u = tahta[i], p = hucreMerkezi(i), h = G.h;
    if (!usta && suruklenen && u && i !== tut.i && u.s === suruklenen.s && u.s < ust) {
      c.fillStyle = `rgba(95,207,128,${.18 + (ERIS.az ? .04 : Math.sin(zaman * 6) * .08)})`; yuvarlakDortgen(c, p.x - h / 2 + 2, p.y - h / 2 + 2, h - 4, h - 4, h * .16); c.fill();
      birlesIsareti(c, p, h);
    }
    if (i === hedefHucre && i !== tut.i) { c.strokeStyle = "#f6c453"; c.lineWidth = 3; yuvarlakDortgen(c, p.x - h / 2 + 3, p.y - h / 2 + 3, h - 6, h - 6, h * .16); c.stroke(); }
    if (!u) continue;
    const surukleniyor = tut && tut.surukle && tut.i === i;
    // az harekette birleşme "pop"u ve düşüş yalnız saydamlık geçişidir (büyüme, düşme, sallanma yok)
    const az = ERIS.az, olc = az ? 1 : 1 + Math.sin(u.pop * Math.PI) * .26, dy = az ? 0 : -u.dus * u.dus * h * 1.4, bob = i === secili && !az ? Math.sin(zaman * 7) * 2 : 0;
    if (i === secili) { c.strokeStyle = "#f6c453"; c.lineWidth = 3; yuvarlakDortgen(c, p.x - h / 2 + 3, p.y - h / 2 + 3, h - 6, h - 6, h * .16); c.stroke(); }
    const alfa = surukleniyor ? .3 : az ? 1 - Math.max(u.pop * .55, u.dus * .7) : u.dus > 0 ? 1 - u.dus * .4 : 1;
    urunCiz(c, u.s, p.x, p.y + dy + bob, h * .86 * olc, alfa);
    if (!surukleniyor && u.dus === 0) {   // ürün sırası rozeti: büyük yazıda büyür; yüksek karşıtlıkta siyah zemin, beyaz çerçeve
      const br = Math.max(6, h * .1) * Math.min(ERIS.olcek, 1.25), bx = p.x + h * .5 - br - 3, by = p.y + h * .5 - br - 3;
      // en üst ürün (artık birleşmez): kırmızıya ek olarak yuvarlak yerine köşeli rozet (renk tek başına bilgi taşımasın)
      c.fillStyle = ERIS.yk ? (u.s >= ust ? "#b0201a" : "#000") : u.s >= ust ? "rgba(214,69,61,.85)" : "rgba(90,52,22,.6)"; c.beginPath();
      if (u.s >= ust) yuvarlakDortgen(c, bx - br * 1.05, by - br * 1.05, br * 2.1, br * 2.1, br * .45); else c.arc(bx, by, br, 0, TAU); c.fill();
      if (ERIS.yk) { c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.stroke(); }
      c.fillStyle = "#fff"; c.font = `800 ${Math.round(br * 1.25)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(u.s), bx, by + .5);
    }
  }
  if (usta) usta.cizUst(c);   // usta bulmacası: boşalacak kareye düşecek malzemenin gölgesi
  ipucuCiz(c);
  // efektler
  efektler.forEach(e => {
    const a = 1 - e.t / e.omur;
    if (e.tur === "yazi") {
      if (e.t < 0) return;   // gecikmeli yazı henüz belirmedi
      // büyük yazıda ölçekli; az harekette yükselmez (yerinde söner); tuval kenarından taşmaz
      const boy = Math.round(e.boy * ERIS.olcek);
      c.globalAlpha = Math.min(1, a * 1.6); c.font = `900 ${boy}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
      const yw = c.measureText(e.metin).width / 2 + 4, x = sinirla(e.x, yw, W - yw);
      const y = ERIS.az ? e.y : e.y - e.t * 42; c.lineWidth = ERIS.yk ? 5 : 4; c.strokeStyle = ERIS.yk ? "#000" : "rgba(40,20,10,.75)"; c.strokeText(e.metin, x, y); c.fillStyle = e.renk; c.fillText(e.metin, x, y);
    } else if (e.tur === "parca") { c.globalAlpha = a; c.fillStyle = e.renk; c.beginPath(); c.arc(e.x, e.y, e.r, 0, TAU); c.fill(); }
    else if (e.tur === "halka") { c.globalAlpha = a; c.strokeStyle = e.renk; c.lineWidth = 4 * a + 1; c.beginPath(); c.arc(e.x, e.y, G.h * (.3 + (1 - a) * .55), 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  });
  // sürüklenen ürün
  if (suruklenen) {
    const px = G.h * 1.08;
    c.fillStyle = "rgba(0,0,0,.22)"; elips(c, tut.x, tut.y + px * .1, px * .38, px * .12); c.fill();
    urunCiz(c, suruklenen.s, tut.x, tut.y - G.h * .4, px);
  }
  if (cayAnim > 0) cayMolasiCiz(c);
}
function siparisBalonu(c, m) {
  const b = G.bub, bw = balonEn(m), x = m.x, y = balonY(m);
  const oran = sinirla(m.sabir / m.sabirTop, 0, 1), tutulan = tut && tut.surukle ? tahta[tut.i] : null;
  const eslesir = tutulan && (m.takim ? m.takim.indexOf(tutulan.s) >= 0 && !!takimSec(seviyeler(), SUT, tut.i, m.takim) : tutulan.s === m.siparis);
  const vurgu = ipucuVurgu && ipucuVurgu.tur === "servis" && ipucuVurgu.musteri === m.slot;
  c.fillStyle = "rgba(0,0,0,.2)"; yuvarlakDortgen(c, x - bw / 2 + 2, y - b / 2 + 3, bw, b, b * .26); c.fill();
  c.fillStyle = m.takim ? "#fff6e6" : "#fffdf7"; yuvarlakDortgen(c, x - bw / 2, y - b / 2, bw, b, b * .26); c.fill();
  c.beginPath(); c.moveTo(x - b * .12, y + b / 2 - 1); c.lineTo(x, y + b / 2 + b * .16); c.lineTo(x + b * .12, y + b / 2 - 1); c.fill();
  if (ERIS.yk) { c.strokeStyle = "#000"; c.lineWidth = 2.5; yuvarlakDortgen(c, x - bw / 2, y - b / 2, bw, b, b * .26); c.stroke(); }   // yüksek karşıtlık: opak balon, koyu kenar
  if (m.takim) {   // takım: bakır kenarlı geniş balon, parçalar arasında "+"; tahtada olmayan parça soluk
    c.strokeStyle = "#c8742f"; c.lineWidth = 2.2; yuvarlakDortgen(c, x - bw / 2 + 1.5, y - b / 2 + 1.5, bw - 3, b - 3, b * .24); c.stroke();
    const eksik = takimEksik(m.takim).slice(), adim = b * .56, x0 = x - adim * (m.takim.length - 1) / 2;
    let sira = 0;
    m.takim.forEach((lv, k) => {
      const yok = eksik.indexOf(lv) >= 0, px = x0 + k * adim;
      if (yok) eksik.splice(eksik.indexOf(lv), 1);
      urunCiz(c, lv, px, y - b * .02, b * .5, yok ? .38 : 1);
      if (yok) {   // renk tek başına bilgi taşımasın: eksik parçanın çevresi kesik çizgi, köşesinde "1", "2" sırası (TASARIM § 3.5.1)
        const r = b * .27; sira++;
        c.strokeStyle = ERIS.yk ? "#000" : "#8a4b1b"; c.lineWidth = ERIS.rk || ERIS.yk ? 2.2 : 1.6; c.setLineDash([3.5, 3]);
        c.beginPath(); c.arc(px, y - b * .02, r, 0, TAU); c.stroke(); c.setLineDash([]);
        const nr = Math.max(5, b * .1) * Math.min(ERIS.olcek, 1.2), nx = px - b * .19, ny = y - b * .24;
        c.fillStyle = ERIS.yk ? "#000" : "#8a4b1b"; c.beginPath(); c.arc(nx, ny, nr, 0, TAU); c.fill();
        c.fillStyle = "#fff"; c.font = `900 ${Math.round(nr * 1.35)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(sira), nx, ny + .5);
      } else { c.fillStyle = "#3fbf6a"; c.beginPath(); c.arc(px + b * .17, y + b * .19, Math.max(4, b * .085), 0, TAU); c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px + b * .13, y + b * .19); c.lineTo(px + b * .16, y + b * .22); c.lineTo(px + b * .21, y + b * .155); c.stroke(); }
      if (k) { c.fillStyle = "#8a4b1b"; c.font = `900 ${Math.round(b * .26)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("+", px - adim / 2, y); }
    });
  } else urunCiz(c, m.siparis, x, y - b * .02, b * .84);
  if (eslesir || vurgu) { c.strokeStyle = eslesir ? "#3fbf6a" : `rgba(246,196,83,${.6 + Math.sin(zaman * 8) * .4})`; c.lineWidth = 3.5; yuvarlakDortgen(c, x - bw / 2 - 2, y - b / 2 - 2, bw + 4, b + 4, b * .28); c.stroke(); }
  if (!usta) sabirCubugu(c, x, y, b, bw, oran);   // sabır çubuğu (usta bulmacasında süre yok)
  if (m.id || m.hedef) {   // müdavim rozeti (♥) · usta bulmacasında hedef rozeti (🎯)
    const rx = x + bw / 2 - 2, ry = y - b / 2 + 2, rr = Math.max(8, b * .18);
    c.fillStyle = m.hedef ? "#fff" : "#f6c453"; c.beginPath(); c.arc(rx, ry, rr, 0, TAU); c.fill(); c.strokeStyle = m.hedef ? "#d6453d" : "#8a5a10"; c.lineWidth = 1.5; c.stroke();
    if (m.hedef) { [.78, .5, .22].forEach((o, k) => { c.fillStyle = k % 2 ? "#fff" : "#d6453d"; c.beginPath(); c.arc(rx, ry, rr * o, 0, TAU); c.fill(); }); }
    else { c.fillStyle = "#d6453d"; c.font = `900 ${Math.round(rr * 1.2)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("♥", rx, ry + .5); }
  }
}
// Sabır çubuğu (TASARIM § 3.5.1): renk tek başına bilgi taşımaz. Doku: dolu (> %50) · çizgili (%25–50) · noktalı (≤ %25);
// dolu kısmın ucunda küçük yüz 🙂 / 😐 / 😟. Son %30'da yavaşça titrer; az harekette titremez, kalınlaşır.
// Renk koruma açıkken Okabe–Ito renkleri, daha kalın çubuk ve daha belirgin doku; yüksek karşıtlıkta siyah zemin, beyaz çerçeve.
function sabirCubugu(c, x, y, b, bw, oran) {
  const rk = ERIS.rk, yk = ERIS.yk, son = oran <= .3;
  const cw = bw * .92, ch = Math.max(5, b * .11) * (rk || yk ? 1.3 : 1) * (son && ERIS.az ? 1.5 : 1);
  const tx = son && !ERIS.az ? Math.sin(zaman * 9) * 1.3 : 0, sx = x - cw / 2 + tx, cy = y - b / 2 - ch - 4;
  const kat = oran > .5 ? 0 : oran > .25 ? 1 : 2;
  const renk = (rk ? ["#56b4e9", "#f0e442", "#e8742c"] : ["#5fcf80", "#f4c542", "#ff6b5b"])[kat];
  c.fillStyle = yk ? "#000" : "rgba(30,15,8,.55)"; yuvarlakDortgen(c, sx - 1, cy - 1, cw + 2, ch + 2, ch); c.fill();
  if (yk) { c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.stroke(); }
  const dw = Math.max(ch, cw * oran);
  c.save(); yuvarlakDortgen(c, sx, cy, dw, ch, ch / 2); c.fillStyle = renk; c.fill(); c.clip();
  c.fillStyle = c.strokeStyle = `rgba(40,20,10,${rk || yk ? .55 : .38})`;
  if (kat === 1) { c.lineWidth = Math.max(1.5, ch * .32); c.beginPath(); for (let k = -ch; k < dw + ch; k += ch * 1.1) { c.moveTo(sx + k, cy + ch); c.lineTo(sx + k + ch, cy); } c.stroke(); }
  else if (kat === 2) { const r = Math.max(1, ch * .2); for (let k = ch * .5; k < dw; k += ch * .95) { c.beginPath(); c.arc(sx + k, cy + ch / 2, r, 0, TAU); c.fill(); } }
  c.restore();
  // ucundaki yüz: çubuk kısaldıkça onunla gelir
  const r = Math.max(6.5, ch * 1.05) * Math.min(ERIS.olcek, 1.2), fx = sinirla(sx + dw, sx + r * .6, sx + cw - r * .2), fy = cy + ch / 2;
  c.fillStyle = renk; c.beginPath(); c.arc(fx, fy, r, 0, TAU); c.fill();
  c.strokeStyle = yk ? "#000" : "rgba(40,20,10,.75)"; c.lineWidth = Math.max(1.2, r * .16); c.stroke();
  c.fillStyle = "#2b1d14"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * .36, fy - r * .2, Math.max(.9, r * .13), 0, TAU); c.fill(); });
  c.strokeStyle = "#2b1d14"; c.lineWidth = Math.max(1.1, r * .15); c.beginPath();
  if (kat === 0) c.arc(fx, fy + r * .02, r * .44, .2 * Math.PI, .8 * Math.PI);   // gülümseme
  else if (kat === 1) { c.moveTo(fx - r * .38, fy + r * .38); c.lineTo(fx + r * .38, fy + r * .38); }   // düz ağız
  else c.arc(fx, fy + r * .72, r * .4, 1.2 * Math.PI, 1.8 * Math.PI);   // endişeli
  c.stroke();
}
function ipucuCiz(c) {
  const v = ipucuVurgu; if (!v) return;
  const nabiz = ERIS.az ? .6 : .5 + Math.sin(zaman * 8) * .5, h = G.h;   // az harekette nabız ve akan çizgi durur
  const halkaCiz = p => { c.strokeStyle = `rgba(255,224,138,${.55 + nabiz * .45})`; c.lineWidth = 3 + nabiz * 2; yuvarlakDortgen(c, p.x - h / 2 + 1, p.y - h / 2 + 1, h - 2, h - 2, h * .18); c.stroke(); };
  if (!tahta[v.a]) return;
  const a = hucreMerkezi(v.a); halkaCiz(a);
  let b = null;
  if (v.tur === "birles" && v.b != null) { b = hucreMerkezi(v.b); halkaCiz(b); }   // usta bulmacasında hedef kare boş olabilir
  if (v.tur === "servis") { const m = musteriler[v.musteri]; if (m) b = { x: m.x, y: balonY(m) + G.bub * .5 }; }
  if (!b) return;
  const kx = (a.x + b.x) / 2 + 20, ky = Math.min(a.y, b.y) - 20;
  c.strokeStyle = "rgba(255,240,190,.9)"; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = ERIS.az ? 0 : -zaman * 30;
  c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(kx, ky, b.x, b.y); c.stroke(); c.setLineDash([]);
  // parıltıya ek olarak iki kare arasında ok (renk tek başına bilgi taşımasın; TASARIM § 3.5.1)
  const tt = v.tur === "servis" ? .9 : .8, u = 1 - tt;
  const ox = u * u * a.x + 2 * u * tt * kx + tt * tt * b.x, oy = u * u * a.y + 2 * u * tt * ky + tt * tt * b.y;
  const aci = Math.atan2(2 * u * (ky - a.y) + 2 * tt * (b.y - ky), 2 * u * (kx - a.x) + 2 * tt * (b.x - kx)), s = Math.max(9, h * .17);
  c.save(); c.translate(ox, oy); c.rotate(aci);
  c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * .7, -s * .75); c.lineTo(-s * .35, 0); c.lineTo(-s * .7, s * .75); c.closePath();
  c.fillStyle = "#fff0be"; c.fill(); c.strokeStyle = "rgba(60,30,10,.85)"; c.lineWidth = 2; c.stroke();
  c.restore();
}
function yagisCiz(c) {
  const ust = G.tente, alt = G.tezY, yuk = alt - ust;
  c.save(); c.beginPath(); c.rect(0, ust, W, yuk); c.clip();
  const tur = HAVA.tur, gun = HAVA.gunduz, az = !!(window.ckAzH && ckAzH()), durdu = oyunDurdu() || az;   // az harekette yağış durur
  if (window.ckMevsimParcacik) ckMevsimParcacik(c, W, ust, yuk, durdu, tur);   // mevsim parçacıkları (az harekette hiç çizilmez)
  if (damlalar.length) {
    if (tur === "kar") {
      c.fillStyle = "rgba(255,255,255,.92)";
      damlalar.forEach((d, i) => {
        if (az && i % 3) return;   // az harekette seyrek ve sabit noktalar
        if (!durdu) { d.y += d.v * .0035; d.x += Math.sin(zaman + d.f) * .0006; if (d.y > 1) { d.y = 0; d.x = Math.random(); } if (d.x < 0) d.x += 1; if (d.x > 1) d.x -= 1; }
        c.beginPath(); c.arc(d.x * W, ust + d.y * yuk, d.r, 0, TAU); c.fill();
      });
    } else {
      const f = tur === "firtina";
      c.strokeStyle = gun ? "rgba(225,235,245,.6)" : "rgba(170,190,230,.5)"; c.lineWidth = f ? 1.4 : 1.1; c.beginPath();
      damlalar.forEach((d, i) => {
        if (az && i % 3) return;
        if (!durdu) { d.y += d.v * (f ? .04 : .03); d.x -= f ? .006 : .002; if (d.y > 1) { d.y -= 1; d.x = Math.random(); } if (d.x < 0) d.x += 1; }
        const x = d.x * W, y = ust + d.y * yuk; c.moveTo(x, y); c.lineTo(x - (f ? 6 : 2), y + (f ? 14 : 11));
      });
      c.stroke();
    }
  }
  if (tur === "firtina") {
    if (!durdu && !az) { sonrakiSimsek -= 1 / 60; if (sonrakiSimsek <= 0) { simsek = 1; sonrakiSimsek = 5 + Math.random() * 7; if (durum === "oyun") ton(55, 1.2, "sawtooth", .025, .35); } }
    if (simsek > 0) { c.fillStyle = `rgba(235,240,255,${simsek * .5})`; c.fillRect(0, ust, W, yuk); simsek = Math.max(0, simsek - .05); }
  }
  if (tur === "sis") {
    const s = c.createLinearGradient(0, ust + yuk * .25, 0, alt); s.addColorStop(0, gun ? "rgba(225,228,230,0)" : "rgba(120,124,140,0)"); s.addColorStop(1, gun ? "rgba(225,228,230,.78)" : "rgba(120,124,140,.6)");
    c.fillStyle = s; c.fillRect(0, ust, W, yuk);
  }
  c.restore();
}
function cayMolasiCiz(c) {   // süre biterken: buharı tüten büyük bir çay bardağı ve +10
  const a = Math.min(1, cayAnim / .4, (2.2 - cayAnim) / .3), x = W / 2, y = G.tezY * .55, h = Math.min(G.tezY * .5, 110);
  c.save(); c.globalAlpha = Math.max(0, a);
  c.fillStyle = "rgba(40,20,10,.35)"; c.fillRect(0, G.tente, W, G.tezY - G.tente);
  bardakCiz(c, x, y, h, window.ckSus ? ckSus("bardak") : null);   // takılı bardak süsü (lale · yaldız)
  const ms = window.ckMevsim ? ckMevsim().ad : null;   // mevsim: kışın yanında salep, yazın ayran
  if (ms === "kis" || ms === "yaz") {
    const kx = x - h * .62, ky = y + h * .22, kh = h * .42;
    c.fillStyle = ms === "kis" ? "#f4ead8" : "#ffffff"; c.strokeStyle = ms === "kis" ? "#b8322b" : "#5aa0d8"; c.lineWidth = Math.max(1.5, kh * .06);
    yuvarlakDortgen(c, kx - kh * .32, ky - kh * .5, kh * .64, kh, kh * .12); c.fill(); c.stroke();
    if (ms === "kis") { c.fillStyle = "#a0602a"; [[-.1, -.42], [.08, -.4], [0, -.46]].forEach(([a, b]) => { c.beginPath(); c.arc(kx + a * kh, ky + b * kh, kh * .05, 0, TAU); c.fill(); }); c.beginPath(); c.arc(kx + kh * .32, ky - kh * .05, kh * .18, -Math.PI / 2, Math.PI / 2); c.stroke(); }
    else { c.fillStyle = "rgba(255,255,255,.9)"; elips(c, kx, ky - kh * .5, kh * .3, kh * .08); c.fill(); c.strokeStyle = "#d9534f"; c.lineWidth = Math.max(1.5, kh * .05); c.beginPath(); c.moveTo(kx + kh * .08, ky - kh * .45); c.lineTo(kx + kh * .25, ky - kh * .85); c.stroke(); }
  }
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 3;
  if (!ERIS.az) for (let k = -1; k <= 1; k++) {   // çay buharı (az harekette yok)
    const sx = x + k * h * .12, sy = y - h * .55, o = Math.sin(zaman * 4 + k) * 6; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx - 10 + o, sy - 14, sx + 10 + o, sy - 26, sx + o * .5, sy - 40); c.stroke(); }
  c.font = `900 ${Math.round(h * .38)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 6; c.strokeStyle = "rgba(60,20,10,.8)"; c.strokeText("+" + CAY_EK, x + h * .62, y - h * .1); c.fillStyle = "#ffe08a"; c.fillText("+" + CAY_EK, x + h * .62, y - h * .1);
  c.restore();
}

let onceki = performance.now();
function dongu(simdi) {
  const dt = Math.min(.05, (simdi - onceki) / 1000); onceki = simdi;
  erisimOku();
  if (demo && demo.guncelle) demo.guncelle(dt);
  guncelle(dt); ciz();
  requestAnimationFrame(dongu);
}

// ---------- Dokunma / fare ----------
function tuvalNokta(e) { const r = tuval.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
const oynaniyor = () => durum === "oyun" || durum === "usta";
function birakUygula(i, hedef) {
  if (!tahta[i] || !oynaniyor()) return;
  if (usta) { usta.birak(i, hedef); return; }
  if (hedef.musteri != null) servisEt(i, hedef.musteri);
  else if (hedef.hucre != null) hamle(i, hedef.hucre);
}
function urunBilgi(i) {
  const lv = tahta[i].s;
  balon(`${urunAdi(lv)} · ${lv < ustSeviye() ? t("ui.birlesince", { u: urunAdi(lv + 1) }) : t("ui.enUst")}`, 2);
}
tuval.addEventListener("pointerdown", e => {
  sesBaslat();
  if (demo || !oynaniyor() || oyunDurdu() || (usta && usta.kilitli())) return;
  const p = tuvalNokta(e), i = hucreBul(p.x, p.y);
  if (i >= 0 && tahta[i]) {
    tut = { i, x: p.x, y: p.y, x0: p.x, y0: p.y, surukle: false };
    try { tuval.setPointerCapture(e.pointerId); } catch (er) {}
    return;
  }
  const s = musteriBul(p.x, p.y);
  if (secili >= 0) { if (s >= 0) birakUygula(secili, { musteri: s }); else if (i >= 0) birakUygula(secili, { hucre: i }); secili = -1; return; }
  if (s >= 0) { const m = musteriler[s]; balon((m.id ? kisa(m.id) + " · " : "") + (m.takim ? t("ui.takimIstiyor", { u: takimAdi(m.takim) }) : t("ui.istiyor", { u: urunAdi(m.siparis) })), 2); }
});
tuval.addEventListener("pointermove", e => {
  if (!tut) return;
  const p = tuvalNokta(e); tut.x = p.x; tut.y = p.y;
  if (!tut.surukle && Math.hypot(p.x - tut.x0, p.y - tut.y0) > 7) { tut.surukle = true; secili = -1; }
});
tuval.addEventListener("pointerup", e => {
  if (!tut) return;
  const t0 = tut; tut = null;
  if (!oynaniyor()) return;
  if (!t0.surukle) {
    if (secili === t0.i) secili = -1;
    else if (secili >= 0 && tahta[secili]) { const a = secili; secili = -1; birakUygula(a, { hucre: t0.i, dokun: true }); }
    else { secili = t0.i; urunBilgi(t0.i); ton(620, .05, "triangle", .03); }
    return;
  }
  const p = tuvalNokta(e);
  let s = musteriBul(p.x, p.y);
  if (s < 0) s = musteriBul(p.x, p.y - G.h * .4);   // sürüklenen ürün parmağın biraz üstünde durur
  if (s >= 0) birakUygula(t0.i, { musteri: s });
  else { const j = hucreBul(p.x, p.y); if (j >= 0) birakUygula(t0.i, { hucre: j }); }
});
tuval.addEventListener("pointercancel", () => { tut = null; });

// ---------- Arayüz yardımcıları ----------
let balonZaman = null;
function balon(m, sure = 2) {
  // tostlar alt çubuğun üstünde çıkar: müşterileri, sipariş balonlarını ve tahtayı örtmez
  const e = $("ipucu-balon"); e.textContent = m; e.classList.remove("gizli");
  e.classList.remove("yeni"); void e.offsetWidth; e.classList.add("yeni");
  clearTimeout(balonZaman); balonZaman = setTimeout(() => e.classList.add("gizli"), sure * 1000);
}
// müşterinin konuşma balonu (tuvalin üstünde, müşteriyi izler)
let sozAktif = null;
function sozGoster(m, metin, sure) { sozAktif = { m, kalan: sure }; const e = $("soz"); e.textContent = metin; e.classList.remove("gizli"); sozKonum(); }
function sozGizle() { sozAktif = null; $("soz").classList.add("gizli"); }
function sozKonum() {
  if (!sozAktif || !G) return;
  // sipariş balonunu ve sabır çubuğunu örtmesin: müşterinin gövdesinin üstünde, kuyruğu yüzüne doğru
  const e = $("soz"), m = sozAktif.m, w = e.offsetWidth;
  const x = sinirla(m.x, w / 2 + 4, W - w / 2 - 4);
  e.style.left = x + "px";
  e.style.top = (G.tezY - 4) + "px";
  e.style.setProperty("--kuyruk", sinirla(m.x - x, -w / 2 + 14, w / 2 - 14) + "px");
}
function sozGuncelle(dt) {
  if (!sozAktif) return;
  if (!oyunDurdu()) sozAktif.kalan -= dt;
  if (sozAktif.kalan <= 0 || sozAktif.m.x > W + 40) { sozGizle(); return; }
  sozKonum();
}
// Mahalle başlığı: gece "… Gecesi" (çekicilik aşama 2; sözlükte yoksa gündüz adı kalır)
function mahalleBaslik(mh) {
  const a = `m.${mh}.baslikGece`, g = typeof HAVA !== "undefined" && !HAVA.gunduz ? t(a) : a;
  return g && g !== a ? g : t(`m.${mh}.baslik`);
}
// Günün bulmacası ve arkadaş bulmacasında başlıkta tezgâh adı yerine bulmacanın adı durur (dokununca ad düzenlenmez)
function ozelBaslik() { return usta && usta.ustBaslik ? usta.ustBaslik() : null; }
function ustYaz() {
  const e = $("tezgah-ad"), oz = ozelBaslik();
  e.textContent = oz || tezgahAdi() + " ✏️";
  e.title = oz ? "" : t("ui.tezgahAdYer");
  e.classList.toggle("ozel-baslik", !!oz);
  if (oz) { e.removeAttribute("role"); e.removeAttribute("tabindex"); } else { e.setAttribute("role", "button"); e.setAttribute("tabindex", "0"); }
  if (usta && usta.rozet) $("mahalle-ad").innerHTML = usta.rozet() + esc(usta.baslik());   // usta bulmacası: zor bölümde başta rozet
  else $("mahalle-ad").textContent = usta ? usta.baslik() : mahalleBaslik(mahalle);
}
function hudYaz(anim) {
  if (usta) { usta.hud(); siraGoster(); return; }
  const kalan = mesai ? Math.max(0, Math.ceil(mesai.kalan)) : MESAI_SURE;
  $("sure-yazi").textContent = "⏱ " + kalan;
  $("sure").setAttribute("aria-label", t("ui.sure") + ": " + kalan);
  $("sure").classList.toggle("az", !!mesai && durum === "oyun" && kalan <= 10);
  $("sure").classList.toggle("cay", !!mesai && mesai.cayKullanildi);
  const p = $("para"), k = $("kalp");
  p.textContent = "💰 " + (mesai ? mesai.kazanc : 0); p.title = t("ui.para"); p.setAttribute("aria-label", t("ui.para") + ": " + (mesai ? mesai.kazanc : 0));
  const kt = kayit.kalp + (mesai && durum === "oyun" ? mesai.kalp : 0);
  k.textContent = "❤ " + kt; k.title = t("ui.kalp"); k.setAttribute("aria-label", t("ui.kalp") + ": " + kt);
  if (anim) [p, k].forEach(x => { x.classList.remove("artti"); void x.offsetWidth; x.classList.add("artti"); });
  sureCubukYaz(); siraGoster();
}
function sureCubukYaz() { const o = mesai ? sinirla(mesai.kalan / (mesai.cayKullanildi ? CAY_EK : mesai.top), 0, 1) : 1; $("sure-dolu").style.width = (o * 100).toFixed(1) + "%"; }
function cayGoster(anim) {
  const e = $("cay"); if (!e) return;
  const bs = window.ckSus ? ckSus("bardak") : null;   // bardak süsü takılıysa gösterge de o bardağı gösterir
  if (bs) {
    if (cayGoster.id !== bs) {
      const k = document.createElement("canvas"), d = 2; k.width = k.height = 22 * d;
      const c = k.getContext("2d"); c.scale(d, d); bardakCiz(c, 11, 10, 17, bs);
      cayGoster.r = k.toDataURL(); cayGoster.id = bs;
    }
    e.innerHTML = `<img class="cay-bardak" src="${cayGoster.r}" alt=""> ${kayit.cay}`;
  } else e.textContent = "☕ " + kayit.cay;
  e.title = t("cay.ad"); e.setAttribute("aria-label", t("cay.ad") + ": " + kayit.cay);
  e.classList.toggle("bos", kayit.cay === 0 || !!(mesai && mesai.cayKullanildi && durum === "oyun"));
  if (anim) { e.classList.remove("artti", "azaldi"); void e.offsetWidth; e.classList.add(anim); }
}
// Tezgâh adı: başlığa dokun → yaz → Enter / dışarı dokun (en çok 24 harf)
function adDuzenle(el) {
  if (demo || el.querySelector("input") || (el.id === "tezgah-ad" && ozelBaslik())) return;
  const g = document.createElement("input");
  g.type = "text"; g.maxLength = 24; g.value = kayit.tezgahAd || ""; g.placeholder = t("ui.tezgahAdYer"); g.className = "ad-kutu"; g.setAttribute("aria-label", t("ui.tezgahAdYer"));
  el.textContent = ""; el.appendChild(g); g.focus(); g.select();
  duzenleniyor = true;
  let bitti = false;
  const bitir = iptal => {
    if (bitti) return; bitti = true; duzenleniyor = false;
    if (!iptal) { kayit.tezgahAd = g.value.trim().slice(0, 24); kaydet(); }
    adlariYaz();
  };
  g.onblur = () => bitir(false);
  g.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") g.blur(); else if (e.key === "Escape") { bitir(true); } };
  g.onpointerdown = e => e.stopPropagation();
  g.onclick = e => e.stopPropagation();
}
function adlariYaz() {
  ustYaz();
  if (!$("hazir").classList.contains("gizli")) hazirDoldur();
  if (!$("defter").classList.contains("gizli") && defterSekme === "tezgah") defterCiz();
}
$("tezgah-ad").onclick = () => adDuzenle($("tezgah-ad"));
$("tezgah-ad").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); adDuzenle($("tezgah-ad")); } };

// ---------- Giriş ekranı arkası ----------
function girisSahne() {
  if (window.ustaSifirla) ustaSifirla();   // usta bulmacasından çıkış: tahta yeniden 5×6
  tahtaBoyut(5, 6);
  durum = "giris"; mesai = null; secili = -1; tut = null; ipucuVurgu = null; cayAnim = 0; efektler = []; sozGizle();
  mahalle = mahalleAcik(kayit.mahalle) ? kayit.mahalle : "balat";
  tahta = new Array(30).fill(null);
  const r = rastgele(kayit.mesai * 31 + 7), ust = MAHALLELER[mahalle].ust;
  karistir([...Array(30).keys()], r).slice(0, 15).forEach(i => tahta[i] = { s: 1 + Math.floor(r() * r() * ust), pop: 0, dus: 0 });
  musteriler = [null, null, null]; gidenler = [];
  const tanidik = kayit.tanisilan.filter(id => MUDAVIMLER[id].mahalle === mahalle);
  [0, 2].forEach((s, k) => {
    const id = k === 1 && tanidik.length ? sec(tanidik, r) : null;
    const m = yeniMusteri(s, 2 + ((r() * 2) | 0), id ? MUDAVIMLER[id].gorunus : rastgeleGorunus(r), id, 1);
    m.x = G.slot[s]; m.durum = "bekle"; m.sabir = m.sabirTop * (.55 + r() * .4); musteriler[s] = m;
  });
  ustYaz(); hudYaz(); cayGoster(); arkaYenile();
  $("giris").classList.remove("gizli");
  if (window.anaYaz) anaYaz();   // usta kartı, sandık şeridi, sekme noktaları (bekletilen bildirimler de burada çıkar)
}
function logoCiz() {
  const k = $("logo"); if (!k) return;
  const s = 120, d = Math.min(window.devicePixelRatio || 1, 2.5); k.width = k.height = Math.round(s * d);
  const c = k.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, s, s); c.translate(s / 2, s / 2);
  urunCizHam(c, 2, s * 1.05);
  yildiz4(c, s * .36, -s * .34, 9, "#fff7c0"); yildiz4(c, -s * .4, s * .3, 6, "#ffffff");
  if (window.ckLogoSus) ckLogoSus(c, s);   // yılbaşında kırmızı fiyonk (çekicilik aşama 2)
}

// ---------- Mesai öncesi: mahalle seçimi ----------
let secMahalle = mahalle;
function hazirAc() {
  durum = "hazir"; mesai = null; secili = -1; ipucuVurgu = null;
  secMahalle = mahalleAcik(kayit.mahalle) ? kayit.mahalle : "balat";
  if (mahalle !== secMahalle) { mahalle = secMahalle; arkaYenile(); }
  hazirDoldur(); ustYaz(); hudYaz(); cayGoster();
  $("hazir").classList.remove("gizli");
  havaAyarla(MAHALLELER[secMahalle].hava);
}
function hazirDoldur() {
  $("hazir-ust").textContent = t("ui.mesaiNo", { n: kayit.mesai + 1 });
  $("hazir-tezgah").textContent = tezgahAdi() + " ✏️"; $("hazir-tezgah").title = t("ui.tezgahAdYer");
  const l = $("mahalleler"); l.innerHTML = "";
  MAHALLE_SIRA.forEach(id => {
    const M = MAHALLELER[id], acik = mahalleAcik(id);
    const b = document.createElement("button"); b.type = "button";
    b.className = "mahalle-kart " + id + (id === secMahalle ? " secili" : "") + (acik ? "" : " kilitli");
    b.disabled = !acik;
    b.innerHTML = `<img src="${urunResim(M.ust)}" alt=""><span class="mk-yazi"><b>${esc(t(`m.${id}.baslik`))}</b><small>${esc(acik ? t(`m.${id}.oz`) : t("ui.kilitli", { n: M.kalp }))}</small></span>`;
    b.onclick = () => { secMahalle = id; mahalle = id; arkaYenile(); ustYaz(); hazirDoldur(); havaAyarla(M.hava); ton(660, .06, "triangle", .03); };
    l.appendChild(b);
  });
  const M = MAHALLELER[secMahalle], ilk = kayit.mesai === 0, hd = ilk ? ILK_HEDEF : M.hedef;
  $("hazir-hedef").innerHTML = `<div>🎯 ${esc(t("ui.hedef", { m: hd.musteri, p: hd.para }))}</div><div class="yeni-urun">✨ ${esc(t("ui.yeniUrun", { u: urunAdi(M.ust) }))}</div>`;
}

// ---------- Mola ----------
function molaAc() {
  if ((durum !== "oyun" && durum !== "usta") || demo) return;
  const u = durum === "usta";   // usta bulmacasında: Devam · 🗺️ Harita · ⚙️ · 🏠 (süre olmadığı için "baştan al" yok)
  $("mola").classList.toggle("usta-kip", u);
  $("mola-alt").textContent = t(u ? "ck.molaUsta" : "ui.molaAlt");
  const gk = u && usta && usta.kip === "gunluk" ? "ck.gunlukSayfa" : "ck.harita";   // günün bulmacasında harita yerine günlük sayfası
  $("b-mola-harita").innerHTML = `${gk === "ck.harita" ? "🗺️" : "📅"} <span data-t="${gk}">${esc(t(gk))}</span>`;
  $("mola").classList.remove("gizli"); tut = null;
}
function molaKapat() { $("mola").classList.add("gizli"); }
function anaMenu() {
  ["mola", "hazir", "ozet", "defter"].forEach(id => $(id).classList.add("gizli"));
  girisSahne();
}
document.addEventListener("visibilitychange", () => { if (document.hidden && durum === "oyun" && !demo) molaAc(); });

// ---------- Mesai özeti ----------
function replikHTML(kim, metin, i, anim) {
  const sen = kim === "sen";
  return `<div class="replik${sen ? " sen" : ""}" style="animation-delay:${anim ? (.35 + i * .85).toFixed(2) : 0}s"><img class="yuz" src="${portre(kim)}" alt=""><div class="konusma"><b>${esc(sen ? t("ui.sen") : adi(kim))}</b>${esc(metin)}</div></div>`;
}
const yorumPortre = {};
function ozetGoster(s, anim) {
  const k = $("ozet"); k.classList.toggle("animsiz", !anim);
  $("ozet-ust").textContent = t("ui.mesaiNo", { n: s.no }) + " · " + mahalleBaslik(s.mahalle);
  const n = s.yildiz.filter(Boolean).length;
  $("ozet-baslik").textContent = n === 3 ? t("ui.ozetKusursuz") : n === 2 ? t("ui.ozetIyi") : t("ui.ozetNormal");
  const yz = $("yildizlar"); yz.innerHTML = "";
  [["ui.yildizMusteri", s.yildiz[0]], ["ui.yildizKazanc", s.yildiz[1]], ["ui.yildizGonul", s.yildiz[2]]].forEach(([a, ok], i) => {
    const e = document.createElement("span"); e.className = "yildiz" + (ok ? " dolu" : ""); e.style.animationDelay = anim ? (.15 + i * .25) + "s" : "0s";
    e.innerHTML = `★<small>${esc(t(a))}</small>`; yz.appendChild(e);
    if (ok && anim) ton(660 + i * 220, .35, "sine", .05, .15 + i * .25);
  });
  // hedef karşılaştırması (TASARIM § 3.6.4): tutan hedefte ✓, tutmayanda "2 eksik"; kırmızı kullanılmaz
  const hedefYaz = (n, h) => `${n}<small>/${h}</small>${n >= h ? ' <span class="hedef-tamam" aria-hidden="true">✓</span>' : ""}`;
  const eksik = (n, h) => n >= h ? "" : ` · ${t("sk.eksik", { n: h - n })}`;
  // simitçi (oyuncu) 72 px portrede yıldıza göre konuşur (TASARIM § 4.1.4): ★★★ mutlu + alkış · ★★ mutlu · ★ ya da hiç düşünceli
  const sp = $("ozet-simitci");
  if (sp) {
    const an = "sen:" + n + ":" + (window.ckSus ? ckSus("baslik") || "" : "");
    if (!portreOnbellek[an]) portreOnbellek[an] = portreCiz(simitciGorunus(), n >= 2 ? "mutlu" : "dusunceli", { kol: n === 3 ? "alkis" : n === 2 ? "yan" : "cene", kt: .06 });
    sp.innerHTML = `<div class="replik sen ozet-simitci" style="animation-delay:${anim ? .9 : 0}s"><img class="yuz" src="${portreOnbellek[an]}" alt=""><div class="konusma"><b>${esc(t("ui.sen"))}</b>${esc(t(n === 3 ? "ak.ozet3" : n === 2 ? "ak.ozet2" : "ak.ozet1"))}</div></div>`;
  }
  // sayılar: kalp her yerde pembe ❤️ · "Kazanç" ile "Bahşiş" iki ayrı satır (satır ortasından kırılmaz)
  $("ozet-sayilar").innerHTML = [
    ["😊", hedefYaz(s.musteri, s.hedef.musteri), esc(t("ui.ozetMusteri") + eksik(s.musteri, s.hedef.musteri))],
    ["💰", hedefYaz(s.kazanc, s.hedef.para), esc(t("ui.ozetKazanc") + eksik(s.kazanc, s.hedef.para)) + (s.bahsis ? `<span class="alt-satir">${esc(t("ui.ozetBahsis"))} ${s.bahsis}</span>` : "")],
    ["❤️", "+" + s.kalp, esc(t("ui.ozetKalp"))],
    ["😞", s.kacan, esc(t("ui.ozetGiden"))],
  ].map(([i, d, a]) => `<div class="sayi"><span class="i">${i}</span><b>${d}</b><small>${a}</small></div>`).join("");
  const od = [];
  if (s.rekor) od.push(`🏆 ${esc(t("ui.yeniRekor"))}`);
  if (s.seriCay) od.push(esc(t("b.caySeri")));
  if (s.cay) od.push(esc(t("b.cayKusursuz")));
  if (s.yeniMahalle) od.push(`${esc(t("ui.yeniMahalle", { m: t(`m.${s.yeniMahalle}.baslik`) }))} · <img class="mini" src="${urunResim(MAHALLELER[s.yeniMahalle].ust)}" alt=""> ${esc(t("ui.yeniUrun", { u: urunAdi(MAHALLELER[s.yeniMahalle].ust) }))}`);
  $("ozet-oduller").innerHTML = od.map(x => `<div class="odul">${x}</div>`).join("");
  let h = "";
  if (s.hikaye) {
    const { id, adim } = s.hikaye, hk = hikayeBul(id);
    h = `<div class="hikaye-baslik">📖 ${esc(t(`h.${id}.baslik`))} · ${adim + 1}/${hk.adimlar.length}</div>`;
    hk.adimlar[adim].forEach(([kim], j) => h += replikHTML(kim, t(`h.${id}.${adim}.${j}`, { tezgah: tezgahAdi() }), j, anim));
    if (adim + 1 === hk.adimlar.length) h += `<div class="soz-satir replik" style="animation-delay:${anim ? (.5 + hk.adimlar[adim].length * .85).toFixed(2) : 0}s">✨ ${esc(t("ui.hikayeTamam"))}</div>`;
  } else if (s.mudavimGitti) {
    h = `<div class="soz-satir"><img class="yuz" src="${portre(s.mudavimGitti)}" alt=""> ${esc(t("ui.mudavimGitti", { ad: kisa(s.mudavimGitti) }))}</div>`;
  } else if (s.soz) {
    h = replikHTML(s.soz.id, t(`s.${s.soz.id}.${s.soz.i}`), 0, anim);
  } else if (s.yorum) {
    if (!yorumPortre[s.no]) yorumPortre[s.no] = portreCiz(s.yorumKisi);
    h = `<div class="replik" style="animation-delay:${anim ? .4 : 0}s"><img class="yuz" src="${yorumPortre[s.no]}" alt=""><div class="konusma">${esc(t(s.yorum))}</div></div>`;
  }
  $("ozet-hikaye").innerHTML = h;
  $("b-paylas").classList.toggle("gizli", !!demo);
  k.classList.remove("gizli");
  $("ozet").querySelector(".kart").scrollTop = 0;
}

// ---------- Defter ----------
let defterSekme = "mudavim", defterOkuma = null;
function defterAc(sekme) { if (sekme) defterSekme = sekme; defterOkuma = null; defterCiz(); $("defter").classList.remove("gizli"); }
function defterCiz() {
  document.querySelectorAll("#defter-sekme button").forEach(b => b.classList.toggle("etkin", b.dataset.sekme === defterSekme));
  const ic = $("defter-ic"); let h = "";
  if (defterOkuma) {
    const { id, adim } = defterOkuma, hk = hikayeBul(id);
    h += `<button class="ikincil kucuk geri" type="button" data-geri="1">‹ ${esc(t("ui.geri"))}</button><div class="hikaye-baslik">📖 ${esc(t(`h.${id}.baslik`))} · ${adim + 1}/${hk.adimlar.length}</div>`;
    hk.adimlar[adim].forEach(([kim], j) => h += replikHTML(kim, t(`h.${id}.${adim}.${j}`, { tezgah: tezgahAdi() }), j, false));
    ic.innerHTML = h; ic.scrollTop = 0; return;
  }
  if (defterSekme === "mudavim") {
    Object.keys(MUDAVIMLER).forEach(id => {
      const D = MUDAVIMLER[id], n = hikayeAdim(id), tanis = kayit.tanisilan.includes(id) || n > 0, mh = t(`m.${D.mahalle}.ad`);
      h += `<div class="d-mudavim${tanis ? "" : " bilinmez"}"><img class="yuz" src="${portre(id)}" alt=""><div class="d-bilgi">
        <b>${tanis ? esc(adi(id)) : "❔ " + esc(t("ui.tanimadik"))}</b><small>📍 ${esc(mh)}</small>
        ${tanis ? `<p>${esc(t(`k.${id}.oz`))}</p>` : ""}
        <div class="d-hikaye"><span class="kalpler">${"♥".repeat(n)}${"♡".repeat(3 - n)}</span>${n ? `<span>${esc(t(`h.${id}.baslik`))}</span>` : ""}</div>
        ${n ? `<div class="d-adimlar">${[0, 1, 2].filter(a => a < n).map(a => `<button class="ikincil kucuk" type="button" data-oku="${id}|${a}">📖 ${a + 1}</button>`).join("")}</div>` : ""}
        <small class="${n < 3 ? "ipucu" : "tamam"}">${n < 3 ? esc(t("ui.hikayeIpucu", { m: mh })) : "✨ " + esc(t("ui.hikayeTamam"))}</small></div></div>`;
    });
  } else if (defterSekme === "urun") {
    const acikUst = Math.max(...MAHALLE_SIRA.filter(mahalleAcik).map(id => MAHALLELER[id].ust));
    for (let lv = 1; lv <= URUN_SAYI; lv++) {
      const acik = lv <= acikUst, mh = MAHALLE_SIRA.find(id => MAHALLELER[id].ust >= lv);
      // değer zinciri 1, 2, 4 … 64 (TASARIM § 3.6.3): eskiden ürün sırası toplanıyordu ("2 + 2 = 3"), çocuğa yanlış toplama gösteriyordu
      h += `<div class="d-urun${acik ? "" : " kilit"}"><img src="${urunResim(lv)}" alt=""><div><b>${lv}. ${esc(urunAdi(lv))}</b> <span class="fiyat">💰 ${urunDeger(lv)}</span>
        <p>${esc(acik ? t(`u.${lv}.oz`) : "🔒 " + t("ui.acilir", { m: t(`m.${mh}.ad`) }))}</p>${lv === 1 ? `<small class="d-not">${esc(t("sk.susamNot"))}</small>` : ""}</div></div>`;
      if (lv < URUN_SAYI) h += `<div class="d-ok">${urunDeger(lv)} + ${urunDeger(lv)} = ${urunDeger(lv + 1)} ↓</div>`;
    }
  } else if (defterSekme === "mahalle") {
    MAHALLE_SIRA.forEach(id => {
      const M = MAHALLELER[id], acik = mahalleAcik(id);
      h += `<div class="d-mahalle ${id}${acik ? "" : " kilit"}"><img src="${urunResim(M.ust)}" alt=""><div><b>${esc(t(`m.${id}.baslik`))}</b>
        <p>${esc(t(`m.${id}.oz`))}</p><small>${acik ? "✓ " + esc(t("ui.yeniUrun", { u: urunAdi(M.ust) })) : esc(t("ui.kilitli", { n: M.kalp }))}</small></div></div>`;
    });
  } else {
    h += `<div class="d-tezgah-ad" role="button" tabindex="0" data-ad="1">🏪 ${esc(tezgahAdi())} ✏️</div><div class="d-istatistik">` + [
      ["🗓️", kayit.mesai, t("ui.istMesai")], ["😊", kayit.musteri, t("ui.istMusteri")], ["🏆", kayit.enIyi + " 💰", t("ui.istEnIyi")],
      ["💰", kayit.para, t("ui.istPara")], ["❤", kayit.kalp, t("ui.istKalp")], ["★", kayit.yildiz, t("ui.istYildiz")], ["☕", kayit.cay, t("cay.ad")],
      ["🧩", Object.values(kayit.usta).reduce((a, b) => a + b, 0) + " ★", t("ui.istUsta")],
    ].map(([i, d, a]) => `<div class="sayi"><span class="i">${i}</span><b>${esc(d)}</b><small>${esc(a)}</small></div>`).join("") + "</div>";
  }
  ic.innerHTML = h; ic.scrollTop = 0;
}
$("defter-ic").addEventListener("click", e => {
  const o = e.target.closest("[data-oku]"), g = e.target.closest("[data-geri]"), a = e.target.closest("[data-ad]");
  if (o) { const [id, adim] = o.dataset.oku.split("|"); defterOkuma = { id, adim: +adim }; defterCiz(); }
  else if (g) { defterOkuma = null; defterCiz(); }
  else if (a && !a.querySelector("input")) adDuzenle(a);
});
$("defter-sekme").addEventListener("click", e => { const b = e.target.closest("button[data-sekme]"); if (b) { defterSekme = b.dataset.sekme; defterOkuma = null; defterCiz(); } });

// ---------- Günümü paylaş (1080×1350 resim kartı) ----------
function sigdirYaz(c, metin, x, y, agirlik, boy, maxW) {
  let b = boy;
  do { c.font = agirlik + " " + b + "px " + KART_FONT; } while (c.measureText(metin).width > maxW && --b > 14);
  c.fillText(metin, x, y);
}
function paylasimKarti(s) {
  // Düzen (piksel): tente 0–150 · sahne –690 · tezgâh şeridi · ürünler ~790 · sayılar 885–1050 · yıldızlar 1110 · mahalle 1172 · alt yazı 1232 · oyun adı 1300
  const KW = 1080, KH = 1350, TEZ = 690;
  const k = document.createElement("canvas"); k.width = KW; k.height = KH;
  const c = k.getContext("2d");
  gokCiz(c, KW, TEZ, s.mahalle, HAVA); manzaraCiz(c, KW, TEZ, s.mahalle, HAVA);
  if (s.mahalle === "kadikoy") vapurCiz(c, KW * .3, TEZ * KADIKOY_DENIZ + TEZ * (.84 - KADIKOY_DENIZ) * .38, 2.4, !HAVA.gunduz);
  tenteCiz(c, KW, 150, s.mahalle, !HAVA.gunduz, tezgahAdi(), 50);
  // mutlu müşteriler: hikâyesi ilerleyen müdavim ortada
  const R = rastgele(s.no * 97 + s.kazanc);
  const kisiler = [rastgeleGorunus(R), s.hikaye ? MUDAVIMLER[s.hikaye.id].gorunus : rastgeleGorunus(R), rastgeleGorunus(R)];
  kisiler.forEach((g, i) => kisiCiz(c, g, KW * (.2 + i * .3), TEZ + 14, 320, "mutlu", i * 1.3, null));
  // tezgâh
  let g = c.createLinearGradient(0, TEZ, 0, KH); g.addColorStop(0, "#8a5a36"); g.addColorStop(1, "#3a2414"); c.fillStyle = g; c.fillRect(0, TEZ, KW, KH - TEZ);
  g = c.createLinearGradient(0, TEZ, 0, TEZ + 26); g.addColorStop(0, "#d39a63"); g.addColorStop(1, "#a06a3d"); c.fillStyle = g; c.fillRect(0, TEZ, KW, 26);
  c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(0, TEZ + 26, KW, 6);
  // tezgâhta ürünler
  const enUst = MAHALLELER[s.mahalle].ust, urunler = [];
  for (let lv = 2; lv <= enUst && urunler.length < 5; lv++) urunler.push(lv);
  urunler.forEach((lv, i) => urunCiz2(c, lv, KW / 2 + (i - (urunler.length - 1) / 2) * 180, TEZ + 102, 160));
  // sayılar
  c.textAlign = "center"; c.textBaseline = "middle";
  const kutu = (x, ikon, deger, etiket) => {
    c.fillStyle = "rgba(255,244,226,.12)"; yuvarlakDortgen(c, x - 160, 885, 320, 165, 30); c.fill();
    c.font = `58px ${KART_FONT}`; c.fillStyle = "#fff4e2"; c.fillText(ikon, x, 928);
    c.font = `900 58px ${KART_FONT}`; c.fillStyle = "#ffe08a"; c.fillText(String(deger), x, 990);
    c.fillStyle = "#fff4e2"; sigdirYaz(c, etiket, x, 1028, "600", 26, 290);
  };
  kutu(KW / 2 - 340, "😊", s.musteri, t("ui.kartMusteri"));
  kutu(KW / 2, "💰", s.kazanc, t("ui.kartKazanc"));
  kutu(KW / 2 + 340, "❤️", "+" + s.kalp, t("ui.ozetKalp"));
  const n = s.yildiz.filter(Boolean).length;
  c.font = `76px ${KART_FONT}`;
  for (let i = 0; i < 3; i++) { c.fillStyle = i < n ? "#f6c453" : "rgba(255,255,255,.2)"; c.fillText("★", KW / 2 + (i - 1) * 92, 1110); }
  c.fillStyle = "#fff4e2"; sigdirYaz(c, mahalleBaslik(s.mahalle) + " · " + t("ui.mesaiNo", { n: s.no }), KW / 2, 1172, "700", 34, KW - 100);
  c.fillStyle = "rgba(255,244,226,.85)"; sigdirYaz(c, t("ui.kartAlt", { n: s.musteri }), KW / 2, 1232, "600", 32, KW - 80);
  c.fillStyle = "#ffe08a"; sigdirYaz(c, t("ui.baslik"), KW / 2, 1302, "900", 44, KW - 260);
  const aw = c.measureText(t("ui.baslik")).width / 2 + 46;
  urunCiz2(c, 2, KW / 2 - aw, 1300, 64); urunCiz2(c, 2, KW / 2 + aw, 1300, 64);
  return k;
}
function urunCiz2(c, lv, x, y, px) { c.save(); c.translate(x, y); urunCizHam(c, lv, px); c.restore(); }
async function gunuPaylas() {
  const s = sonOzet; if (!s || demo) return;
  const kart = paylasimKarti(s), n = s.yildiz.filter(Boolean).length;
  const metin = t("ui.paylasMetin", { p: s.kazanc, n: s.musteri, yildiz: "★".repeat(n) + "☆".repeat(3 - n) });
  const blob = await new Promise(r => kart.toBlob(r, "image/png"));
  if (!blob) return;
  const dosya = new File([blob], "simit-sarayi-gunum-" + s.no + ".png", { type: "image/png" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: metin }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  // paylaşma menüsü yoksa: resmi indir, metni panoya kopyala (çekicilik aşama 2: dış bağlantı açılmaz)
  const u = URL.createObjectURL(blob);
  const l = document.createElement("a"); l.href = u; l.download = dosya.name; document.body.appendChild(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  const iy = t(await panoyaKopyala(metin) ? "ui.indirildi" : "ck.resimIndirildi");
  if (ckHazir) Cekicilik.bildir({ simge: "📥", baslik: iy }); else balon(iy, 3);   // çekirdeğin bildirim sırasına girer: albüm/rozet bildirimiyle üst üste binmez
}
async function panoyaKopyala(metin) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(metin); return true; } } catch (e) {}
  try {
    const a = document.createElement("textarea"); a.value = metin; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return !!ok;
  } catch (e) { return false; }
}

// ---------- Düğmeler ----------
$("b-basla").onclick = () => { sesBaslat(); $("giris").classList.add("gizli"); hazirAc(); };
$("b-ac").onclick = () => { sesBaslat(); mesaiBaslat(secMahalle); };
$("hazir-tezgah").onclick = () => adDuzenle($("hazir-tezgah"));
$("b-sonraki").onclick = () => { if (demo) { window.ornekOynanisKapat(); return; } $("ozet").classList.add("gizli"); hazirAc(); };
$("b-paylas").onclick = () => { gunuPaylas(); };
$("b-ipucu").onclick = () => ipucuVer();
$("b-mola").onclick = () => molaAc();
$("b-devam").onclick = () => molaKapat();
$("b-mola-bastan").onclick = () => { molaKapat(); mesaiBaslat(mahalle); };
$("b-mola-ayar").onclick = () => { if (window.ayarlarAc) window.ayarlarAc(); };
$("b-ana").onclick = () => anaMenu();
// günün bulmacasında Mola'daki ikinci düğme "📅 Günlük sayfası"dır (harita yerine): usta.js kipe göre yazısını değiştirir
$("b-mola-harita").onclick = () => { molaKapat(); ckBekle(false); if (ckHazir) Cekicilik.ac(usta && usta.kip === "gunluk" ? "gunluk" : "harita"); };
function sesDugmesiYaz() { $("b-ses").textContent = kayit.ses ? "🔊" : "🔈"; }
$("b-ses").onclick = () => { kayit.ses = !kayit.ses; kaydet(); sesDugmesiYaz(); sesBaslat(); if (kayit.ses) sesBardak(); };
sesDugmesiYaz();
$("b-defter").onclick = () => defterAc();
$("b-giris-defter").onclick = () => defterAc();
$("b-defter-kapat").onclick = () => $("defter").classList.add("gizli");
$("defter").addEventListener("click", e => { if (e.target === $("defter")) $("defter").classList.add("gizli"); });
function dilListeAc() { document.querySelectorAll("#dil-liste button").forEach(b => b.classList.toggle("etkin", b.lang === DIL)); $("dil-liste").classList.toggle("gizli"); }
$("b-dil").onclick = dilListeAc;
$("b-dil-oyun").onclick = dilListeAc;
// aşama 4 (TASARIM § 4.8 madde 21): oyun içinde 📒 ve 🌐 üst şeritten ⏸ Mola kartına taşındı; üst şeritte yalnız 🔊 (44 × 44) kalır
if ($("b-mola-defter")) $("b-mola-defter").onclick = () => defterAc();
if ($("b-mola-dil")) $("b-mola-dil").onclick = dilListeAc;
document.addEventListener("keydown", e => {
  if (e.target && e.target.tagName === "INPUT") return;
  if (ckAcik()) return;   // çekirdeğin sayfası/penceresi açıkken oyunun kısayolları susar
  if (!$("ayar-menu").classList.contains("gizli")) { if (e.key === "Escape") $("ayar-menu").classList.add("gizli"); return; }
  if (!$("usta-liste").classList.contains("gizli")) return;
  if (e.key === "Escape" || e.key === "p") { if (!$("mola").classList.contains("gizli")) molaKapat(); else molaAc(); }
});

// Oyun ortasında dil değişince: tahtayı ve müşterileri bozmadan bütün metinleri yeniden yaz
function dilYenile() {
  ustYaz(); hudYaz(); cayGoster(); havaGoster();
  if (!$("hazir").classList.contains("gizli")) hazirDoldur();
  if (!$("ozet").classList.contains("gizli")) { if (demo && demo.ozetYenile) demo.ozetYenile(); else if (sonOzet) ozetGoster(sonOzet, false); }
  if (!$("defter").classList.contains("gizli")) defterCiz();
  if (demo && demo.dilYenile) demo.dilYenile();
  if (window.ustaDilYenile) ustaDilYenile();
  if (!$("mola").classList.contains("gizli")) $("mola-alt").textContent = t(durum === "usta" ? "ck.molaUsta" : "ui.molaAlt");
  if (window.ckDilYenile) ckDilYenile();
  siraAnahtar = ""; siraGoster();
  sozGizle(); arkaYenile();
}

// ---------- Başlangıç ----------
erisimOku(); olcekOku();
boyutla();
addEventListener("resize", () => { boyutla(); logoCiz(); });
if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => boyutla()).observe($("sahne"));
logoCiz();
girisSahne();
havaAyarla(MAHALLELER[mahalle].hava);
requestAnimationFrame(dongu);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
