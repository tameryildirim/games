"use strict";
// Kök · çekicilik aşama 4 metinleri (Kıvrım'ın konuşmaları + uçan "kök +n") — 16 dil. dil/cekim3.js'ten sonra yüklenir (TASARIM-CEKICILIK § 4.2).
// Her dilde 7 cümle, sıra C4_ANAHTAR ile aynı. Yer tutucular: {ad} (rehberin adı, maskotAd) · {n} (sayı). Kısa, sade, cesaret verici.
const C4_ANAHTAR = ["c4_merhaba", "c4_dusun", "c4_kartVar", "c4_ipucuVer", "c4_tekrar", "c4_seri", "c4_kokArti"];
const C4_METIN = {
  tr: ["Merhaba, ben {ad}! Tohumdan suya kök çiz.", "Önce düşün, sonra çiz!", "Sana bir bilgi kartım var 📖", "İstersen ipucu vereyim 💡", "Olsun, tekrar deneyelim!", "🔥 {n} gün üst üste! Harikasın!", "kök +{n}"],
  en: ["Hi, I'm {ad}! Draw a root from the seed to the water.", "Think first, then draw!", "I have a fact card for you 📖", "Want a hint? 💡", "That's okay, let's try again!", "🔥 {n} days in a row! You're amazing!", "root +{n}"],
  de: ["Hallo, ich bin {ad}! Zieh eine Wurzel vom Samen zum Wasser.", "Erst denken, dann zeichnen!", "Ich habe eine Wissenskarte für dich 📖", "Soll ich dir einen Tipp geben? 💡", "Macht nichts, versuchen wir es noch mal!", "🔥 {n} Tage in Folge! Du bist super!", "Wurzel +{n}"],
  fr: ["Salut, je suis {ad} ! Trace une racine de la graine à l'eau.", "D'abord réfléchis, puis trace !", "J'ai une carte savoir pour toi 📖", "Tu veux un indice ? 💡", "Pas grave, on réessaie !", "🔥 {n} jours d'affilée ! Bravo !", "racine +{n}"],
  it: ["Ciao, sono {ad}! Disegna una radice dal seme all'acqua.", "Prima pensa, poi disegna!", "Ho una scheda curiosa per te 📖", "Vuoi un aiutino? 💡", "Non fa niente, riproviamo!", "🔥 {n} giorni di fila! Fantastico!", "radice +{n}"],
  es: ["¡Hola, soy {ad}! Dibuja una raíz de la semilla al agua.", "¡Primero piensa, luego dibuja!", "Tengo una tarjeta de datos para ti 📖", "¿Quieres una pista? 💡", "¡No pasa nada, intentémoslo otra vez!", "🔥 ¡{n} días seguidos! ¡Genial!", "raíz +{n}"],
  pt: ["Olá, eu sou {ad}! Desenhe uma raiz da semente até a água.", "Primeiro pense, depois desenhe!", "Tenho um cartão de curiosidade para você 📖", "Quer uma dica? 💡", "Tudo bem, vamos tentar de novo!", "🔥 {n} dias seguidos! Incrível!", "raiz +{n}"],
  nl: ["Hoi, ik ben {ad}! Trek een wortel van het zaadje naar het water.", "Eerst denken, dan tekenen!", "Ik heb een weetkaart voor je 📖", "Wil je een tip? 💡", "Geeft niks, we proberen het nog eens!", "🔥 {n} dagen op rij! Super!", "wortel +{n}"],
  pl: ["Cześć, jestem {ad}! Narysuj korzeń od nasiona do wody.", "Najpierw pomyśl, potem rysuj!", "Mam dla ciebie kartę ciekawostek 📖", "Chcesz podpowiedź? 💡", "Nic nie szkodzi, spróbujmy jeszcze raz!", "🔥 {n} dni z rzędu! Super!", "korzeń +{n}"],
  ru: ["Привет, я {ad}! Проведи корень от семечка к воде.", "Сначала подумай, потом рисуй!", "У меня есть для тебя карточка 📖", "Хочешь подсказку? 💡", "Ничего, давай ещё раз!", "🔥 Дней подряд: {n}! Ты молодец!", "корень +{n}"],
  zh: ["你好，我是{ad}！从种子画一条根到水里。", "先想一想，再画！", "我有一张知识卡给你 📖", "要不要来个提示？💡", "没关系，我们再试一次！", "🔥 连续{n}天！你真棒！", "根 +{n}"],
  ja: ["こんにちは、{ad}だよ！たねから水まで根をかいてね。", "まず考えて、それからかこう！", "きみにちしきカードがあるよ 📖", "ヒントをあげようか？💡", "だいじょうぶ、もういちどやってみよう！", "🔥 {n}日れんぞく！すごいね！", "根 +{n}"],
  ko: ["안녕, 나는 {ad}야! 씨앗에서 물까지 뿌리를 그려 봐.", "먼저 생각하고, 그다음 그려!", "너에게 줄 지식 카드가 있어 📖", "힌트 줄까? 💡", "괜찮아, 다시 해 보자!", "🔥 {n}일 연속! 정말 멋져!", "뿌리 +{n}"],
  ar: ["مرحبًا، أنا {ad}! ارسم جذرًا من البذرة إلى الماء.", "فكّر أولًا، ثم ارسم!", "عندي بطاقة معلومات لك 📖", "هل تريد تلميحًا؟ 💡", "لا بأس، لنحاول مرة أخرى!", "🔥 أيام متتالية: {n}! أنت رائع!", "جذر +{n}"],
  hi: ["नमस्ते, मैं {ad} हूँ! बीज से पानी तक जड़ बनाओ।", "पहले सोचो, फिर बनाओ!", "तुम्हारे लिए एक ज्ञान कार्ड है 📖", "संकेत चाहिए? 💡", "कोई बात नहीं, फिर से कोशिश करें!", "🔥 लगातार {n} दिन! तुम कमाल हो!", "जड़ +{n}"],
  id: ["Hai, aku {ad}! Gambar akar dari biji ke air.", "Pikir dulu, baru gambar!", "Aku punya kartu pengetahuan untukmu 📖", "Mau petunjuk? 💡", "Tidak apa-apa, ayo coba lagi!", "🔥 {n} hari berturut-turut! Hebat!", "akar +{n}"],
};
// DILLER'e işlenir; uzunluğu ya da yer tutucusu tutmayan cümle C4_EKSIK'e yazılır (eksik metin en/tr yedeğine düşer).
const C4_EKSIK = [];
(() => {
  const yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
  const tr = C4_METIN.tr, dolu = s => typeof s === "string" && s.trim().length > 0;
  Object.keys(C4_METIN).forEach(kod => {
    const l = C4_METIN[kod], d = DILLER[kod] = DILLER[kod] || {};
    if (!Array.isArray(l) || l.length !== C4_ANAHTAR.length) { C4_EKSIK.push(kod + ":uzunluk"); return; }
    C4_ANAHTAR.forEach((a, j) => { if (!dolu(l[j]) || yt(l[j]) !== yt(tr[j])) { C4_EKSIK.push(kod + ":" + a); return; } d[a] = l[j]; });
  });
})();
