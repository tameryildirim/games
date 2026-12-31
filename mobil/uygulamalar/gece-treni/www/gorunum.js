"use strict";
// Gece Treni · Aşama 2 görünümü: rehber maskot Pamuk, 12 süs (Pamuk'ta ve oyunun içinde) ve mevsim (kış, yılbaşı, ilkbahar, yaz, sonbahar).
// Hiçbir anahtara yazmaz. Süs durumu çekirdekte ("gece-treni-cekim-v1"); oyun yalnız takiliSus'a (game.js) bakarak çizer.
// Tarih çekirdekten gelir (Cekicilik.mevsim → çekirdeğin saati; sınamada _test.saatAyarla ile değişir). Az harekette yanıp sönme,
// yağan kar ve parçacıklar durur.

// ================================================================ süs tanımları (çekirdeğe kur'da verilir)
const GT_YUVALAR = [
  { id: "boyun", ad: "c.y.boyun", konum: "boyun" }, { id: "bas", ad: "c.y.bas", konum: "bas" }, { id: "el", ad: "c.y.el", konum: "el" },
  { id: "lamba", ad: "c.y.lamba", konum: "arka" }, { id: "perde", ad: "c.y.perde", konum: "arka" }, { id: "koltuk", ad: "c.y.koltuk", konum: "arka" },
  { id: "lokomotif", ad: "c.y.lokomotif", konum: "arka" }, { id: "duvar", ad: "c.y.duvar", konum: "arka" },
];
// Satın alınabilen 10 süs toplam 1225 ⭐. Ödül süsleri (zımba, düdük) sandıktan ve Defter setlerinden gelir; çekirdekte "satılık değil"
// bayrağı olmadığı için şimdilik 600 ⭐ ile de listelenir (TASARIM 2.6).
const GT_SUSLER = [
  { id: "fiyonk", yuva: "boyun", emoji: "🎀", fiyat: 15, ad: "c.s.fiyonk" },
  { id: "atki", yuva: "boyun", emoji: "🧣", fiyat: 40, ad: "c.s.atki" },
  { id: "sapka", yuva: "bas", emoji: "🎩", fiyat: 60, ad: "c.s.sapka" },
  { id: "fener", yuva: "el", emoji: "🏮", fiyat: 80, ad: "c.s.fener" },
  { id: "lamba", yuva: "lamba", emoji: "✨", fiyat: 100, ad: "c.s.lamba" },
  { id: "perde", yuva: "perde", emoji: "🪟", fiyat: 120, ad: "c.s.perde" },
  { id: "kilif", yuva: "koltuk", emoji: "💺", fiyat: 150, ad: "c.s.kilif" },
  { id: "lokomotif", yuva: "lokomotif", emoji: "🚂", fiyat: 180, ad: "c.s.lokomotif" },
  { id: "ay", yuva: "boyun", emoji: "🌙", fiyat: 220, ad: "c.s.ay" },
  { id: "duvar", yuva: "duvar", emoji: "🌌", fiyat: 260, ad: "c.s.duvar" },
  { id: "zimba", yuva: "el", emoji: "💞", fiyat: 600, ad: "c.s.zimba", odul: true },
  { id: "duduk", yuva: "boyun", emoji: "🎺", fiyat: 600, ad: "c.s.duduk", odul: true },
];

// Çekirdeğin susDegisti geri çağrısı (ve açılış): yuva → süs. takiliSus (game.js) ve <html> sınıfları güncellenir.
function susUygula(o) {
  const yeni = {};
  Object.keys(o || {}).forEach(y => { const s = o[y]; if (s) yeni[y] = typeof s === "string" ? s : s.id; });
  takiliSus = yeni;
  const h = document.documentElement, l = Object.values(yeni);
  GT_SUSLER.forEach(s => h.classList.toggle("gt-sus-" + s.id, l.includes(s.id)));
}

// ================================================================ mevsim (saniyede bir okunur)
let gtMv = null, gtMvAn = 0, gtParcacikKolu = null;
function gtMevsim() {
  const simdi = performance.now();
  if (gtMv && simdi - gtMvAn < 1000) return gtMv;
  gtMvAn = simdi;
  let m = { ad: "", yilbasi: false }, az = false;
  try { m = Cekicilik.mevsim(); az = !!Cekicilik.azHareket(); } catch (e) {}
  const onceki = gtMv;
  gtMv = { ad: m.ad, yilbasi: !!m.yilbasi, parcacik: m.parcacik, az };
  if (!onceki || onceki.ad !== gtMv.ad || onceki.yilbasi !== gtMv.yilbasi || onceki.az !== gtMv.az) gtMevsimDegisti(onceki);
  return gtMv;
}
function gtMevsimDegisti(onceki) {
  const h = document.documentElement;
  ["kis", "ilkbahar", "yaz", "sonbahar"].forEach(a => h.classList.toggle("gt-" + a, gtMv.ad === a));
  h.classList.toggle("gt-yilbasi", gtMv.yilbasi);
  // giriş logosunun çevresinde mevsim parçacığı (kışın kar); az harekette hiç yok
  if (!onceki || onceki.ad !== gtMv.ad || onceki.az !== gtMv.az) {
    if (gtParcacikKolu) { try { gtParcacikKolu.dur(); } catch (e) {} gtParcacikKolu = null; }
    const kap = document.getElementById("logo-kap");
    if (kap && !gtMv.az) { try { gtParcacikKolu = Cekicilik.parcacik(kap, { tur: gtMv.parcacik, adet: 22 }); } catch (e) {} }
  }
}

// ================================================================ küçük çizim yardımcıları
function gtDaire(c, x, y, r, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); c.fill(); }
function gtYildiz(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function gtKalp(c, x, y, s, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.4, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .35);
  c.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.4, y - s * .1, x, y + s * .9); c.closePath(); c.fill();
}
const gtLokRenk = () => takiliSus.lokomotif === "lokomotif" ? "#1f8a5b" : "#7a2e3a";   // 🚂 Zümrüt lokomotif süsü

let pamukHis = 0, pamukKutu = null;   // Pamuk'a dokunulunca zaman < pamukHis iken mutlu görünür; pamukKutu: pencere tuvalindeki yeri
// ================================================================ Pamuk (beyaz, tombul kedi; gri kulak lekesi, kehribar gözler, lacivert kondüktör şapkası)
// c: 2B bağlam, s: kutu boyu (kare). d: { ifade: bekle|mutlu|kutla|saskin|uzgun|uyku, t, susler: {yuva: süs|kimlik}, mevsim: {ad}, arka }
// arka: true → çekirdek ekranlarında "arka" süsler (duvar, lamba, perde, koltuk, lokomotif) Pamuk'un sahnesinde küçük gösterilir.
function pamukCiz(c, s, d) {
  d = d || {};
  const t = d.t || 0, ifade = d.ifade || "bekle", mv = d.mevsim || {};
  const sus = d.susler || {}, sid = y => { const x = sus[y]; return x ? (typeof x === "string" ? x : x.id) : null; };
  const boyun = sid("boyun"), bas = sid("bas"), el = sid("el");
  const kutla = ifade === "kutla", mutlu = kutla || ifade === "mutlu", saskin = ifade === "saskin", uzgun = ifade === "uzgun", uyku = ifade === "uyku";
  const u = s / 100, P = (x, y) => [x * u, y * u];
  const zipla = kutla ? Math.abs(Math.sin(t * 6)) * 6 : 0, nefes = 1 + Math.sin(t * 2.1) * (uyku ? .03 : .015);
  const cizgi = "rgba(70,56,92,.32)", beyaz = "#fbfaf7";
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (d.arka) pamukSahne(c, s, d, u);
  c.translate(0, -zipla * u);
  // gölge
  c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(50 * u, 95.5 * u + zipla * u, 27 * u * (1 - zipla / 30), 3.2 * u, 0, 0, 7); c.fill();
  // kuyruk (kıvrık, ucu hafif gri; yavaşça sallanır)
  const ks = Math.sin(t * 1.6) * 4;
  c.lineWidth = 9 * u; c.strokeStyle = cizgi;
  const kuyruk = () => { c.beginPath(); c.moveTo(68 * u, 88 * u); c.bezierCurveTo(90 * u, 90 * u, 92 * u + ks * u, 70 * u, 82 * u + ks * u, 60 * u); c.stroke(); };
  kuyruk(); c.lineWidth = 7 * u; c.strokeStyle = beyaz; kuyruk();
  gtDaire(c, 82 * u + ks * u, 60 * u, 3.6 * u, "#c9ccd6");
  // gövde
  const gg = c.createRadialGradient(44 * u, 66 * u, 3 * u, 50 * u, 76 * u, 30 * u); gg.addColorStop(0, "#ffffff"); gg.addColorStop(1, "#e7e3ee");
  c.fillStyle = gg; c.beginPath(); c.ellipse(50 * u, 75 * u, 25 * u, 20 * u * nefes, 0, 0, 7); c.fill();
  c.strokeStyle = cizgi; c.lineWidth = 1.3 * u; c.stroke();
  c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.ellipse(50 * u, 80 * u, 13 * u, 10 * u, 0, 0, 7); c.fill();   // göğüs
  // ön patiler
  [42, 58].forEach(x => { c.fillStyle = beyaz; c.beginPath(); c.ellipse(x * u, 92 * u, 6.5 * u, 4.2 * u, 0, 0, 7); c.fill(); c.strokeStyle = cizgi; c.lineWidth = 1.1 * u; c.stroke();
    c.beginPath(); c.moveTo((x - 1.8) * u, 90.5 * u); c.lineTo((x - 1.8) * u, 93 * u); c.moveTo((x + 1.8) * u, 90.5 * u); c.lineTo((x + 1.8) * u, 93 * u); c.stroke(); });
  // kulaklar (sol kulak gri lekeli)
  const kulak = (pts, renk, ic) => { c.fillStyle = renk; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * u, y * u) : c.moveTo(x * u, y * u)); c.closePath(); c.fill(); c.strokeStyle = cizgi; c.lineWidth = 1.2 * u; c.stroke();
    c.fillStyle = ic; c.beginPath(); const [a, b, e] = pts; c.moveTo((a[0] * .7 + b[0] * .3) * u, (a[1] * .75 + b[1] * .25 + 2) * u); c.lineTo(b[0] * u, (b[1] + 5) * u); c.lineTo((e[0] * .7 + b[0] * .3) * u, (e[1] * .75 + b[1] * .25 + 2) * u); c.closePath(); c.fill(); };
  kulak([[29, 38], [31, 15], [46, 29]], "#a7acb8", "#f2b6c4");
  kulak([[54, 29], [69, 15], [71, 38]], beyaz, "#f7c6d2");
  // baş
  const bg = c.createRadialGradient(44 * u, 38 * u, 3 * u, 50 * u, 46 * u, 26 * u); bg.addColorStop(0, "#ffffff"); bg.addColorStop(1, "#ece8f2");
  c.fillStyle = bg; c.beginPath(); c.ellipse(50 * u, 46 * u, 23.5 * u, 20.5 * u, 0, 0, 7); c.fill(); c.strokeStyle = cizgi; c.lineWidth = 1.3 * u; c.stroke();
  c.fillStyle = "rgba(167,172,184,.55)"; c.beginPath(); c.ellipse(36 * u, 34 * u, 7 * u, 5 * u, -.5, 0, 7); c.fill();   // kulak lekesi başa taşar
  // yanaklar
  c.fillStyle = "rgba(255,140,170,.42)"; [36, 64].forEach(x => { c.beginPath(); c.ellipse(x * u, 54 * u, 4.4 * u, 2.6 * u, 0, 0, 7); c.fill(); });
  // gözler
  const kirp = !kutla && !uyku && t > 0 && (t % 4.2) < .13;
  const gozRenk = "#2b2140";
  [41, 59].forEach((x, i) => {
    const y = 46;
    c.strokeStyle = gozRenk; c.lineWidth = 2 * u;
    if (uyku || kirp) { c.beginPath(); c.arc(x * u, (y - 1) * u, 3.6 * u, .15 * Math.PI, .85 * Math.PI); c.stroke(); return; }
    if (mutlu) { c.beginPath(); c.arc(x * u, (y + 2) * u, 3.8 * u, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); return; }
    const rx = saskin ? 5 : 4.3, ry = saskin ? 5.6 : 5.2;
    c.fillStyle = "#f2a93b"; c.beginPath(); c.ellipse(x * u, y * u, rx * u, ry * u, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(90,60,20,.45)"; c.lineWidth = .9 * u; c.stroke();
    c.fillStyle = gozRenk; c.beginPath(); c.ellipse(x * u, (y + (uzgun ? 1 : 0)) * u, (saskin ? 2.6 : 1.7) * u, (saskin ? 3 : 3.9) * u, 0, 0, 7); c.fill();
    gtDaire(c, (x - 1.3) * u, (y - 2) * u, 1.1 * u, "#fff");
    if (uzgun) { c.strokeStyle = gozRenk; c.lineWidth = 1.4 * u; c.beginPath(); c.moveTo((x - 4) * u, (y - 7 + (i ? 2 : -0)) * u); c.lineTo((x + 4) * u, (y - 7 + (i ? 0 : 2)) * u); c.stroke(); }
  });
  // burun, ağız, bıyık
  c.fillStyle = "#ff8fab"; c.beginPath(); c.moveTo(47.6 * u, 52 * u); c.lineTo(52.4 * u, 52 * u); c.lineTo(50 * u, 54.6 * u); c.closePath(); c.fill();
  c.strokeStyle = "#7a5a6a"; c.lineWidth = 1.1 * u; c.beginPath();
  if (mutlu) { c.moveTo(46.5 * u, 56 * u); c.quadraticCurveTo(50 * u, 60.5 * u, 53.5 * u, 56 * u); }
  else if (saskin) { c.ellipse(50 * u, 57.5 * u, 1.6 * u, 2 * u, 0, 0, 7); }
  else { c.moveTo(50 * u, 54.6 * u); c.quadraticCurveTo(48.6 * u, 57.4 * u, 46.6 * u, 56.2 * u); c.moveTo(50 * u, 54.6 * u); c.quadraticCurveTo(51.4 * u, 57.4 * u, 53.4 * u, 56.2 * u); }
  c.stroke();
  c.strokeStyle = "rgba(120,110,135,.5)"; c.lineWidth = .8 * u; c.beginPath();
  [[39, 54, 25, 51], [39, 56, 25, 57], [61, 54, 75, 51], [61, 56, 75, 57]].forEach(([a, b, e, f]) => { c.moveTo(a * u, b * u); c.lineTo(e * u, f * u); }); c.stroke();
  // boyun: süs ya da (yuva boşsa) varsayılan kırmızı kurdele + pirinç bilet zımbası
  const sonbaharAtki = !boyun && mv.ad === "sonbahar";
  if (boyun === "atki" || sonbaharAtki) pamukAtki(c, u, t, sonbaharAtki ? "#d9692b" : "#2a3a7a", sonbaharAtki ? "#f2c14e" : "#c9d4ff", mv.ad === "kis");
  else if (boyun === "fiyonk") pamukFiyonk(c, u);
  else if (boyun === "ay") { pamukTasma(c, u, "#26336e"); pamukAyRozet(c, u); }
  else if (boyun === "duduk") { pamukTasma(c, u, "#d9b04a", 1.2); pamukDuduk(c, u); }
  else { pamukTasma(c, u, "#c8323c"); if (el !== "zimba") pamukZimba(c, u, false, 50, 68); }
  // el (sağ pati): fener ya da kalpli zımba
  if (el === "fener") pamukFener(c, u, t, d.azHareket);
  else if (el === "zimba") pamukZimba(c, u, true, 74, 80);
  if (el) { c.fillStyle = beyaz; c.beginPath(); c.ellipse(68.5 * u, 84 * u, 5 * u, 4 * u, -.4, 0, 7); c.fill(); c.strokeStyle = cizgi; c.lineWidth = 1 * u; c.stroke(); }
  // şapka: süs (altın şeritli) > mevsim (kış beresi, yaz hasır şapkası) > varsayılan lacivert kondüktör şapkası
  if (bas === "sapka") pamukSapka(c, u, true);
  else if (mv.ad === "kis" && boyun !== "atki") pamukBere(c, u);
  else if (mv.ad === "yaz") pamukHasir(c, u);
  else pamukSapka(c, u, false);
  if (mv.ad === "ilkbahar") pamukCicekler(c, u, bas === "sapka" || mv.ad !== "kis");
  // uyku: z z
  if (uyku) { c.fillStyle = "rgba(220,230,255,.9)"; c.font = "800 " + Math.round(10 * u) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    const a = d.azHareket ? 0 : (t * .8) % 1; c.globalAlpha = .55 + .45 * (1 - a); c.fillText("z", (74 + a * 4) * u, (24 - a * 6) * u); c.font = "800 " + Math.round(7 * u) + "px system-ui, sans-serif"; c.fillText("z", (80 + a * 4) * u, (15 - a * 6) * u); c.globalAlpha = 1; }
  c.restore();
}
function pamukTasma(c, u, renk, ince) {   // boyun bandı
  c.strokeStyle = renk; c.lineWidth = (ince || 2.4) * u; c.beginPath(); c.moveTo(34 * u, 60 * u); c.quadraticCurveTo(50 * u, 66.5 * u, 66 * u, 60 * u); c.stroke();
}
function pamukZimba(c, u, kalpli, x, y) {   // bilet zımbası: pirinç (varsayılan) ya da pembe kalpli (süs)
  c.save(); c.translate(x * u, y * u); c.rotate(kalpli ? -.5 : 0);
  if (kalpli) {
    c.fillStyle = "#ff8fab"; c.strokeStyle = "rgba(120,40,70,.5)"; c.lineWidth = .9 * u;
    [[-2.6, 0], [2.6, 0]].forEach(([dx]) => { c.beginPath(); c.ellipse(dx * u, 5 * u, 1.8 * u, 6 * u, dx > 0 ? .18 : -.18, 0, 7); c.fill(); c.stroke(); });
    c.fillStyle = "#ffd1dc"; c.beginPath(); c.ellipse(0, -2 * u, 5.2 * u, 4 * u, 0, 0, 7); c.fill(); c.stroke();
    gtKalp(c, 0, -2.2 * u, 1.8 * u, "#e2453c");
  } else {
    c.fillStyle = "#c9a35a"; c.strokeStyle = "rgba(90,60,20,.55)"; c.lineWidth = .8 * u;
    c.beginPath(); c.rect(-3.2 * u, -2.6 * u, 6.4 * u, 5.4 * u); c.fill(); c.stroke();
    gtDaire(c, 0, 0, 1.1 * u, "#5a4020");
  }
  c.restore();
}
function pamukFiyonk(c, u) {   // 🎀 kırmızı fiyonk
  const x = 50 * u, y = 63.5 * u;
  c.fillStyle = "#e2453c"; c.strokeStyle = "rgba(120,20,30,.5)"; c.lineWidth = 1 * u;
  [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 9 * u, y - 8 * u, x + k * 11 * u, y - 1 * u); c.quadraticCurveTo(x + k * 10 * u, y + 7 * u, x, y); c.closePath(); c.fill(); c.stroke(); });
  c.fillStyle = "#b52d33"; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x + k * 1.5 * u, y + 1.5 * u); c.lineTo(x + k * 5 * u, y + 9 * u); c.lineTo(x + k * 2.5 * u, y + 8.5 * u); c.closePath(); c.fill(); });
  gtDaire(c, x, y, 2.6 * u, "#f0645a"); c.strokeStyle = "rgba(120,20,30,.5)"; c.beginPath(); c.arc(x, y, 2.6 * u, 0, 7); c.stroke();
  gtDaire(c, x - 4.5 * u, y - 2.5 * u, 1 * u, "rgba(255,255,255,.55)");
}
function pamukAtki(c, u, t, renk, cizgiRenk, ruzgar) {   // 🧣 lacivert örgü atkı (Nermin'in ördüğü); kışın ucu dalgalanır
  c.strokeStyle = renk; c.lineWidth = 6 * u; c.beginPath(); c.moveTo(32 * u, 59 * u); c.quadraticCurveTo(50 * u, 67 * u, 68 * u, 59 * u); c.stroke();
  const d = ruzgar ? Math.sin(t * 3) * 2.5 : 0;
  c.fillStyle = renk; c.beginPath(); c.moveTo(56 * u, 62 * u); c.lineTo(63 * u, 61 * u); c.lineTo((67 + d) * u, 79 * u); c.lineTo((60 + d * .6) * u, 80 * u); c.closePath(); c.fill();
  c.strokeStyle = cizgiRenk; c.globalAlpha = .55; c.lineWidth = .9 * u; c.beginPath();
  for (let k = 0; k < 7; k++) { const x = 36 + k * 4.6, y = 60.5 + Math.sin((k + .5) / 7 * Math.PI) * 3.5; c.moveTo((x - 1) * u, (y - 1.6) * u); c.lineTo((x + 1) * u, (y + 1.6) * u); }
  for (let k = 0; k < 3; k++) { const y = 66 + k * 4.5; c.moveTo((58.5 + d * .3 * k / 3) * u, y * u); c.lineTo((64.5 + d * .5 * k / 3) * u, y * u); }
  c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = renk; c.lineWidth = 1.2 * u; c.beginPath(); for (let k = 0; k < 4; k++) { const x = 60.5 + d * .6 + k * 1.9; c.moveTo(x * u, 80 * u); c.lineTo((x + d * .2) * u, 83 * u); } c.stroke();
}
function pamukAyRozet(c, u) {   // 🌙 ay rozeti (yaka)
  const x = 50 * u, y = 67 * u;
  gtDaire(c, x, y, 5.2 * u, "#26336e");
  c.save(); c.beginPath(); c.arc(x, y, 4.2 * u, 0, 7); c.clip();
  c.fillStyle = "#ffe08a"; c.beginPath(); c.rect(x - 5 * u, y - 5 * u, 10 * u, 10 * u); c.arc(x + 2.2 * u, y - 1.4 * u, 3.6 * u, 0, 7); c.fill("evenodd"); c.restore();
  c.strokeStyle = "#f3c96b"; c.lineWidth = .9 * u; c.beginPath(); c.arc(x, y, 5.2 * u, 0, 7); c.stroke();
}
function pamukDuduk(c, u) {   // 🎺 altın düdük
  c.save(); c.translate(54 * u, 70 * u); c.rotate(-.35);
  const g = c.createLinearGradient(0, -3 * u, 0, 3 * u); g.addColorStop(0, "#ffe9a0"); g.addColorStop(1, "#c8952e");
  c.fillStyle = g; c.strokeStyle = "rgba(110,70,10,.55)"; c.lineWidth = .8 * u;
  c.beginPath(); c.ellipse(2 * u, 0, 6 * u, 3 * u, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.rect(-7.5 * u, -1.6 * u, 5 * u, 3.2 * u); c.fill(); c.stroke();
  gtDaire(c, 3.5 * u, -.8 * u, 1.2 * u, "#5a3d0a"); gtDaire(c, .5 * u, -1.6 * u, .8 * u, "rgba(255,255,255,.8)");
  c.restore();
}
function pamukFener(c, u, t, az) {   // 🏮 el feneri: kafes + sarı parıltı
  const x = 76 * u, y = 76 * u, tit = az ? 1 : .9 + .1 * Math.sin(t * 7);
  const g = c.createRadialGradient(x, y + 2 * u, 1 * u, x, y + 2 * u, 15 * u); g.addColorStop(0, `rgba(255,214,120,${.5 * tit})`); g.addColorStop(1, "rgba(255,214,120,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y + 2 * u, 15 * u, 0, 7); c.fill();
  c.strokeStyle = "#3b2a3f"; c.lineWidth = 1.2 * u; c.beginPath(); c.arc(x, y - 6 * u, 3 * u, Math.PI, 0); c.stroke();
  c.fillStyle = "#ffd36b"; c.beginPath(); c.rect(x - 4 * u, y - 5 * u, 8 * u, 11 * u); c.fill();
  c.fillStyle = "#fff6c8"; c.beginPath(); c.ellipse(x, y + .5 * u, 1.8 * u, 3 * u * tit, 0, 0, 7); c.fill();
  c.strokeStyle = "#3b2a3f"; c.lineWidth = 1.1 * u; c.beginPath(); c.rect(x - 4 * u, y - 5 * u, 8 * u, 11 * u); c.moveTo(x, y - 5 * u); c.lineTo(x, y + 6 * u); c.stroke();
  c.fillStyle = "#3b2a3f"; c.fillRect(x - 5 * u, y - 6.5 * u, 10 * u, 2 * u); c.fillRect(x - 5 * u, y + 5.5 * u, 10 * u, 2 * u);
}
function pamukSapka(c, u, altin) {   // lacivert kondüktör şapkası; süsle çift altın şerit + yıldız arması
  c.save(); c.translate(50 * u, 29 * u); c.rotate(-.1);
  c.fillStyle = "#26336e"; c.strokeStyle = "rgba(10,14,40,.6)"; c.lineWidth = 1 * u;
  c.beginPath(); c.moveTo(-13 * u, 2 * u); c.lineTo(-14.5 * u, -9 * u); c.quadraticCurveTo(0, -14 * u, 14.5 * u, -9 * u); c.lineTo(13 * u, 2 * u); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#1b2550"; c.fillRect(-13.5 * u, -1.5 * u, 27 * u, 3.6 * u);
  c.fillStyle = "#151c3c"; c.beginPath(); c.ellipse(-2 * u, 2.6 * u, 15 * u, 2.6 * u, 0, 0, Math.PI); c.fill();
  if (altin) {
    c.strokeStyle = "#f3c96b"; c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(-13.6 * u, -1.6 * u); c.lineTo(13.6 * u, -1.6 * u); c.moveTo(-13.4 * u, 1.6 * u); c.lineTo(13.4 * u, 1.6 * u); c.stroke();
    gtYildiz(c, 0, -6.5 * u, 3.6 * u, "#ffd36b");
  } else gtDaire(c, 0, -6 * u, 2.4 * u, "#f3c96b");
  c.restore();
}
function pamukBere(c, u) {   // kış beresi (atkı takılı değilse; mevsim görünümü)
  c.fillStyle = "#c8323c"; c.strokeStyle = "rgba(90,10,20,.5)"; c.lineWidth = 1 * u;
  c.beginPath(); c.moveTo(31 * u, 33 * u); c.quadraticCurveTo(33 * u, 13 * u, 50 * u, 13 * u); c.quadraticCurveTo(67 * u, 13 * u, 69 * u, 33 * u); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#f7ecd6"; c.beginPath(); c.rect(30 * u, 29 * u, 40 * u, 6 * u); c.fill(); c.stroke();
  c.fillStyle = "rgba(200,50,60,.35)"; for (let k = 0; k < 8; k++) gtDaire(c, (33 + k * 4.9) * u, 32 * u, .9 * u, "rgba(200,50,60,.45)");
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1 * u; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo((38 + k * 8) * u, 28 * u); c.lineTo((40 + k * 7) * u, 17 * u); } c.stroke();
  gtDaire(c, 50 * u, 12 * u, 5 * u, "#ffffff"); c.strokeStyle = "rgba(90,10,20,.3)"; c.beginPath(); c.arc(50 * u, 12 * u, 5 * u, 0, 7); c.stroke();
}
function pamukHasir(c, u) {   // yaz hasır şapkası (mevsim görünümü)
  c.fillStyle = "#e8c77a"; c.strokeStyle = "rgba(120,80,20,.5)"; c.lineWidth = 1 * u;
  c.beginPath(); c.ellipse(50 * u, 30 * u, 25 * u, 5.5 * u, -.06, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(50 * u, 25 * u, 13 * u, 9 * u, 0, Math.PI, 0); c.lineTo(63 * u, 29 * u); c.lineTo(37 * u, 29 * u); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#e2453c"; c.fillRect(37 * u, 25.5 * u, 26 * u, 3 * u);
}
function pamukCicekler(c, u) {   // ilkbahar çiçek tacı
  [[34, 30], [41, 27.5], [50, 26.5], [59, 27.5], [66, 30]].forEach(([x, y], k) => {
    const renk = ["#ffb7cf", "#fff3a1", "#ff9cbf", "#d9b8ff", "#ffb7cf"][k];
    for (let p = 0; p < 5; p++) { const a = p * Math.PI * 2 / 5; gtDaire(c, (x + Math.cos(a) * 1.8) * u, (y + Math.sin(a) * 1.8) * u, 1.5 * u, renk); }
    gtDaire(c, x * u, y * u, 1 * u, "#f3c96b");
  });
}
function pamukSahne(c, s, d, u) {   // çekirdek ekranlarında "arka" süsler: Pamuk'un küçük sahnesi
  const sus = d.susler || {}, var_ = y => !!sus[y], t = d.t || 0;
  if (var_("duvar")) {
    gtDaire(c, 50 * u, 52 * u, 46 * u, "#1d2850");
    const yz = [[22, 30], [32, 22], [44, 28], [70, 20], [80, 32], [76, 44]];
    c.strokeStyle = "rgba(200,215,255,.35)"; c.lineWidth = .7 * u; c.beginPath(); yz.slice(0, 3).forEach(([x, y], i) => i ? c.lineTo(x * u, y * u) : c.moveTo(x * u, y * u)); c.moveTo(70 * u, 20 * u); c.lineTo(80 * u, 32 * u); c.lineTo(76 * u, 44 * u); c.stroke();
    yz.forEach(([x, y]) => gtDaire(c, x * u, y * u, 1.2 * u, "#e8eeff"));
  }
  if (var_("perde")) [-1, 1].forEach(k => {
    const x0 = k < 0 ? 2 : 98;
    c.fillStyle = "#8e2a3e"; c.beginPath(); c.moveTo(x0 * u, 4 * u); c.lineTo((x0 - k * 14) * u, 4 * u); c.quadraticCurveTo((x0 - k * 5) * u, 40 * u, (x0 - k * 4) * u, 56 * u); c.quadraticCurveTo((x0 - k * 12) * u, 78 * u, (x0 - k * 11) * u, 96 * u); c.lineTo(x0 * u, 96 * u); c.closePath(); c.fill();
    c.fillStyle = "#f3c96b"; c.fillRect((Math.min(x0, x0 - k * 7)) * u, 54 * u, 7 * u, 3 * u);
  });
  if (var_("lamba")) {
    c.strokeStyle = "rgba(60,50,70,.6)"; c.lineWidth = .8 * u; c.beginPath(); c.moveTo(6 * u, 5 * u); c.quadraticCurveTo(50 * u, 16 * u, 94 * u, 5 * u); c.stroke();
    for (let k = 0; k < 5; k++) { const x = 16 + k * 17, y = 5 + 11 * (1 - Math.pow((x - 50) / 44, 2)) * .5 + 2.5; const a = d.azHareket ? .95 : .6 + .4 * Math.abs(Math.sin(t * 1.3 + k)); c.globalAlpha = a; gtYildiz(c, x * u, y * u, 3.2 * u, "#ffd36b"); c.globalAlpha = 1; }
  }
  if (var_("koltuk")) {
    c.fillStyle = "#26336e"; c.beginPath(); c.ellipse(50 * u, 94 * u, 36 * u, 6.5 * u, 0, 0, 7); c.fill();
    [[28, 94], [40, 96], [60, 96], [72, 94], [50, 92.5]].forEach(([x, y]) => gtYildiz(c, x * u, y * u, 1.6 * u, "#ffd36b"));
  }
  if (var_("lokomotif")) {
    c.save(); c.translate(80 * u, 82 * u);
    c.fillStyle = "#1f8a5b"; c.fillRect(-9 * u, -6 * u, 15 * u, 7 * u); c.fillRect(2 * u, -11 * u, 6 * u, 6 * u); c.fillRect(-7 * u, -10 * u, 2.6 * u, 4 * u);
    c.fillStyle = "#ffd36b"; c.fillRect(3.2 * u, -9.8 * u, 3.6 * u, 2.6 * u); gtDaire(c, -9.5 * u, -2.5 * u, 1.3 * u, "#fff3b0");
    gtDaire(c, -5 * u, 2 * u, 2.3 * u, "#1a1220"); gtDaire(c, 3 * u, 2 * u, 2.3 * u, "#1a1220");
    c.restore();
  }
}

// ================================================================ manzara (game.js manzara() içinden)
// ilkbahar: tepelerde pembe çiçek noktaları
function gtTepeSusu(c, pw, ph, tepeY, kaydir, gun, MV) {
  if (MV.ad !== "ilkbahar") return;
  for (let k = 0; k < 40; k++) {
    const x = ((k * 23 - kaydir * .15) % (pw + 40) + pw + 40) % (pw + 40) - 20;
    gtDaire(c, x, tepeY(x) + 3 + (k * 7) % 6, 1.6, k % 3 ? "rgba(255,182,207,.9)" : "rgba(255,240,245,.9)");
  }
}
// direkler: kışın başları karlı; yılbaşında kolda küçük çelenk
function gtDirekSusu(c, ph, direkX, karli, gun, MV, zaman) {
  direkX.forEach((x, i) => {
    if (karli) { c.fillStyle = gun ? "#ffffff" : "#d6deef"; c.fillRect(x - 1, ph * .2 - 3, 7, 3); c.fillRect(x - 15, ph * .25 - 2, 36, 2.4); }
    if (MV.yilbasi) {
      const y = ph * .25 + 3;
      c.strokeStyle = "#2f7d4a"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 13, y); c.quadraticCurveTo(x + 2.5, y + 8, x + 18, y); c.stroke();
      ["#ff6b6b", "#ffd36b", "#7fb0ff"].forEach((r, k) => gtDaire(c, x - 7 + k * 9.5, y + 3 + (k === 1 ? 1.6 : 0), 1.7, r));
    }
  });
}
// camın ardı / camın üstü (duvar çizilmeden önce): altın buhar, ateş böcekleri, düşen yapraklar, kışın kırağı
function gtPencereArka(c, o) {
  const { pw, ph, pg, pt, py, zaman, gun, MV } = o, az = MV.az;
  // 🎺 Altın düdük: kalkışta lokomotiften altın buhar halkaları pencerenin üstünden geçer
  const gecen = zaman - kalkisAn;
  if (takiliSus.boyun === "duduk" && gecen >= 0 && gecen < 2.8) {
    for (let k = 0; k < 6; k++) {
      const p = az ? .35 + k * .08 : (gecen - k * .22) / 1.9;
      if (p < 0 || p > 1) continue;
      const x = pw * (1.05 - p * 1.15), y = pt + 8 + Math.sin(k * 1.7) * 4 - p * 4, r = 6 + p * 9, a = .6 * (1 - p) * (gecen > 2.3 ? (2.8 - gecen) / .5 : 1);
      gtDaire(c, x, y, r, `rgba(255,214,110,${a * .55})`);
      c.strokeStyle = `rgba(255,236,170,${a})`; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r * .7, 0, 7); c.stroke();
    }
  }
  // yaz gecesi ateş böcekleri
  if (MV.ad === "yaz" && !gun) for (let k = 0; k < 12; k++) {
    const x = az ? ((k * 97) % pw) : (((k * 97 + zaman * 9 * (k % 3 + 1)) % (pw + 20)) - 10), y = ph * (.55 + .08 * Math.sin(k * 2.3)) + (az ? 0 : Math.sin(zaman * .9 + k) * ph * .08);
    const a = az ? .75 : .35 + .6 * Math.abs(Math.sin(zaman * 1.7 + k * 1.3));
    gtDaire(c, x, y, 3.2, `rgba(220,255,140,${a * .25})`); gtDaire(c, x, y, 1.3, `rgba(235,255,170,${a})`);
  }
  // sonbahar: düşen yapraklar
  if (MV.ad === "sonbahar") for (let k = 0; k < 9; k++) {
    const x = az ? (k * 137) % pw : (((k * 131 - zaman * 26 * o.hiz) % (pw + 40)) + pw + 40) % (pw + 40) - 20;
    const y = az ? ph * (.2 + (k * .29) % .6) : (((k * 53 + zaman * 16) % (ph + 20)) + ph + 20) % (ph + 20) - 10;
    c.save(); c.translate(x, y); c.rotate(az ? k : zaman * 2 + k); c.fillStyle = ["#f29b38", "#d9692b", "#f2c14e"][k % 3];
    c.beginPath(); c.ellipse(0, 0, 3.6, 1.8, 0, 0, 7); c.fill(); c.restore();
  }
  // kış: pencere köşelerinde kırağı (beyaz radyal degrade, %20)
  if (MV.ad === "kis") [[12, pt], [24 + pg, pt]].forEach(([x, y]) => {
    const r = Math.min(pg, py) * .55;
    [[x, y], [x + pg, y], [x, y + py], [x + pg, y + py]].forEach(([kx, ky]) => {
      const g = c.createRadialGradient(kx, ky, 0, kx, ky, r); g.addColorStop(0, "rgba(235,245,255,.42)"); g.addColorStop(.45, "rgba(235,245,255,.2)"); g.addColorStop(1, "rgba(235,245,255,0)");
      c.fillStyle = g; c.fillRect(kx - r, ky - r, r * 2, r * 2);
    });
  });
}
// duvarın önü (çerçevelerden sonra): kadife perdeler, tavan ampulleri (yıldız lambalar / yılbaşı), pervazdaki Pamuk
function gtPencereOn(c, o) {
  const { pw, ph, pg, pt, py, zaman, MV } = o, az = MV.az;
  if (takiliSus.duvar === "duvar") {   // 🌌 gece mavisi duvarda soluk takımyıldız
    c.fillStyle = "rgba(220,230,255,.5)";
    [[6, 6], [pw * .5, 5], [pw * .5 - 4, ph - 6], [pw - 6, ph - 8], [6, ph - 5], [pw - 5, 5]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); });
  }
  if (takiliSus.perde === "perde") [[12, pt], [24 + pg, pt]].forEach(([x, y]) => [-1, 1].forEach(k => {   // 🪟 bağlı bordo perdeler
    const x0 = k < 0 ? x : x + pg, w = pg * .15, ty = y + py * .56;
    const g = c.createLinearGradient(x0, 0, x0 - k * w, 0); g.addColorStop(0, "#5e1a2a"); g.addColorStop(1, "#9a3049");
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, y - 1); c.lineTo(x0 - k * w, y - 1);
    c.quadraticCurveTo(x0 - k * w * .4, ty - py * .2, x0 - k * w * .35, ty);
    c.quadraticCurveTo(x0 - k * w * .9, ty + py * .25, x0 - k * w * .85, y + py + 1); c.lineTo(x0, y + py + 1); c.closePath(); c.fill();
    c.strokeStyle = "rgba(40,8,18,.45)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - k * w * .55, y); c.quadraticCurveTo(x0 - k * w * .3, ty - py * .2, x0 - k * w * .2, ty); c.stroke();
    c.fillStyle = "#f3c96b"; c.beginPath(); c.ellipse(x0 - k * w * .2, ty, w * .32, 2.2, 0, 0, 7); c.fill();
  }));
  // tavan ampul dizisi: yılbaşında renkli (sarı, kırmızı, yeşil, mavi), yıldız lambalar süsüyle sarı yıldızlar; ikisi birlikteyse sırayla
  const yildizL = takiliSus.lamba === "lamba", yb = MV.yilbasi;
  if (yildizL || yb) {
    const ara = 22, n = Math.floor((pw - 12) / ara), bas = (pw - n * ara) / 2;
    c.strokeStyle = "rgba(20,14,26,.7)"; c.lineWidth = 1; c.beginPath();
    for (let k = 0; k < n; k++) { const x = bas + k * ara; c.moveTo(x, 3); c.quadraticCurveTo(x + ara / 2, 9, x + ara, 3); }
    c.stroke();
    const RENK = ["#ffd36b", "#ff6b6b", "#6fd08c", "#7fb0ff"];
    for (let k = 0; k < n; k++) {
      const x = bas + k * ara + ara / 2, y = 8.5, yildiz = yildizL && (!yb || k % 2 === 0);
      const renk = yildiz ? "#ffe08a" : RENK[k % 4], a = az ? .95 : .55 + .45 * (.5 + .5 * Math.sin(zaman * 1.3 + k * 1.9));
      const g = c.createRadialGradient(x, y + 2, 0, x, y + 2, 8); g.addColorStop(0, renk + "66"); g.addColorStop(1, renk + "00");
      c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y + 2, 8, 0, 7); c.fill();
      if (yildiz) gtYildiz(c, x, y + 2.5, 3.8, renk); else { c.fillStyle = "#2a2030"; c.fillRect(x - 1.2, y - .5, 2.4, 1.6); gtDaire(c, x, y + 2.6, 2.4, renk); }
      c.globalAlpha = 1;
    }
  }
  // Pamuk sağ pencerenin pervazında oturur (süsleri burada görünür); sessiz vagonda uyur, kalkışta sevinir
  const s = Math.min(py * .8, 56);
  if (s >= 20) {
    const ifade = bitti ? "kutla" : zaman < pamukHis ? "mutlu" : bolum && bolum.sessiz ? "uyku" : "bekle";
    pamukKutu = { x: pw - 12 - s - 3, y: pt + py - s * .955, s };
    c.save(); c.translate(pw - 12 - s - 3, pt + py - s * .955);
    pamukCiz(c, s, { ifade, t: az ? 0 : zaman, susler: takiliSus, mevsim: MV, azHareket: az });
    c.restore();
  }
}

// ================================================================ bölge sahneleri (harita, kartpostal): kışın kar örtüsü
function gtBolgeKar(c, w, h, y0) {
  const mv = gtMevsim(); if (mv.ad !== "kis") return;
  c.fillStyle = "rgba(242,247,255,.92)"; c.beginPath(); c.moveTo(0, y0 + h * .03);
  for (let x = 0; x <= w; x += w / 24) c.lineTo(x, y0 - h * .012 - Math.abs(Math.sin(x / w * 19)) * h * .018);
  c.lineTo(w, y0 + h * .03); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 14; k++) gtDaire(c, w * ((k * .137 + .05) % 1), h * (.08 + (k * .23) % .55), Math.max(.8, w / 260), "rgba(255,255,255,.8)");
}

// ================================================================ 💞 kalpli zımba: koltuğa bırakınca 3 minik kalp (az harekette yok)
function susKalpKonfeti(r) {
  if (takiliSus.el !== "zimba" || demo || gtMevsim().az || !r) return;
  for (let k = 0; k < 3; k++) {
    const e = document.createElement("span"); e.className = "gt-kalp"; e.textContent = "♥"; e.setAttribute("aria-hidden", "true");
    e.style.left = (r.left + r.width / 2) + "px"; e.style.top = (r.top + r.height * .4) + "px";
    e.style.setProperty("--dx", ((k - 1) * 18) + "px"); e.style.animationDelay = (k * .06) + "s";
    document.body.appendChild(e); setTimeout(() => e.remove(), 1100);
  }
}
