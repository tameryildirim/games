"use strict";
// Uykucu · çok dil çekirdeği
// DILLER.<kod> = { anahtar: metin }. t(anahtar, {degisken}) → etkin dildeki metin; yoksa en → tr → anahtar.
// HTML'de data-t (metin), data-t-aria (aria-label), data-t-yer (placeholder) işaretli öğeler dilUygula() ile dolar.

const DILLER = {};
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
// tarih biçimi için yerel ayar
const DIL_YEREL = { tr: "tr-TR", en: "en-GB", de: "de-DE", fr: "fr-FR", it: "it-IT", es: "es-ES", pt: "pt-PT", nl: "nl-NL",
  pl: "pl-PL", ru: "ru-RU", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR", ar: "ar-EG", hi: "hi-IN", id: "id-ID" };
const DIL_ANAHTAR = "uykucu-dil";   // oyun kaydından (uykucu-v1) ayrı anahtar

let DIL = (function () {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) return k; } catch (e) {}
  const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const x of l) { const k = String(x || "").toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k]) return k; }
  return "en";
})();

function dilKaydet(kod) { try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {} }

function t(k, v) {
  let s = DILLER[DIL] && DILLER[DIL][k];
  if (s == null) s = DILLER.en && DILLER.en[k];
  if (s == null) s = DILLER.tr && DILLER.tr[k];
  if (s == null) s = k;
  // sağdan sola dilde değişkenler yön yalıtımıyla sarılır (Latin harfli kedi adı noktalamayı karıştırmasın)
  if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] != null ? (DIL === "ar" ? "⁨" + v[n] + "⁩" : String(v[n])) : m));
  return s;
}

// Statik HTML metinleri + dil listesi; sonra oyunun dinamik metinleri (metinleriYenile)
function dilUygula() {
  const h = document.documentElement;
  h.lang = DIL; h.dir = DIL === "ar" ? "rtl" : "ltr";
  document.title = t("ui.baslik");
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("[data-t-aria]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.tAria)); e.title = t(e.dataset.tAria); });
  document.querySelectorAll("[data-t-yer]").forEach(e => { e.placeholder = t(e.dataset.tYer); });
  const b = document.getElementById("b-dil");
  if (b) { b.textContent = "🌐 " + DIL_ADLARI[DIL]; b.setAttribute("aria-label", t("ui.dil")); }
  const l = document.getElementById("dil-liste");
  if (l && !l.childElementCount) {
    DIL_SIRA.forEach(kod => {
      const d = document.createElement("button");
      d.type = "button"; d.lang = kod; d.dir = kod === "ar" ? "rtl" : "ltr"; d.textContent = DIL_ADLARI[kod];
      d.onclick = e => { e.stopPropagation(); l.classList.add("gizli"); dilSec(kod); };
      l.appendChild(d);
    });
    l.addEventListener("click", e => { if (e.target === l) l.classList.add("gizli"); });
  }
}

// Dil değişimi sayfayı yenilemez: metinler yerinde yeniden yazılır
function dilSec(kod) {
  if (!DIL_ADLARI[kod]) return;
  const degisti = kod !== DIL;
  DIL = kod; dilKaydet(kod);
  dilUygula();
  if (degisti && typeof metinleriYenile === "function") metinleriYenile();
}

function dilListeAc() {
  const l = document.getElementById("dil-liste"); if (!l) return;
  l.querySelectorAll("button").forEach(b => b.classList.toggle("etkin", b.lang === DIL));
  l.classList.toggle("gizli");
}
function dilListeAcikMi() { const l = document.getElementById("dil-liste"); return !!l && !l.classList.contains("gizli"); }
