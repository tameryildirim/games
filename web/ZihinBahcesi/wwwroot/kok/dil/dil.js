"use strict";
// Kök — çok dil desteği (küçük i18n çekirdeği). Dil dosyaları dil/<kod>.js içinde DILLER.<kod> = {...} yazar.
const DILLER = {};
const DIL_ANAHTAR = "kok-dil";   // oyun kaydından (kok-kayit-v1) ayrı anahtar
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
let DIL;

function dilBelirle() {
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DILLER[k]) return k; } catch (e) {}
  const liste = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
  for (const l of liste) {
    const kod = String(l || "").toLowerCase().split(/[-_]/)[0];
    if (DILLER[kod]) return kod;
  }
  return DILLER.en ? "en" : "tr";
}

function t(anahtar, degiskenler) {
  if (!DIL) DIL = dilBelirle();
  const kaynak = [DILLER[DIL], DILLER.en, DILLER.tr].find(d => d && d[anahtar] != null);
  let s = kaynak ? kaynak[anahtar] : anahtar;
  if (degiskenler) s = s.replace(/\{(\w+)\}/g, (m, a) => (a in degiskenler ? String(degiskenler[a]) : m));
  return s;
}

// Statik HTML metinlerini (data-i18n, data-i18n-aria) uygular ve oyunun dinamik metinlerini yeniler
function dilUygula() {
  if (!DIL) DIL = dilBelirle();
  const kok = document.documentElement;
  kok.lang = DIL;
  kok.dir = DIL === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.i18nAria)); });
  const b = document.getElementById("b-dil");
  if (b) { b.textContent = "🌐 " + DIL_ADLARI[DIL]; b.setAttribute("aria-label", t("ariaDil")); }
  if (typeof metinleriYenile === "function") metinleriYenile();
}

function dilDegistir(kod) {
  if (!DILLER[kod]) return;
  DIL = kod;
  try { localStorage.setItem(DIL_ANAHTAR, kod); } catch (e) {}
  dilUygula();
}

// Dil seçici: giriş ekranındaki düğme ve dil listesi
function dilSeciciKur() {
  const b = document.getElementById("b-dil"), liste = document.getElementById("dil-liste");
  if (!b || !liste) return;
  liste.innerHTML = "";
  DIL_SIRA.filter(k => DILLER[k]).forEach(k => {
    const s = document.createElement("button");
    s.type = "button"; s.lang = k; s.dir = k === "ar" ? "rtl" : "ltr";
    s.textContent = DIL_ADLARI[k];
    s.onclick = () => { dilDegistir(k); liste.classList.add("gizli"); };
    liste.appendChild(s);
  });
  const ac = () => {
    liste.querySelectorAll("button").forEach(s => s.classList.toggle("secili", s.lang === DIL));
    liste.classList.toggle("gizli");
  };
  b.onclick = ac;
  const bo = document.getElementById("b-dil-oyun"); if (bo) bo.onclick = ac;
  liste.addEventListener("click", e => { if (e.target === liste) liste.classList.add("gizli"); });
}
