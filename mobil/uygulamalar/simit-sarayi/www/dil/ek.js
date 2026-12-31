"use strict";
// Simit Sarayı · tezgâh adı ve "günümü paylaş" metinleri (16 dil). dil/<kod>.js'ten sonra yüklenir.
// [tezgahAdYer, paylas, kartAlt, paylasMetin, indirildi, kartMusteri, kartKazanc]
const EK_METIN = {
  tr: ["Tezgâhına bir isim ver", "📤 Günümü paylaş", "Bugün tezgâhımda {n} müşteriyi mutlu ettim 🥯", "Simit Sarayı'nda bugün {p} 💰 kazandım, {n} müşteriyi mutlu ettim! {yildiz}", "Resim indirildi · WhatsApp'ta ekle", "mutlu müşteri", "kazanç"],
  en: ["Name your stall", "📤 Share my day", "Today I made {n} customers happy at my stall 🥯", "I earned {p} 💰 at Simit Palace today and made {n} customers happy! {yildiz}", "Image downloaded · attach it in WhatsApp", "happy customers", "earnings"],
  de: ["Gib deinem Stand einen Namen", "📤 Meinen Tag teilen", "Heute habe ich an meinem Stand {n} Kunden glücklich gemacht 🥯", "Ich habe heute im Simit-Palast {p} 💰 verdient und {n} Kunden glücklich gemacht! {yildiz}", "Bild heruntergeladen · in WhatsApp anhängen", "glückliche Kunden", "Verdienst"],
  fr: ["Donne un nom à ton stand", "📤 Partager ma journée", "Aujourd'hui, j'ai rendu {n} clients heureux à mon stand 🥯", "J'ai gagné {p} 💰 au Palais du Simit aujourd'hui et rendu {n} clients heureux ! {yildiz}", "Image téléchargée · ajoute-la dans WhatsApp", "clients heureux", "gains"],
  it: ["Dai un nome al tuo banco", "📤 Condividi la mia giornata", "Oggi al mio banco ho reso felici {n} clienti 🥯", "Oggi al Palazzo del Simit ho guadagnato {p} 💰 e reso felici {n} clienti! {yildiz}", "Immagine scaricata · allegala su WhatsApp", "clienti felici", "guadagni"],
  es: ["Ponle nombre a tu puesto", "📤 Compartir mi día", "Hoy hice felices a {n} clientes en mi puesto 🥯", "¡Hoy gané {p} 💰 en el Palacio del Simit e hice felices a {n} clientes! {yildiz}", "Imagen descargada · adjúntala en WhatsApp", "clientes felices", "ganancias"],
  pt: ["Dá um nome à tua banca", "📤 Partilhar o meu dia", "Hoje deixei {n} clientes felizes na minha banca 🥯", "Hoje ganhei {p} 💰 no Palácio do Simit e deixei {n} clientes felizes! {yildiz}", "Imagem descarregada · anexa-a no WhatsApp", "clientes felizes", "ganhos"],
  nl: ["Geef je kraam een naam", "📤 Deel mijn dag", "Vandaag heb ik {n} klanten blij gemaakt bij mijn kraam 🥯", "Ik verdiende vandaag {p} 💰 in het Simitpaleis en maakte {n} klanten blij! {yildiz}", "Afbeelding gedownload · voeg haar toe in WhatsApp", "blije klanten", "verdiensten"],
  pl: ["Nazwij swój stragan", "📤 Udostępnij mój dzień", "Dziś przy moim straganie: {n} zadowolonych klientów 🥯", "Dziś w Pałacu Simitów: {p} 💰 zarobku i {n} zadowolonych klientów! {yildiz}", "Obraz pobrany · dodaj go w WhatsApp", "zadowoleni klienci", "zarobek"],
  ru: ["Назови свой лоток", "📤 Поделиться днём", "Сегодня у моего лотка {n} довольных покупателей 🥯", "Сегодня во Дворце симитов: {p} 💰 выручки и {n} довольных покупателей! {yildiz}", "Картинка скачана · прикрепи её в WhatsApp", "довольные покупатели", "выручка"],
  zh: ["给你的小摊取个名字", "📤 分享我的一天", "今天我的小摊让 {n} 位顾客开心了 🥯", "今天我在西米特宫赚了 {p} 💰，让 {n} 位顾客开心！{yildiz}", "图片已下载 · 在 WhatsApp 中添加", "开心的顾客", "收入"],
  ja: ["お店に名前をつけよう", "📤 今日をシェア", "今日はお店で {n} 人のお客さんを笑顔にしたよ 🥯", "今日はシミット宮殿で {p} 💰 かせいで、{n} 人を笑顔にしたよ！{yildiz}", "画像を保存しました · WhatsAppで添付してね", "笑顔のお客さん", "売り上げ"],
  ko: ["가게 이름을 지어 주세요", "📤 오늘 하루 공유", "오늘 내 가게에서 손님 {n}명을 행복하게 했어요 🥯", "오늘 시미트 궁전에서 {p} 💰 벌고 손님 {n}명을 행복하게 했어요! {yildiz}", "이미지를 저장했어요 · WhatsApp에서 첨부하세요", "행복한 손님", "수입"],
  ar: ["سمِّ كشكك", "📤 شارك يومي", "أسعدتُ اليوم {n} زبونًا في كشكي 🥯", "ربحتُ اليوم {p} 💰 في قصر السميت وأسعدتُ {n} زبونًا! {yildiz}", "تم تنزيل الصورة · أرفقها في واتساب", "زبائن سعداء", "الربح"],
  hi: ["अपने ठेले का नाम रखो", "📤 मेरा दिन साझा करें", "आज मेरे ठेले पर {n} ग्राहक खुश हुए 🥯", "आज सिमित महल में {p} 💰 की कमाई, {n} ग्राहक खुश! {yildiz}", "तस्वीर डाउनलोड हो गई · WhatsApp में जोड़ें", "खुश ग्राहक", "कमाई"],
  id: ["Beri nama warungmu", "📤 Bagikan hariku", "Hari ini aku membuat {n} pembeli senang di warungku 🥯", "Hari ini aku dapat {p} 💰 di Istana Simit dan membuat {n} pembeli senang! {yildiz}", "Gambar diunduh · lampirkan di WhatsApp", "pembeli senang", "hasil"],
};
const EK_ANAHTAR = ["ui.tezgahAdYer", "ui.paylas", "ui.kartAlt", "ui.paylasMetin", "ui.indirildi", "ui.kartMusteri", "ui.kartKazanc"];
Object.entries(EK_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; EK_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
