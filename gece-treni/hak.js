"use strict";
// Gece Treni · hatalı oturtma hakkı metinleri (16 dil). Mantık game.js'te (hak* işlevleri).
// [gösterge etiketi, yanlış koltuk, hak bitti, seri ödülü, kusursuz sefer, tanıtım]
const HAK_METIN = {
  tr: ["Hatalı oturtma hakkı", "Yanlış koltuk! Kalan hak: {n}", "Hakkın bitti · vagon boşaltıldı", "Harika seri! +1 hak 🎫", "Kusursuz sefer! +2 hak 🎫", "🎫 Hatalı oturtma hakkın: {n} · hatasız oturttukça artar"],
  en: ["Mistakes allowed", "Wrong seat! Chances left: {n}", "Out of chances · car emptied", "Great streak! +1 chance 🎫", "Flawless trip! +2 chances 🎫", "🎫 You can make {n} mistakes · seat correctly to earn more"],
  de: ["Erlaubte Fehler", "Falscher Platz! Übrig: {n}", "Keine Chancen mehr · Wagen geleert", "Tolle Serie! +1 Chance 🎫", "Fehlerfreie Fahrt! +2 Chancen 🎫", "🎫 {n} Fehler erlaubt · richtig setzen bringt mehr"],
  fr: ["Erreurs permises", "Mauvaise place ! Il reste : {n}", "Plus de chances · wagon vidé", "Belle série ! +1 chance 🎫", "Trajet parfait ! +2 chances 🎫", "🎫 {n} erreurs permises · bien placer en rapporte"],
  it: ["Errori concessi", "Posto sbagliato! Restano: {n}", "Niente più possibilità · carrozza svuotata", "Gran serie! +1 possibilità 🎫", "Viaggio perfetto! +2 possibilità 🎫", "🎫 Hai {n} errori · sistema bene per guadagnarne"],
  es: ["Errores permitidos", "¡Asiento equivocado! Quedan: {n}", "Sin oportunidades · vagón vaciado", "¡Gran racha! +1 oportunidad 🎫", "¡Viaje perfecto! +2 oportunidades 🎫", "🎫 Tienes {n} errores · acierta para ganar más"],
  pt: ["Erros permitidos", "Lugar errado! Restam: {n}", "Sem chances · carruagem esvaziada", "Ótima série! +1 chance 🎫", "Viagem perfeita! +2 chances 🎫", "🎫 Tens {n} erros · acerta para ganhar mais"],
  nl: ["Toegestane fouten", "Verkeerde plek! Over: {n}", "Geen kansen meer · rijtuig geleegd", "Mooie reeks! +1 kans 🎫", "Foutloze rit! +2 kansen 🎫", "🎫 {n} fouten toegestaan · goed plaatsen levert meer op"],
  pl: ["Dozwolone błędy", "Złe miejsce! Zostało: {n}", "Koniec szans · wagon opróżniony", "Świetna seria! +1 szansa 🎫", "Bezbłędna podróż! +2 szanse 🎫", "🎫 Możesz pomylić się {n} razy · bezbłędnie zdobędziesz więcej"],
  ru: ["Допустимые ошибки", "Не то место! Осталось: {n}", "Попытки кончились · вагон освобождён", "Отличная серия! +1 попытка 🎫", "Поездка без ошибок! +2 попытки 🎫", "🎫 Можно ошибиться {n} раза · без ошибок — больше"],
  zh: ["可犯错次数", "坐错了！剩余：{n}", "次数用完 · 车厢已清空", "连对！+1 次 🎫", "完美行程！+2 次 🎫", "🎫 可犯错 {n} 次 · 安排正确可获得更多"],
  ja: ["ミスできる回数", "席がちがう！残り：{n}", "回数切れ · 車両をリセット", "連続正解！+1回 🎫", "ノーミス運行！+2回 🎫", "🎫 ミスできるのは{n}回 · 正しく座らせると増える"],
  ko: ["실수 가능 횟수", "자리가 틀렸어요! 남은 횟수: {n}", "횟수 소진 · 객차를 비웠어요", "연속 성공! +1회 🎫", "완벽한 운행! +2회 🎫", "🎫 실수 가능 {n}회 · 정확히 앉히면 늘어나요"],
  ar: ["الأخطاء المسموحة", "مقعد خاطئ! المتبقي: {n}", "نفدت الفرص · أُفرغت العربة", "سلسلة رائعة! +1 فرصة 🎫", "رحلة بلا أخطاء! +2 فرصة 🎫", "🎫 يُسمح لك بـ {n} أخطاء · الإجلاس الصحيح يزيدها"],
  hi: ["गलतियों की छूट", "गलत सीट! बची: {n}", "मौके खत्म · डिब्बा खाली", "बढ़िया सिलसिला! +1 मौका 🎫", "बेदाग सफ़र! +2 मौके 🎫", "🎫 {n} गलतियों की छूट · सही बिठाने पर बढ़ती है"],
  id: ["Kesalahan diizinkan", "Kursi salah! Sisa: {n}", "Kesempatan habis · gerbong dikosongkan", "Beruntun! +1 kesempatan 🎫", "Perjalanan sempurna! +2 kesempatan 🎫", "🎫 Boleh salah {n} kali · dudukkan dengan benar untuk menambah"],
};
const HAK_ANAHTAR = ["hak.ad", "b.hata", "b.hakBitti", "b.seri", "b.kusursuz", "b.hakTanit"];
Object.entries(HAK_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; HAK_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
