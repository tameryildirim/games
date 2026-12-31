"use strict";
// Kök · çekicilik aşama 2 metinleri (günün bulmacası, bağlantı, süsler, mevsim) — 16 dil. dil/cekim.js'ten sonra yüklenir.
// Sıra C2_ANAHTAR ile aynı: [8 süs yuvası] [11 süs adı] [12 arayüz]. Yer tutucu: {gun}. Hafta günü adları tarayıcının Intl'inden gelir.
const C2_ANAHTAR = ["c2_yuvaKok", "c2_yuvaUc", "c2_yuvaSu", "c2_yuvaGok", "c2_yuvaZemin", "c2_yuvaEv", "c2_yuvaOrmanGok", "c2_yuvaAtki",
  "s_yaprakSapka", "s_citPatika", "s_cicekTaci", "s_altinKok", "s_kusEvi", "s_atesBocegi", "s_kristalSu", "s_gunBatimi", "s_geceOrmani", "s_gokkusagiKok", "s_kisAtkisi",
  "c2_bugunCozuldu", "c2_yarin", "c2_gunlukCozuldu", "c2_sonucPaylas", "c2_gonder", "c2_misafirBaslik", "c2_simdiDegil", "c2_misafirSon", "c2_kendiYolum", "c2_bolumYok", "c2_resimIndi", "c2_mutluYillar"];
const C2_METIN = {
  tr: ["Kök rengi", "Kök ucu", "Su cepleri", "Gökyüzü", "Orman zemini", "Orman evi", "Orman göğü", "Atkı",
    "Yaprak şapka", "Çit ve patika", "Çiçek tacı", "Altın kök", "Kuş evi", "Ateş böceği ucu", "Kristal su cepleri", "Gün batımı gökyüzü", "Gece ormanı", "Gökkuşağı kök", "Kış atkısı",
    "Bugün çözüldü", "Yarın: {gun}", "Günün bulmacası çözüldü!", "Sonucu paylaş", "Gönder", "Arkadaşın sana bir bölüm gönderdi", "Şimdi değil", "Harika! Bu bölüme haritada ulaşınca yıldızların sayılacak.", "Kendi yoluma dön", "Bu bölüm bulunamadı", "Resim indirildi · metin kopyalandı", "Mutlu yıllar! Yeni yılda ormanın daha da büyüsün 🌱"],
  en: ["Root colour", "Root tip", "Water pockets", "Sky", "Forest ground", "Forest house", "Forest sky", "Scarf",
    "Leaf hat", "Fence and path", "Flower crown", "Golden root", "Birdhouse", "Firefly tip", "Crystal water", "Sunset sky", "Night forest", "Rainbow root", "Winter scarf",
    "Solved today", "Tomorrow: {gun}", "Daily puzzle solved!", "Share result", "Send", "A friend sent you a level", "Not now", "Great! Your stars will count when you reach this level on the map.", "Back to my path", "This level wasn't found", "Picture saved · text copied", "Happy New Year! May your forest grow even bigger 🌱"],
  de: ["Wurzelfarbe", "Wurzelspitze", "Wassertaschen", "Himmel", "Waldboden", "Waldhaus", "Waldhimmel", "Schal",
    "Blatthut", "Zaun und Weg", "Blumenkranz", "Goldene Wurzel", "Vogelhaus", "Glühwürmchen-Spitze", "Kristallwasser", "Abendhimmel", "Nachtwald", "Regenbogenwurzel", "Winterschal",
    "Heute gelöst", "Morgen: {gun}", "Rätsel des Tages gelöst!", "Ergebnis teilen", "Senden", "Ein Freund hat dir ein Level geschickt", "Nicht jetzt", "Super! Deine Sterne zählen, wenn du dieses Level auf der Karte erreichst.", "Zurück zu meinem Weg", "Dieses Level gibt es nicht", "Bild gespeichert · Text kopiert", "Frohes neues Jahr! Möge dein Wald noch größer werden 🌱"],
  fr: ["Couleur de racine", "Bout de racine", "Poches d'eau", "Ciel", "Sol de la forêt", "Maison de la forêt", "Ciel de la forêt", "Écharpe",
    "Chapeau feuille", "Clôture et sentier", "Couronne de fleurs", "Racine dorée", "Nichoir", "Bout luciole", "Eau de cristal", "Ciel du soir", "Forêt de nuit", "Racine arc-en-ciel", "Écharpe d'hiver",
    "Résolue aujourd'hui", "Demain : {gun}", "Énigme du jour résolue !", "Partager le résultat", "Envoyer", "Un ami t'a envoyé un niveau", "Pas maintenant", "Bravo ! Tes étoiles compteront quand tu atteindras ce niveau sur la carte.", "Retour à mon chemin", "Niveau introuvable", "Image enregistrée · texte copié", "Bonne année ! Que ta forêt grandisse encore 🌱"],
  it: ["Colore radice", "Punta radice", "Sacche d'acqua", "Cielo", "Terreno del bosco", "Casa del bosco", "Cielo del bosco", "Sciarpa",
    "Cappello di foglie", "Recinto e sentiero", "Corona di fiori", "Radice d'oro", "Casetta per uccelli", "Punta lucciola", "Acqua di cristallo", "Cielo al tramonto", "Bosco di notte", "Radice arcobaleno", "Sciarpa invernale",
    "Risolto oggi", "Domani: {gun}", "Rompicapo del giorno risolto!", "Condividi il risultato", "Invia", "Un amico ti ha mandato un livello", "Non ora", "Ottimo! Le tue stelle conteranno quando arriverai a questo livello sulla mappa.", "Torna al mio percorso", "Livello non trovato", "Immagine salvata · testo copiato", "Buon anno! Che il tuo bosco cresca ancora 🌱"],
  es: ["Color de raíz", "Punta de raíz", "Bolsas de agua", "Cielo", "Suelo del bosque", "Casa del bosque", "Cielo del bosque", "Bufanda",
    "Sombrero de hoja", "Valla y sendero", "Corona de flores", "Raíz dorada", "Casita de pájaros", "Punta luciérnaga", "Agua de cristal", "Cielo de atardecer", "Bosque de noche", "Raíz arcoíris", "Bufanda de invierno",
    "Resuelto hoy", "Mañana: {gun}", "¡Reto del día resuelto!", "Compartir resultado", "Enviar", "Un amigo te envió un nivel", "Ahora no", "¡Genial! Tus estrellas contarán cuando llegues a este nivel en el mapa.", "Volver a mi camino", "No se encontró este nivel", "Imagen guardada · texto copiado", "¡Feliz año nuevo! Que tu bosque crezca aún más 🌱"],
  pt: ["Cor da raiz", "Ponta da raiz", "Bolsas de água", "Céu", "Chão da floresta", "Casa da floresta", "Céu da floresta", "Cachecol",
    "Chapéu de folha", "Cerca e trilha", "Coroa de flores", "Raiz dourada", "Casinha de pássaro", "Ponta vaga-lume", "Água de cristal", "Céu de pôr do sol", "Floresta à noite", "Raiz arco-íris", "Cachecol de inverno",
    "Resolvido hoje", "Amanhã: {gun}", "Desafio do dia resolvido!", "Compartilhar resultado", "Enviar", "Um amigo te enviou uma fase", "Agora não", "Ótimo! Suas estrelas vão contar quando você chegar a esta fase no mapa.", "Voltar ao meu caminho", "Fase não encontrada", "Imagem salva · texto copiado", "Feliz ano novo! Que sua floresta cresça ainda mais 🌱"],
  nl: ["Wortelkleur", "Wortelpunt", "Waterzakken", "Lucht", "Bosbodem", "Boshuisje", "Boslucht", "Sjaal",
    "Bladhoed", "Hek en pad", "Bloemenkrans", "Gouden wortel", "Vogelhuisje", "Vuurvliegpunt", "Kristalwater", "Avondlucht", "Nachtbos", "Regenboogwortel", "Wintersjaal",
    "Vandaag opgelost", "Morgen: {gun}", "Puzzel van de dag opgelost!", "Resultaat delen", "Sturen", "Een vriend stuurde je een level", "Nu niet", "Super! Je sterren tellen als je dit level op de kaart bereikt.", "Terug naar mijn pad", "Dit level bestaat niet", "Afbeelding opgeslagen · tekst gekopieerd", "Gelukkig nieuwjaar! Moge je bos nog groter worden 🌱"],
  pl: ["Kolor korzenia", "Czubek korzenia", "Kieszenie wody", "Niebo", "Ściółka lasu", "Domek w lesie", "Niebo lasu", "Szalik",
    "Czapka z liścia", "Płotek i ścieżka", "Wianek z kwiatów", "Złoty korzeń", "Budka dla ptaków", "Czubek świetlik", "Kryształowa woda", "Niebo o zachodzie", "Las nocą", "Tęczowy korzeń", "Zimowy szalik",
    "Rozwiązana dziś", "Jutro: {gun}", "Zagadka dnia rozwiązana!", "Udostępnij wynik", "Wyślij", "Przyjaciel wysłał ci poziom", "Nie teraz", "Super! Gwiazdki będą się liczyć, gdy dojdziesz do tego poziomu na mapie.", "Wracam na swoją ścieżkę", "Nie znaleziono poziomu", "Obrazek zapisany · tekst skopiowany", "Szczęśliwego Nowego Roku! Niech twój las rośnie jeszcze bardziej 🌱"],
  ru: ["Цвет корня", "Кончик корня", "Кармашки воды", "Небо", "Земля леса", "Домик в лесу", "Небо леса", "Шарф",
    "Шляпка из листьев", "Забор и тропинка", "Венок из цветов", "Золотой корень", "Скворечник", "Кончик-светлячок", "Хрустальная вода", "Закатное небо", "Ночной лес", "Радужный корень", "Зимний шарф",
    "Решено сегодня", "Завтра: {gun}", "Головоломка дня решена!", "Поделиться итогом", "Отправить", "Друг прислал тебе уровень", "Не сейчас", "Отлично! Звёзды засчитаются, когда ты дойдёшь до этого уровня на карте.", "Вернуться к своему пути", "Уровень не найден", "Картинка сохранена · текст скопирован", "С Новым годом! Пусть твой лес растёт ещё больше 🌱"],
  zh: ["根的颜色", "根尖", "水袋", "天空", "森林地面", "森林小屋", "森林天空", "围巾",
    "叶子帽", "篱笆和小路", "花冠", "金色的根", "鸟屋", "萤火虫根尖", "水晶水", "晚霞天空", "夜晚森林", "彩虹根", "冬日围巾",
    "今天已解开", "明天：{gun}", "每日谜题解开了！", "分享结果", "发送", "朋友给你发来一个关卡", "以后再说", "太棒了！在地图上到达这一关时，你的星星就会计入。", "回到我的路", "找不到这个关卡", "图片已保存 · 文字已复制", "新年快乐！愿你的森林长得更大 🌱"],
  ja: ["根の色", "根の先", "水ぶくろ", "空", "森の地面", "森の家", "森の空", "マフラー",
    "葉っぱのぼうし", "さくと小道", "花のかんむり", "金の根", "巣箱", "ホタルの先", "クリスタルの水", "夕焼けの空", "夜の森", "にじの根", "冬のマフラー",
    "今日クリア", "明日：{gun}", "今日のパズルをクリア！", "結果をシェア", "送る", "友だちがステージを送ってくれたよ", "あとで", "すごい！地図でこのステージに着いたら、星が数えられるよ。", "自分の道にもどる", "ステージが見つかりません", "画像を保存 · 文字をコピー", "あけましておめでとう！森がもっと大きくなりますように 🌱"],
  ko: ["뿌리 색", "뿌리 끝", "물주머니", "하늘", "숲 바닥", "숲속 집", "숲 하늘", "목도리",
    "나뭇잎 모자", "울타리와 오솔길", "꽃왕관", "황금 뿌리", "새집", "반딧불이 끝", "수정 물", "노을 하늘", "밤의 숲", "무지개 뿌리", "겨울 목도리",
    "오늘 풀었음", "내일: {gun}", "오늘의 퍼즐을 풀었어요!", "결과 공유", "보내기", "친구가 단계를 보냈어요", "나중에", "좋아요! 지도에서 이 단계에 도착하면 별이 세어져요.", "내 길로 돌아가기", "단계를 찾을 수 없어요", "그림 저장 · 글 복사", "새해 복 많이 받아! 숲이 더 크게 자라길 🌱"],
  ar: ["لون الجذر", "طرف الجذر", "جيوب الماء", "السماء", "أرض الغابة", "بيت الغابة", "سماء الغابة", "وشاح",
    "قبعة ورق", "سياج وممر", "تاج زهور", "جذر ذهبي", "بيت عصافير", "طرف اليراعة", "ماء بلّوري", "سماء الغروب", "غابة الليل", "جذر قوس قزح", "وشاح الشتاء",
    "حُلّ اليوم", "غدًا: {gun}", "حُلّ لغز اليوم!", "شارك النتيجة", "أرسل", "أرسل لك صديق مرحلة", "ليس الآن", "رائع! ستُحسب نجومك عندما تصل إلى هذه المرحلة على الخريطة.", "العودة إلى طريقي", "لم نجد هذه المرحلة", "حُفظت الصورة · نُسخ النص", "سنة سعيدة! لتكبر غابتك أكثر 🌱"],
  hi: ["जड़ का रंग", "जड़ की नोक", "पानी की थैलियाँ", "आसमान", "जंगल की ज़मीन", "जंगल का घर", "जंगल का आसमान", "मफ़लर",
    "पत्ती टोपी", "बाड़ और पगडंडी", "फूलों का ताज", "सुनहरी जड़", "पक्षी घर", "जुगनू नोक", "क्रिस्टल पानी", "सूर्यास्त आसमान", "रात का जंगल", "इंद्रधनुष जड़", "सर्दी का मफ़लर",
    "आज हल हुई", "कल: {gun}", "आज की पहेली हल हुई!", "नतीजा साझा करें", "भेजें", "दोस्त ने तुम्हें एक लेवल भेजा", "अभी नहीं", "शाबाश! नक्शे पर इस लेवल तक पहुँचने पर तुम्हारे तारे गिने जाएँगे।", "अपने रास्ते पर लौटो", "यह लेवल नहीं मिला", "तस्वीर सहेजी · लिखावट कॉपी हुई", "नया साल मुबारक! तुम्हारा जंगल और बड़ा हो 🌱"],
  id: ["Warna akar", "Ujung akar", "Kantong air", "Langit", "Tanah hutan", "Rumah hutan", "Langit hutan", "Syal",
    "Topi daun", "Pagar dan jalan setapak", "Mahkota bunga", "Akar emas", "Rumah burung", "Ujung kunang-kunang", "Air kristal", "Langit senja", "Hutan malam", "Akar pelangi", "Syal musim dingin",
    "Selesai hari ini", "Besok: {gun}", "Teka-teki hari ini selesai!", "Bagikan hasil", "Kirim", "Temanmu mengirim satu level", "Nanti saja", "Hebat! Bintangmu akan dihitung saat kamu sampai di level ini di peta.", "Kembali ke jalanku", "Level tidak ditemukan", "Gambar disimpan · teks disalin", "Selamat tahun baru! Semoga hutanmu makin besar 🌱"],
};
// DILLER'e işlenir; uzunluğu ya da yer tutucusu tutmayan dil C2_EKSIK'e yazılır (eksik metin tr yedeğine düşer).
const C2_EKSIK = [];
Object.entries(C2_METIN).forEach(([kod, l]) => {
  DILLER[kod] = DILLER[kod] || {};
  if (l.length !== C2_ANAHTAR.length) C2_EKSIK.push(kod + ":" + l.length + "/" + C2_ANAHTAR.length);
  C2_ANAHTAR.forEach((a, i) => {
    if (l[i] == null) return;
    const yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
    if (yt(l[i]) !== yt(C2_METIN.tr[i])) C2_EKSIK.push(kod + ":" + a + ":yer");
    DILLER[kod][a] = l[i];
  });
});
