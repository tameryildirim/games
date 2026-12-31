"use strict";
// Kule Kum · çok dil desteği. Dil dosyaları dil/<kod>.js içinde DILLER.<kod> = {...} yazar. Eksik anahtar önce en'e, sonra tr'ye düşer.
const DILLER = {};
const DIL_ANAHTAR = "kule-kum-dil";   // oyun kaydından (kule-kum-v1) ayrı anahtar
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia"
};
let DIL;

function dilBelirle() {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DILLER[k]) return k; } catch (e) {}
  // eski kayıttaki (kule-kum-v1) dil tercihi okunur, silinmez
  try { const o = JSON.parse(localStorage.getItem("kule-kum-v1") || "null"); if (o && DILLER[o.dil]) return o.dil; } catch (e) {}
  const liste = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const l of liste) { const kod = String(l || "").toLowerCase().split(/[-_]/)[0]; if (DILLER[kod]) return kod; }
  return DILLER.en ? "en" : "tr";
}
function t(anahtar, degiskenler) {
  if (!DIL) DIL = dilBelirle();
  const kaynak = [DILLER[DIL], DILLER.en, DILLER.tr].find(d => d && d[anahtar] != null);
  let s = kaynak ? kaynak[anahtar] : anahtar;
  if (degiskenler) s = s.replace(/\{(\w+)\}/g, (m, a) => (a in degiskenler ? String(degiskenler[a]) : m));
  return s;
}
function dilKodu() { if (!DIL) DIL = dilBelirle(); return DIL; }
function dilAyarla(kod) {
  if (!DILLER[kod]) return false;
  DIL = kod;
  try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {}
  const k = document.documentElement; k.lang = kod; k.dir = kod === "ar" ? "rtl" : "ltr";
  return true;
}
