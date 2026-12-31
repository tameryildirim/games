"use strict";
// Yankı · çok dil çekirdeği (16 dil). Sözlükler dil/<kod>.js içinde DILLER.<kod> olarak tanımlanır.
// Eksik anahtar önce en'e, sonra tr'ye, en sonda anahtarın kendisine düşer. Anahtarlar "a.b.0.c" biçiminde iç içe okunabilir.
// Kayıt anahtarı yanki-dil: oyun kaydından (yanki-v1) ayrıdır. Açılış bu anahtara YAZMAZ; yalnız kullanıcı dil seçince yazılır.
const DILLER = {};
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia"
};
const YKDil = (function () {
  const ANAHTAR = "yanki-dil";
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
  // Çoğul: anahtar değeri { one, few, many, other, ... } nesnesi olabilir; kalıp Intl.PluralRules(dil).select(n) ile seçilir (yoksa other).
  function cogul(s, p, dk) {
    let n = p && p.n != null ? Number(p.n) : NaN, kat = "other";
    if (isFinite(n)) { try { kat = new Intl.PluralRules(dk).select(n); } catch (e) { kat = n === 1 ? "one" : "other"; } }
    const v = s[kat] != null ? s[kat] : s.other != null ? s.other : s.one;
    return v == null ? "" : v;
  }
  function t(k, p, dilKodu) {
    const dk = dilKodu || kod; let s = yol(DILLER[dk], k), kk = dk;
    if (s == null) { s = yol(DILLER.en, k); kk = "en"; }
    if (s == null) { s = yol(DILLER.tr, k); kk = "tr"; }
    if (s == null) return k;
    if (s !== null && typeof s === "object" && !Array.isArray(s) && (s.other != null || s.one != null)) s = cogul(s, p, kk);
    if (typeof s === "string" && p) s = s.replace(/\{(\w+)\}/g, (m, a) => (p[a] != null ? String(p[a]) : m));
    return s;
  }
  return {
    ANAHTAR, adlar: DIL_ADLARI, gecerli, t, yol,
    baslat() { kod = ilk(); return kod; },
    kod: () => kod,
    ayarla(k) { if (!gecerli(k)) return false; kod = k; try { localStorage.setItem(ANAHTAR, k); } catch (e) {} return true; },
    d: () => DILLER[kod] || DILLER.en,
    rtl: () => kod === "ar"
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = { DILLER, DIL_ADLARI, YKDil };
