"use strict";
// Simit Sarayı · Çekicilik metinleri (aşama 4: karakterler ve arayüz cilası) · 16 dil.
// dil/cekim3.js'ten sonra yüklenir. Sıra: [özet ★★★, özet ★★, özet ★ ya da hiç, Kaptan kural kartında, Kaptan yeni kural kartında]
//   → ak.ozet3 · ak.ozet2 · ak.ozet1 (mesai özetinde simitçinin sözü) · ak.kural · ak.yeniKural (Kaptan'ın balonu).
// Kaptan dişidir (Kerem'in hikâyesindeki anne martı); sözler "sen" diliyle, kısa ve cesaretlendirici. Fransızcada "!" ve ":" öncesi bölünmez boşluk.

const CK4_METIN = {
  tr: ["Harika bir gün!", "Güzel iş!", "Yarın daha iyi olacak!", "Aynı iki ürünü yan yana getir, birleşsinler!", "Yeni bir kural var. Birlikte bakalım!"],
  en: ["What a great day!", "Nice work!", "Tomorrow will be even better!", "Bring two of the same side by side and they merge!", "There's a new rule. Let's look together!"],
  de: ["Was für ein toller Tag!", "Gut gemacht!", "Morgen wird es noch besser!", "Bring zwei gleiche nebeneinander, dann verschmelzen sie!", "Es gibt eine neue Regel. Schauen wir zusammen!"],
  fr: ["Quelle super journée !", "Beau travail !", "Demain, ce sera encore mieux !", "Mets deux produits pareils côte à côte : ils fusionnent !", "Il y a une nouvelle règle. Regardons ensemble !"],
  it: ["Che bella giornata!", "Bel lavoro!", "Domani andrà ancora meglio!", "Metti vicini due prodotti uguali e si uniranno!", "C'è una nuova regola. Guardiamola insieme!"],
  es: ["¡Qué gran día!", "¡Buen trabajo!", "¡Mañana irá aún mejor!", "¡Junta dos productos iguales y se unirán!", "Hay una regla nueva. ¡Veámosla juntos!"],
  pt: ["Que dia ótimo!", "Bom trabalho!", "Amanhã vai ser ainda melhor!", "Coloque dois iguais lado a lado e eles se juntam!", "Há uma regra nova. Vamos ver juntos!"],
  nl: ["Wat een geweldige dag!", "Goed gedaan!", "Morgen wordt het nog beter!", "Zet twee dezelfde naast elkaar, dan smelten ze samen!", "Er is een nieuwe regel. Laten we samen kijken!"],
  pl: ["Co za wspaniały dzień!", "Dobra robota!", "Jutro będzie jeszcze lepiej!", "Postaw dwa takie same obok siebie, a się połączą!", "Jest nowa zasada. Zobaczmy razem!"],
  ru: ["Отличный день!", "Хорошая работа!", "Завтра будет ещё лучше!", "Поставь два одинаковых рядом, и они соединятся!", "Есть новое правило. Давай посмотрим вместе!"],
  zh: ["多棒的一天！", "干得好！", "明天会更好！", "把两个一样的放在一起，它们就会合成！", "有一条新规则。我们一起看看吧！"],
  ja: ["すてきな一日だったね！", "よくできました！", "あしたはもっとうまくいくよ！", "同じものを二つとなりに並べると、合体するよ！", "新しいルールがあるよ。いっしょに見てみよう！"],
  ko: ["정말 멋진 하루야!", "잘했어!", "내일은 더 잘될 거야!", "같은 것 두 개를 나란히 놓으면 합쳐져!", "새 규칙이 있어. 같이 볼까?"],
  ar: ["يا له من يوم رائع!", "عمل جميل!", "غدًا سيكون أفضل!", "ضع قطعتين متشابهتين متجاورتين فتندمجان!", "هناك قاعدة جديدة. لنرَها معًا!"],
  hi: ["क्या शानदार दिन था!", "बहुत बढ़िया!", "कल और भी अच्छा होगा!", "दो एक जैसी चीज़ें पास-पास लाओ, वे जुड़ जाएँगी!", "एक नया नियम है। चलो साथ में देखें!"],
  id: ["Hari yang hebat!", "Kerja bagus!", "Besok pasti lebih baik!", "Dekatkan dua yang sama, nanti mereka bergabung!", "Ada aturan baru. Ayo kita lihat bersama!"],
};
Object.entries(CK4_METIN).forEach(([kod, a]) => { const L = DILLER[kod] = DILLER[kod] || {}; ["ak.ozet3", "ak.ozet2", "ak.ozet1", "ak.kural", "ak.yeniKural"].forEach((k, i) => { L[k] = a[i]; }); });
