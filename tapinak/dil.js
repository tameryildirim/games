"use strict";
// Taş Tapınağı · çok dil çekirdeği (16 dil). DILLER.<kod> = { anahtar: metin } dosyaları dil/<kod>.js içindedir.
// t(anahtar, {değişken}) → etkin dildeki metin; yoksa en → tr → anahtarın kendisi.
const DILLER = {};
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
const DIL_ANAHTAR = "tapinak-dil";   // oyun kaydından (tapinak-v1) ayrı anahtar; eski kayıttaki dil yalnız OKUNUR
let DIL_KOD = (function () {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) return k; } catch (e) {}
  try { const o = JSON.parse(localStorage.getItem("tapinak-v1")); if (o && o.dil && DIL_ADLARI[o.dil]) return o.dil; } catch (e) {}
  const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const x of l) { const k = String(x || "").toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k]) return k; }
  return "en";
})();
function dilKaydet(kod) { try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {} }
function dilCoz(kod, k) {
  let s = DILLER[kod] && DILLER[kod][k];
  if (s == null) s = DILLER.en && DILLER.en[k];
  if (s == null) s = DILLER.tr && DILLER.tr[k];
  return s == null ? k : s;
}
function dilT(k, v) {
  let s = dilCoz(DIL_KOD, k);
  // sağdan sola dilde değişkenler yön yalıtımıyla sarılır
  if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] != null ? (DIL_KOD === "ar" ? "⁨" + v[n] + "⁩" : String(v[n])) : m));
  return s;
}
if (typeof module !== "undefined") module.exports = { DILLER, DIL_SIRA, DIL_ADLARI };
