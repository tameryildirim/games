"use strict";
// Uykucu · ▶ Örnek oynanış
// Giriş ekranındaki düğmeyle açılır: bir parmak işareti odadaki balona dokunur, Yün yumağını çözer (yıldızları anlatır),
// sonra Ters dünya'da bilerek düşüp 🐾 can mekaniğini gösterir ve kaldığı yerden sürdürür.
// Kayda HİÇBİR ŞEY yazılmaz: game.js'te kaydet(), demo açıkken hiçbir şey yapmaz; can sayısına da dokunulmaz (yalnız gösterge oynar).

// [geç, oda, yün, yıldız, ters dünya, can, devam, son]
const DEMO_METIN = {
  tr: ["Geç ⏭", "Bu, kedinin odası. Başının üstündeki balonlar bugünün beş rüyası.", "Yün yumağı: yumakları sürükle, hiçbir iplik bir başkasını kesmesin.",
    "Çözüldü! Her rüya 1–3 yıldız verir: bitirince, hatasız, çabuk.", "Ters dünya: kedi kendi yürür, dokununca yerçekimi döner. Bu sefer dokunmayalım…",
    "Kedi düştü, rüya dağıldı. 🐾 Bir can harcayıp kaldığın yerden sürdürebilirsin; can yoksa rüya baştan başlar.", "Kaldığı yerden! Şimdi boşluğa gelmeden dokunalım.",
    "Her gün beş yeni rüya. Beşi bitince kedin uyanır, günün sayfası deftere eklenir. İyi rüyalar! 🌙"],
  en: ["Skip ⏭", "This is the cat's room. The bubbles above its head are today's five dreams.", "Yarn tangle: drag the yarn balls so no thread crosses another.",
    "Solved! Each dream gives 1–3 stars: for finishing, for no slips, for being quick.", "Upside-down world: the cat walks by itself and a tap flips gravity. This time let's not tap…",
    "The cat fell and the dream fell apart. 🐾 Spend one life to carry on where you left off; with no lives, the dream starts over.", "Carrying on! Now let's tap before each gap.",
    "Five new dreams every day. When all five are done your cat wakes up and the day's page is added to the journal. Sweet dreams! 🌙"],
  de: ["Überspringen ⏭", "Das ist das Zimmer der Katze. Die Blasen über ihrem Kopf sind die fünf Träume von heute.", "Wollknäuel: Ziehe die Knäuel so, dass sich keine Fäden kreuzen.",
    "Gelöst! Jeder Traum bringt 1–3 Sterne: fürs Schaffen, fehlerfrei, für Tempo.", "Verkehrte Welt: Die Katze läuft allein, ein Tippen dreht die Schwerkraft. Diesmal tippen wir nicht …",
    "Die Katze ist gefallen, der Traum zerfallen. 🐾 Mit einem Leben machst du dort weiter, wo du warst; ohne Leben beginnt der Traum von vorn.", "Weiter geht's! Jetzt tippen wir vor jeder Lücke.",
    "Jeden Tag fünf neue Träume. Sind alle fünf geschafft, wacht deine Katze auf und die Tagesseite kommt ins Tagebuch. Träum schön! 🌙"],
  fr: ["Passer ⏭", "Voici la chambre du chat. Les bulles au-dessus de sa tête sont les cinq rêves du jour.", "Pelote emmêlée : fais glisser les pelotes pour qu'aucun fil n'en croise un autre.",
    "Résolu ! Chaque rêve donne 1 à 3 étoiles : pour finir, sans faute, et vite.", "Monde à l'envers : le chat marche seul, une touche inverse la gravité. Cette fois, ne touchons pas…",
    "Le chat est tombé, le rêve s'est dissipé. 🐾 Une vie te permet de reprendre là où tu étais ; sans vie, le rêve recommence.", "On reprend ! Maintenant, touchons avant chaque trou.",
    "Cinq nouveaux rêves chaque jour. Quand les cinq sont finis, ton chat se réveille et la page du jour rejoint le journal. Fais de beaux rêves ! 🌙"],
  it: ["Salta ⏭", "Questa è la stanza del gatto. Le nuvolette sopra la sua testa sono i cinque sogni di oggi.", "Gomitolo: trascina i gomitoli in modo che nessun filo ne incroci un altro.",
    "Risolto! Ogni sogno dà da 1 a 3 stelle: per averlo finito, senza errori, in fretta.", "Mondo capovolto: il gatto cammina da solo e un tocco inverte la gravità. Stavolta non tocchiamo…",
    "Il gatto è caduto, il sogno è svanito. 🐾 Con una vita riprendi da dove eri; senza vite il sogno ricomincia.", "Si riparte! Ora tocchiamo prima di ogni buco.",
    "Cinque sogni nuovi ogni giorno. Finiti tutti e cinque, il gatto si sveglia e la pagina del giorno entra nel diario. Sogni d'oro! 🌙"],
  es: ["Saltar ⏭", "Este es el cuarto del gato. Las burbujas sobre su cabeza son los cinco sueños de hoy.", "Ovillo enredado: arrastra los ovillos para que ningún hilo cruce a otro.",
    "¡Resuelto! Cada sueño da de 1 a 3 estrellas: por terminar, sin fallos y rápido.", "Mundo al revés: el gato camina solo y un toque invierte la gravedad. Esta vez no toquemos…",
    "El gato se cayó y el sueño se deshizo. 🐾 Con una vida sigues donde ibas; sin vidas, el sueño empieza de nuevo.", "¡Seguimos! Ahora toquemos antes de cada hueco.",
    "Cinco sueños nuevos cada día. Cuando acabes los cinco, tu gato despierta y la página del día se añade al diario. ¡Dulces sueños! 🌙"],
  pt: ["Saltar ⏭", "Este é o quarto do gato. As bolhas por cima da cabeça dele são os cinco sonhos de hoje.", "Novelo emaranhado: arrasta os novelos para que nenhum fio cruze outro.",
    "Resolvido! Cada sonho dá 1 a 3 estrelas: por acabar, sem falhas e depressa.", "Mundo às avessas: o gato anda sozinho e um toque inverte a gravidade. Desta vez não vamos tocar…",
    "O gato caiu e o sonho desfez-se. 🐾 Com uma vida continuas onde estavas; sem vidas, o sonho recomeça.", "Continuamos! Agora tocamos antes de cada buraco.",
    "Cinco sonhos novos todos os dias. Quando os cinco acabarem, o gato acorda e a página do dia entra no diário. Bons sonhos! 🌙"],
  nl: ["Overslaan ⏭", "Dit is de kamer van de kat. De wolkjes boven zijn kop zijn de vijf dromen van vandaag.", "Wolkluwen: sleep de bolletjes zo dat geen draad een andere kruist.",
    "Opgelost! Elke droom geeft 1–3 sterren: voor uitspelen, foutloos en snel zijn.", "Omgekeerde wereld: de kat loopt vanzelf en een tik draait de zwaartekracht om. Deze keer tikken we niet…",
    "De kat viel en de droom viel uiteen. 🐾 Met één leven ga je verder waar je was; zonder levens begint de droom opnieuw.", "We gaan verder! Nu tikken we vóór elk gat.",
    "Elke dag vijf nieuwe dromen. Zijn alle vijf klaar, dan wordt je kat wakker en komt de pagina van de dag in het dagboek. Welterusten! 🌙"],
  pl: ["Pomiń ⏭", "To pokój kota. Dymki nad jego głową to pięć dzisiejszych snów.", "Splątana włóczka: przeciągaj kłębki tak, by żadna nitka nie krzyżowała się z inną.",
    "Rozwiązane! Każdy sen daje 1–3 gwiazdki: za ukończenie, bez błędu i szybko.", "Odwrócony świat: kot idzie sam, a dotknięcie odwraca grawitację. Tym razem nie dotykajmy…",
    "Kot spadł i sen się rozpadł. 🐾 Za jedno życie grasz dalej od tego miejsca; bez żyć sen zaczyna się od nowa.", "Gramy dalej! Teraz dotykamy przed każdą dziurą.",
    "Codziennie pięć nowych snów. Gdy skończysz wszystkie pięć, kot się budzi, a strona dnia trafia do dziennika. Słodkich snów! 🌙"],
  ru: ["Пропустить ⏭", "Это комната кошки. Облачка над её головой — пять сегодняшних снов.", "Клубок: перетаскивай клубки так, чтобы нитки не пересекались.",
    "Готово! Каждый сон даёт 1–3 звезды: за прохождение, без ошибок и быстро.", "Мир вверх ногами: кошка идёт сама, касание переворачивает гравитацию. На этот раз не касаемся…",
    "Кошка упала, и сон рассыпался. 🐾 Потрать жизнь — и продолжай с того же места; без жизней сон начнётся заново.", "Продолжаем! Теперь касаемся перед каждой щелью.",
    "Каждый день пять новых снов. Когда все пять пройдены, кошка просыпается, а страница дня попадает в дневник. Сладких снов! 🌙"],
  zh: ["跳过 ⏭", "这是猫咪的房间。它头顶的泡泡就是今天的五个梦。", "毛线团：拖动毛线球，让线都不交叉。",
    "解开了！每个梦给 1–3 颗星：完成、零失误、够迅速。", "颠倒世界：猫咪自己走，点一下就翻转重力。这次我们先不点……",
    "猫咪掉下去了，梦散了。🐾 用一条命就能从原处继续；没有命时，梦会从头开始。", "从原处继续！现在每个空隙前都点一下。",
    "每天五个新梦。五个都完成后，猫咪醒来，当天的一页加入梦日记。做个好梦！🌙"],
  ja: ["スキップ ⏭", "ここはねこの部屋。頭の上の吹き出しが今日の5つの夢です。", "毛糸玉：糸が交差しないように毛糸玉をドラッグしよう。",
    "ほどけた！夢ごとに星1〜3つ：クリア、ノーミス、すばやく。", "さかさま世界：ねこは自分で歩き、タップで重力が反転。今回はタップしないでみよう…",
    "ねこが落ちて夢がくずれた。🐾 命をひとつ使えば続きから。命がなければ夢は最初から。", "続きから！今度はすき間の前でタップしよう。",
    "毎日5つの新しい夢。5つ終えるとねこが目を覚まし、その日のページが夢日記に。おやすみなさい！🌙"],
  ko: ["건너뛰기 ⏭", "여기는 고양이의 방이에요. 머리 위 방울들이 오늘의 꿈 다섯 개예요.", "털실 뭉치: 실이 서로 교차하지 않게 털실 공을 끌어요.",
    "풀었어요! 꿈마다 별 1~3개: 완료, 실수 없이, 빠르게.", "거꾸로 세상: 고양이는 혼자 걷고, 누르면 중력이 뒤집혀요. 이번엔 누르지 말아 볼게요…",
    "고양이가 떨어져 꿈이 흩어졌어요. 🐾 목숨 하나로 하던 곳부터 이어 가요. 목숨이 없으면 꿈이 처음부터 시작돼요.", "이어서 해요! 이제 틈 앞에서 눌러요.",
    "매일 새 꿈 다섯 개. 다섯 개를 마치면 고양이가 깨어나고 그날의 페이지가 일기장에 담겨요. 좋은 꿈 꾸세요! 🌙"],
  ar: ["تخطَّ ⏭", "هذه غرفة القط. الفقاعات فوق رأسه هي أحلام اليوم الخمسة.", "كُبّة الصوف: اسحب الكرات حتى لا يتقاطع أي خيط مع آخر.",
    "حُلّت! كل حلم يمنح من 1 إلى 3 نجوم: للإكمال، وبلا أخطاء، وبسرعة.", "عالم مقلوب: القط يمشي وحده ولمسة تقلب الجاذبية. هذه المرة لن نلمس…",
    "سقط القط وتبدّد الحلم. 🐾 أنفق روحًا وتابع من حيث توقفت؛ وإن لم تبقَ أرواح يبدأ الحلم من جديد.", "نتابع! الآن نلمس قبل كل فجوة.",
    "خمسة أحلام جديدة كل يوم. حين تنتهي الخمسة يستيقظ قطّك وتُضاف صفحة اليوم إلى الدفتر. أحلامًا سعيدة! 🌙"],
  hi: ["छोड़ें ⏭", "यह बिल्ली का कमरा है। उसके सिर के ऊपर के बुलबुले आज के पाँच सपने हैं।", "ऊन का गोला: गोलों को खींचें ताकि कोई धागा दूसरे को न काटे।",
    "सुलझ गया! हर सपना 1–3 तारे देता है: पूरा करने, बिना चूके और तेज़ी के लिए।", "उल्टी दुनिया: बिल्ली खुद चलती है, छूते ही गुरुत्व पलटता है। इस बार नहीं छूते…",
    "बिल्ली गिर गई, सपना बिखर गया। 🐾 एक जान देकर वहीं से आगे खेलें; जानें न हों तो सपना शुरू से होता है।", "वहीं से आगे! अब हर खाली जगह से पहले छुएँगे।",
    "हर दिन पाँच नए सपने। पाँचों पूरे होते ही बिल्ली जागती है और दिन का पन्ना डायरी में जुड़ता है। मीठे सपने! 🌙"],
  id: ["Lewati ⏭", "Ini kamar si kucing. Gelembung di atas kepalanya adalah lima mimpi hari ini.", "Gulungan benang: seret gulungannya agar tidak ada benang yang bersilangan.",
    "Terurai! Tiap mimpi memberi 1–3 bintang: selesai, tanpa gagal, dan cepat.", "Dunia terbalik: kucing berjalan sendiri dan ketukan membalik gravitasi. Kali ini kita tidak mengetuk…",
    "Kucing jatuh, mimpinya buyar. 🐾 Pakai satu nyawa untuk lanjut dari tempat tadi; tanpa nyawa, mimpi mulai dari awal.", "Lanjut! Sekarang kita ketuk sebelum tiap celah.",
    "Lima mimpi baru setiap hari. Setelah kelimanya selesai, kucingmu bangun dan halaman hari itu masuk ke buku harian. Mimpi indah! 🌙"],
};
const DEMO_ANAHTAR = ["demo.gec", "demo.oda", "demo.yun", "demo.yildiz", "demo.ters", "demo.can", "demo.devam", "demo.son"];
Object.entries(DEMO_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; DEMO_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });

(function () {
  let it = null, bekleS = 0, kosul = null, dtSon = 0, yaziAnahtar = "", surukleniyor = false;
  let otoDokun = false, donus = 0, basKalan = 0;   // Ters dünya'nın son bölümü: kapanış yazısı boyunca da kedi düşmesin
  const el = { x: 200, y: 560, a: 0, bas: false };

  function yaz(k) {
    yaziAnahtar = k;
    const e = $("egitim-yazi"); e.textContent = t(k); goster("egitim-yazi", true);
    e.classList.remove("yeni"); void e.offsetWidth; e.classList.add("yeni");
  }
  function* git(x, y, s) {
    const x0 = el.x, y0 = el.y; let u = 0;
    while (u < s) {
      u += dtSon; const e = yumusak(Math.min(1, u / s));
      el.x = lerp(x0, x, e); el.y = lerp(y0, y, e);
      if (surukleniyor && ruya) ruya.modul.surukle({ x: el.x, y: el.y });
      yield 0;
    }
  }
  function* belir(hedef) { while (Math.abs(el.a - hedef) > .02) { el.a += (hedef - el.a) * Math.min(1, dtSon * 6); yield 0; } el.a = hedef; }
  function* dokun() { el.bas = true; yield .22; el.bas = false; yield .12; }

  function* senaryo() {
    // 1) oda
    durum = "oda"; ruya = null;
    ["giris", "alt", "kart", "bilgi", "album"].forEach(id => goster(id, false));
    goster("ust", true); goster("oda-alt", true); odaArayuz();
    yaz("demo.oda");
    yield* belir(1);
    yield 1.6;
    const s = siradakiRuya(), b = BALON_YER[s >= 0 ? s : 0];
    yield* git(b.x, b.y + 6, .9);
    yield* dokun();
    // 2) Yün yumağı (sabit tohum, en kolay)
    ruyaAc(0, { tur: "yun", tohum: 4242, z: 0 });
    yaz("demo.yun");
    yield 1.3;
    let n = 0;
    while (ruya && !ruya.modul.bitti && n < 16) {
      const h = ruya.modul.otoHamle && ruya.modul.otoHamle();
      if (!h) { yield .25; n++; continue; }
      yield* git(h.a.x, h.a.y, .55);
      el.bas = true; ruya.modul.bas({ x: h.a.x, y: h.a.y }); surukleniyor = true;
      yield .12;
      yield* git(h.b.x, h.b.y, .8);
      surukleniyor = false; ruya.modul.birak({ x: h.b.x, y: h.b.y }); el.bas = false;
      yield .5; n++;
    }
    yield () => !ruya || ruya.faz === "sonuc";
    yaz("demo.yildiz");
    yield 3;
    // 3) Ters dünya: bilerek düş → can → kaldığın yerden
    ruyaAc(1, { tur: "yercekimi", tohum: 5151, z: 0 });
    yaz("demo.ters");
    yield* git(200, 440, .7);
    yield () => !ruya || ruya.faz === "dagildi";
    yaz("demo.can");
    if (demo) { demo.can = CAN_BASLANGIC - 1; canGoster("azaldi"); }
    yield 3.8;
    yaz("demo.devam");
    if (ruya) { ruya.modul.devam(); ruya.faz = "oyun"; ton(660, .2, "sine", .05); ton(880, .3, "sine", .04, .1); }
    donus = 0; otoDokun = true;   // dokunuşlar guncelle()'de; kapanışa kadar sürer
    yield () => !ruya || donus >= 3 || ruya.faz === "bitis" || ruya.faz === "sonuc";
    yield 1.4;
    yaz("demo.son");
    yield* belir(0);
    yield 3.4;
  }

  function guncelle(dt) {
    if (dilListeAcikMi()) return;
    dtSon = dt;
    if (otoDokun && ruya) {
      if (ruya.faz === "dagildi") { ruya.modul.devam(); ruya.faz = "oyun"; }
      if (ruya.faz === "oyun" && ruya.modul.otoHamle && ruya.modul.otoHamle()) { ruya.modul.bas({ x: el.x, y: el.y }); el.bas = true; basKalan = .22; donus++; }
    }
    if (basKalan > 0 && (basKalan -= dt) <= 0) el.bas = false;
    if (bekleS > 0) { bekleS -= dt; return; }
    if (kosul) { if (!kosul()) return; kosul = null; }
    const r = it.next();
    if (r.done) { kapat(); return; }
    const v = r.value;
    if (typeof v === "number") bekleS = v;
    else if (typeof v === "function") kosul = v;
  }
  function ciz(c) { if (el.a > .02) elCiz(c, el.x, el.y, el.bas, el.a); }

  // Örnek oynanış gerçek oynama süresine sayılmasın: çekirdeğin süre sayacı (cekicilik.js tik) yalnız sayfa "görünür" iken ilerler.
  // Oynanış boyunca visibilityState "hidden" gösterilir; bitince özellik silinip sayaç sıfırlanır (çekirdek değişmez, geçici çözüm).
  function sureSayaciDurdur(dur) {
    try {
      if (dur) Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      else delete document.visibilityState;
      document.dispatchEvent(new Event("visibilitychange"));
    } catch (e) {}
  }
  function baslat() {
    if (demo) return;
    sureSayaciDurdur(true);
    sesBaslat();
    if (typeof ayarAcikMi === "function" && ayarAcikMi()) ayarlarKapat();
    it = senaryo(); bekleS = 0; kosul = null; surukleniyor = false; otoDokun = false; donus = 0; basKalan = 0;
    el.x = 200; el.y = 560; el.a = 0; el.bas = false;
    demo = { can: CAN_BASLANGIC, guncelle, ciz, dagildi() {}, ruyaBitti() {}, dilDegisti() { if (yaziAnahtar) $("egitim-yazi").textContent = t(yaziAnahtar); } };
    document.body.classList.add("demo");
    goster("b-ornek-gec", true);
  }
  function kapat() {
    if (!demo) return;
    demo = null; it = null; yaziAnahtar = ""; surukleniyor = false; otoDokun = false;
    sureSayaciDurdur(false);
    document.body.classList.remove("demo");
    goster("egitim-yazi", false); goster("b-ornek-gec", false); goster("ipucu", false);
    ruya = null; kartTur = null; durum = "giris";
    ["ust", "alt", "oda-alt", "kart", "bilgi", "album"].forEach(id => goster(id, false));
    goster("giris", true);
    canGoster(); sesDurum();
  }
  window.ornekOynanisBaslat = baslat;
  window.ornekOynanisKapat = kapat;
  $("b-ornek").addEventListener("click", baslat);
  $("b-ornek-gec").addEventListener("click", kapat);
})();
