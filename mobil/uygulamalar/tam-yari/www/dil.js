"use strict";
// Tam Yarı · çok dil çekirdeği (16 dil). Sözlükler dil/<kod>.js içinde DILLER.<kod> olarak tanımlanır.
// Eksik anahtar önce en'e, sonra tr'ye, en sonda anahtarın kendisine düşer. Anahtarlar "a.b.0.c" biçiminde iç içe okunabilir.
// Kayıt anahtarı tam-yari-dil: oyun kaydından (tam-yari-v1) ayrıdır.
const DILLER = {};
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia"
};
const TYDil = (function () {
  const ANAHTAR = "tam-yari-dil";
  const gecerli = k => typeof k === "string" && Object.prototype.hasOwnProperty.call(DIL_ADLARI, k);
  let kod = "en";
  function ilk() {
    try { const k = localStorage.getItem(ANAHTAR); if (gecerli(k)) return k; } catch (e) {}
    const l = (typeof navigator !== "undefined" && navigator.languages && navigator.languages.length ? navigator.languages : [(typeof navigator !== "undefined" && navigator.language) || ""]);
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (gecerli(k)) return k; }
    return "en";
  }
  function yol(sozluk, k) {
    if (!sozluk) return undefined;
    let o = sozluk;
    const parca = String(k).split(".");
    for (let i = 0; i < parca.length; i++) { if (o == null || typeof o !== "object") return undefined; o = o[parca[i]]; }
    return o;
  }
  function t(k, p, dilKodu) {
    let s = yol(DILLER[dilKodu || kod], k);
    if (s == null) s = yol(DILLER.en, k);
    if (s == null) s = yol(DILLER.tr, k);
    if (s == null) return k;
    if (typeof s === "string" && p) s = s.replace(/\{(\w+)\}/g, (m, a) => (p[a] != null ? String(p[a]) : m));
    return s;
  }
  return {
    ANAHTAR, adlar: DIL_ADLARI, gecerli, t, yol,
    baslat() { kod = ilk(); return kod; },
    kod: () => kod,
    ayarla(k) { if (!gecerli(k)) return false; kod = k; try { localStorage.setItem(ANAHTAR, k); } catch (e) {} return true; },
    d: () => DILLER[kod] || DILLER.en,
    rtl: () => kod === "ar",
    // yön oku: RTL'de ileri sola bakar; dir=ltr sarmalı tarayıcının oku kendiliğinden aynalamasını engeller
    ok(yon, dolu) { const r = kod === "ar", sag = yon === "ileri" ? !r : r; return '<span dir="ltr" aria-hidden="true">' + (dolu ? (sag ? "▶" : "◀") : (sag ? "›" : "‹")) + "</span>"; }
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = { DILLER, DIL_ADLARI, TYDil };
