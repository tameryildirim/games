"use strict";
// Uykucu · 🐾 dokuz can (oyun boyu, günler ve oturumlar arasında kalıcı; en fazla 9)
// Rüya dağılırsa (süre biter, kedi düşer, balık kaçar) bir can harcayıp KALDIĞIN YERDEN sürdürebilirsin.
// Can yoksa rüya yine denenir ama baştan başlar — oyuncu hiçbir zaman kilitlenmez.
// Kazanç: üst üste 3 rüyayı düşmeden bitir → +1 · kusursuz gün (bugünün 5 rüyası da ilk denemede) → +2.
// Mantık game.js'te (kaldiginYerden, sonucGoster); burada sabitler, gösterge ve 16 dilde metinler var.

const CAN_BASLANGIC = 5, CAN_UST = 9;

function canGoster(anim) {
  const e = document.getElementById("can"); if (!e || typeof kayit === "undefined") return;
  // örnek oynanışta gerçek kayıt değil, örnek sayaç gösterilir (kayda dokunulmaz)
  const n = (typeof demo !== "undefined" && demo && demo.can != null) ? demo.can : kayit.can;
  e.textContent = "🐾 " + n;
  e.title = t("can.ad"); e.setAttribute("aria-label", t("can.ad") + ": " + n);
  e.classList.toggle("az", n === 0);
  if (anim) { e.classList.remove("artti", "azaldi"); void e.offsetWidth; e.classList.add(anim); }
}
function canEkle(n) {
  const once = kayit.can;
  kayit.can = Math.min(CAN_UST, kayit.can + n);
  canGoster("artti");
  return kayit.can - once;
}

// [gösterge, harcandı, can yok, seri ödülü, kusursuz gün, tanıtım, kaldığın yerden düğmesi, soru, dolu]
const CAN_METIN = {
  tr: ["Dokuz can", "🐾 Bir can harcandı · kalan {n}", "Canın kalmadı · rüya baştan başlar", "Üç rüya üst üste, hiç dağılmadan! +1 can 🐾", "Kusursuz gün! +2 can 🐾",
    "🐾 Kediler dokuz canlıdır: rüya dağılırsa bir can harcayıp kaldığın yerden sürdürürsün · {n} canın var", "🐾 Kaldığın yerden · 1 can", "{n} canın var. Kaldığın yerden sürdürmek ister misin?", "Canların dolu (9)"],
  en: ["Nine lives", "🐾 One life used · {n} left", "No lives left · the dream starts over", "Three dreams in a row, none fell apart! +1 life 🐾", "Perfect day! +2 lives 🐾",
    "🐾 Cats have nine lives: if a dream falls apart, spend one to carry on where you left off · you have {n}", "🐾 Carry on · 1 life", "You have {n} lives. Carry on where you left off?", "Lives are full (9)"],
  de: ["Katzenleben", "🐾 Ein Leben verbraucht · noch {n}", "Keine Leben mehr · der Traum beginnt von vorn", "Drei Träume am Stück, keiner zerfallen! +1 Leben 🐾", "Perfekter Tag! +2 Leben 🐾",
    "🐾 Katzen haben sieben Leben – hier sogar neun: Zerfällt ein Traum, machst du mit einem Leben dort weiter, wo du warst · du hast {n}", "🐾 Weitermachen · 1 Leben", "Du hast {n} Leben. Dort weitermachen, wo du warst?", "Leben sind voll (9)"],
  fr: ["Neuf vies", "🐾 Une vie utilisée · reste {n}", "Plus de vies · le rêve recommence", "Trois rêves d'affilée sans qu'aucun se dissipe ! +1 vie 🐾", "Journée parfaite ! +2 vies 🐾",
    "🐾 Les chats ont neuf vies : si un rêve s'effondre, une vie te permet de reprendre là où tu étais · tu en as {n}", "🐾 Reprendre · 1 vie", "Tu as {n} vies. Reprendre là où tu étais ?", "Vies au maximum (9)"],
  it: ["Vite di gatto", "🐾 Una vita usata · ne restano {n}", "Niente più vite · il sogno ricomincia", "Tre sogni di fila senza che nessuno svanisca! +1 vita 🐾", "Giornata perfetta! +2 vite 🐾",
    "🐾 I gatti hanno sette vite, qui nove: se un sogno svanisce, con una vita riprendi da dove eri · ne hai {n}", "🐾 Riprendi · 1 vita", "Hai {n} vite. Riprendere da dove eri?", "Vite al massimo (9)"],
  es: ["Vidas de gato", "🐾 Una vida usada · quedan {n}", "Sin vidas · el sueño empieza de nuevo", "¡Tres sueños seguidos sin que ninguno se deshaga! +1 vida 🐾", "¡Día perfecto! +2 vidas 🐾",
    "🐾 Los gatos tienen siete vidas (aquí nueve): si un sueño se deshace, gasta una y sigue donde ibas · tienes {n}", "🐾 Seguir · 1 vida", "Tienes {n} vidas. ¿Seguir donde ibas?", "Vidas al máximo (9)"],
  pt: ["Vidas de gato", "🐾 Uma vida gasta · restam {n}", "Sem vidas · o sonho recomeça", "Três sonhos seguidos sem nenhum se desfazer! +1 vida 🐾", "Dia perfeito! +2 vidas 🐾",
    "🐾 Os gatos têm sete vidas (aqui nove): se um sonho se desfaz, gasta uma e continua onde estavas · tens {n}", "🐾 Continuar · 1 vida", "Tens {n} vidas. Continuar onde estavas?", "Vidas no máximo (9)"],
  nl: ["Negen levens", "🐾 Eén leven gebruikt · nog {n}", "Geen levens meer · de droom begint opnieuw", "Drie dromen op rij, geen enkele viel uiteen! +1 leven 🐾", "Perfecte dag! +2 levens 🐾",
    "🐾 Katten hebben negen levens: valt een droom uiteen, dan ga je met één leven verder waar je was · je hebt er {n}", "🐾 Verder · 1 leven", "Je hebt {n} levens. Verdergaan waar je was?", "Levens zijn vol (9)"],
  pl: ["Dziewięć żyć", "🐾 Zużyto jedno życie · zostało {n}", "Brak żyć · sen zaczyna się od nowa", "Trzy sny z rzędu i żaden się nie rozpadł! +1 życie 🐾", "Idealny dzień! +2 życia 🐾",
    "🐾 Koty mają dziewięć żyć: gdy sen się rozpadnie, za jedno życie grasz dalej od miejsca, w którym byłeś · masz {n}", "🐾 Graj dalej · 1 życie", "Masz {n} żyć. Grać dalej od tego miejsca?", "Życia pełne (9)"],
  ru: ["Девять жизней", "🐾 Жизнь потрачена · осталось {n}", "Жизней нет · сон начнётся заново", "Три сна подряд — ни один не рассыпался! +1 жизнь 🐾", "Идеальный день! +2 жизни 🐾",
    "🐾 У кошки девять жизней: если сон рассыпался, потрать одну и продолжай с того же места · у тебя {n}", "🐾 Продолжить · 1 жизнь", "У тебя {n} жизней. Продолжить с того же места?", "Жизней максимум (9)"],
  zh: ["九条命", "🐾 用掉一条命 · 剩余 {n}", "没有命了 · 梦从头开始", "连续三个梦都没散！+1 条命 🐾", "完美的一天！+2 条命 🐾",
    "🐾 猫有九条命：梦散了，就用一条命从原处继续 · 你有 {n} 条", "🐾 原处继续 · 1 条命", "你有 {n} 条命。要从原处继续吗？", "命已满（9）"],
  ja: ["九つの命", "🐾 命をひとつ使った · 残り{n}", "命がない · 夢は最初から", "3つの夢を続けて、ひとつもくずさずクリア！+1 🐾", "パーフェクトな一日！+2 🐾",
    "🐾 猫には九つの命がある：夢がくずれたら、命をひとつ使って続きから · いまは{n}", "🐾 続きから · 命1つ", "命は{n}つ。続きから再開する？", "命はいっぱい（9）"],
  ko: ["아홉 목숨", "🐾 목숨 하나 사용 · 남은 {n}", "목숨이 없어요 · 꿈이 처음부터 시작돼요", "꿈 세 개 연속, 하나도 안 흩어졌어요! +1 목숨 🐾", "완벽한 하루! +2 목숨 🐾",
    "🐾 고양이는 목숨이 아홉 개: 꿈이 흩어지면 하나를 써서 하던 곳부터 이어 가요 · {n}개 있어요", "🐾 이어 하기 · 목숨 1", "목숨이 {n}개 있어요. 하던 곳부터 이어 할까요?", "목숨이 가득해요 (9)"],
  ar: ["أرواح القط", "🐾 استُخدمت روح · المتبقي {n}", "لا أرواح · يبدأ الحلم من جديد", "ثلاثة أحلام متتالية لم يتبدد أيٌّ منها! +1 روح 🐾", "يوم مثالي! +2 روح 🐾",
    "🐾 للقط سبع أرواح، وهنا تسع: إن تبدد الحلم، أنفق روحًا وتابع من حيث توقفت · لديك {n}", "🐾 تابع · روح واحدة", "لديك {n} أرواح. أتتابع من حيث توقفت؟", "الأرواح ممتلئة (9)"],
  hi: ["नौ जानें", "🐾 एक जान गई · बची {n}", "जानें खत्म · सपना फिर से शुरू", "लगातार तीन सपने, एक भी नहीं बिखरा! +1 जान 🐾", "बेदाग दिन! +2 जानें 🐾",
    "🐾 बिल्लियों की नौ जानें होती हैं: सपना बिखरे तो एक जान देकर वहीं से आगे खेलें · आपके पास {n}", "🐾 वहीं से आगे · 1 जान", "आपके पास {n} जानें हैं। वहीं से आगे खेलें?", "जानें पूरी हैं (9)"],
  id: ["Sembilan nyawa", "🐾 Satu nyawa terpakai · sisa {n}", "Nyawa habis · mimpi mulai dari awal", "Tiga mimpi beruntun tanpa ada yang buyar! +1 nyawa 🐾", "Hari sempurna! +2 nyawa 🐾",
    "🐾 Kucing punya sembilan nyawa: jika mimpi buyar, pakai satu untuk lanjut dari tempat tadi · kamu punya {n}", "🐾 Lanjutkan · 1 nyawa", "Kamu punya {n} nyawa. Lanjut dari tempat tadi?", "Nyawa penuh (9)"],
};
const CAN_ANAHTAR = ["can.ad", "can.harca", "can.yok", "can.seri", "can.kusursuz", "can.tanit", "can.devam", "can.soru", "can.dolu"];
Object.entries(CAN_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; CAN_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
