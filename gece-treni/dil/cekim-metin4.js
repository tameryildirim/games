"use strict";
// Gece Treni · çekicilik Aşama 4 metinleri (Pamuk'un ilk selamı, albüm sözü, sessiz vagon plakası) — 16 dil.
// Anahtarlar: c4.selam ({ad}: Pamuk'un o dildeki adı, c.pamuk), c4.albume, c4.sessizPlaka
const CEKIM4_ANAHTAR = ["c4.selam", "c4.albume", "c4.sessizPlaka"];
const CEKIM4_METIN = {
  tr: ["Merhaba! Ben {ad}, bu trenin kedisiyim. Yolcuları birlikte yerleştirelim mi?", "Bunu albümüne koydum!", "Sessiz vagon"],
  en: ["Hello! I'm {ad}, the train's cat. Shall we seat the passengers together?", "I put this in your album!", "Quiet car"],
  de: ["Hallo! Ich bin {ad}, die Katze dieses Zuges. Setzen wir die Fahrgäste zusammen?", "Das habe ich in dein Album gelegt!", "Ruhewagen"],
  fr: ["Bonjour ! Je suis {ad}, la chatte du train. On installe les voyageurs ensemble ?", "Je l'ai mis dans ton album !", "Voiture silencieuse"],
  it: ["Ciao! Sono {ad}, la gatta del treno. Sistemiamo insieme i passeggeri?", "L'ho messo nel tuo album!", "Carrozza silenziosa"],
  es: ["¡Hola! Soy {ad}, la gata del tren. ¿Sentamos juntos a los pasajeros?", "¡Lo puse en tu álbum!", "Vagón silencioso"],
  pt: ["Olá! Eu sou {ad}, a gata do trem. Vamos acomodar os passageiros juntos?", "Coloquei isto no seu álbum!", "Vagão silencioso"],
  nl: ["Hallo! Ik ben {ad}, de kat van deze trein. Zullen we de passagiers samen plaatsen?", "Ik heb dit in je album gedaan!", "Stiltecoupé"],
  pl: ["Cześć! Jestem {ad}, kotka tego pociągu. Posadzimy razem pasażerów?", "Włożyłam to do twojego albumu!", "Wagon ciszy"],
  ru: ["Привет! Я {ad}, кошка этого поезда. Давай вместе рассадим пассажиров?", "Я положила это в твой альбом!", "Тихий вагон"],
  zh: ["你好！我是{ad}，这列火车的小猫。我们一起安排乘客的座位吧？", "我把它放进你的相册啦！", "安静车厢"],
  ja: ["こんにちは！ぼくは{ad}、この電車のねこだよ。いっしょに乗客を座らせよう！", "これをアルバムに入れておいたよ！", "静かな車両"],
  ko: ["안녕! 나는 이 기차의 고양이 {ad}야. 같이 승객들을 앉혀 볼까?", "이걸 앨범에 넣어 두었어!", "조용한 객차"],
  ar: ["مرحبًا! أنا {ad}، قطة هذا القطار. هل نُجلس الركاب معًا؟", "وضعتُ هذا في ألبومك!", "عربة هادئة"],
  hi: ["नमस्ते! मैं {ad} हूँ, इस ट्रेन की बिल्ली। चलो साथ मिलकर यात्रियों को बिठाएँ?", "मैंने इसे तुम्हारी एल्बम में रख दिया!", "शांत डिब्बा"],
  id: ["Halo! Aku {ad}, kucing kereta ini. Yuk kita dudukkan para penumpang bersama?", "Aku taruh ini di albummu!", "Gerbong tenang"],
};
Object.entries(CEKIM4_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; CEKIM4_ANAHTAR.forEach((a, i) => { if (l[i] != null) DILLER[kod][a] = l[i]; }); });
