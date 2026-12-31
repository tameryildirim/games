"use strict";
// Uykucu · karakter metinleri (çekicilik Aşama 4) — 16 dil. {ad} kedinin adıdır.
// cek.dustu: dağılma kartı · cek.olsun: cesaretlendirme · cek.nefes: aynı rüya arka arkaya 2 kez dağılınca maskot · cek.hosgeldin: dönen oyuncuya maskot
const KAR_ANAHTAR = ["cek.dustu", "cek.olsun", "cek.nefes", "cek.hosgeldin"];
const KAR_METIN = {
  tr: ["{ad} rüyadan düştü.", "Olsun {ad}! Bir daha deneyelim.", "Bir nefes al. 💡 İpucu yardım eder; rüyayı yine bitirirsin.", "Tekrar hoş geldin! {ad} seni bekliyor."],
  en: ["{ad} fell out of the dream.", "It's okay, {ad}! Let's try again.", "Take a deep breath. 💡 A hint helps, and you will finish the dream.", "Welcome back! {ad} was waiting for you."],
  de: ["{ad} ist aus dem Traum gefallen.", "Macht nichts, {ad}! Wir versuchen es nochmal.", "Atme einmal tief durch. 💡 Ein Tipp hilft, du schaffst den Traum.", "Willkommen zurück! {ad} hat auf dich gewartet."],
  fr: ["{ad} est tombé du rêve.", "Ce n'est rien, {ad} ! On réessaie.", "Respire un coup. 💡 Un indice aide, tu finiras ce rêve.", "Bon retour ! {ad} t'attendait."],
  it: ["{ad} è caduto dal sogno.", "Non fa niente, {ad}! Riproviamo.", "Fai un bel respiro. 💡 Un aiuto serve: il sogno lo finirai.", "Bentornato! {ad} ti stava aspettando."],
  es: ["{ad} se cayó del sueño.", "¡No pasa nada, {ad}! Probemos otra vez.", "Respira hondo. 💡 Una pista ayuda; terminarás el sueño.", "¡Bienvenido de nuevo! {ad} te esperaba."],
  pt: ["{ad} caiu do sonho.", "Tudo bem, {ad}! Vamos tentar de novo.", "Respire fundo. 💡 Uma dica ajuda; você termina o sonho.", "Bem-vindo de volta! {ad} estava te esperando."],
  nl: ["{ad} viel uit de droom.", "Geeft niks, {ad}! We proberen het nog eens.", "Haal diep adem. 💡 Een hint helpt; je maakt de droom af.", "Welkom terug! {ad} wachtte op je."],
  pl: ["{ad} wypadł ze snu.", "Nic się nie stało, {ad}! Spróbujmy jeszcze raz.", "Weź głęboki oddech. 💡 Podpowiedź pomaga, ukończysz ten sen.", "Witaj z powrotem! {ad} na ciebie czekał."],
  ru: ["{ad} выпал из сна.", "Ничего, {ad}! Попробуем ещё раз.", "Сделай вдох. 💡 Подсказка поможет, ты закончишь этот сон.", "С возвращением! {ad} тебя ждал."],
  zh: ["{ad}从梦里掉出来了。", "没关系，{ad}！我们再试一次。", "深呼吸一下。💡 提示会帮到你，你一定能完成这个梦。", "欢迎回来！{ad}一直在等你。"],
  ja: ["{ad}は夢から落ちちゃった。", "だいじょうぶ、{ad}！もう一度やってみよう。", "深呼吸しよう。💡 ヒントが助けてくれるよ。夢はきっとクリアできる。", "おかえりなさい！{ad}が待っていたよ。"],
  ko: ["{ad}(이)가 꿈에서 떨어졌어요.", "괜찮아, {ad}! 다시 해 보자.", "숨을 크게 쉬어 봐. 💡 힌트가 도와줄 거야. 꿈을 꼭 끝낼 수 있어.", "다시 왔구나! {ad}(이)가 기다리고 있었어."],
  ar: ["سقط {ad} من الحلم.", "لا بأس يا {ad}! لنجرّب مرة أخرى.", "خذ نفسًا عميقًا. 💡 التلميح يساعدك وستُنهي الحلم.", "أهلًا بعودتك! كان {ad} ينتظرك."],
  hi: ["{ad} सपने से गिर गया।", "कोई बात नहीं, {ad}! चलो फिर से कोशिश करें।", "एक गहरी साँस लो। 💡 संकेत मदद करेगा, तुम सपना पूरा कर लोगे।", "फिर से स्वागत है! {ad} तुम्हारा इंतज़ार कर रहा था।"],
  id: ["{ad} jatuh dari mimpi.", "Tidak apa-apa, {ad}! Ayo coba lagi.", "Tarik napas dulu. 💡 Petunjuk akan membantu, kamu pasti menyelesaikan mimpinya.", "Selamat datang kembali! {ad} menunggumu."],
};
Object.entries(KAR_METIN).forEach(([kod, l]) => {
  DILLER[kod] = DILLER[kod] || {};
  if (l.length !== KAR_ANAHTAR.length) console.warn("karakter.js: " + kod + " eksik/fazla metin", l.length);
  KAR_ANAHTAR.forEach((a, i) => { if (l[i] != null) DILLER[kod][a] = l[i]; });
});
