/* Zihin Bahçesi · ortak günlük seri ve rozetler (16 dil)
 * Tüm oyunlar aynı alan adında olduğu için tek bir localStorage kaydı paylaşılır.
 * Sunucu yok, hesap yok, veri bu cihazdan çıkmaz.
 * Bir gün, o gün oyunlarda toplam HEDEF saniye ETKİN oynanınca "tamam" sayılır
 * (sayfa görünür ve son 45 sn içinde dokunma/tuş var).
 * Seri: ardışık tamam günler. Her 7. günde 1 "dinlenme hakkı" kazanılır (en çok 1);
 * tek günlük boşlukta otomatik harcanır.
 * DİL: oyunun '<klasör>-dil' anahtarı (yoksa '<klasör>-v1' kaydındaki dil) → 'zihin-bahcesi-dil' (seri sayfasında seçilen)
 *      → 'zihin-bahcesi-son-dil' (son oynanan oyunun dili) → herhangi bir oyunun '-dil' anahtarı → tarayıcı dili → en. */
(function () {
  "use strict";
  var KEY = "zihin-bahcesi-seri-v1", HEDEF = 60, ESIK = 45000;
  var DIL_ANAHTAR = "zihin-bahcesi-dil", SON_DIL_ANAHTAR = "zihin-bahcesi-son-dil";
  var DILLER = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  var DIL_ADI = { tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands", pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia" };
  var SAGDAN_SOLA = { ar: true };
  // Sözlük: her dilde aynı sırada 46 metin. Yer tutucular her dilde aynı kalır ({n} {a} {b} {s} {d} {ad} {t} {oyun}).
  // Çoğul/yalın hâl sorunu olan dillerde (ru, pl, ar) sayı cümlenin sonuna iki nokta ile konur.
  var ANAHTAR = ["baslik", "gun", "enUzun", "dinVar", "dinYok", "bugun", "tamamB", "tamamA", "devamA", "oneri", "oyunB", "rozetB", "hic", "geri", "not", "sifirla", "onay", "acildi", "tSeri", "tRozet", "menu", "sn", "dk", "sa", "dilEtiket",
    "rIlk", "rSeri", "rOyun3", "rOyun5", "rOyun10", "rOyun15", "rSure", "rSadik", "rMaraton", "rGece", "rErken", "rNefes",
    "aIlk", "aSeri", "aOyun", "aSure", "aSadik", "aMaraton", "aGece", "aErken", "aNefes"];
  var D = {
    tr: ["Seri ve Rozetler", "günlük seri", "En uzun seri: {n}", "🌿 Dinlenme hakkın var: bir gün kaçırırsan seri bozulmaz", "🌿 Her 7. günde bir dinlenme hakkı kazanırsın", "Bugün", "Bugünkü hedef tamam ✓", "Yarın da gel, serin devam etsin.", "Hedef: bugün toplam {s} saniye oyna. Süre, yalnızca oynarken sayılır.", "Bugün şunu dene: {oyun}", "Oyunların", "Rozetler {a}/{b}", "henüz oynamadın", "← Oyunlar", "Veriler yalnızca bu cihazda, tarayıcında saklanır. Hesap ve sunucu yoktur; tarayıcı verisini silersen sıfırlanır.", "Her şeyi sıfırla", "Seri ve rozetler silinecek. Emin misin?", "Açıldı: {d}", "🔥 {n} günlük seri! Bugünkü hedef tamam.", "🏅 Yeni rozet: {ad}", "Günlük seri ve rozetler", "{n} sn", "{n} dk", "{n} sa", "Dil",
      "İlk Adım", "{n} Gün Seri", "Meraklı", "Gezgin", "Kaşif", "Koleksiyoncu", "{t} Toplam", "Bir Oyuna Sadık", "Maraton", "Gece Kuşu", "Erken Kalkan", "Nefes Aldım",
      "Toplam 1 dakika oyna.", "Üst üste {n} gün hedefi tamamla.", "{n} farklı oyunu en az 30 sn oyna.", "Toplam {t} etkin oyna.", "Tek bir oyunda 30 dakika geçir.", "Tek günde 30 dakika oyna.", "Gece 23:00 ile 04:00 arasında 1 dakika oyna.", "Sabah 05:00 ile 08:00 arasında 1 dakika oyna.", "Dinlenme hakkını kullanarak seriyi koru."],
    en: ["Streak & Badges", "day streak", "Longest streak: {n}", "🌿 You have a rest day: miss one day and your streak survives", "🌿 You earn a rest day every 7th day", "Today", "Today's goal done ✓", "Come back tomorrow to keep it going.", "Goal: play {s} seconds in total today. Only active play counts.", "Try today: {oyun}", "Your games", "Badges {a}/{b}", "not played yet", "← Games", "Data stays on this device, in your browser. There is no account and no server; clearing browser data resets it.", "Reset everything", "Streak and badges will be deleted. Are you sure?", "Unlocked: {d}", "🔥 {n}-day streak! Today's goal is done.", "🏅 New badge: {ad}", "Daily streak and badges", "{n} s", "{n} min", "{n} h", "Language",
      "First Step", "{n}-Day Streak", "Curious", "Wanderer", "Explorer", "Collector", "{t} Total", "Loyal", "Marathon", "Night Owl", "Early Bird", "Breather",
      "Play for 1 minute in total.", "Complete the daily goal {n} days in a row.", "Play {n} different games for at least 30 s each.", "Play {t} in total.", "Spend 30 minutes in a single game.", "Play 30 minutes in a single day.", "Play 1 minute between 11 pm and 4 am.", "Play 1 minute between 5 am and 8 am.", "Keep your streak using a rest day."],
    de: ["Serie & Abzeichen", "Tage in Folge", "Längste Serie: {n}", "🌿 Du hast einen Ruhetag: Verpasst du einen Tag, bleibt deine Serie erhalten", "🌿 Alle 7 Tage verdienst du einen Ruhetag", "Heute", "Tagesziel erreicht ✓", "Komm morgen wieder, damit deine Serie weitergeht.", "Ziel: Spiele heute insgesamt {s} Sekunden. Nur aktives Spielen zählt.", "Probier heute: {oyun}", "Deine Spiele", "Abzeichen {a}/{b}", "noch nicht gespielt", "← Spiele", "Die Daten bleiben auf diesem Gerät in deinem Browser. Es gibt kein Konto und keinen Server; wenn du die Browserdaten löschst, wird alles zurückgesetzt.", "Alles zurücksetzen", "Serie und Abzeichen werden gelöscht. Bist du sicher?", "Freigeschaltet: {d}", "🔥 {n} Tage in Folge! Das Tagesziel ist erreicht.", "🏅 Neues Abzeichen: {ad}", "Tägliche Serie und Abzeichen", "{n} Sek.", "{n} Min.", "{n} Std.", "Sprache",
      "Erster Schritt", "{n}-Tage-Serie", "Neugierig", "Wanderer", "Entdecker", "Sammler", "{t} insgesamt", "Treu", "Marathon", "Nachteule", "Frühaufsteher", "Durchatmen",
      "Spiele insgesamt 1 Minute.", "Erreiche das Tagesziel {n} Tage in Folge.", "Spiele {n} verschiedene Spiele, jedes mindestens 30 Sek.", "Spiele insgesamt {t}.", "Verbringe 30 Minuten in einem einzigen Spiel.", "Spiele an einem einzigen Tag 30 Minuten.", "Spiele 1 Minute zwischen 23 und 4 Uhr.", "Spiele 1 Minute zwischen 5 und 8 Uhr.", "Behalte deine Serie mit einem Ruhetag."],
    fr: ["Série et badges", "jours de suite", "Plus longue série : {n}", "🌿 Tu as un jour de repos : si tu en manques un, ta série est sauvée", "🌿 Tu gagnes un jour de repos tous les 7 jours", "Aujourd'hui", "Objectif du jour atteint ✓", "Reviens demain pour continuer ta série.", "Objectif : joue {s} secondes au total aujourd'hui. Seul le jeu actif compte.", "À essayer aujourd'hui : {oyun}", "Tes jeux", "Badges {a}/{b}", "pas encore joué", "← Jeux", "Les données restent sur cet appareil, dans ton navigateur. Il n'y a ni compte ni serveur ; effacer les données du navigateur remet tout à zéro.", "Tout réinitialiser", "La série et les badges seront supprimés. Tu es sûr ?", "Débloqué : {d}", "🔥 Série : {n} jours ! L'objectif du jour est atteint.", "🏅 Nouveau badge : {ad}", "Série quotidienne et badges", "{n} s", "{n} min", "{n} h", "Langue",
      "Premier pas", "Série de {n} jours", "Curieux", "Voyageur", "Explorateur", "Collectionneur", "{t} au total", "Fidèle", "Marathon", "Oiseau de nuit", "Lève-tôt", "Pause bienvenue",
      "Joue 1 minute au total.", "Atteins l'objectif du jour {n} jours de suite.", "Joue à {n} jeux différents, au moins 30 s chacun.", "Joue {t} au total.", "Passe 30 minutes dans un seul jeu.", "Joue 30 minutes en une seule journée.", "Joue 1 minute entre 23 h et 4 h.", "Joue 1 minute entre 5 h et 8 h.", "Garde ta série grâce à un jour de repos."],
    it: ["Serie e badge", "giorni di fila", "Serie più lunga: {n}", "🌿 Hai un giorno di riposo: se ne salti uno, la serie resta", "🌿 Ogni 7 giorni guadagni un giorno di riposo", "Oggi", "Obiettivo di oggi raggiunto ✓", "Torna domani per continuare la serie.", "Obiettivo: gioca {s} secondi in totale oggi. Conta solo il gioco attivo.", "Prova oggi: {oyun}", "I tuoi giochi", "Badge {a}/{b}", "non ancora giocato", "← Giochi", "I dati restano su questo dispositivo, nel tuo browser. Non ci sono account né server; cancellando i dati del browser tutto si azzera.", "Azzera tutto", "Serie e badge verranno eliminati. Sei sicuro?", "Sbloccato: {d}", "🔥 Serie: {n} giorni! L'obiettivo di oggi è raggiunto.", "🏅 Nuovo badge: {ad}", "Serie giornaliera e badge", "{n} s", "{n} min", "{n} h", "Lingua",
      "Primo passo", "Serie di {n} giorni", "Curioso", "Viandante", "Esploratore", "Collezionista", "{t} in totale", "Fedele", "Maratona", "Nottambulo", "Mattiniero", "Una pausa",
      "Gioca 1 minuto in totale.", "Raggiungi l'obiettivo giornaliero per {n} giorni di fila.", "Gioca a {n} giochi diversi per almeno 30 s ciascuno.", "Gioca {t} in totale.", "Passa 30 minuti in un solo gioco.", "Gioca 30 minuti in un solo giorno.", "Gioca 1 minuto tra le 23 e le 4.", "Gioca 1 minuto tra le 5 e le 8.", "Mantieni la serie usando un giorno di riposo."],
    es: ["Racha e insignias", "días seguidos", "Racha más larga: {n}", "🌿 Tienes un día de descanso: si fallas un día, tu racha se salva", "🌿 Ganas un día de descanso cada 7 días", "Hoy", "Objetivo de hoy cumplido ✓", "Vuelve mañana para mantener tu racha.", "Objetivo: juega {s} segundos en total hoy. Solo cuenta el juego activo.", "Prueba hoy: {oyun}", "Tus juegos", "Insignias {a}/{b}", "aún sin jugar", "← Juegos", "Los datos se quedan en este dispositivo, en tu navegador. No hay cuenta ni servidor; si borras los datos del navegador, todo se reinicia.", "Reiniciar todo", "Se borrarán la racha y las insignias. ¿Seguro?", "Desbloqueada: {d}", "🔥 ¡Racha de {n} días! Objetivo de hoy cumplido.", "🏅 Nueva insignia: {ad}", "Racha diaria e insignias", "{n} s", "{n} min", "{n} h", "Idioma",
      "Primer paso", "Racha de {n} días", "Curioso", "Trotamundos", "Explorador", "Coleccionista", "{t} en total", "Fiel", "Maratón", "Noctámbulo", "Madrugador", "Un respiro",
      "Juega 1 minuto en total.", "Cumple el objetivo diario {n} días seguidos.", "Juega a {n} juegos distintos, al menos 30 s cada uno.", "Juega {t} en total.", "Pasa 30 minutos en un solo juego.", "Juega 30 minutos en un solo día.", "Juega 1 minuto entre las 23:00 y las 4:00.", "Juega 1 minuto entre las 5:00 y las 8:00.", "Mantén tu racha usando un día de descanso."],
    pt: ["Sequência e medalhas", "dias seguidos", "Maior sequência: {n}", "🌿 Você tem um dia de descanso: se perder um dia, sua sequência continua", "🌿 A cada 7 dias você ganha um dia de descanso", "Hoje", "Meta de hoje concluída ✓", "Volte amanhã para manter a sequência.", "Meta: jogue {s} segundos no total hoje. Só conta o jogo ativo.", "Experimente hoje: {oyun}", "Seus jogos", "Medalhas {a}/{b}", "ainda não jogou", "← Jogos", "Os dados ficam neste dispositivo, no seu navegador. Não há conta nem servidor; limpar os dados do navegador reinicia tudo.", "Reiniciar tudo", "A sequência e as medalhas serão apagadas. Tem certeza?", "Desbloqueada: {d}", "🔥 Sequência de {n} dias! A meta de hoje foi concluída.", "🏅 Nova medalha: {ad}", "Sequência diária e medalhas", "{n} s", "{n} min", "{n} h", "Idioma",
      "Primeiro passo", "Sequência de {n} dias", "Curioso", "Andarilho", "Explorador", "Colecionador", "{t} no total", "Fiel", "Maratona", "Coruja", "Madrugador", "Respiro",
      "Jogue 1 minuto no total.", "Cumpra a meta diária por {n} dias seguidos.", "Jogue {n} jogos diferentes, pelo menos 30 s cada.", "Jogue {t} no total.", "Passe 30 minutos em um único jogo.", "Jogue 30 minutos em um único dia.", "Jogue 1 minuto entre 23h e 4h.", "Jogue 1 minuto entre 5h e 8h.", "Mantenha a sequência usando um dia de descanso."],
    nl: ["Reeks & badges", "dagen op rij", "Langste reeks: {n}", "🌿 Je hebt een rustdag: mis je een dag, dan blijft je reeks bestaan", "🌿 Elke 7 dagen verdien je een rustdag", "Vandaag", "Dagdoel behaald ✓", "Kom morgen terug om je reeks voort te zetten.", "Doel: speel vandaag in totaal {s} seconden. Alleen actief spelen telt.", "Probeer vandaag: {oyun}", "Jouw spellen", "Badges {a}/{b}", "nog niet gespeeld", "← Spellen", "De gegevens blijven op dit apparaat, in je browser. Er is geen account en geen server; als je browsergegevens wist, wordt alles gereset.", "Alles resetten", "Reeks en badges worden verwijderd. Weet je het zeker?", "Ontgrendeld: {d}", "🔥 Reeks: {n} dagen! Het dagdoel is behaald.", "🏅 Nieuwe badge: {ad}", "Dagelijkse reeks en badges", "{n} s", "{n} min", "{n} u", "Taal",
      "Eerste stap", "Reeks van {n} dagen", "Nieuwsgierig", "Zwerver", "Ontdekker", "Verzamelaar", "{t} in totaal", "Trouw", "Marathon", "Nachtbraker", "Vroege vogel", "Even bijkomen",
      "Speel in totaal 1 minuut.", "Haal het dagdoel {n} dagen op rij.", "Speel {n} verschillende spellen, elk minstens 30 s.", "Speel in totaal {t}.", "Speel 30 minuten in één spel.", "Speel 30 minuten op één dag.", "Speel 1 minuut tussen 23:00 en 4:00 uur.", "Speel 1 minuut tussen 5:00 en 8:00 uur.", "Behoud je reeks met een rustdag."],
    pl: ["Seria i odznaki", "dni z rzędu", "Najdłuższa seria: {n}", "🌿 Masz dzień odpoczynku: jeśli opuścisz jeden dzień, seria przetrwa", "🌿 Co 7 dni zdobywasz dzień odpoczynku", "Dziś", "Cel na dziś osiągnięty ✓", "Wróć jutro, aby kontynuować serię.", "Cel: zagraj dziś łącznie {s} sekund. Liczy się tylko aktywna gra.", "Spróbuj dziś: {oyun}", "Twoje gry", "Odznaki {a}/{b}", "jeszcze nie grano", "← Gry", "Dane zostają na tym urządzeniu, w Twojej przeglądarce. Nie ma konta ani serwera; wyczyszczenie danych przeglądarki wszystko zeruje.", "Zresetuj wszystko", "Seria i odznaki zostaną usunięte. Na pewno?", "Odblokowano: {d}", "🔥 Seria dni: {n}! Cel na dziś osiągnięty.", "🏅 Nowa odznaka: {ad}", "Dzienna seria i odznaki", "{n} s", "{n} min", "{n} godz.", "Język",
      "Pierwszy krok", "Seria dni: {n}", "Ciekawski", "Wędrowiec", "Odkrywca", "Kolekcjoner", "Łącznie: {t}", "Wierny", "Maraton", "Nocny Marek", "Ranny ptaszek", "Chwila oddechu",
      "Zagraj łącznie 1 minutę.", "Osiągaj cel dzienny dzień po dniu, liczba dni: {n}.", "Zagraj w różne gry (min. 30 s w każdej), liczba gier: {n}.", "Zagraj łącznie: {t}.", "Spędź 30 minut w jednej grze.", "Zagraj 30 minut jednego dnia.", "Zagraj 1 minutę między 23:00 a 4:00.", "Zagraj 1 minutę między 5:00 a 8:00.", "Zachowaj serię dzięki dniowi odpoczynku."],
    ru: ["Серия и значки", "дней подряд", "Самая длинная серия: {n}", "🌿 У тебя есть день отдыха: пропустишь день — серия сохранится", "🌿 Каждые 7 дней ты получаешь день отдыха", "Сегодня", "Цель на сегодня выполнена ✓", "Приходи завтра, чтобы продолжить серию.", "Цель: поиграй сегодня всего {s} секунд. Считается только активная игра.", "Попробуй сегодня: {oyun}", "Твои игры", "Значки {a}/{b}", "ещё не играли", "← Игры", "Данные хранятся только на этом устройстве, в твоём браузере. Аккаунта и сервера нет; если очистить данные браузера, всё сбросится.", "Сбросить всё", "Серия и значки будут удалены. Продолжить?", "Открыто: {d}", "🔥 Серия дней: {n}! Цель на сегодня выполнена.", "🏅 Новый значок: {ad}", "Ежедневная серия и значки", "{n} с", "{n} мин", "{n} ч", "Язык",
      "Первый шаг", "Серия: {n}", "Любопытный", "Странник", "Исследователь", "Коллекционер", "Всего: {t}", "Верный", "Марафон", "Сова", "Жаворонок", "Передышка",
      "Поиграй в сумме 1 минуту.", "Выполняй дневную цель каждый день подряд, дней: {n}.", "Сыграй в разные игры (не меньше 30 с в каждой), игр: {n}.", "Поиграй в сумме: {t}.", "Проведи 30 минут в одной игре.", "Поиграй 30 минут за один день.", "Поиграй 1 минуту между 23:00 и 4:00.", "Поиграй 1 минуту между 5:00 и 8:00.", "Сохрани серию с помощью дня отдыха."],
    zh: ["连续记录与徽章", "天连续", "最长连续：{n}", "🌿 你有一个休息日：漏掉一天，连续记录也不会中断", "🌿 每连续 7 天可获得一个休息日", "今天", "今日目标已完成 ✓", "明天再来，让连续记录继续。", "目标：今天累计玩 {s} 秒。只计算主动游玩的时间。", "今天试试：{oyun}", "你的游戏", "徽章 {a}/{b}", "还没玩过", "← 游戏", "数据只保存在这台设备的浏览器中。没有账号，也没有服务器；清除浏览器数据会重置所有内容。", "全部重置", "连续记录和徽章将被删除。确定吗？", "已解锁：{d}", "🔥 连续 {n} 天！今日目标已完成。", "🏅 新徽章：{ad}", "每日连续记录与徽章", "{n} 秒", "{n} 分钟", "{n} 小时", "语言",
      "第一步", "连续 {n} 天", "好奇宝宝", "漫游者", "探险家", "收藏家", "累计 {t}", "忠实玩家", "马拉松", "夜猫子", "早起鸟", "喘口气",
      "累计游玩 1 分钟。", "连续 {n} 天完成每日目标。", "玩 {n} 款不同的游戏，每款至少 30 秒。", "累计游玩 {t}。", "在同一款游戏中玩 30 分钟。", "一天内玩 30 分钟。", "在 23:00 到 4:00 之间玩 1 分钟。", "在 5:00 到 8:00 之间玩 1 分钟。", "用休息日保住你的连续记录。"],
    ja: ["連続記録とバッジ", "日連続", "最長記録：{n}", "🌿 お休み日があります：1日休んでも連続記録は続きます", "🌿 7日ごとにお休み日がもらえます", "今日", "今日の目標を達成 ✓", "明日もまた来て、連続記録を続けよう。", "目標：今日は合計 {s} 秒あそぼう。実際にあそんでいる時間だけが数えられます。", "今日はこれを試そう：{oyun}", "あなたのゲーム", "バッジ {a}/{b}", "まだあそんでいません", "← ゲーム", "データはこの端末のブラウザにだけ保存されます。アカウントもサーバーもありません。ブラウザのデータを消すとリセットされます。", "すべてリセット", "連続記録とバッジが削除されます。よろしいですか？", "解除：{d}", "🔥 {n}日連続！今日の目標を達成しました。", "🏅 新しいバッジ：{ad}", "毎日の連続記録とバッジ", "{n}秒", "{n}分", "{n}時間", "言語",
      "はじめの一歩", "{n}日連続", "好奇心旺盛", "さすらい人", "探検家", "コレクター", "合計 {t}", "一途", "マラソン", "夜ふかし", "早起き", "ひと休み",
      "合計 1 分あそぶ。", "{n}日連続で毎日の目標を達成する。", "{n}種類のゲームを、それぞれ 30 秒以上あそぶ。", "合計 {t} あそぶ。", "ひとつのゲームで 30 分すごす。", "1日で 30 分あそぶ。", "23時から4時のあいだに 1 分あそぶ。", "5時から8時のあいだに 1 分あそぶ。", "お休み日を使って連続記録を守る。"],
    ko: ["연속 기록과 배지", "일 연속", "최장 연속: {n}", "🌿 휴식일이 있어요: 하루 빠져도 연속 기록이 이어집니다", "🌿 7일마다 휴식일을 하나씩 얻어요", "오늘", "오늘의 목표 달성 ✓", "내일 또 와서 연속 기록을 이어가세요.", "목표: 오늘 총 {s}초 플레이하기. 실제로 플레이한 시간만 계산돼요.", "오늘 해보세요: {oyun}", "내 게임", "배지 {a}/{b}", "아직 플레이 안 함", "← 게임", "데이터는 이 기기의 브라우저에만 저장됩니다. 계정도 서버도 없으며, 브라우저 데이터를 지우면 초기화됩니다.", "모두 초기화", "연속 기록과 배지가 삭제됩니다. 계속할까요?", "달성: {d}", "🔥 {n}일 연속! 오늘의 목표를 달성했어요.", "🏅 새 배지: {ad}", "일일 연속 기록과 배지", "{n}초", "{n}분", "{n}시간", "언어",
      "첫걸음", "{n}일 연속", "호기심 많은", "방랑자", "탐험가", "수집가", "총 {t}", "의리파", "마라톤", "올빼미", "일찍 일어나는 새", "숨 돌리기",
      "총 1분 플레이하세요.", "{n}일 연속으로 일일 목표를 달성하세요.", "서로 다른 게임 {n}개를 각각 30초 이상 플레이하세요.", "총 {t} 플레이하세요.", "한 게임에서 30분을 보내세요.", "하루에 30분 플레이하세요.", "밤 11시부터 새벽 4시 사이에 1분 플레이하세요.", "새벽 5시부터 오전 8시 사이에 1분 플레이하세요.", "휴식일로 연속 기록을 지키세요."],
    ar: ["السلسلة والشارات", "أيام متتالية", "أطول سلسلة: {n}", "🌿 لديك يوم راحة: إن فاتك يوم تبقى سلسلتك", "🌿 تكسب يوم راحة كل 7 أيام", "اليوم", "تحقق هدف اليوم ✓", "عد غدًا لتواصل سلسلتك.", "الهدف: العب {s} ثانية في المجموع اليوم. يُحتسب اللعب الفعلي فقط.", "جرّب اليوم: {oyun}", "ألعابك", "الشارات {a}/{b}", "لم تُلعب بعد", "→ الألعاب", "تبقى البيانات على هذا الجهاز في متصفحك. لا يوجد حساب ولا خادم، ومسح بيانات المتصفح يعيد كل شيء إلى الصفر.", "إعادة ضبط كل شيء", "ستُحذف السلسلة والشارات. هل أنت متأكد؟", "تم الفتح: {d}", "🔥 سلسلة الأيام: {n}! تحقق هدف اليوم.", "🏅 شارة جديدة: {ad}", "السلسلة اليومية والشارات", "{n} ث", "{n} د", "{n} س", "اللغة",
      "الخطوة الأولى", "سلسلة الأيام: {n}", "فضولي", "جوّال", "مستكشف", "جامع", "المجموع {t}", "وفي", "ماراثون", "بومة الليل", "الطائر المبكر", "استراحة",
      "العب دقيقة واحدة في المجموع.", "حقق الهدف اليومي لأيام متتالية، عدد الأيام: {n}.", "العب ألعابًا مختلفة (30 ثانية على الأقل لكل منها)، عددها: {n}.", "العب {t} في المجموع.", "اقضِ 30 دقيقة في لعبة واحدة.", "العب 30 دقيقة في يوم واحد.", "العب دقيقة واحدة بين الساعة 11 مساءً و4 صباحًا.", "العب دقيقة واحدة بين الساعة 5 و8 صباحًا.", "حافظ على سلسلتك باستخدام يوم راحة."],
    hi: ["स्ट्रीक और बैज", "दिन लगातार", "सबसे लंबी स्ट्रीक: {n}", "🌿 आपके पास आराम का एक दिन है: एक दिन छूटने पर भी स्ट्रीक बनी रहेगी", "🌿 हर 7वें दिन आपको आराम का एक दिन मिलता है", "आज", "आज का लक्ष्य पूरा ✓", "स्ट्रीक जारी रखने के लिए कल फिर आइए।", "लक्ष्य: आज कुल {s} सेकंड खेलें। केवल सक्रिय रूप से खेलना गिना जाता है।", "आज यह आज़माएँ: {oyun}", "आपके गेम", "बैज {a}/{b}", "अभी तक नहीं खेला", "← गेम", "डेटा सिर्फ़ इसी डिवाइस के ब्राउज़र में रहता है। कोई खाता या सर्वर नहीं है; ब्राउज़र डेटा मिटाने पर सब कुछ रीसेट हो जाता है।", "सब कुछ रीसेट करें", "स्ट्रीक और बैज मिटा दिए जाएँगे। क्या आप सुनिश्चित हैं?", "अनलॉक: {d}", "🔥 {n} दिन की स्ट्रीक! आज का लक्ष्य पूरा हुआ।", "🏅 नया बैज: {ad}", "दैनिक स्ट्रीक और बैज", "{n} सेक.", "{n} मिनट", "{n} घंटे", "भाषा",
      "पहला कदम", "{n} दिन की स्ट्रीक", "जिज्ञासु", "घुमक्कड़", "खोजी", "संग्राहक", "कुल {t}", "वफ़ादार", "मैराथन", "रात का उल्लू", "सुबह की चिड़िया", "दम भर आराम",
      "कुल 1 मिनट खेलें।", "लगातार {n} दिन दैनिक लक्ष्य पूरा करें।", "{n} अलग-अलग गेम खेलें, हर एक कम से कम 30 सेकंड।", "कुल {t} खेलें।", "एक ही गेम में 30 मिनट बिताएँ।", "एक ही दिन में 30 मिनट खेलें।", "रात 11 बजे से सुबह 4 बजे के बीच 1 मिनट खेलें।", "सुबह 5 बजे से 8 बजे के बीच 1 मिनट खेलें।", "आराम के दिन से अपनी स्ट्रीक बचाएँ।"],
    id: ["Rentetan & lencana", "hari berturut-turut", "Rentetan terpanjang: {n}", "🌿 Kamu punya hari istirahat: kalau melewatkan sehari, rentetanmu tetap aman", "🌿 Setiap 7 hari kamu mendapat satu hari istirahat", "Hari ini", "Target hari ini tercapai ✓", "Kembali besok agar rentetanmu berlanjut.", "Target: mainkan total {s} detik hari ini. Hanya bermain aktif yang dihitung.", "Coba hari ini: {oyun}", "Gamemu", "Lencana {a}/{b}", "belum dimainkan", "← Game", "Data tetap di perangkat ini, di browsermu. Tidak ada akun dan server; menghapus data browser akan mereset semuanya.", "Reset semuanya", "Rentetan dan lencana akan dihapus. Yakin?", "Terbuka: {d}", "🔥 Rentetan {n} hari! Target hari ini tercapai.", "🏅 Lencana baru: {ad}", "Rentetan harian dan lencana", "{n} dtk", "{n} mnt", "{n} jam", "Bahasa",
      "Langkah Pertama", "Rentetan {n} Hari", "Penasaran", "Pengembara", "Penjelajah", "Kolektor", "Total {t}", "Setia", "Maraton", "Burung Hantu", "Si Pagi", "Tarik Napas",
      "Mainkan total 1 menit.", "Capai target harian {n} hari berturut-turut.", "Mainkan {n} game berbeda, masing-masing minimal 30 dtk.", "Mainkan total {t}.", "Habiskan 30 menit di satu game.", "Mainkan 30 menit dalam satu hari.", "Mainkan 1 menit antara pukul 23.00 dan 04.00.", "Mainkan 1 menit antara pukul 05.00 dan 08.00.", "Pertahankan rentetanmu dengan hari istirahat."]
  };
  var AD = {}; ANAHTAR.forEach(function (k, i) { AD[k] = i; });
  function cevir(dil, k, v) {
    var i = AD[k], s = (D[dil] && D[dil][i] != null && D[dil][i] !== "") ? D[dil][i] : (D.en[i] != null ? D.en[i] : k);
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, a) { return Object.prototype.hasOwnProperty.call(v, a) ? String(v[a]) : m; });
    return s;
  }
  function norm(l) { var k = String(l || "").toLowerCase().split(/[-_]/)[0]; return DIL_ADI[k] && D[k] ? k : null; }
  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function oyunKlasoru() {
    try { var y = (location.pathname || "").split("/").filter(Boolean)[0]; for (var i = 0; i < OYUNLAR.length; i++) if (OYUNLAR[i].id === y) return y; } catch (e) { }
    return null;
  }
  function oyunDili(id) {
    var l = norm(oku(id + "-dil")); if (l) return l;
    try { var r = JSON.parse(oku(id + "-v1") || "null"); if (r && typeof r === "object") { l = norm(r.dil || r.lang || r.dilKodu); if (l) return l; } } catch (e) { }
    return null;
  }
  function dil() {
    var l, g = oyunKlasoru();
    if (g && (l = oyunDili(g))) return l;
    if ((l = norm(oku(DIL_ANAHTAR)))) return l;
    if ((l = norm(oku(SON_DIL_ANAHTAR)))) return l;
    for (var i = 0; i < OYUNLAR.length; i++) if ((l = oyunDili(OYUNLAR[i].id))) return l;
    try { var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language]; for (var j = 0; j < ls.length; j++) if ((l = norm(ls[j]))) return l; } catch (e) { }
    return "en";
  }
  function dilYaz(l) { if (norm(l)) { try { localStorage.setItem(DIL_ANAHTAR, l); } catch (e) { } } }
  function yon(l) { return SAGDAN_SOLA[l] ? "rtl" : "ltr"; }
  function yerel(l) { return l === "zh" ? "zh-CN" : l; }
  function sayiFmt(l, n) { try { return new Intl.NumberFormat(yerel(l)).format(n); } catch (e) { return String(n); } }
  function tarihFmt(l, k) {
    try { var p = String(k).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12).toLocaleDateString(yerel(l), { year: "numeric", month: "short", day: "numeric" }); } catch (e) { return k; }
  }
  function gunKisa(l, t) { try { return new Intl.DateTimeFormat(yerel(l), { weekday: "short" }).format(t); } catch (e) { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][t.getDay()]; } }
  function sureFmt(l, sn) {
    if (sn >= 3600) return cevir(l, "sa", { n: sayiFmt(l, Math.round(sn / 360) / 10) });
    if (sn >= 60) return cevir(l, "dk", { n: sayiFmt(l, Math.floor(sn / 60)) });
    return cevir(l, "sn", { n: sayiFmt(l, sn) });
  }

  var OYUNLAR = [
    { id: "fener-adasi", ad: "Fener Adası", ikon: "🗼" }, { id: "gece-treni", ad: "Gece Treni", ikon: "🚂" },
    { id: "kok", ad: "Kök", ikon: "🌱" }, { id: "simit-sarayi", ad: "Simit Sarayı", ikon: "🥯" },
    { id: "uykucu", ad: "Uykucu", ikon: "😴" }, { id: "varil-dagi", ad: "Varil Dağı", ikon: "🛢️" },
    { id: "tapinak", ad: "Taş Tapınağı", ikon: "🏛️" }, { id: "sorgu-odasi", ad: "Sorgu Odası", ikon: "🕵️" },
    { id: "gizli-kural", ad: "Gizli Kural", ikon: "🧪" }, { id: "kule-kum", ad: "Kule Kum", ikon: "🏗️" },
    { id: "hamster-borsasi", ad: "Hamster Borsası", ikon: "🐹" }, { id: "uc-saniye", ad: "Üç Saniye", ikon: "⏱️" },
    { id: "koloni-gecesi", ad: "Koloni Gecesi", ikon: "🐜" }, { id: "dedektif-zinciri", ad: "Dedektif Zinciri", ikon: "🔎" },
    { id: "pixel-duello", ad: "Pixel Düello", ikon: "⚔️" },
    { id: "eksik-parca", ad: "Eksik Parça", ikon: "🧩" }, { id: "zincir-reaksiyon", ad: "Zincir Reaksiyon", ikon: "💥" },
    { id: "cift-parmak", ad: "Çift Parmak", ikon: "✌️" },
    { id: "sakin-aynisi", ad: "Sakın Aynısı", ikon: "🚫" },
    { id: "sicak-iz", ad: "Sıcak İz", ikon: "🧭" },
    { id: "hangi-torba", ad: "Hangi Torba", ikon: "🎒" },
    { id: "bukalemun", ad: "Bukalemun", ikon: "🦎" },
    { id: "tam-yari", ad: "Tam Yarı", ikon: "✂️" },
    { id: "yorunge-sekmesi", ad: "Yörünge Sekmesi", ikon: "☄️" },
    { id: "yanki", ad: "Yankı", ikon: "⏳" },
    { id: "kor-tunel", ad: "Kör Tünel", ikon: "🚇" },
    { id: "terazi-telasi", ad: "Terazi Telaşı", ikon: "⚖️" },
    { id: "inatci-karinca", ad: "İnatçı Karınca", ikon: "🐜" }
  ];
  function oyunSay(d, esik) { var n = 0; for (var i = 0; i < OYUNLAR.length; i++) if ((d.oyun[OYUNLAR[i].id] || 0) >= esik) n++; return n; }
  function enCokOyun(d) { var m = 0; for (var i = 0; i < OYUNLAR.length; i++) m = Math.max(m, d.oyun[OYUNLAR[i].id] || 0); return m; }
  function enCokGun(d) { var m = 0; for (var k in d.gun) m = Math.max(m, d.gun[k].sn); return m; }
  function seriEn(d) { return Math.max(d.seri.en, d.seri.sayi); }
  var ROZET = [];
  // ad / ac: (dil) → metin. tr/en/atr/aen alanları geriye dönük uyum için doldurulur.
  function R(id, ikon, ad, ac, test, ilerleme) {
    var r = { id: id, ikon: ikon, ad: ad, ac: ac, test: test, ilerleme: ilerleme };
    r.tr = ad("tr"); r.en = ad("en"); r.atr = ac("tr"); r.aen = ac("en");
    ROZET.push(r);
  }
  function sabit(k) { return function (l) { return cevir(l, k); }; }
  R("ilk", "👣", sabit("rIlk"), sabit("aIlk"), function (d) { return d.toplam >= 60; }, function (d) { return [d.toplam, 60]; });
  [[3, "🔥"], [7, "🌟"], [14, "💫"], [30, "🏆"], [60, "👑"], [100, "💎"]].forEach(function (a) {
    R("seri" + a[0], a[1], function (l) { return cevir(l, "rSeri", { n: sayiFmt(l, a[0]) }); }, function (l) { return cevir(l, "aSeri", { n: sayiFmt(l, a[0]) }); },
      function (d) { return seriEn(d) >= a[0]; }, function (d) { return [seriEn(d), a[0]]; });
  });
  [[3, "🎲", "rOyun3"], [5, "🧭", "rOyun5"], [10, "🎪", "rOyun10"], [15, "🌍", "rOyun15"]].forEach(function (a) {
    R("oyun" + a[0], a[1], sabit(a[2]), function (l) { return cevir(l, "aOyun", { n: sayiFmt(l, a[0]) }); },
      function (d) { return oyunSay(d, 30) >= a[0]; }, function (d) { return [oyunSay(d, 30), a[0]]; });
  });
  [[600, "⏳"], [3600, "⌛"], [18000, "🕰️"], [72000, "🗿"]].forEach(function (a) {
    R("sure" + a[0], a[1], function (l) { return cevir(l, "rSure", { t: sureFmt(l, a[0]) }); }, function (l) { return cevir(l, "aSure", { t: sureFmt(l, a[0]) }); },
      function (d) { return d.toplam >= a[0]; }, function (d) { return [d.toplam, a[0]]; });
  });
  R("sadik", "💖", sabit("rSadik"), sabit("aSadik"), function (d) { return enCokOyun(d) >= 1800; }, function (d) { return [enCokOyun(d), 1800]; });
  R("maraton", "🏃", sabit("rMaraton"), sabit("aMaraton"), function (d) { return enCokGun(d) >= 1800; }, function (d) { return [enCokGun(d), 1800]; });
  R("gece", "🦉", sabit("rGece"), sabit("aGece"), function (d) { return d.ozel.gece >= 60; }, null);
  R("erken", "🐦", sabit("rErken"), sabit("aErken"), function (d) { return d.ozel.erken >= 60; }, null);
  R("nefes", "🌿", sabit("rNefes"), sabit("aNefes"), function (d) { return d.ozel.dinlendi >= 1; }, null);

  function anahtar(t) { var y = t.getFullYear(), m = t.getMonth() + 1, d = t.getDate(); return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d; }
  function gunNo(k) { var p = k.split("-"); return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  var TARIH = /^\d{4}-\d{2}-\d{2}$/;
  function bos() { return { v: 1, toplam: 0, oyun: {}, gun: {}, seri: { sayi: 0, en: 0, son: "", dinlenme: 0 }, rozet: {}, ozel: { gece: 0, erken: 0, dinlendi: 0 } }; }
  function sayi(x, max) { x = Number(x); if (!isFinite(x) || x < 0) return 0; return Math.min(Math.floor(x), max || 1e9); }
  function oyunVarMi(id) { for (var i = 0; i < OYUNLAR.length; i++) if (OYUNLAR[i].id === id) return true; return false; }
  function rozetVarMi(id) { for (var i = 0; i < ROZET.length; i++) if (ROZET[i].id === id) return true; return false; }
  function temizle(r) {
    var d = bos();
    if (!r || typeof r !== "object" || Array.isArray(r)) return d;
    d.toplam = sayi(r.toplam);
    if (r.oyun && typeof r.oyun === "object") for (var i = 0; i < OYUNLAR.length; i++) { var id = OYUNLAR[i].id; if (Object.prototype.hasOwnProperty.call(r.oyun, id)) d.oyun[id] = sayi(r.oyun[id]); }
    if (r.gun && typeof r.gun === "object") for (var k in r.gun) {
      if (!Object.prototype.hasOwnProperty.call(r.gun, k) || !TARIH.test(k)) continue;
      var g = r.gun[k]; if (!g || typeof g !== "object") continue;
      var o = {}; if (g.o && typeof g.o === "object") for (var id2 in g.o) if (Object.prototype.hasOwnProperty.call(g.o, id2) && oyunVarMi(id2)) o[id2] = sayi(g.o[id2], 86400);
      d.gun[k] = { sn: sayi(g.sn, 86400), tamam: g.tamam === true, o: o };
    }
    if (r.seri && typeof r.seri === "object") {
      d.seri.sayi = sayi(r.seri.sayi, 100000); d.seri.en = sayi(r.seri.en, 100000);
      d.seri.son = typeof r.seri.son === "string" && TARIH.test(r.seri.son) ? r.seri.son : "";
      d.seri.dinlenme = r.seri.dinlenme === 1 ? 1 : 0;
      if (!d.seri.son) d.seri.sayi = 0;
    }
    if (r.rozet && typeof r.rozet === "object") for (var rid in r.rozet) if (Object.prototype.hasOwnProperty.call(r.rozet, rid) && rozetVarMi(rid)) { var v = r.rozet[rid]; d.rozet[rid] = typeof v === "string" && TARIH.test(v) ? v : "2000-01-01"; }
    if (r.ozel && typeof r.ozel === "object") { d.ozel.gece = sayi(r.ozel.gece); d.ozel.erken = sayi(r.ozel.erken); d.ozel.dinlendi = sayi(r.ozel.dinlendi, 100000); }
    return d;
  }
  function seriIsle(d, k, olay) {
    var s = d.seri;
    if (s.son === "") s.sayi = 1;
    else {
      var fark = gunNo(k) - gunNo(s.son);
      if (fark <= 0) return;                       // aynı gün ya da saat geri alınmış
      if (fark === 1) s.sayi++;
      else if (fark === 2 && s.dinlenme > 0) { s.dinlenme = 0; s.sayi++; d.ozel.dinlendi++; }
      else s.sayi = 1;
    }
    if (s.sayi % 7 === 0) s.dinlenme = 1;
    s.en = Math.max(s.en, s.sayi); s.son = k; olay.seri = true;
  }
  function kirp(d) {
    var ks = Object.keys(d.gun).sort(); while (ks.length > 120) delete d.gun[ks.shift()];
  }
  function rozetKontrol(d, k, olay) {
    for (var i = 0; i < ROZET.length; i++) { var r = ROZET[i]; if (!d.rozet[r.id] && r.test(d)) { d.rozet[r.id] = k; olay.rozet.push(r.id); } }
  }
  function sureEkle(d, oyun, sn, t) {
    var olay = { seri: false, rozet: [] };
    if (!oyunVarMi(oyun) || !(sn > 0)) return olay;
    sn = Math.min(Math.floor(sn), 3600);
    var k = anahtar(t), g = d.gun[k] || (d.gun[k] = { sn: 0, tamam: false, o: {} });
    g.sn += sn; g.o[oyun] = (g.o[oyun] || 0) + sn; d.toplam += sn; d.oyun[oyun] = (d.oyun[oyun] || 0) + sn;
    var h = t.getHours(); if (h >= 23 || h < 4) d.ozel.gece += sn; else if (h >= 5 && h < 8) d.ozel.erken += sn;
    if (!g.tamam && g.sn >= HEDEF) { g.tamam = true; seriIsle(d, k, olay); }
    rozetKontrol(d, k, olay); kirp(d);
    return olay;
  }
  function gorunenSeri(d, t) {
    if (!d.seri.son) return 0;
    var fark = gunNo(anahtar(t)) - gunNo(d.seri.son);
    if (fark <= 1) return d.seri.sayi;
    if (fark === 2 && d.seri.dinlenme > 0) return d.seri.sayi;
    return 0;
  }
  function bugunTamam(d, t) { var g = d.gun[anahtar(t)]; return !!(g && g.tamam); }
  function yukle() { try { var r = localStorage.getItem(KEY); return temizle(r ? JSON.parse(r) : null); } catch (e) { return bos(); } }
  function kaydet(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function sifirla() { try { localStorage.removeItem(KEY); } catch (e) { } }

  window.ZBSERI = {
    KEY: KEY, HEDEF: HEDEF, OYUNLAR: OYUNLAR, ROZET: ROZET, anahtar: anahtar, gunNo: gunNo, bos: bos, temizle: temizle, sureEkle: sureEkle, gorunenSeri: gorunenSeri, bugunTamam: bugunTamam, yukle: yukle, kaydet: kaydet, sifirla: sifirla,
    dil: dil, dilYaz: dilYaz, DILLER: DILLER, DIL_ADI: DIL_ADI, ANAHTAR: ANAHTAR, SOZLUK: D, cevir: cevir, norm: norm, yon: yon, sayiFmt: sayiFmt, tarihFmt: tarihFmt, gunKisa: gunKisa, sureFmt: sureFmt,
    rozetAd: function (r, l) { return r.ad(l); }, rozetAc: function (r, l) { return r.ac(l); }
  };

  if (typeof document === "undefined" || !/^https?:$/.test(location.protocol)) return;
  var OYUN = oyunKlasoru();

  // ana sayfa: menüde seri rozeti
  if (!OYUN && (location.pathname === "/" || /^\/index\.html$/i.test(location.pathname))) {
    var ekle = function () {
      var nav = document.querySelector("nav.menu"); if (!nav || document.getElementById("zbSeriLink")) return;
      var d = yukle(), l = dil(), n = gorunenSeri(d, new Date()), a = document.createElement("a");
      a.id = "zbSeriLink"; a.href = "/seri/"; a.textContent = "🔥 " + sayiFmt(l, n); a.title = cevir(l, "menu");
      a.setAttribute("aria-label", a.title);
      var tema = nav.querySelector(".tema-dugme"); if (tema) nav.insertBefore(a, tema); else nav.appendChild(a);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ekle); else ekle();
    return;
  }
  if (!OYUN) return;

  // oyun sayfası: etkin süre ölçümü
  var son = Date.now(), acc = 0, kuyruk = [], gosteriyor = false;
  function sonDilYaz() { var l = oyunDili(OYUN); if (l) { try { localStorage.setItem(SON_DIL_ANAHTAR, l); } catch (e) { } } }
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (o) { window.addEventListener(o, function () { son = Date.now(); }, { passive: true, capture: true }); });
  function toast() {
    if (gosteriyor || !kuyruk.length) return; gosteriyor = true;
    var it = kuyruk.shift(), el = document.createElement("div"); el.setAttribute("role", "status");
    el.dir = yon(it.l); el.lang = it.l;
    el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:92vw;padding:10px 16px;border-radius:14px;background:rgba(20,16,40,.94);color:#fff;font:600 15px/1.3 system-ui,sans-serif;border:2px solid #f2c14e;z-index:2147483000;pointer-events:none;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.5)";
    el.textContent = it.m; document.body.appendChild(el);
    setTimeout(function () { el.remove(); gosteriyor = false; toast(); }, 4500);
  }
  function bildir(olay, d) {
    var l = dil();
    if (olay.seri) kuyruk.push({ l: l, m: cevir(l, "tSeri", { n: sayiFmt(l, d.seri.sayi) }) });
    olay.rozet.forEach(function (id) { for (var i = 0; i < ROZET.length; i++) if (ROZET[i].id === id) kuyruk.push({ l: l, m: cevir(l, "tRozet", { ad: ROZET[i].ad(l) }) }); });
    toast();
  }
  function flush() {
    sonDilYaz();
    if (acc <= 0) return; var sn = acc; acc = 0;
    var d = yukle(), olay = sureEkle(d, OYUN, sn, new Date()); kaydet(d); bildir(olay, d);
  }
  sonDilYaz();
  setInterval(function () {
    if (document.visibilityState === "visible" && Date.now() - son < ESIK) { acc++; if (acc >= 5) flush(); }
  }, 1000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", flush);
})();
