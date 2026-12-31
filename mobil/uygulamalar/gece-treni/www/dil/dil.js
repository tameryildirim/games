"use strict";
// Gece Treni · çok dil çekirdeği
// DILLER.<kod> = { anahtar: metin }. t(anahtar, {degisken}) → etkin dildeki metin; yoksa en → tr → anahtar.
// Türkçe içerik (karakter, hikâye, söz) veri.js'ten türetilir; tr.js yalnız arayüz metinlerini taşır.

const DILLER = {};
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
const DIL_ANAHTAR = "gece-treni-dil";   // oyun kaydından (gece-treni-v1) ayrı

let DIL = (function () {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) return k; } catch (e) {}
  const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k]) return k; }
  return "en";
})();

function dilKaydet(kod) { try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {} }

let trHazir = false;
function trIcerik() {
  if (trHazir || typeof KARAKTERLER === "undefined") return;
  trHazir = true;
  const d = DILLER.tr = DILLER.tr || {};
  Object.entries(KARAKTERLER).forEach(([id, k]) => { d[`k.${id}.ad`] = k.ad; d[`k.${id}.kisa`] = k.kisa || k.ad; d[`k.${id}.oz`] = k.ozellik; });
  HIKAYELER.forEach(h => { d[`h.${h.id}.baslik`] = h.baslik; h.adimlar.forEach((a, i) => a.forEach(([, soz], j) => d[`h.${h.id}.${i}.${j}`] = soz)); });
  Object.entries(SOZLER).forEach(([id, l]) => l.forEach((s, i) => d[`s.${id}.${i}`] = s));
}

function t(k, v) {
  trIcerik();
  const ka = /^k\.(\w+)\.(ad|kisa)$/.exec(k);
  if (ka) return isimAl(ka[1], ka[2]);
  let s = DILLER[DIL] && DILLER[DIL][k];
  if (s == null) s = DILLER.en && DILLER.en[k];
  if (s == null) s = DILLER.tr && DILLER.tr[k];
  if (s == null) s = k;
  if (/^[hs]\./.test(k)) s = adlariDegistir(s);
  if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => v[n] != null ? v[n] : m);
  return s;
}

// HTML'deki data-t / data-t-aria / data-t-bos işaretli öğeleri doldur
function dilUygula() {
  const h = document.documentElement;
  h.lang = DIL; h.dir = DIL === "ar" ? "rtl" : "ltr";
  document.title = t("ui.baslik");
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll("[data-t-aria]").forEach(e => e.setAttribute("aria-label", t(e.dataset.tAria)));
  document.querySelectorAll("[data-t-bos]").forEach(e => e.dataset.bos = t(e.dataset.tBos));
  const b = document.getElementById("b-dil"); if (b) b.textContent = "🌐 " + DIL_ADLARI[DIL];
  const l = document.getElementById("dil-liste");
  if (l && !l.childElementCount) {
    Object.entries(DIL_ADLARI).forEach(([kod, ad]) => {
      const d = document.createElement("button"); d.className = "ikincil" + (kod === DIL ? " etkin" : "");
      d.lang = kod; d.dir = kod === "ar" ? "rtl" : "ltr"; d.textContent = ad;
      d.onclick = () => { l.classList.add("gizli"); if (!document.getElementById("giris").classList.contains("gizli")) isimAyarla(kod); if (kod !== DIL) { DIL = kod; dilKaydet(kod); dilUygula(); if (typeof dilYenile === "function") dilYenile(); } };
      l.appendChild(d);
    });
  }
}

// ---- Yolcu adları ve tren hattı: oyuna başlarken seçili dilin ülkesinden ----
// Oyun içindeki 🌐 ile dil değişince adlar ve hat DEĞİŞMEZ; yalnız giriş ekranında dil seçilince değişir.
const ISIM_ANAHTAR = "gece-treni-isim";
let ISIM_DIL = null;
function isimDili() {
  if (ISIM_DIL) return ISIM_DIL;
  let k = null;
  try { k = localStorage.getItem(ISIM_ANAHTAR); } catch (e) {}
  const gecerli = c => c === "tr" || (typeof ISIMLER !== "undefined" && ISIMLER[c]);
  if (!gecerli(k)) { k = gecerli(DIL) ? DIL : "en"; try { localStorage.setItem(ISIM_ANAHTAR, k); } catch (e) {} }
  return (ISIM_DIL = k);
}
function isimAyarla(kod) { ISIM_DIL = kod; try { localStorage.setItem(ISIM_ANAHTAR, kod); } catch (e) {} }
// Oyuncunun kendi verdiği adlar (Ayarlar). mod "ozel" iken dolu olan ad, ülke adının yerine geçer.
const OZEL_ANAHTAR = "gece-treni-ozel-isim";
let OZEL_ISIM = null;
function ozelIsimOku() {
  if (OZEL_ISIM) return OZEL_ISIM;
  let o = null;
  try { o = JSON.parse(localStorage.getItem(OZEL_ANAHTAR)); } catch (e) {}
  return (OZEL_ISIM = o && typeof o === "object" ? { mod: o.mod === "ozel" ? "ozel" : "oto", ad: o.ad || {} } : { mod: "oto", ad: {} });
}
function ozelIsimYaz(o) { OZEL_ISIM = o; try { localStorage.setItem(OZEL_ANAHTAR, JSON.stringify(o)); } catch (e) {} }
function isimAl(id, tur) {
  const oz = ozelIsimOku();
  if (oz.mod === "ozel" && oz.ad[id]) return oz.ad[id];
  return isimAlUlke(id, tur, isimDili());
}
function isimAlUlke(id, tur, c) {
  if (c === "tr" || typeof ISIMLER === "undefined") { trIcerik(); return DILLER.tr[`k.${id}.${tur}`]; }
  return ISIMLER[c][id][tur === "ad" ? 0 : 1];
}
function hat() { const c = isimDili(); return c === "tr" || typeof HATLAR === "undefined" ? ISTASYONLAR : HATLAR[c]; }
// Diyalog ve sözlerde geçen adları (çeviri dosyasındaki adlar) seçili ülke adlarıyla değiştir
function adlariDegistir(s) {
  if (typeof KARAKTERLER === "undefined") return s;
  const kaynak = DIL === "tr" ? DILLER.tr : (DILLER[DIL] || {});
  const ciftler = Object.keys(KARAKTERLER).map(id => [kaynak[`k.${id}.kisa`], isimAl(id, "kisa")])
    .filter(([a, b]) => a && b && a !== b).sort((x, y) => y[0].length - x[0].length);
  ciftler.forEach(([a], i) => { s = s.split(a).join("\u0001" + i + "\u0002"); });
  return s.replace(/\u0001(\d+)\u0002/g, (m, i) => ciftler[i][1]);
}
