"use strict";
// Varil Dağı · çok dil çekirdeği. Dil dosyaları dil/<kod>.js içinde DIL.<kod> = {...} yazar.
// t(anahtar, {değişken}) → etkin dildeki metin; yoksa en → tr → anahtar. Diziler (dunya, yardim, kart…) ta(anahtar) ile alınır.
const DIL = {};
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia",
};
const DIL_ANAHTAR = "varil-dagi-dil";   // oyun kaydından (varil-dagi-v1) ayrı
