"use strict";
// Fener Adası · çok dil çekirdeği
// DILLER.<kod> = { anahtar: metin }. t(anahtar, {degisken}) → etkin dildeki metin; yoksa en → tr → anahtar.
// dil/<kod>.js arayüz, öğretici, hediye, örnek oynanış ve mektup metinlerini taşır.
// dil/ek.js (ada adı, paylaşım, albüm) ve yag.js (fener yağı) kendi metinlerini 16 dil için ayrıca ekler.

const DILLER = {};
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
const DIL_ANAHTAR = "fener-adasi-dil";   // oyun kaydından (fener-adasi-v1) ayrı

let DIL = (function () {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) return k; } catch (e) {}
  const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k]) return k; }
  return "en";
})();

function dilKaydet(kod) { try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {} }

function t(k, v) {
  let s = DILLER[DIL] && DILLER[DIL][k];
  if (s == null) s = DILLER.en && DILLER.en[k];
  if (s == null) s = DILLER.tr && DILLER.tr[k];
  if (s == null) s = k;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => v[n] != null ? v[n] : m);
  return s;
}

// HTML'deki data-t / data-t-aria işaretli öğeleri doldur, dil listesini kur
function dilUygula() {
  const h = document.documentElement;
  h.lang = DIL; h.dir = DIL === "ar" ? "rtl" : "ltr";
  document.title = t("ui.baslik");
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll("[data-t-aria]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.tAria)); e.title = t(e.dataset.tAria); });
  const b = document.getElementById("b-dil"); if (b) b.textContent = "🌐 " + DIL_ADLARI[DIL];
  const l = document.getElementById("dil-liste");
  if (l && !l.childElementCount) {
    Object.entries(DIL_ADLARI).forEach(([kod, ad]) => {
      const d = document.createElement("button"); d.type = "button"; d.className = "ikincil" + (kod === DIL ? " etkin" : "");
      d.lang = kod; d.dir = kod === "ar" ? "rtl" : "ltr"; d.textContent = ad;
      d.onclick = e => {
        e.stopPropagation(); l.classList.add("gizli");
        if (kod !== DIL) { DIL = kod; dilKaydet(kod); dilUygula(); if (typeof dilYenile === "function") dilYenile(); }
      };
      l.appendChild(d);
    });
    l.addEventListener("click", e => { if (e.target === l) l.classList.add("gizli"); });
  }
}
function dilListeAc() {
  const l = document.getElementById("dil-liste"); if (!l) return;
  l.querySelectorAll("button").forEach(b => b.classList.toggle("etkin", b.lang === DIL));
  l.classList.toggle("gizli");
}
