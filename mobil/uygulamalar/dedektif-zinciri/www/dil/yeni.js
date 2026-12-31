"use strict";
// Dedektif Zinciri · ek metinler (tr + en = KAYNAK). Diğer 14 dil dil/<kod>.js içinde DIL.<kod> = {…} olarak, dil.js + bu dosyadaki
// DIL.en ile AYNI yapıda tam çevrilir (anahtar eksiği test/testler.js'te denetlenir). {yer} {tutucular} ve <b>,<br> etiketleri korunur.
Object.assign(DIL.tr, {
  ogretA: "İpucu: bir şüpheliye dokun, ifadesini oku. Kuralı unutma: kim yalan söylüyor, kim doğru?",
  ogretB: "İpucu: Defter sekmesindeki tabloya odaları işle. Ölüm anında cinayet odasında kim varsa o suçlu.",
  ogretC: "İpucu: Defter sekmesinde olayları sıraya diz. Telefon ile ölüm arasında gelen tek kişi suçlu.",
  ipucuAcik: "Bugünkü ücretsiz ipucun hazır.", ipucuUcretliNot: "Bugünkü ücretsiz ipucu bitti. Her yeni ipucu 1 yıldız götürür.",
  dilAd: "Türkçe", delilTek: "Delil", cizelge: "Sıra", odaHarf: "Oda", hucre: "Hücre", kapaliBelge: "???", nehir: "Kimdir bu?", zamanSn: "{n} sn", ayarTamam: "Ayarlar kaydedilir.",
  kilitliVaka: "Bugünün vakası çözüldü", arsivNot: "Arşiv tekrarları seriyi etkilemez.", sezonDevam: "Hikâye devam ediyor…", hikayeBitti: "Zincirin tüm vakalarını çözdün.", ilkAcilis: "Hoş geldin, dedektif.",
  yerIn: "{r} içinde", dilSec: "Dil", demoBtn: "▶ Demo izle", nasilBtn: "❓ Nasıl oynanır?", hikayeNot: "Vaka hikâyeleri henüz bu dilde değil; İngilizce gösterilir.",
  harita: "Harita", sandik: "Sandık", album: "Albüm", susler: "Süsler", bilgi: "Bilgi kartları", ogretmen: "Öğretmen / ebeveyn", koleksiyon: "Koleksiyon",
  yer: {
    liman: ["İskele", "Gümrük Ambarı", "Balıkçı Barakası", "Fener", "Liman Ofisi"], otel: ["Lobi", "Kış Bahçesi", "Mutfak", "Çatı Katı", "Bodrum"],
    tiyatro: ["Sahne", "Kulis", "Loca", "Kostüm Odası", "Bodrum"], muze: ["Heykel Salonu", "Arşiv", "Bahçe", "Restorasyon Atölyesi", "Kasa Dairesi"],
    tren: ["Yemekli Vagon", "Yataklı Vagon", "Lokomotif", "Bagaj Vagonu", "Posta Vagonu"], konak: ["Kütüphane", "Salon", "Sera", "Şarap Mahzeni", "Çalışma Odası"],
    hastane: ["Koğuş", "Laboratuvar", "Bahçe", "Eczane", "Müdür Odası"], kabare: ["Bar", "Sahne", "Soyunma Odası", "Teras", "Kasa Odası"],
    rasat: ["Kubbe", "Kütüphane", "Laboratuvar", "Bahçe", "Mahzen"], gemi: ["Güverte", "Kamara", "Makine Dairesi", "Kaptan Köşkü", "Ambar"],
    carsi: ["Han Avlusu", "Çay Ocağı", "Antikacı", "Çatı", "Mahzen"], gazete: ["Yazı İşleri", "Matbaa", "Arşiv", "Çatı", "Müdür Odası"]
  },
  nh: {
    baslik: "Nasıl oynanır?", onceki: "Geri", sonraki: "İleri", tamam: "Anladım", izle: "▶ Demoyu izle", sayfa: "{a} / {b}",
    s: [
      { b: "Amaç", m: "Her gün tek bir vaka açılır. Biri öldü ve şüphelilerden <b>yalnız biri</b> suçlu. Şüphelilerin ifadelerini oku, delilleri incele ve suçluyu bul.<br>Vakalar bir <b>zincir</b> oluşturur: günün vakasını çözünce ertesi gün hikâye devam eder ve serin uzar. Bir günü kaçırırsan seri kırılır ama çözdüğün vakalar kalır." },
      { b: "Üç sekme", m: "<b>İfadeler</b> — bir şüpheliye dokun, ne dediğini oku. İşaret düğmesiyle onu <b>Yalancı?</b>, <b>Dürüst?</b> ya da <b>Elendi</b> diye işaretle.<br><b>Deliller</b> — her zaman doğru olan nesneler ve kayıtlar.<br><b>Defter</b> — kendi çalışma alanın: liste, oda tablosu ya da zaman çizelgesi. Sen suçlayana kadar hiçbir şey denetlenmez." },
      { b: "Yalancı vakaları", m: "Her vakanın üstünde bir <b>kural</b> yazar, örneğin «Suçlu yalan söyler; masumlar her zaman doğruyu söyler.» Yalancının sözü yanlış, dürüstün sözü doğrudur.<br><b>Örnek.</b> Ayla: «Berk yalan söylüyor.» · Berk: «Suçlu ben değilim.» · Cem: «Deniz dürüst.» · Deniz: «Suçlu Ayla ya da Cem.»<br><b>1.</b> Yalnız bir kişi yalan söylüyor: suçlu.<br><b>2.</b> Berk yalancı olsaydı suçlu o olurdu; o zaman Deniz dürüst olurdu. Ama Deniz «Ayla ya da Cem» diyor: çelişki! Demek Berk dürüst.<br><b>3.</b> Berk dürüstse Ayla'nın «Berk yalan söylüyor» sözü yanlıştır: Ayla yalancı, yani suçlu. Deniz'in sözü de tutuyor. Vaka çözüldü." },
      { b: "Alibi vakaları", m: "<b>Alibi</b> vakalarında her şüpheli üç zamanda nerede olduğunu söyler. Suçlu dışında herkes doğruyu söyler; suçlu kilit anda yalan söyler. Her oda, her zaman diliminde tek kişiyle doluydu ve kimse aynı odaya iki kez girmedi.<br><b>Örnek.</b> Odalar: A Salon, B Çalışma Odası, C Bahçe. Ölüm 21:30'da B'de. Deliller: «21:00 · Ayla Salon'daydı», «21:30 · Berk Salon'daydı», «21:30 · Ayla Bahçe'deydi».<br><b>1.</b> 21:30'da Berk Salon'da, Ayla Bahçe'de: B'de olabilecek tek kişi Cem.<br><b>2.</b> Cem «21:30'da Bahçe'deydim» diyor ama orada Ayla vardı (bir odada tek kişi): Cem yalan söylüyor. Suçlu Cem." },
      { b: "Zaman vakaları", m: "<b>Zaman</b> vakalarında kurban, telefonda canlı duyulduktan sonra ölür. <b>Telefon ile ölüm arasında</b> gelen TEK kişi suçludur. Ziyaretler birbirine karışmaz.<br><b>Örnek.</b> Deliller: «Berk telefondan önce geldi», «Telefondan hemen sonra Cem geldi», «Ayla ölümden sonra geldi».<br><b>1.</b> Sıra: Berk · ☎ telefon · Cem · ☠ ölüm · Ayla.<br><b>2.</b> Telefon ile ölüm arasında yalnız Cem var: suçlu Cem. Defter sekmesinde olayları bu sırayla dizebilirsin." },
      { b: "İpucu, yıldız, ödül", m: "Her vaka en çok <b>3 yıldız</b> verir; her yanlış suçlama ve her ücretli ipucu 1 yıldız götürür (en az 1 kalır). Günde bir ücretsiz ipucun var: önemli bir ifadeyi ya da delili gösterir veya bir masumu aklar.<br>Çözdüğün her hikâye vakası <b>Sırdaş mozaiğinde</b> yeni bir parça açar. Puan, rütbe, rozet, harita, yıldız sandığı, albüm ve süsler de buradan gelir." },
      { b: "Sık yapılan hatalar", m: "• Kuralı okumadan ifadeye inanmak.<br>• Bazı kurallarda suçlunun doğru söyleyebileceğini unutmak («usta sahtekâr»).<br>• Bütün ifadeleri denemeden suçlamak.<br>• Alibide: bir odada aynı anda tek kişi olduğunu unutmak.<br>• Zamanda: telefon ve ölüm anını olay sayıp sıraya koymayı unutmak.<br>Yanlış suçlama vakayı bitirmez: şüpheli aklanır ve devam edersin; yalnız bir yıldıza mal olur." }
    ]
  },
  demo: {
    oner: { b: "Kısa bir demo ister misin?", m: "Dedektif bir vakayı kendi başına çözer ve her adımın nedenini anlatır. Yaklaşık bir dakika sürer.", izle: "▶ Demoyu izle", atla: "Şimdilik geç" },
    baslik: "Demo vaka: Küçük iskele", atla: "Atla ▶▶", tekrar: "↻ Tekrar izle", bitir: "Oynamaya başla", izliyor: "Demo oynuyor — dokunmana gerek yok",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Balıkçı", "Fenerci", "Tayfa", "Hamal"], kurban: "Kaptan Rey|iskele sorumlusu", itiraf: "Ayla, kaptanın kaçak yükünü fark ettiğini öğrenince onu iskeleden itti.", kanca: "Demo vakası: gerçek ilerlemene bir şey yazılmaz.",
    d: [
      "Hoş geldin! Küçük bir vakayı birlikte çözelim. Dedektif kendi kendine dokunacak; sen yalnız izle ve öğren.",
      "Önce kural: suçlu yalan söyler, diğer herkes doğruyu söyler. Yani tam bir kişi yalan söylüyor.",
      "Ayla diyor ki: «Berk yalan söylüyor.» Bunu aklımızda tutalım.",
      "Berk diyor ki: «Suçlu ben değilim.»",
      "Deniz diyor ki: «Suçlu Ayla ya da Cem.»",
      "Bir fikri deneyelim: Berk yalancı olsun. O zaman suçlu Berk, Deniz de dürüst olur. Ama Deniz suçlunun Ayla ya da Cem olduğunu söylüyor, Berk'i demiyor. Çelişki!",
      "Demek Berk yalancı değil. Onu «Dürüst» diye işaretliyoruz.",
      "Berk dürüstse Ayla'nın «Berk yalan söylüyor» sözü yanlıştır. Yanlış söyleyen yalancıdır; yalancı da suçludur.",
      "Ayla'yı «Yalancı» olarak işaretliyoruz.",
      "Deniz'le doğrulayalım: «Ayla ya da Cem» doğru, çünkü suçlu Ayla. Her şey birbirini tutuyor.",
      "Hepsi uyuştuğu için Ayla'yı suçluyoruz. Ancak emin olunca suçla: yanlış suçlama 1 yıldıza mal olur.",
      "Evet, tutuklansın!",
      "Dava kapandı! Yalancı vakalarının mantığı bu. Alibi ve zaman vakaları «Nasıl oynanır?» ekranında anlatılıyor."
    ]
  },
  bal: {
    kural: "Vakanın kuralı burada. Her şey ona dayanır.", sup: "Bir şüpheliye dokun, ifadesini dinle.", sek: "Sekmelerden delillere ve defterine geç.",
    isaret: "Ne düşündüğünü işaretle: Yalancı?, Dürüst? ya da Elendi.", sucla: "Emin misin? SUÇLA'ya bas. Yanlış suçlama 1 yıldıza mal olur.", ip: "Takıldın mı? Günde bir ipucu ücretsiz.", tamam: "Anladım", sonraki: "Sonraki"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Sis Limanı", tema1: "Mavi Mühür", tema2: "Sırdaş",
    setA: "Sırdaş mozaiği", setB: "Mekânlar", setC: "Kanıt çantası",
    mozParca: "Mozaik parçası {n}",
    mek: { liman: "Liman", otel: "Otel", tiyatro: "Tiyatro", muze: "Müze", tren: "Gece treni", konak: "Konak", hastane: "Hastane", kabare: "Kabare", rasat: "Gözlemevi", gemi: "Gemi", carsi: "Çarşı", gazete: "Gazete" },
    kan: { sigara: "İzmarit", gozluk: "Kırık gözlük camı", sapka: "Şapka teli", atki: "Atkı ipliği", telefon: "Çalan telefon", saat: "Durmuş saat", anahtar: "Eski anahtar", defter: "Mühürlü defter" },
    yuvaSapka: "Şapka", yuvaGozluk: "Gözlük", yuvaAtki: "Atkı", yuvaEl: "El",
    sus: { fotr: "Fötr şapka", kasket: "Kasket", gozluk: "Yuvarlak gözlük", atki: "Kırmızı atkı", buyutec: "Büyüteç", defter: "Not defteri" },
    rozetBilgi: "Bu rozetleri vakalar çözerek kazanırsın.",
    kart: {
      A: { b: "Yalancı mantığı", m: "Bir kural «tam bir kişi yalan söylüyor» diyorsa, her ifadeyi «doğru olsaydı?» diye dene. Çelişki çıkarsa o ifade yalandır.", q: "Kurala göre yalnız suçlu yalan söylüyor. Biri «suçlu benim» diyor ama sözü diğer doğru ifadelerle çelişiyor. Ne sonuç çıkar?", o: ["Söz doğrudur", "Söz yalandır; yalancı suçludur", "Kural yanlıştır"] },
      B: { b: "Alibi tablosu", m: "Her oda, her zaman diliminde tek kişiyle dolu. Bir hücreyi bilince aynı satır ve sütundaki seçenekler elenir.", q: "21:30'da Salon'da Berk, Bahçe'de Ayla var. Çalışma Odası'nda kim olabilir?", o: ["Berk", "Ayla", "Geriye kalan kişi"] },
      C: { b: "Zaman çizelgesi", m: "Olayları sıraya dizerken «hemen ardından» ifadesi aralarında kimse olmadığını söyler.", q: "Telefon çaldı, hemen ardından Cem geldi, sonra ölüm oldu. Telefon ile ölüm arasındaki kişi kim?", o: ["Cem", "Cem'den önce gelen", "Ölümden sonra gelen"] },
      celiski: { b: "Çelişki", m: "İki ifade aynı anda doğru olamıyorsa en az biri yalandır. Çelişkiyi bulmak, yalancıyı bulmanın en kısa yoludur.", q: "«Berk dürüst» ile «Berk yalan söylüyor» aynı anda doğru olabilir mi?", o: ["Evet", "Hayır", "Bazen"] },
      eleme: { b: "Eleme yöntemi", m: "Kesin masum olanları ele; kalan seçenek azaldıkça doğru yanıt belirginleşir.", q: "Dört şüpheliden üçünü kesin olarak elediysen ne yaparsın?", o: ["Hepsini tekrar karıştırırım", "Kalan kişiyi suçlarım", "Vakayı bırakırım"] },
      defter: { b: "Not tutmak", m: "Bildiklerini deftere yazmak, aklını boşaltır. Zor vakalar hep küçük notların toplamıdır.", q: "Defter sekmesi ne işe yarar?", o: ["Notlarımı düzenlemeye", "Sonucu otomatik bulmaya", "Puan kazanmaya"] },
      delil: { b: "Delil ve ifade", m: "Deliller her zaman doğrudur; ifadeler ise kurala bağlıdır. Önce delille, sonra ifadeyle ilerle.", q: "Hangisi her zaman doğrudur?", o: ["Her ifade", "Deliller", "Suçlunun sözü"] },
      kontrol: { b: "Çifte kontrol", m: "Bir sonuca varınca tüm ifadeleri o sonuca göre yeniden oku. Tutmayan bir tane bile varsa baştan düşün.", q: "Suçlunu bulduktan sonra ne yapmalısın?", o: ["Hemen suçlarım", "Tüm ifadelerin tuttuğunu kontrol ederim", "Bir ipucu daha alırım"] },
      sabir: { b: "Sabır", m: "Yanlış suçlama oyunu bitirmez ama yıldıza mal olur. Acele etmek yerine bir kez daha kontrol et.", q: "Yanlış suçlama yaparsan ne olur?", o: ["Vaka biter", "Şüpheli aklanır, 1 yıldız gider", "Hiçbir şey olmaz"] }
    }
  }
});

Object.assign(DIL.en, {
  ogretA: "Tip: tap a suspect and read the statement. Remember the rule: who lies, who tells the truth?",
  ogretB: "Tip: mark rooms in the table on the Notes tab. Whoever stood in the crime room at the moment of death is guilty.",
  ogretC: "Tip: put the events in order on the Notes tab. The only visitor between the phone call and the death is guilty.",
  ipucuAcik: "Your free hint for today is ready.", ipucuUcretliNot: "Today's free hint is used. Each new hint costs 1 star.",
  dilAd: "English", delilTek: "Evidence", cizelge: "Order", odaHarf: "Room", hucre: "Cell", kapaliBelge: "???", nehir: "Who is this?", zamanSn: "{n} s", ayarTamam: "Settings are saved.",
  kilitliVaka: "Today's case is solved", arsivNot: "Archive replays don't affect your streak.", sezonDevam: "The story goes on…", hikayeBitti: "You solved every case in the chain.", ilkAcilis: "Welcome, detective.",
  yerIn: "in the {r}", dilSec: "Language", demoBtn: "▶ Watch demo", nasilBtn: "❓ How to play", hikayeNot: "The case stories are not yet translated into this language; they are shown in English.",
  harita: "Map", sandik: "Chest", album: "Album", susler: "Accessories", bilgi: "Fact cards", ogretmen: "Teacher / parent", koleksiyon: "Collection",
  yer: {
    liman: ["Pier", "Customs Shed", "Fishing Shack", "Lighthouse", "Harbor Office"], otel: ["Lobby", "Winter Garden", "Kitchen", "Attic", "Cellar"],
    tiyatro: ["Stage", "Backstage", "Balcony Box", "Costume Room", "Basement"], muze: ["Sculpture Hall", "Archive", "Garden", "Restoration Lab", "Vault"],
    tren: ["Dining Car", "Sleeper Car", "Locomotive", "Baggage Car", "Mail Car"], konak: ["Library", "Parlor", "Greenhouse", "Wine Cellar", "Study"],
    hastane: ["Ward", "Laboratory", "Garden", "Pharmacy", "Director's Office"], kabare: ["Bar", "Stage", "Dressing Room", "Terrace", "Cash Room"],
    rasat: ["Dome", "Library", "Laboratory", "Garden", "Cellar"], gemi: ["Deck", "Cabin", "Engine Room", "Bridge", "Hold"],
    carsi: ["Courtyard", "Tea House", "Antique Shop", "Rooftop", "Cellar"], gazete: ["Newsroom", "Print Room", "Archive", "Rooftop", "Editor's Office"]
  },
  nh: {
    baslik: "How to play", onceki: "Back", sonraki: "Next", tamam: "Got it", izle: "▶ Watch the demo", sayfa: "{a} / {b}",
    s: [
      { b: "The goal", m: "Every day brings one case. Someone is dead and <b>only one</b> suspect is guilty. Read what the suspects say, study the evidence and name the culprit.<br>The cases form a <b>chain</b>: solving today's case lets the story go on tomorrow and grows your streak. Miss a day and the streak breaks, but the cases you solved stay solved." },
      { b: "Three tabs", m: "<b>Statements</b> — tap a suspect to read what they say. Use the mark button to tag them <b>Liar?</b>, <b>Honest?</b> or <b>Cleared</b>.<br><b>Evidence</b> — objects and records that are always true.<br><b>Notes</b> — your own working area: a list, a room table or a timeline. Nothing is checked until you accuse someone." },
      { b: "Liar cases", m: "Every case shows a <b>rule</b> at the top, for example “The culprit lies; the innocent always tell the truth.” A liar's words are false, an honest person's words are true.<br><b>Example.</b> Ayla: “Berk is lying.” · Berk: “It isn't me.” · Cem: “Deniz is honest.” · Deniz: “It's Ayla or Cem.”<br><b>1.</b> Only one person lies: the culprit.<br><b>2.</b> If Berk lied he would be the culprit, and then Deniz would be honest. But Deniz says “Ayla or Cem”: a contradiction! So Berk is honest.<br><b>3.</b> If Berk is honest, Ayla's “Berk is lying” is false: Ayla is the liar, so Ayla is the culprit. Deniz's statement fits too. Case solved." },
      { b: "Alibi cases", m: "In <b>alibi</b> cases each suspect says where they were at three times. Everyone except the culprit tells the truth; the culprit lies about the key moment. Each room held exactly one person in each time slot and nobody entered the same room twice.<br><b>Example.</b> Rooms: A Hall, B Study, C Garden. The death happened at 21:30 in B. Evidence: “21:00 · Ayla was in the Hall”, “21:30 · Berk was in the Hall”, “21:30 · Ayla was in the Garden”.<br><b>1.</b> At 21:30 Berk is in the Hall and Ayla in the Garden: the only person who can be in B is Cem.<br><b>2.</b> Cem says “At 21:30 I was in the Garden”, but Ayla was there (one person per room): Cem lies. The culprit is Cem." },
      { b: "Timeline cases", m: "In <b>timeline</b> cases the victim is heard alive on the phone and then dies. The ONLY person who visited <b>between the phone call and the death</b> is the culprit. Visits never overlap.<br><b>Example.</b> Evidence: “Berk came before the phone call”, “Right after the phone call, Cem came”, “Ayla came after the death”.<br><b>1.</b> Order: Berk · ☎ phone · Cem · ☠ death · Ayla.<br><b>2.</b> Only Cem is between the phone call and the death: the culprit is Cem. On the Notes tab you can lay out the events in this order." },
      { b: "Hints, stars, rewards", m: "Each case gives up to <b>3 stars</b>; every wrong accusation and every paid hint costs 1 star (at least 1 always remains). You get one free hint a day: it points at an important statement or piece of evidence, or clears an innocent person.<br>Every story case you solve opens a new piece of the <b>Confidant mosaic</b>. Points, ranks, badges, the map, the star chest, the album and accessories come from there too." },
      { b: "Common mistakes", m: "• Believing a statement without reading the rule.<br>• Forgetting that under some rules the culprit may tell the truth (“skilled fraud”).<br>• Accusing before testing every statement.<br>• In alibi cases: forgetting that a room holds one person at a time.<br>• In timeline cases: forgetting that the phone call and the death are events to place in the order.<br>A wrong accusation does not end the case: the suspect is cleared and you carry on; it only costs a star." }
    ]
  },
  demo: {
    oner: { b: "Want a quick demo?", m: "The detective solves a case by themself and explains the reason for every step. It takes about a minute.", izle: "▶ Watch the demo", atla: "Not now" },
    baslik: "Demo case: The small pier", atla: "Skip ▶▶", tekrar: "↻ Watch again", bitir: "Start playing", izliyor: "Demo playing — you don't need to touch anything",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Fisherman", "Lamp Keeper", "Deckhand", "Porter"], kurban: "Captain Rey|pier master", itiraf: "Ayla learned the captain had noticed her smuggled cargo, and pushed him off the pier.", kanca: "Demo case: nothing is written to your real progress.",
    d: [
      "Welcome! Let's solve a small case together. The detective will tap by itself; you just watch and learn.",
      "First, the rule: the culprit lies and everyone else tells the truth. So exactly one person is lying.",
      "Ayla says: “Berk is lying.” Let's keep that in mind.",
      "Berk says: “It isn't me.”",
      "Deniz says: “It's Ayla or Cem.”",
      "Let's test an idea: suppose Berk is the liar. Then Berk is the culprit and Deniz is honest. But Deniz says the culprit is Ayla or Cem, not Berk. Contradiction!",
      "So Berk is not the liar. We mark him as “Honest”.",
      "If Berk is honest, Ayla's “Berk is lying” is false. Whoever says something false is a liar, and the liar is the culprit.",
      "We mark Ayla as “Liar”.",
      "Let's double-check with Deniz: “Ayla or Cem” is true, because it is Ayla. Everything fits together.",
      "Everything fits, so we accuse Ayla. Only accuse when you are sure: a wrong accusation costs a star.",
      "Yes, arrest!",
      "Case closed! That is how liar cases work. Alibi and timeline cases are explained in “How to play”."
    ]
  },
  bal: {
    kural: "This is the rule of the case. Everything depends on it.", sup: "Tap a suspect to hear their statement.", sek: "Switch tabs to see the evidence and your notes.",
    isaret: "Mark what you think: Liar?, Honest? or Cleared.", sucla: "Sure? Tap ACCUSE. A wrong accusation costs a star.", ip: "Stuck? One hint a day is free.", tamam: "Got it", sonraki: "Next"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Fog Harbor", tema1: "The Blue Seal", tema2: "The Confidant",
    setA: "Confidant mosaic", setB: "Scenes", setC: "Evidence bag",
    mozParca: "Mosaic piece {n}",
    mek: { liman: "Harbor", otel: "Hotel", tiyatro: "Theatre", muze: "Museum", tren: "Night train", konak: "Manor", hastane: "Hospital", kabare: "Cabaret", rasat: "Observatory", gemi: "Ship", carsi: "Bazaar", gazete: "Newspaper" },
    kan: { sigara: "Cigarette butt", gozluk: "Broken lens glass", sapka: "Hat fiber", atki: "Scarf thread", telefon: "Ringing phone", saat: "Stopped clock", anahtar: "Old key", defter: "Sealed ledger" },
    yuvaSapka: "Hat", yuvaGozluk: "Glasses", yuvaAtki: "Scarf", yuvaEl: "Hand",
    sus: { fotr: "Fedora", kasket: "Flat cap", gozluk: "Round glasses", atki: "Red scarf", buyutec: "Magnifying glass", defter: "Notebook" },
    rozetBilgi: "You earn these badges by solving cases.",
    kart: {
      A: { b: "Liar logic", m: "If a rule says “exactly one person lies”, test each statement with “what if it were true?”. If that leads to a contradiction, the statement is a lie.", q: "By the rule only the culprit lies. Someone says “it's me”, but the claim contradicts the other true statements. What follows?", o: ["The claim is true", "The claim is a lie; the liar is the culprit", "The rule is wrong"] },
      B: { b: "Alibi table", m: "Every room holds exactly one person in each time slot. Once a cell is known, the other options in its row and column are ruled out.", q: "At 21:30 Berk is in the Hall and Ayla in the Garden. Who can be in the Study?", o: ["Berk", "Ayla", "The remaining person"] },
      C: { b: "Timeline", m: "When you put events in order, “right after” means that nobody came in between.", q: "The phone rang, right after that Cem came, then the death happened. Who is between the phone call and the death?", o: ["Cem", "Whoever came before Cem", "Whoever came after the death"] },
      celiski: { b: "Contradiction", m: "If two statements cannot be true at the same time, at least one is a lie. Spotting a contradiction is the shortest way to a liar.", q: "Can “Berk is honest” and “Berk is lying” both be true at once?", o: ["Yes", "No", "Sometimes"] },
      eleme: { b: "Elimination", m: "Rule out the people who are surely innocent; as the options shrink, the answer becomes clear.", q: "You have surely cleared three of the four suspects. What do you do?", o: ["Shuffle everyone again", "Accuse the one who is left", "Give up the case"] },
      defter: { b: "Taking notes", m: "Writing down what you know frees your mind. Hard cases are just the sum of small notes.", q: "What is the Notes tab for?", o: ["Organizing my own notes", "Finding the result automatically", "Earning points"] },
      delil: { b: "Evidence and statements", m: "Evidence is always true; statements depend on the rule. Start with evidence, then move on to statements.", q: "Which one is always true?", o: ["Every statement", "The evidence", "The culprit's words"] },
      kontrol: { b: "Double-check", m: "Once you reach a conclusion, reread every statement against it. If even one does not fit, think again.", q: "What should you do after finding your culprit?", o: ["Accuse right away", "Check that every statement fits", "Take one more hint"] },
      sabir: { b: "Patience", m: "A wrong accusation does not end the game but it costs a star. Instead of rushing, check once more.", q: "What happens after a wrong accusation?", o: ["The case ends", "The suspect is cleared and 1 star is lost", "Nothing"] }
    }
  }
});
