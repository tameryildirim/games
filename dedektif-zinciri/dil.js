"use strict";
// Dedektif Zinciri · arayüz ve ipucu kalıpları (tr + en). Eksik anahtar önce en'e düşer.
// Not: Türkçede ek uyumu sorunu çıkmasın diye kişi adları yalnız yalın halde kullanılır; oda adları -de hallerini YER_DE_TR'den alır.
const YER_DE_TR = {
  liman: ["İskele'de", "Gümrük Ambarı'nda", "Balıkçı Barakası'nda", "Fener'de", "Liman Ofisi'nde"],
  otel: ["Lobi'de", "Kış Bahçesi'nde", "Mutfak'ta", "Çatı Katı'nda", "Bodrum'da"],
  tiyatro: ["Sahne'de", "Kulis'te", "Loca'da", "Kostüm Odası'nda", "Bodrum'da"],
  muze: ["Heykel Salonu'nda", "Arşiv'de", "Bahçe'de", "Restorasyon Atölyesi'nde", "Kasa Dairesi'nde"],
  tren: ["Yemekli Vagon'da", "Yataklı Vagon'da", "Lokomotif'te", "Bagaj Vagonu'nda", "Posta Vagonu'nda"],
  konak: ["Kütüphane'de", "Salon'da", "Sera'da", "Şarap Mahzeni'nde", "Çalışma Odası'nda"],
  hastane: ["Koğuş'ta", "Laboratuvar'da", "Bahçe'de", "Eczane'de", "Müdür Odası'nda"],
  kabare: ["Bar'da", "Sahne'de", "Soyunma Odası'nda", "Teras'ta", "Kasa Odası'nda"],
  rasat: ["Kubbe'de", "Kütüphane'de", "Laboratuvar'da", "Bahçe'de", "Mahzen'de"],
  gemi: ["Güverte'de", "Kamara'da", "Makine Dairesi'nde", "Kaptan Köşkü'nde", "Ambar'da"],
  carsi: ["Han Avlusu'nda", "Çay Ocağı'nda", "Antikacı'da", "Çatı'da", "Mahzen'de"],
  gazete: ["Yazı İşleri'nde", "Matbaa'da", "Arşiv'de", "Çatı'da", "Müdür Odası'nda"]
};

const DIL = {
  tr: {
    ad: "Dedektif Zinciri", baslik: "DEDEKTİF ZİNCİRİ", altyazi: "Her gün tek vaka. Zinciri kırma.", ana: "Ana sayfa", dur: "Duraklat", kapat: "Kapat", geri: "Geri", devam: "Devam", menu: "Menü",
    gunVaka: "Günün vakası", yanDosya: "Yan dosya", arsiv: "Arşiv", golge: "Sırdaş dosyası", rozetler: "Rozetler", nasil: "Nasıl oynanır?", ayarlar: "Ayarlar",
    seri: "{n} günlük seri", seriYok: "Seri başlamadı", enUzun: "En uzun: {n}", rutbe: "Rütbe", xp: "{n} puan",
    vakaNo: "Vaka {n}", yanNo: "Yan dosya {n}", kurban: "Kurban", yer: "Mekân", dosyayiAc: "Dosyayı aç", basla: "Soruşturmayı başlat",
    bugunBitti: "Bugünün vakasını çözdün.", yarin: "Yeni vaka yarın açılır. Şimdilik yan dosyalarla ya da arşivle devam edebilirsin.", kilitYok: "Bugünün vakası hazır.",
    sezonBasla: "Yeni sezon", sezonBitti: "Sezon tamam", zincirBitti: "Zincir tamamlandı!",
    sekmeIfade: "İfadeler", sekmeDelil: "Deliller", sekmeDefter: "Defter", ifadeler: "Şüpheliler", delil: "Deliller", defter: "Not defteri",
    kural: "Kural", suclaBtn: "SUÇLA", ipucuBtn: "İpucu", ipucuHak: "{n} ücretsiz", ipucuUcret: "−1 ★", elenmis: "Elendi", yalanci: "Yalancı?", durust: "Dürüst?", isaretYok: "—",
    onay: "{ad} tutuklansın mı?", evet: "Evet, tutukla", vazgec: "Vazgeç", suclu: "Suçlu", yanlis: "{ad} masumdu!", yanlisAlt: "Yanlış suçlama. {ad} artık aklandı.",
    dogru: "Dava kapandı!", tutuklandi: "Tutuklanan: {ad}", itiraf: "İtiraf", yildiz: "Yıldız", sure: "Süre", ipucuSay: "İpucu", yanlisSay: "Yanlış",
    yeniBelge: "Yeni belge", mozaikParca: "Sırdaş mozaiğinde yeni bir parça açıldı.", xpKazandi: "+{n} puan", rozetKazandi: "Yeni rozet", seriArtti: "Seri: {n} gün",
    sonraki: "Sonraki vaka", yeniden: "Baştan başla", tekrar: "Tekrar oyna", arsivBos: "Henüz çözülmüş vaka yok.", bonusAcik: "Yeni yan dosya",
    ayarSes: "Ses", ayarMuzik: "Müzik ve yağmur", ayarAz: "Az hareket", ayarDil: "Dil", ayarSinirsiz: "Günlük sınırı kaldır", ayarSinirsizAlt: "Hikâyeyi istediğin hızda oynarsın; seri yine günlük sayılır.",
    acik: "Açık", kapali: "Kapalı", otomatik: "Otomatik", duraklatildi: "Duraklatıldı", sayfa: "Sayfa {a}/{b}",
    mozaik: "Sırdaş mozaiği", mozaikAlt: "{n}/60 parça açık", belgeler: "Belgeler", bilgiler: "Bilinenler", belgeYok: "Henüz belge yok.",
    suresiz: "Süre dolmaz. İstediğin kadar düşün.",
    ipucuIfade: "Önemli görünen ifade: {ad}", ipucuDelil: "Önemli görünen delil: {no}. delil", ipucuMasum: "{ad} masum.", ipucuYok: "Verecek başka ipucu kalmadı.",
    rutbeler: ["Çırak", "Stajyer", "Dedektif", "Başdedektif", "Müfettiş", "Başmüfettiş", "Efsane"],
    rutbeAcik: ["Çırak masası", "Masa lambası", "Bitki", "Dosya panosu", "Kedi", "Gramofon", "Kupa ve madalya"],
    rozet: {
      ilk: ["İlk dosya", "İlk vakanı çöz."], seri3: ["Üç gün", "3 gün üst üste vaka çöz."], seri7: ["Bir hafta", "7 günlük seriye ulaş."], seri14: ["İki hafta", "14 günlük seriye ulaş."], seri30: ["Bir ay", "30 günlük seriye ulaş."],
      temiz: ["Kusursuz", "Yanlışsız ve ipucusuz bir vakayı çöz."], ipucusuz5: ["Kendi aklıyla", "Toplam 5 vakayı ipucusuz çöz."], hizli: ["Keskin göz", "Bir vakayı 90 saniyeden kısa sürede çöz."],
      s1: ["Sis Limanı", "Sezon 1'i bitir."], s2: ["Mavi Mühür", "Sezon 2'yi bitir."], s3: ["Sırdaş", "Sezon 3'ü bitir."],
      yan10: ["Yan dosyacı", "10 yan dosya çöz."], arsiv5: ["Arşivci", "Arşivden 5 vaka tekrar çöz."], yarim: ["Yarı yolda", "Mozaiğin 30 parçasını aç."], uc: ["Üç tür", "Alibi, zaman ve yalancı vakalarını en az bir kez çöz."]
    },
    tur: { A: "Yalancı", B: "Alibi", C: "Zaman" },
    turAlt: { A: "Kim yalan söylüyor?", B: "Kim, hangi odada?", C: "Kim, kimden önce?" },
    A: {
      kural: {
        R1: "Suçlu yalan söyler; masumlar her zaman doğruyu söyler.",
        R2: "Tam {k} kişi yalan söylüyor ve suçlu yalancılardan biri.",
        R3: "Tam {k} kişi yalan söylüyor. Suçlu yalancı değil: usta bir sahtekâr doğruyu söyler.",
        R4: "Suçlu yalan söyler. Masumlardan bazıları da yalan söyleyebilir ama en az bir kişi doğruyu söylüyor."
      },
      st: {
        N0: ["O gece orada değildim. Suçlu ben değilim.", "Beni yanlış tanıyorsunuz. Ben yapmadım.", "Yemin ederim, bu işte parmağım yok."],
        A: ["Suçlu {a}. Onu olay yerinde gördüm.", "Bence işi {a} yaptı.", "Gözlerim yanılmıyorsa suçlu {a}."],
        N: ["{a} suçlu değil, bunu biliyorum.", "{a} bu işi yapmış olamaz.", "Yanlış kişiyi arıyorsunuz: {a} suçlu değil."],
        L: ["{a} yalan söylüyor. Gözlerinden belli.", "{a} doğruyu söylemiyor, kesinlikle.", "{a} her şeyi uyduruyor."],
        H: ["{a} dürüst biridir. Her sözüne güvenebilirsiniz.", "{a} doğru söylüyor, ona inanın.", "{a} yalan söylemez."],
        E: ["Suçlu ya {a} ya da {b}. Üçüncü ihtimal yok.", "İşi ya {a} ya da {b} yaptı.", "{a} ile {b} dışında suçlu aramayın."],
        S: ["{a} ile {b} aynı safta: ikisi de doğru söylüyor ya da ikisi de yalan.", "{a} ve {b} ya ikisi birden doğru söylüyor ya da ikisi birden yalan.", "{a} ile {b} aynı hikâyeyi paylaşıyor: ya ikisi de doğrucu ya da ikisi de yalancı."],
        D: ["{a} ile {b} arasında tam bir yalancı var.", "{a} ve {b} birbirinin tersi: biri doğru, biri yalan söylüyor.", "{a} ile {b} aynı anda yalancı ya da aynı anda dürüst olamaz."]
      },
      ob: {
        T: ["Yerde taze bir sigara izmariti bulundu: katil sigara içiyor.", "Gözlük camı kırıntıları: katil gözlük takıyor.", "Perdede bir şapka teli kaldı: katil şapkalı.", "Pencerede bir atkı ipliği: katilin boynunda atkı vardı."],
        F: ["Odada hiç sigara kokusu yok: katil sigara içmiyor.", "Tanık, katilin yüzünü net gördü: gözlüğü yoktu.", "Tanık: katil başı açıktı, şapkası yoktu.", "Tanık: katilin boynunda hiçbir şey yoktu, atkısı yoktu."]
      }
    },
    B: {
      kural: "Her zaman diliminde her odada tek kişi vardı ve kimse aynı odaya iki kez girmedi. Ölüm {t} sularında {r} gerçekleşti: katil o anda orada olandır. Katil dışındakiler doğruyu söylüyor; katil yalan söylüyor.",
      koridor: "Koridor sırası", zaman: "Zaman dilimleri",
      claim: ["{t} sularında {r} idim.", "{t} civarı {r} bulunuyordum.", "Tanıklarım var: {t} sularında {r} idim."],
      claimD: ["{t} sularında {r} idim.", "{t} civarı {r} bulunuyordum.", "{t} sularında {r} oturuyordum."],
      P: ["{t} · Kamera kaydı: {a} {r} görüldü.", "{t} · Kapı defteri: {a} {r} bulundu.", "{t} · Tanık: {a} {r} idi."],
      X: ["{t} · Kapıcı: {a} {r} değildi.", "{t} · Kamera: {a} {r} görünmedi.", "{t} · Tanık: {a} {r} yoktu."],
      J: ["{t} · Duvardan gelen sesler: {a} ile {b} yan yana odalardaydı.", "{t} · Hizmetli: {a} ile {b} bitişik odalardaydı.", "{t} · Kayıt: {a} ile {b} komşu odalarda."],
      tabloIpucu: "Bir hücreye dokunup odayı seç. Katil, ölüm anında cinayet odasında olan kişi."
    },
    C: {
      kural: "Kurban saat durduğunda öldü; ondan önce son kez telefonda canlı duyulmuştu. Telefon görüşmesi ile ölüm anı arasında kurbanı ziyaret eden TEK kişi katildir. Ziyaretler birbirine karışmadı. Katil dışındakiler doğruyu söylüyor; katil yalan söylüyor.",
      etkP: "telefon görüşmesi", etkD: "ölüm anı", etkSira: "Zaman çizelgesi", cizelgeBos: "Olayları sıraya dizmek için dokun.", cizelgeTemizle: "Temizle", erken: "erken", gec: "geç",
      B: ["{a} önce geldi, {b} sonra.", "Önce {a}, sonra {b} içeri girdi.", "{a}, {b} gelmeden önce oradaydı."],
      Bp: ["{a}, telefon görüşmesinden önce geldi.", "{a} telefon çalmadan önce gelmişti.", "{a} ziyaretini telefon görüşmesinden önce yaptı."],
      pB: ["{a}, telefon görüşmesinden sonra geldi.", "Telefon çaldıktan sonra {a} içeri girdi.", "{a} ziyaretini telefon görüşmesinden sonra yaptı."],
      Bd: ["{a}, ölümden önce geldi.", "{a}, saat durmadan önce gelmişti.", "{a} ziyaretini ölüm anından önce yaptı."],
      dB: ["{a}, ölümden sonra geldi.", "Saat durduktan sonra {a} geldi: cesedi o buldu.", "{a} ziyaretini ölüm anından sonra yaptı."],
      Z: ["{a} geldi, hemen ardından {b} geldi: arada kimse yok.", "{a} ile {b} arka arkaya geldi: önce {a}.", "{a} çıktı, {b} hemen girdi."],
      Zp: ["{a} geldi, hemen ardından telefon çaldı.", "{a} gelir gelmez telefon görüşmesi oldu.", "Araya kimse girmeden: önce {a}, sonra telefon."],
      pZ: ["Telefon görüşmesinin hemen ardından {a} geldi.", "Telefon kapanır kapanmaz {a} içeri girdi.", "Telefondan sonra ilk gelen {a} idi."],
      Zd: ["{a} geldi, hemen ardından saat durdu.", "{a} gelir gelmez ölüm gerçekleşti.", "Araya kimse girmeden: önce {a}, sonra ölüm."],
      dZ: ["Saat durur durmaz {a} geldi.", "Ölümün hemen ardından {a} içeri girdi.", "Ölümden sonra ilk gelen {a} idi."],
      me: {
        B_a: ["Önce ben geldim, {b} sonra.", "Ben içeri girdim, {b} daha sonra geldi.", "{b} gelmeden önce ben oradaydım."],
        B_b: ["{a} önce geldi, ben sonra.", "Önce {a}, sonra ben içeri girdim.", "{a} oradaydı; ben ondan sonra geldim."],
        Z_a: ["Ben geldim, hemen ardından {b} geldi: arada kimse yok.", "Ben çıktım, {b} hemen girdi.", "{b} ile ben arka arkaya geldik: önce ben."],
        Z_b: ["{a} geldi, hemen ardından ben geldim: arada kimse yok.", "{a} çıktı, ben hemen girdim.", "{a} ile arka arkaya geldik: önce {a}, sonra ben."],
        Bp: ["Telefon görüşmesinden önce geldim.", "Telefon çalmadan önce oradaydım.", "Ziyaretimi telefon görüşmesinden önce yaptım."],
        pB: ["Telefon görüşmesinden sonra geldim.", "Telefon çaldıktan sonra içeri girdim.", "Ziyaretimi telefon görüşmesinden sonra yaptım."],
        Bd: ["Ölümden önce geldim.", "Saat durmadan önce oradaydım.", "Ziyaretimi ölüm anından önce yaptım."],
        dB: ["Ölümden sonra geldim.", "Saat durduktan sonra geldim.", "Ziyaretimi ölüm anından sonra yaptım."],
        Zp: ["Ben geldim, hemen ardından telefon çaldı.", "Ben gelir gelmez telefon görüşmesi oldu.", "Araya kimse girmeden: önce ben, sonra telefon."],
        pZ: ["Telefon görüşmesinin hemen ardından ben geldim.", "Telefon kapanır kapanmaz ben içeri girdim.", "Telefondan sonra ilk gelen bendim."],
        Zd: ["Ben geldim, hemen ardından saat durdu.", "Ben gelir gelmez ölüm gerçekleşti.", "Araya kimse girmeden: önce ben, sonra ölüm."],
        dZ: ["Saat durur durmaz ben geldim.", "Ölümün hemen ardından ben içeri girdim.", "Ölümden sonra ilk gelen bendim."]
      },
      kaynak: ["Kapı kaydı", "Bekçi defteri", "Tanık"]
    },
    rozetBilgi: "Rozetler: {a}/{b}",
    hedefGoster: "Katil kim?"
  },
  en: {
    ad: "Detective Chain", baslik: "DETECTIVE CHAIN", altyazi: "One case a day. Keep the chain.", ana: "Home", dur: "Pause", kapat: "Close", geri: "Back", devam: "Resume", menu: "Menu",
    gunVaka: "Today's case", yanDosya: "Side file", arsiv: "Archive", golge: "Confidant file", rozetler: "Badges", nasil: "How to play", ayarlar: "Settings",
    seri: "{n}-day streak", seriYok: "No streak yet", enUzun: "Best: {n}", rutbe: "Rank", xp: "{n} pts",
    vakaNo: "Case {n}", yanNo: "Side file {n}", kurban: "Victim", yer: "Scene", dosyayiAc: "Open the file", basla: "Start the investigation",
    bugunBitti: "You solved today's case.", yarin: "A new case opens tomorrow. For now, keep going with side files or the archive.", kilitYok: "Today's case is ready.",
    sezonBasla: "New season", sezonBitti: "Season complete", zincirBitti: "The chain is complete!",
    sekmeIfade: "Statements", sekmeDelil: "Evidence", sekmeDefter: "Notes", ifadeler: "Suspects", delil: "Evidence", defter: "Notebook",
    kural: "Rule", suclaBtn: "ACCUSE", ipucuBtn: "Hint", ipucuHak: "{n} free", ipucuUcret: "−1 ★", elenmis: "Cleared", yalanci: "Liar?", durust: "Honest?", isaretYok: "—",
    onay: "Arrest {ad}?", evet: "Yes, arrest", vazgec: "Cancel", suclu: "Guilty", yanlis: "{ad} was innocent!", yanlisAlt: "Wrong accusation. {ad} is cleared now.",
    dogru: "Case closed!", tutuklandi: "Arrested: {ad}", itiraf: "Confession", yildiz: "Stars", sure: "Time", ipucuSay: "Hints", yanlisSay: "Wrong",
    yeniBelge: "New document", mozaikParca: "A new piece of the Confidant mosaic opened.", xpKazandi: "+{n} pts", rozetKazandi: "New badge", seriArtti: "Streak: {n} days",
    sonraki: "Next case", yeniden: "Restart", tekrar: "Play again", arsivBos: "No solved cases yet.", bonusAcik: "New side file",
    ayarSes: "Sound", ayarMuzik: "Music & rain", ayarAz: "Reduced motion", ayarDil: "Language", ayarSinirsiz: "Remove the daily limit", ayarSinirsizAlt: "Play the story at your own pace; the streak still counts per day.",
    acik: "On", kapali: "Off", otomatik: "Auto", duraklatildi: "Paused", sayfa: "Page {a}/{b}",
    mozaik: "Confidant mosaic", mozaikAlt: "{n}/60 pieces open", belgeler: "Documents", bilgiler: "What we know", belgeYok: "No documents yet.",
    suresiz: "There is no timer. Take your time.",
    ipucuIfade: "This statement looks important: {ad}", ipucuDelil: "This evidence looks important: card {no}", ipucuMasum: "{ad} is innocent.", ipucuYok: "No more hints left to give.",
    rutbeler: ["Apprentice", "Trainee", "Detective", "Senior Detective", "Inspector", "Chief Inspector", "Legend"],
    rutbeAcik: ["Apprentice desk", "Desk lamp", "Plant", "Case board", "Cat", "Gramophone", "Trophy and medal"],
    rozet: {
      ilk: ["First file", "Solve your first case."], seri3: ["Three days", "Solve cases 3 days in a row."], seri7: ["One week", "Reach a 7-day streak."], seri14: ["Two weeks", "Reach a 14-day streak."], seri30: ["One month", "Reach a 30-day streak."],
      temiz: ["Flawless", "Solve a case with no wrong accusation and no hints."], ipucusuz5: ["On your own", "Solve 5 cases in total without hints."], hizli: ["Sharp eye", "Solve a case in under 90 seconds."],
      s1: ["Fog Harbor", "Finish Season 1."], s2: ["Blue Seal", "Finish Season 2."], s3: ["Confidant", "Finish Season 3."],
      yan10: ["Side-filer", "Solve 10 side files."], arsiv5: ["Archivist", "Replay 5 cases from the archive."], yarim: ["Halfway", "Open 30 pieces of the mosaic."], uc: ["Three kinds", "Solve at least one Liar, Alibi and Timeline case."]
    },
    tur: { A: "Liar", B: "Alibi", C: "Timeline" },
    turAlt: { A: "Who is lying?", B: "Who, in which room?", C: "Who, before whom?" },
    A: {
      kural: {
        R1: "The culprit lies; the innocent always tell the truth.",
        R2: "Exactly {k} people are lying, and the culprit is one of the liars.",
        R3: "Exactly {k} people are lying. The culprit is not a liar: a skilled fraud tells the truth.",
        R4: "The culprit lies. Some innocents may lie too, but at least one person tells the truth."
      },
      st: {
        N0: ["I wasn't there that night. I'm not the culprit.", "You've got me wrong. I didn't do it.", "I swear I had no hand in this."],
        A: ["It's {a}. I saw them at the scene.", "I think {a} did it.", "If my eyes don't fool me, it's {a}."],
        N: ["{a} isn't the culprit, I know that.", "{a} couldn't have done this.", "You're looking at the wrong person: {a} is not the culprit."],
        L: ["{a} is lying. It's in the eyes.", "{a} isn't telling the truth, absolutely.", "{a} is making it all up."],
        H: ["{a} is honest. You can trust every word.", "{a} is telling the truth, believe it.", "{a} doesn't lie."],
        E: ["It's either {a} or {b}. There is no third option.", "Either {a} or {b} did it.", "Don't look beyond {a} and {b}."],
        S: ["{a} and {b} are on the same side: both honest or both lying.", "{a} and {b} either both tell the truth or both lie.", "{a} and {b} share the same story: both truthful or both liars."],
        D: ["Exactly one of {a} and {b} is a liar.", "{a} and {b} are opposites: one truthful, one lying.", "{a} and {b} can't both lie or both be honest."]
      },
      ob: {
        T: ["A fresh cigarette butt on the floor: the culprit smokes.", "Shards of lens glass: the culprit wears glasses.", "A hat fiber on the curtain: the culprit wears a hat.", "A scarf thread on the window: the culprit wore a scarf."],
        F: ["No smell of smoke in the room: the culprit doesn't smoke.", "A witness saw the culprit's face clearly: no glasses.", "Witness: the culprit was bareheaded, no hat.", "Witness: nothing around the culprit's neck, no scarf."]
      }
    },
    B: {
      kural: "In every time slot each room held exactly one person and no one entered the same room twice. The death happened around {t} {r}: the culprit is whoever was there at that moment. Everyone but the culprit tells the truth; the culprit lies.",
      koridor: "Corridor order", zaman: "Time slots",
      claim: ["Around {t} I was {r}.", "Near {t} I was {r}.", "There are witnesses I was {r} at {t}."],
      claimD: ["Around {t} I was {r}.", "Near {t} I was {r}.", "Around {t} I was sitting {r}."],
      P: ["{t} · Camera log: {a} seen {r}.", "{t} · Door ledger: {a} was {r}.", "{t} · Witness: {a} was {r}."],
      X: ["{t} · Doorman: {a} was not {r}.", "{t} · Camera: {a} was not seen {r}.", "{t} · Witness: {a} was not {r}."],
      J: ["{t} · Sounds through the wall: {a} and {b} were in neighboring rooms.", "{t} · Attendant: {a} and {b} were in adjacent rooms.", "{t} · Log: {a} and {b} were in rooms side by side."],
      tabloIpucu: "Tap a cell to pick a room. The culprit is whoever was in the crime room at the moment of death."
    },
    C: {
      kural: "The victim died when the clock stopped; before that, the victim was last heard alive on the phone. The ONLY person who visited between the phone call and the moment of death is the culprit. Visits never overlapped. Everyone but the culprit tells the truth; the culprit lies.",
      etkP: "phone call", etkD: "moment of death", etkSira: "Timeline", cizelgeBos: "Tap events to put them in order.", cizelgeTemizle: "Clear", erken: "early", gec: "late",
      B: ["{a} came first, {b} later.", "First {a}, then {b} went in.", "{a} was there before {b} came."],
      Bp: ["{a} came before the phone call.", "{a} had arrived before the phone rang.", "{a}'s visit was before the phone call."],
      pB: ["{a} came after the phone call.", "After the phone rang, {a} came in.", "{a}'s visit was after the phone call."],
      Bd: ["{a} came before the death.", "{a} had arrived before the clock stopped.", "{a}'s visit was before the moment of death."],
      dB: ["{a} came after the death.", "After the clock stopped, {a} came: {a} found the body.", "{a}'s visit was after the moment of death."],
      Z: ["{a} came, and right after, {b}: nobody in between.", "{a} and {b} came back to back: {a} first.", "Right after {a}, {b} went in."],
      Zp: ["{a} came, and right after, the phone rang.", "As soon as {a} came, the phone call happened.", "After {a}, with nobody between, the phone rang."],
      pZ: ["Right after the phone call, {a} came.", "As soon as the call ended, {a} went in.", "After the phone call, the first to come was {a}."],
      Zd: ["{a} came, and right after, the clock stopped.", "As soon as {a} came, the death happened.", "After {a}, with nobody between, the death occurred."],
      dZ: ["As soon as the clock stopped, {a} came.", "Right after the death, {a} went in.", "After the death, the first to come was {a}."],
      me: {
        B_a: ["I came first, {b} later.", "I went in; {b} came later.", "I was there before {b} came."],
        B_b: ["{a} came first, I came later.", "First {a}, then I went in.", "{a} was there; I came after."],
        Z_a: ["I came, and right after, {b}: nobody in between.", "I left, {b} went right in.", "{b} and I came back to back: me first."],
        Z_b: ["{a} came, and right after, I came: nobody in between.", "{a} left, I went right in.", "{a} and I came back to back: {a} first."],
        Bp: ["I came before the phone call.", "I was there before the phone rang.", "My visit was before the phone call."],
        pB: ["I came after the phone call.", "After the phone rang, I went in.", "My visit was after the phone call."],
        Bd: ["I came before the death.", "I was there before the clock stopped.", "My visit was before the moment of death."],
        dB: ["I came after the death.", "I came after the clock stopped.", "My visit was after the moment of death."],
        Zp: ["I came, and right after, the phone rang.", "As soon as I came, the phone call happened.", "After me, with nobody between, the phone rang."],
        pZ: ["Right after the phone call, I came.", "As soon as the call ended, I went in.", "After the phone call, the first to come was me."],
        Zd: ["I came, and right after, the clock stopped.", "As soon as I came, the death happened.", "After me, with nobody between, the death occurred."],
        dZ: ["As soon as the clock stopped, I came.", "Right after the death, I went in.", "After the death, the first to come was me."]
      },
      kaynak: ["Door log", "Watchman's book", "Witness"]
    },
    rozetBilgi: "Badges: {a}/{b}",
    hedefGoster: "Who did it?"
  }
};
const DIL_SIRA = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
if (typeof module !== "undefined") module.exports = { DIL, YER_DE_TR, DIL_SIRA };
