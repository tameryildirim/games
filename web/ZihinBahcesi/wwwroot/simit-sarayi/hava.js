"use strict";
// Simit Sarayı · gerçek hava durumu.
// Her mesai başında mahallenin (Balat, Kadıköy, Eminönü · İstanbul) O ANKİ havası alınır.
// Open-Meteo: anahtarsız; yalnız mahalle adı gönderilir (oyuncuya ait hiçbir bilgi gitmez).
// Gündüz/gece de İstanbul'daki gerçek saate göre. İnternet yoksa, yer bulunamazsa ya da cevap gecikirse rastgele hava.
// Türler: acik (güneşli / açık gece) · bulut · yagmur · firtina · kar · sis

const HAVA_IKON = { acik: ["🌙", "☀️"], bulut: ["☁️", "⛅"], yagmur: ["🌧️", "🌧️"], firtina: ["⛈️", "⛈️"], kar: ["🌨️", "🌨️"], sis: ["🌫️", "🌫️"] };
const HAVA_KONUM_ANAHTAR = "simit-sarayi-konum";   // mahalle → koordinat önbelleği (oyun kaydından ayrı)

let HAVA = { tur: "acik", gunduz: true, derece: null, gercek: false, yer: "" };
let havaIstek = 0;
const havaOnbellek = {};   // yer → { zaman, hava }  (20 dk)
let havaKonum = {};
try { havaKonum = JSON.parse(localStorage.getItem(HAVA_KONUM_ANAHTAR)) || {}; } catch (e) {}
if (!havaKonum || typeof havaKonum !== "object") havaKonum = {};

function havaKodu(c) {   // WMO hava kodu → tür
  if (c <= 1) return "acik";
  if (c <= 3) return "bulut";
  if (c === 45 || c === 48) return "sis";
  if (c >= 95) return "firtina";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "kar";
  return "yagmur";
}
function havaRastgele(yer) {
  const turler = ["acik", "acik", "acik", "bulut", "bulut", "yagmur", "yagmur", "firtina", "kar", "sis"];
  return { tur: turler[(Math.random() * turler.length) | 0], gunduz: Math.random() < .6, derece: null, gercek: false, yer };
}
function zamanli(url, ms) {
  const k = typeof AbortController !== "undefined" ? new AbortController() : null;
  const z = setTimeout(() => k && k.abort(), ms);
  return fetch(url, k ? { signal: k.signal } : {}).then(r => { clearTimeout(z); if (!r.ok) throw new Error(r.status); return r.json(); });
}
// Mahalle adını İstanbul içinde ara; bulunamazsa İstanbul'un kendisi
async function konumBul(ad) {
  if (Array.isArray(havaKonum[ad])) return havaKonum[ad];
  const j = await zamanli(`https://geocoding-api.open-meteo.com/v1/search?count=50&language=tr&format=json&countryCode=TR&name=${encodeURIComponent(ad)}`, 5000);
  // İstanbul'da aynı adlı birkaç köy/mahalle olabilir: şehir merkezine en yakın olanı seç
  const uzak = r => (r.latitude - 41.015) ** 2 + (r.longitude - 28.98) ** 2;
  const x = ((j && j.results) || []).filter(r => /stanbul/i.test(r.admin1 || "") || /stanbul/i.test(r.name || "")).sort((a, b) => uzak(a) - uzak(b))[0];
  if (x) {
    havaKonum[ad] = [+x.latitude.toFixed(3), +x.longitude.toFixed(3)];
    try { localStorage.setItem(HAVA_KONUM_ANAHTAR, JSON.stringify(havaKonum)); } catch (e) {}
    return havaKonum[ad];
  }
  if (ad !== "İstanbul") return konumBul("İstanbul");
  throw new Error("konum yok");
}
async function gercekHava(ad) {
  const o = havaOnbellek[ad];
  if (o && Date.now() - o.zaman < 20 * 60 * 1000) return o.hava;
  const [lat, lon] = await konumBul(ad);
  const j = await zamanli(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,temperature_2m`, 5000);
  const c = j.current;
  if (!c || c.weather_code == null) throw new Error("hava yok");
  const h = { tur: havaKodu(c.weather_code), gunduz: c.is_day === 1, derece: c.temperature_2m != null ? Math.round(c.temperature_2m) : null, gercek: true, yer: ad };
  havaOnbellek[ad] = { zaman: Date.now(), hava: h };
  return h;
}

// Gerçek hava varsayılan KAPALI (çekicilik aşama 2; TASARIM § 2.6 ve § 4.8 madde 20): çocuk oyununda dış istek yok.
// Yerine havaMevsim: gündüz/gece cihazın saatinden (07–19 gündüz), hava türü mevsime göre ağırlıklı (kar yalnız kışın,
// yazın çoğu açık). Gerçek hava kodu duruyor; Ek A 10 + 15 gelince öğretmen ekranından açılabilir.
const HAVA_GERCEK = false;
const HAVA_MEVSIM_AGIRLIK = {
  kis: { acik: 3, bulut: 3, kar: 3, yagmur: 1, sis: 1 },
  ilkbahar: { acik: 4, bulut: 3, yagmur: 2, sis: 1 },
  yaz: { acik: 7, bulut: 2, firtina: 1 },
  sonbahar: { acik: 3, bulut: 3, yagmur: 3, sis: 1, firtina: 1 },
};
function havaMevsim(yer) {
  let ms = null;
  try { ms = typeof ckMevsim === "function" ? ckMevsim().ad : null; } catch (e) {}
  if (!HAVA_MEVSIM_AGIRLIK[ms]) { const a = new Date().getMonth() + 1; ms = a === 12 || a <= 2 ? "kis" : a <= 5 ? "ilkbahar" : a <= 8 ? "yaz" : "sonbahar"; }
  const ag = HAVA_MEVSIM_AGIRLIK[ms], l = Object.keys(ag);
  let x = Math.random() * l.reduce((s, k) => s + ag[k], 0), tur = l[l.length - 1];
  for (const k of l) { if ((x -= ag[k]) < 0) { tur = k; break; } }
  const s = new Date().getHours();
  return { tur, gunduz: s >= 7 && s < 19, derece: null, gercek: false, yer };
}

// Mesai başında çağrılır. Gerçek hava gelene kadar önceki hava sürer; gelmezse rastgele.
function havaAyarla(yer, ornek) {
  const no = ++havaIstek;
  if (!HAVA_GERCEK) { havaUygula(havaMevsim(yer)); return; }
  if (ornek || typeof fetch === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) { havaUygula(havaRastgele(yer)); return; }
  gercekHava(yer)
    .then(h => { if (no === havaIstek) havaUygula(h); })
    .catch(() => { if (no === havaIstek) havaUygula(havaRastgele(yer)); });
}
function havaUygula(h) { HAVA = h; havaParcaciklar(); havaGoster(); if (typeof arkaYenile === "function") arkaYenile(); }
function havaAdi(h = HAVA) { return t(h.tur === "acik" ? (h.gunduz ? "hava.gunesli" : "hava.acik") : "hava." + h.tur); }
function havaMetni(h = HAVA) { return `${HAVA_IKON[h.tur][h.gunduz ? 1 : 0]} ${havaAdi(h)}${h.derece != null ? ", " + h.derece + "°C" : ""}`; }
// müşteri sözleri için anahtar: güneşli gündüz / açık gece ayrı
function havaYorumTuru(h = HAVA) { return h.tur === "acik" ? (h.gunduz ? "gunesli" : "acik") : h.tur; }
function havaGoster() {
  const e = document.getElementById("hava"); if (!e) return;
  e.textContent = HAVA_IKON[HAVA.tur][HAVA.gunduz ? 1 : 0] + (HAVA.derece != null ? " " + HAVA.derece + "°" : "");
  const m = (HAVA.yer ? HAVA.yer + ": " : "") + havaMetni();
  e.title = m; e.setAttribute("aria-label", m);
}

// ---- çizim yardımcıları (game.js sahnesi kullanır) ----
const HAVA_GOK = {   // [gece üst, gece alt], [gündüz üst, gündüz alt]
  acik:    [["#0b1430", "#2e2a5a"], ["#4fa3e6", "#cfeaf7"]],
  bulut:   [["#151a2e", "#2f3048"], ["#86a2b8", "#d3dee5"]],
  yagmur:  [["#0f131d", "#272b3a"], ["#5b6875", "#9ea9b2"]],
  firtina: [["#06080d", "#1b1e28"], ["#2f3540", "#59616c"]],
  kar:     [["#1b2238", "#3d4664"], ["#a9b8c7", "#e6ecf1"]],
  sis:     [["#1d2030", "#3b3d4a"], ["#a6acb1", "#dadddf"]],
};
const HAVA_BULUT_SAYI = { acik: 2, bulut: 6, yagmur: 8, firtina: 9, kar: 6, sis: 3 };
const bulutlar = Array.from({ length: 9 }, () => ({ x: Math.random() * 1400, y: Math.random(), s: .6 + Math.random() * .8, h: .25 + Math.random() * .5 }));
let damlalar = [], simsek = 0, sonrakiSimsek = 3;
function havaParcaciklar() {
  const n = { yagmur: 80, firtina: 140, kar: 90 }[HAVA.tur] || 0;
  damlalar = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: .7 + Math.random() * .6, r: Math.random() * 1.6 + .9, f: Math.random() * 6 }));
}
function bulutCiz(c, x, y, s, renk) {
  c.fillStyle = renk; c.beginPath();
  c.arc(x, y, 16 * s, 0, 7); c.arc(x + 18 * s, y - 8 * s, 20 * s, 0, 7); c.arc(x + 40 * s, y, 16 * s, 0, 7);
  c.rect(x, y - 2 * s, 40 * s, 16 * s); c.fill();
}

// Hava adları (16 dil): [güneşli, açık gece, bulutlu, yağmurlu, fırtına, karlı, sisli]
const HAVA_METIN = {
  tr: ["Güneşli", "Açık", "Bulutlu", "Yağmurlu", "Fırtına", "Karlı", "Sisli"],
  en: ["Sunny", "Clear", "Cloudy", "Rainy", "Stormy", "Snowy", "Foggy"],
  de: ["Sonnig", "Klar", "Bewölkt", "Regnerisch", "Gewitter", "Schnee", "Neblig"],
  fr: ["Ensoleillé", "Dégagé", "Nuageux", "Pluvieux", "Orageux", "Neigeux", "Brumeux"],
  it: ["Soleggiato", "Sereno", "Nuvoloso", "Piovoso", "Temporale", "Nevoso", "Nebbioso"],
  es: ["Soleado", "Despejado", "Nublado", "Lluvioso", "Tormenta", "Nevado", "Niebla"],
  pt: ["Ensolarado", "Limpo", "Nublado", "Chuvoso", "Tempestade", "Neve", "Nevoeiro"],
  nl: ["Zonnig", "Helder", "Bewolkt", "Regenachtig", "Onweer", "Sneeuw", "Mistig"],
  pl: ["Słonecznie", "Bezchmurnie", "Pochmurno", "Deszczowo", "Burza", "Śnieg", "Mgła"],
  ru: ["Солнечно", "Ясно", "Облачно", "Дождь", "Гроза", "Снег", "Туман"],
  zh: ["晴", "晴朗", "多云", "雨", "雷暴", "雪", "雾"],
  ja: ["晴れ", "快晴", "くもり", "雨", "雷雨", "雪", "霧"],
  ko: ["맑음", "맑은 밤", "흐림", "비", "뇌우", "눈", "안개"],
  ar: ["مشمس", "صافٍ", "غائم", "ممطر", "عاصف", "مثلج", "ضبابي"],
  hi: ["धूप", "साफ़", "बादल", "बारिश", "तूफ़ान", "बर्फ़", "कोहरा"],
  id: ["Cerah", "Cerah", "Berawan", "Hujan", "Badai", "Salju", "Berkabut"],
};
const HAVA_ANAHTAR = ["hava.gunesli", "hava.acik", "hava.bulut", "hava.yagmur", "hava.firtina", "hava.kar", "hava.sis"];
Object.entries(HAVA_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; HAVA_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
