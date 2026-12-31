"use strict";
// Gizli Kural · dil kayıt defteri. Her dil dil/<kod>.js dosyasında DIL.<kod> olarak yüklenir (16 dil).
// Eksik anahtar önce en'e, sonra anahtarın kendisine düşer. Yer tutucular ({n}, {k} …) bütün dillerde aynıdır.
const DIL = {};
const DILLER = [["tr", "Türkçe"], ["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["it", "Italiano"], ["es", "Español"], ["pt", "Português"], ["nl", "Nederlands"],
  ["pl", "Polski"], ["ru", "Русский"], ["zh", "中文"], ["ja", "日本語"], ["ko", "한국어"], ["ar", "العربية"], ["hi", "हिन्दी"], ["id", "Bahasa Indonesia"]];
