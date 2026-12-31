"use strict";
// Gece Treni · hava durumu.
// Her seferde varış istasyonunun O ANKİ gerçek havası alınır (Open-Meteo, anahtarsız, yalnız istasyon adı gönderilir).
// Gündüz/gece de oradaki gerçek saate göre. İnternet yoksa, istasyon bulunamazsa ya da cevap gecikirse rastgele hava.
// Türler: acik (güneşli / açık gece) · bulut · yagmur · firtina · kar · sis

const HAVA_ULKE = { tr: "TR", en: "GB", de: "DE", fr: "FR", it: "IT", es: "ES", pt: "PT", nl: "NL", pl: "PL", ru: "RU", zh: "CN", ja: "JP", ko: "KR", ar: "EG", hi: "IN", id: "ID" };
const HAVA_IKON = { acik: ["🌙", "☀️"], bulut: ["☁️", "⛅"], yagmur: ["🌧️", "🌧️"], firtina: ["⛈️", "⛈️"], kar: ["🌨️", "🌨️"], sis: ["🌫️", "🌫️"] };
const HAVA_KONUM_ANAHTAR = "gece-treni-konum";   // istasyon → koordinat önbelleği (oyun kaydından ayrı)

let HAVA = { tur: "acik", gunduz: false, derece: null, gercek: false, yer: "" };
let havaIstek = 0;
const havaOnbellek = {};   // istasyon → { zaman, hava }  (20 dk)
let havaKonum = {};
try { havaKonum = JSON.parse(localStorage.getItem(HAVA_KONUM_ANAHTAR)) || {}; } catch (e) {}

function havaKodu(c) {   // WMO hava kodu → tür
  if (c <= 1) return "acik";
  if (c <= 3) return "bulut";
  if (c === 45 || c === 48) return "sis";
  if (c >= 95) return "firtina";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "kar";
  return "yagmur";
}
function havaRastgele(yer, r) {   // r: tohumlu rastgele (Günün Seferi: herkes aynı göğü görür); yoksa Math.random
  const turler = ["acik", "acik", "bulut", "bulut", "yagmur", "yagmur", "firtina", "kar", "sis"];
  const R = typeof r === "function" ? r : Math.random;
  return { tur: turler[(R() * turler.length) | 0], gunduz: R() < .45, derece: null, gercek: false, yer };
}
function zamanli(url, ms) {
  const k = typeof AbortController !== "undefined" ? new AbortController() : null;
  const z = setTimeout(() => k && k.abort(), ms);
  return fetch(url, k ? { signal: k.signal } : {}).then(r => { clearTimeout(z); if (!r.ok) throw new Error(r.status); return r.json(); });
}
async function konumBul(ad, ulke) {
  const anahtar = ulke + "|" + ad;
  if (havaKonum[anahtar]) return havaKonum[anahtar];
  const adaylar = [ad, ad.split(/[\s\-]/)[0]].filter((x, i, l) => x && l.indexOf(x) === i);
  for (const a of adaylar) {
    const j = await zamanli(`https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&name=${encodeURIComponent(a)}&countryCode=${ulke}`, 5000);
    const x = j.results && j.results[0];
    if (x) {
      havaKonum[anahtar] = [+x.latitude.toFixed(3), +x.longitude.toFixed(3)];
      try { localStorage.setItem(HAVA_KONUM_ANAHTAR, JSON.stringify(havaKonum)); } catch (e) {}
      return havaKonum[anahtar];
    }
  }
  throw new Error("konum yok");
}
async function gercekHava(ad, ulke) {
  const o = havaOnbellek[ulke + "|" + ad];
  if (o && Date.now() - o.zaman < 20 * 60 * 1000) return o.hava;
  const [lat, lon] = await konumBul(ad, ulke);
  const j = await zamanli(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,temperature_2m`, 5000);
  const c = j.current;
  if (!c || c.weather_code == null) throw new Error("hava yok");
  const h = { tur: havaKodu(c.weather_code), gunduz: c.is_day === 1, derece: c.temperature_2m != null ? Math.round(c.temperature_2m) : null, gercek: true, yer: ad };
  havaOnbellek[ulke + "|" + ad] = { zaman: Date.now(), hava: h };
  return h;
}

// Sefer başında çağrılır. Gerçek hava gelene kadar önceki hava sürer; gelmezse rastgele.
// Aşama 3 (okul kuralı): öğretmen ekranında "İnternetten gerçek hava durumu al" kapalıysa (ek kayıtta gercekHava === false)
// ağa HİÇ çıkılmaz; istasyon adı + gün tohumlu rastgele hava kullanılır (gökyüzü pulları yine toplanır).
function havaAgKapali() { try { return !!(ekVeri && ekVeri.gercekHava === false); } catch (e) { return false; } }
function havaTohum(yer) {
  let g = ""; try { g = CK.bugun(); } catch (e) { g = new Date().toDateString(); }
  const s = String(yer || "") + "|" + g; let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return rastgele(h >>> 0);
}
function havaAyarla(yer, ornek, r) {   // r (isteğe bağlı): çevrim dışı yedeği için tohumlu rastgele
  const no = ++havaIstek;
  if (!ornek && havaAgKapali()) { havaUygula(havaRastgele(yer, r || havaTohum(yer))); return; }
  if (ornek || typeof fetch === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) { havaUygula(havaRastgele(yer, r)); return; }
  const ulke = HAVA_ULKE[typeof isimDili === "function" ? isimDili() : "tr"] || "TR";
  gercekHava(yer, ulke)
    .then(h => { if (no === havaIstek) havaUygula(h); })
    .catch(() => { if (no === havaIstek) havaUygula(havaRastgele(yer, r)); });
}
function havaUygula(h) { HAVA = h; havaParcaciklar(); havaGoster(); }
function havaAdi(h = HAVA) { return t(h.tur === "acik" ? (h.gunduz ? "hava.gunesli" : "hava.acik") : "hava." + h.tur); }
function havaMetni(h = HAVA) { return `${HAVA_IKON[h.tur][h.gunduz ? 1 : 0]} ${havaAdi(h)}${h.derece != null ? ", " + h.derece + "°C" : ""}`; }
function havaGoster() {
  const e = document.getElementById("hava"); if (!e) return;
  e.textContent = HAVA_IKON[HAVA.tur][HAVA.gunduz ? 1 : 0] + (HAVA.derece != null ? " " + HAVA.derece + "°" : "");
  const m = (HAVA.yer ? HAVA.yer + ": " : "") + havaMetni();
  e.title = m; e.setAttribute("aria-label", m);
}

// ---- çizim yardımcıları (manzara() içinden çağrılır) ----
const HAVA_GOK = {   // [gece üst, gece alt], [gündüz üst, gündüz alt]
  acik:    [["#0b1430", "#2a2350"], ["#4f9fe0", "#bfe3f5"]],
  bulut:   [["#151a2e", "#2c2c44"], ["#7f9bb2", "#c9d6df"]],
  yagmur:  [["#0f131d", "#262a38"], ["#56636f", "#97a3ad"]],
  firtina: [["#06080d", "#1a1d27"], ["#2c323d", "#555d68"]],
  kar:     [["#1b2238", "#3b4462"], ["#a6b5c4", "#e4eaef"]],
  sis:     [["#1d2030", "#3a3c48"], ["#a3a9ae", "#d6d9db"]],
};
const HAVA_BULUT_SAYI = { acik: 2, bulut: 7, yagmur: 9, firtina: 10, kar: 7, sis: 4 };
const bulutlar = Array.from({ length: 10 }, () => ({ x: Math.random() * 1400, y: Math.random() * .38, s: .6 + Math.random() * .9, h: .3 + Math.random() * .5 }));
let damlalar = [], simsek = 0, sonrakiSimsek = 3;
function havaParcaciklar() {
  const n = { yagmur: 90, firtina: 160, kar: 110 }[HAVA.tur] || 0;
  damlalar = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: .7 + Math.random() * .6, r: Math.random() * 1.6 + .8, f: Math.random() * 6 }));
}
function bulutCiz(c, x, y, s, renk) {
  c.fillStyle = renk; c.beginPath();
  c.arc(x, y, 18 * s, 0, 7); c.arc(x + 20 * s, y - 8 * s, 22 * s, 0, 7); c.arc(x + 44 * s, y, 18 * s, 0, 7);
  c.rect(x, y - 2 * s, 44 * s, 18 * s); c.fill();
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
