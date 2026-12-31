"use strict";
// Dedektif Zinciri · hikâye verisi (tr + en). 60 elle yazılmış vaka, 3 sezon, bonus (yan dosya) havuzları.
// Bulmacanın içeriği (ifadeler, deliller) numaradan üretilir; burada hikâye, kişiler, kanca (hook) ve itiraf yazılıdır.
// Kayıt: [yer, plan, katil, tr{t,v,r,m,h}, en{t,v,r,m,h}]. plan: tür+şüpheli sayısı+kural ("A4R1", "A5R2:2", "B4", "C5").
// v = "Kurban adı|kimliği"; r = şüpheli rolleri; m = itiraf/kapanış; h = kanca (yeni belge).
const ISIMLER = ["Mert", "Selin", "Kaan", "Derya", "Orhan", "Leyla", "Baran", "Nehal", "Cem", "Aylin", "Tuna", "Ece", "Emre", "Gül", "Kerem", "Defne", "Ozan", "Pelin", "Volkan", "Yaren", "Murat", "Işıl", "Barış", "Zeynep", "Hakan", "Sevil", "Bora", "Melis", "Yiğit", "Aslı", "Tarık", "Dilara", "Alp", "Sibel", "Koray", "Nazlı"];

const YER = {
  liman:   { tr: ["İskele", "Gümrük Ambarı", "Balıkçı Barakası", "Fener", "Liman Ofisi"], en: ["Pier", "Customs Shed", "Fishing Shack", "Lighthouse", "Harbor Office"], gok: ["#0a1426", "#10203c", "#183056", "#244570"], duvar: "#16202e", zemin: "#2a2118", manzara: 1 },
  otel:    { tr: ["Lobi", "Kış Bahçesi", "Mutfak", "Çatı Katı", "Bodrum"], en: ["Lobby", "Winter Garden", "Kitchen", "Attic", "Cellar"], gok: ["#0a1022", "#0e1830", "#142240", "#1b2d52"], duvar: "#2a1d24", zemin: "#2d1a14", manzara: 0 },
  tiyatro: { tr: ["Sahne", "Kulis", "Loca", "Kostüm Odası", "Bodrum"], en: ["Stage", "Backstage", "Balcony Box", "Costume Room", "Basement"], gok: ["#14081c", "#1e0c2c", "#2a1040", "#381858"], duvar: "#301626", zemin: "#241018", manzara: 0 },
  muze:    { tr: ["Heykel Salonu", "Arşiv", "Bahçe", "Restorasyon Atölyesi", "Kasa Dairesi"], en: ["Sculpture Hall", "Archive", "Garden", "Restoration Lab", "Vault"], gok: ["#0a1020", "#101a30", "#182640", "#223652"], duvar: "#222a36", zemin: "#1d1d22", manzara: 2 },
  tren:    { tr: ["Yemekli Vagon", "Yataklı Vagon", "Lokomotif", "Bagaj Vagonu", "Posta Vagonu"], en: ["Dining Car", "Sleeper Car", "Locomotive", "Baggage Car", "Mail Car"], gok: ["#0a0f1a", "#101828", "#18243a", "#223250"], duvar: "#2a2218", zemin: "#1c150f", manzara: 3 },
  konak:   { tr: ["Kütüphane", "Salon", "Sera", "Şarap Mahzeni", "Çalışma Odası"], en: ["Library", "Parlor", "Greenhouse", "Wine Cellar", "Study"], gok: ["#08140f", "#0d2018", "#142e22", "#1d3e2e"], duvar: "#26201a", zemin: "#2a1d12", manzara: 2 },
  hastane: { tr: ["Koğuş", "Laboratuvar", "Bahçe", "Eczane", "Müdür Odası"], en: ["Ward", "Laboratory", "Garden", "Pharmacy", "Director's Office"], gok: ["#0a141c", "#10202c", "#183040", "#224256"], duvar: "#1d2a2c", zemin: "#1a2020", manzara: 2 },
  kabare:  { tr: ["Bar", "Sahne", "Soyunma Odası", "Teras", "Kasa Odası"], en: ["Bar", "Stage", "Dressing Room", "Terrace", "Cash Room"], gok: ["#180a14", "#26101e", "#361628", "#481e34"], duvar: "#2a1620", zemin: "#1e1014", manzara: 0 },
  rasat:   { tr: ["Kubbe", "Kütüphane", "Laboratuvar", "Bahçe", "Mahzen"], en: ["Dome", "Library", "Laboratory", "Garden", "Cellar"], gok: ["#050816", "#0a1030", "#101a48", "#18265e"], duvar: "#1a2030", zemin: "#16161c", manzara: 4 },
  gemi:    { tr: ["Güverte", "Kamara", "Makine Dairesi", "Kaptan Köşkü", "Ambar"], en: ["Deck", "Cabin", "Engine Room", "Bridge", "Hold"], gok: ["#08101e", "#0e1a30", "#162646", "#20365e"], duvar: "#1c2630", zemin: "#2a2014", manzara: 1 },
  carsi:   { tr: ["Han Avlusu", "Çay Ocağı", "Antikacı", "Çatı", "Mahzen"], en: ["Courtyard", "Tea House", "Antique Shop", "Rooftop", "Cellar"], gok: ["#1a0e08", "#2a160c", "#3c2010", "#52301a"], duvar: "#2e2016", zemin: "#241a10", manzara: 0 },
  gazete:  { tr: ["Yazı İşleri", "Matbaa", "Arşiv", "Çatı", "Müdür Odası"], en: ["Newsroom", "Print Room", "Archive", "Rooftop", "Editor's Office"], gok: ["#0a0e18", "#10162a", "#181f3c", "#222c54"], duvar: "#222630", zemin: "#1c1a18", manzara: 0 }
};

// ---------------- 60 vaka ----------------
const VAKALAR = [
  // ===== SEZON 1 · SİS LİMANI (1–20) =====
  ["liman", "A4R1", 1,
    { t: "İskelede Son Nefes", v: "Kaptan Feridun Bora|iskele sorumlusu", r: ["Balıkçı", "Gümrük Memuru", "Tayfa", "Fenerci"], m: "Feridun defterinde kaçak sevkiyatı fark etmişti. Gümrük memuru defteri yok etmek için onu iskeleden aşağı itti.", h: "Cesedin cebinden kenarında mavi bir çapa çizili kart çıktı: «Bu limanda her şey göründüğü gibi değil. — S.» İlk Sırdaş notu." },
    { t: "Last Breath on the Pier", v: "Captain Feridun Bora|pier master", r: ["Fisherman", "Customs Officer", "Deckhand", "Lighthouse Keeper"], m: "Feridun had spotted smuggled cargo in his ledger. The customs officer shoved him off the pier to destroy the book.", h: "A card with a blue anchor drawn on its edge was in the body's pocket: «Nothing in this harbor is what it seems. — S.» The first note from the Confidant." }],
  ["otel", "A4R1", 2,
    { t: "Kış Bahçesinde Son Çay", v: "Nalan Sezgin|otelin sahibi", r: ["Kâhya", "Aşçıbaşı", "Doktor", "Ressam"], m: "Nalan vasiyetini değiştirmek üzereydi. Doktor, çayına kendi hazırladığı ilacı kattı.", h: "Çay tepsisinin altında yine mavi çapalı bir not: «Doğru kişiyi buldun. Sıradaki daha karanlık. — S.»" },
    { t: "Last Tea in the Winter Garden", v: "Nalan Sezgin|hotel owner", r: ["Steward", "Head Cook", "Doctor", "Painter"], m: "Nalan was about to change her will. The doctor slipped his own preparation into her tea.", h: "Under the tea tray, another note with a blue anchor: «You found the right one. The next is darker. — S.»" }],
  ["tiyatro", "A4R1", 0,
    { t: "Perde Kapanmadan", v: "Reşit Arda|başrol oyuncusu", r: ["Kostümcü", "Yönetmen", "Sahne Amiri", "Bilet Görevlisi"], m: "Reşit yıllarca kostümcünün parasını yemişti. Kostüm odasında hesabı tek hamlede kapattı.", h: "Soyunma aynasına mavi bir mühür basılmış. Müfettiş Aras mührü görünce sustu: «Buna bir daha bakma.» Mavi Mühür'ün adı ilk kez anıldı." },
    { t: "Before the Curtain Falls", v: "Reşit Arda|lead actor", r: ["Costumer", "Director", "Stage Manager", "Ticket Clerk"], m: "Reşit had swindled the costumer for years. In the costume room she settled the account in one move.", h: "A blue seal was stamped on the dressing mirror. Inspector Aras went silent: «Don't look at that again.» The Blue Seal was named for the first time." }],
  ["muze", "B4", 3,
    { t: "Gece Müzede", v: "Prof. Hilmi Aksoy|müze müdürü", r: ["Restoratör", "Güvenlik Şefi", "Rehber", "Bağışçı"], m: "Hilmi, bağışçının getirdiği «tarihi» eserin sahte olduğunu açıklayacaktı.", h: "Sahte eserin kasasının altına üç harf kazınmıştı: M. M. Müfettiş Aras harfleri parmağıyla sildi." },
    { t: "A Night at the Museum", v: "Prof. Hilmi Aksoy|museum director", r: ["Restorer", "Head of Security", "Guide", "Donor"], m: "Hilmi was going to reveal that the «ancient» piece the donor brought was a fake.", h: "Three letters were carved under the fake's case: M. M. Inspector Aras rubbed them away with his thumb." }],
  ["tren", "A4R1", 2,
    { t: "Gece Trenindeki Yabancı", v: "Sezai Ünlü|yatırımcı", r: ["Biletçi", "Makinist Yardımcısı", "Gezgin Satıcı", "Hemşire"], m: "Sezai, satıcının sattığı sahte hisselerle batmıştı. Satıcı ifşa olmamak için susturdu.", h: "Bagajda mavi çapa kabartmalı bir mektup: «Mühür uyanıyor. Güvenme. — S.»" },
    { t: "The Stranger on the Night Train", v: "Sezai Ünlü|investor", r: ["Ticket Clerk", "Assistant Driver", "Traveling Salesman", "Nurse"], m: "Sezai was ruined by the salesman's fake shares. The salesman silenced him before he could expose him.", h: "A letter embossed with a blue anchor in the luggage: «The Seal is waking. Trust no one. — S.»" }],
  ["konak", "C4", 0,
    { t: "Mahzendeki Şişe", v: "Cevdet Alpay|konak sahibi", r: ["Uşak", "Gelin", "Bahçıvan", "Aile Doktoru"], m: "Cevdet, uşağın yıllardır mahzenden kaçak içki sattığını öğrenmişti.", h: "Mahzenin duvarında eski bir kapı çıktı; üstünde mavi çapa. Kapı içeriden kilitliydi ve anahtarı kimse bilmiyordu." },
    { t: "The Bottle in the Cellar", v: "Cevdet Alpay|lord of the manor", r: ["Butler", "Daughter-in-law", "Gardener", "Family Doctor"], m: "Cevdet had learned the butler had been selling smuggled liquor from the cellar for years.", h: "An old door was found behind the cellar wall with a blue anchor on it. It was locked from the inside and nobody knew the key." }],
  ["hastane", "A4R2:2", 1,
    { t: "Sanatoryumda Sessizlik", v: "Dr. Kâzım Eren|başhekim", r: ["Hemşire", "Eczacı", "Hasta Yakını", "Bahçıvan"], m: "Başhekim, eczacının sahte ilaç ticaretini ihbar etmek üzereydi.", h: "Eski bir fotoğraf: genç Müfettiş Aras yanında esmer bir kadınla. Arkasında: «Kıyıpınar — mührün ilk yılı.»" },
    { t: "Silence at the Sanatorium", v: "Dr. Kâzım Eren|chief physician", r: ["Nurse", "Pharmacist", "Patient's Relative", "Gardener"], m: "The chief physician was about to report the pharmacist's fake drug trade.", h: "An old photograph: young Inspector Aras beside a dark-haired woman. On the back: «Kıyıpınar — the Seal's first year.»" }],
  ["kabare", "B4", 2,
    { t: "Kabarede Son Numara", v: "Mazlum Ay|kabare sahibi", r: ["Barmen", "Şarkıcı", "Kapıcı", "Kasiyer"], m: "Mazlum, kapıcıya kapıdan giren kaçakçılardan pay vermeyi reddetmişti.", h: "Kabarenin telefonu çaldı. Arayan hat yıllar önce kapanmıştı. Ahizeden boğuk bir ses: «Defteri ara.»" },
    { t: "Last Act at the Cabaret", v: "Mazlum Ay|cabaret owner", r: ["Bartender", "Singer", "Doorman", "Cashier"], m: "Mazlum had refused to share the smugglers' cut with the doorman.", h: "The cabaret phone rang. The line had been dead for years. A hoarse voice: «Find the ledger.»" }],
  ["rasat", "A5R1", 3,
    { t: "Yıldızlar Altında", v: "Prof. Selçuk Tan|gözlemevi şefi", r: ["Asistan", "Teknisyen", "Gökbilimci", "Misafir Araştırmacı", "Bekçi"], m: "Selçuk, misafir araştırmacının verileri çaldığını fark etmişti.", h: "Gözlemevinin defterinde mavi mühürle kapanmış bir liste: on altı isim. Müfettiş Aras'ın adı kırmızıyla daire içine alınmıştı." },
    { t: "Under the Stars", v: "Prof. Selçuk Tan|observatory head", r: ["Assistant", "Technician", "Astronomer", "Visiting Researcher", "Night Watch"], m: "Selçuk had noticed the visiting researcher stealing data.", h: "A list sealed in blue sat in the observatory logbook: sixteen names. Inspector Aras's name was circled in red." }],
  ["gemi", "C4", 3,
    { t: "Kaptan Köşkünde", v: "Kaptan Orhan Tuna|gemi kaptanı", r: ["Aşçı", "Telsizci", "Çarkçı", "Birinci Zabit"], m: "Kaptan, zabitin yük listesine sakladığı kaçak silahı fark etmişti.", h: "Telsiz kaydında kısa bir parazit: «S. burada. Karanlıkta bile izliyorum.»" },
    { t: "On the Captain's Bridge", v: "Captain Orhan Tuna|ship's captain", r: ["Cook", "Radio Operator", "Engineer", "First Mate"], m: "The captain had noticed the first mate hiding smuggled guns in the cargo list.", h: "A short burst of static on the radio log: «S. is here. I watch even in the dark.»" }],
  ["carsi", "A4R2:2", 2,
    { t: "Antikacının Sırrı", v: "Hacı Namık Sönmez|antikacı", r: ["Çaycı", "Kuyumcu", "Hamal", "Tellal"], m: "Namık, hamalın sattığı çalıntı mallara göz yummuştu; artık ihbar edecekti.", h: "Antika bir kutunun içinde eski bir ses kaydı. Müfettiş Aras kaydı dinledi, yüzü bembeyaz oldu." },
    { t: "The Antique Dealer's Secret", v: "Hacı Namık Sönmez|antique dealer", r: ["Tea Boy", "Jeweler", "Porter", "Auctioneer"], m: "Namık had turned a blind eye to the porter's stolen goods, but meant to report him now.", h: "An old sound recording sat inside an antique box. Inspector Aras listened and went white as a sheet." }],
  ["gazete", "B4", 1,
    { t: "Son Dakika Cinayeti", v: "Sadi Kılıç|başyazar", r: ["Muhabir", "Mürettip", "Editör", "Fotoğrafçı"], m: "Sadi, mürettibin sahte haberleri para karşılığı bastığını yazacaktı.", h: "Matbaanın mürekkep kutusunda bir haritanın ilk parçası: köşede mavi çapa." },
    { t: "The Breaking-News Murder", v: "Sadi Kılıç|lead columnist", r: ["Reporter", "Typesetter", "Editor", "Photographer"], m: "Sadi was going to write that the typesetter printed fake stories for money.", h: "In the ink tin of the press: the first piece of a map, with a blue anchor in the corner." }],
  ["liman", "C4", 2,
    { t: "Sisli Rıhtım", v: "Cemal Yıldırım|balıkçılar birliği başkanı", r: ["Mezatçı", "Balıkçı", "Kayıkçı", "Hamal"], m: "Cemal, kayıkçının kaçırma işlerini polise bildirecekti.", h: "Haritanın ikinci parçası: bu kez sis fenerine işaret ediyor." },
    { t: "Foggy Quay", v: "Cemal Yıldırım|fishermen's union chairman", r: ["Auctioneer", "Fisherman", "Boatman", "Porter"], m: "Cemal was going to report the boatman's smuggling to the police.", h: "The second piece of the map: this time it points to the fog lighthouse." }],
  ["otel", "A5R2:2", 4,
    { t: "Çatı Katında", v: "Mine Kurtuluş|otel müdürü", r: ["Resepsiyonist", "Kat Görevlisi", "Barmen", "Müşteri", "Teknisyen"], m: "Mine, teknisyenin odalara gizli kamera yerleştirdiğini bulmuştu.", h: "Haritanın üçüncü parçası: üzerinde bir yıldız ve küçük bir «S.»" },
    { t: "In the Attic", v: "Mine Kurtuluş|hotel manager", r: ["Receptionist", "Housekeeper", "Bartender", "Guest", "Technician"], m: "Mine had found the technician planting hidden cameras in the rooms.", h: "The third piece of the map: a star and a small «S.»" }],
  ["konak", "B4", 1,
    { t: "Sera Cinayeti", v: "Fehime Aral|konak sahibi", r: ["Bahçıvan", "Yeğen", "Hizmetçi", "Avukat"], m: "Fehime mirası yeğeninden esirgemeye karar vermişti.", h: "Haritanın dördüncü parçası da tamamlandı: Eski Fener. Müfettiş Aras: «Oraya gitmeyeceğiz.»" },
    { t: "Greenhouse Murder", v: "Fehime Aral|lady of the manor", r: ["Gardener", "Niece", "Maid", "Lawyer"], m: "Fehime had decided to cut her niece out of the inheritance.", h: "The fourth map piece completed it: the Old Lighthouse. Inspector Aras: «We are not going there.»" }],
  ["muze", "A4R3:1", 0,
    { t: "Sahte Tablo", v: "Dilek Akbulut|küratör", r: ["Restoratör", "Satıcı", "Sigortacı", "Müdür"], m: "Dilek, restoratörün tabloyu kopyalayıp aslını sattığını öğrenmişti.", h: "Tablonun arkasında mavi çapa: çizgi sola yatık. Sırdaş sol elini kullanıyor." },
    { t: "The Forged Painting", v: "Dilek Akbulut|curator", r: ["Restorer", "Dealer", "Insurer", "Director"], m: "Dilek had learned the restorer copied the painting and sold the original.", h: "A blue anchor on the back of the painting, slanting left. The Confidant is left-handed." }],
  ["tiyatro", "C4", 1,
    { t: "Sahne Arkasında", v: "Vildan Sever|başrol oyuncusu", r: ["Dublör", "Işıkçı", "Sufle", "Yönetmen"], m: "Vildan, ışıkçının sahne ışığı üzerinden yaptığı şantajı ortaya çıkaracaktı.", h: "Soyunma odasında mühürlü bir zarf: «Aras seninle dürüst değil.» Zarfta imza yok." },
    { t: "Behind the Scenes", v: "Vildan Sever|lead actress", r: ["Stunt Double", "Lighting Tech", "Prompter", "Director"], m: "Vildan was going to expose the lighting tech's blackmail.", h: "A sealed envelope in the dressing room: «Aras is not honest with you.» No signature." }],
  ["tren", "B4", 0,
    { t: "Yataklı Vagon", v: "Mehmet Kaya|vagon şefi", r: ["Hemşire", "Yolcu", "Aşçı", "Makinist"], m: "Şef, hemşirenin ilaç kaçırdığını fark etmişti.", h: "Müfettiş Aras rozetini sana uzattı: «Çıraklığın bitti. Ama artık güvenemeyeceğim insanlar var.»" },
    { t: "The Sleeper Car", v: "Mehmet Kaya|car conductor", r: ["Nurse", "Passenger", "Cook", "Driver"], m: "The conductor had noticed the nurse smuggling medicine.", h: "Inspector Aras handed you his badge: «Your apprenticeship is over. But now there are people I can no longer trust.»" }],
  ["kabare", "A5R3:1", 2,
    { t: "Teras Cinayeti", v: "Naci Berk|müzisyen", r: ["Piyanist", "Şarkıcı", "Barmen", "Garson", "Vestiyerci"], m: "Naci, barmenin şarap kaçakçılığına şahit olmuştu.", h: "Emniyet'ten gelen telgraf: «Mavi Mühür'ün bir üyesi teşkilatın içinde.»" },
    { t: "Terrace Murder", v: "Naci Berk|musician", r: ["Pianist", "Singer", "Bartender", "Waiter", "Coat Check"], m: "Naci had witnessed the bartender's wine smuggling.", h: "A telegram from headquarters: «A member of the Blue Seal is inside the force.»" }],
  ["liman", "B5", 3,
    { t: "Fenerin Bekçisi", v: "Kemal Doğan|liman başkanı", r: ["Fenerci", "Kaptan", "Gümrükçü", "Tayfa", "Balıkçı"], m: "Kemal, Mavi Mühür'ün listesini bulmuştu. Tayfa, listenin ortaya çıkmaması için onu fenere kilitledi.", h: "Fenerin tepesinde bir silüet: Sırdaş ilk kez göründü. Son not: «Sezon bitti, asıl oyun şimdi başlıyor. İlk kural: kimseye güvenme.»" },
    { t: "The Lighthouse Keeper", v: "Kemal Doğan|harbor master", r: ["Lamp Keeper", "Captain", "Customs Clerk", "Deckhand", "Fisherman"], m: "Kemal had found the Blue Seal's list. The deckhand locked him in the lighthouse so it would never surface.", h: "A silhouette stood atop the lighthouse: the Confidant appeared for the first time. Last note: «The season is over, the real game starts now. First rule: trust no one.»" }],

  // ===== SEZON 2 · MAVİ MÜHÜR (21–40) =====
  ["konak", "A5R2:2", 0,
    { t: "Tepebaşı Konağı", v: "Rıza Gülen|armatör", r: ["Sekreter", "Şoför", "Yeğen", "Muhasebeci", "Bahçıvan"], m: "Rıza, sekreterin kendi adına imzalattığı sahte senetleri fark etmişti.", h: "Konak kasasında mavi çapalı bir yüzük: «M.M. — üçüncü halka.»" },
    { t: "The Tepebaşı Manor", v: "Rıza Gülen|shipowner", r: ["Secretary", "Chauffeur", "Nephew", "Accountant", "Gardener"], m: "Rıza had noticed the fake promissory notes the secretary had him sign.", h: "A ring with a blue anchor in the manor safe: «M.S. — third ring.»" }],
  ["muze", "B4", 2,
    { t: "Heykelin Gölgesi", v: "Aylin Ersoy|sanat tarihçisi", r: ["Bekçi", "Dekoratör", "Müze Rehberi", "Sigortacı"], m: "Aylin, rehberin eserleri kopyalayıp sattığını ispatlayacaktı.", h: "Arşivde yardım eden genç memur Nehir Aydın, mavi çapalı bir dosya numarasını fısıldadı: 66-K." },
    { t: "The Statue's Shadow", v: "Aylin Ersoy|art historian", r: ["Watchman", "Decorator", "Museum Guide", "Insurer"], m: "Aylin was going to prove the guide was copying and selling pieces.", h: "Nehir Aydın, the young clerk helping in the archive, whispered a file number marked with a blue anchor: 66-K." }],
  ["hastane", "C5", 3,
    { t: "Revirdeki Fısıltı", v: "Gülsüm Er|baş hemşire", r: ["Hekim", "Eczacı", "Hasta Bakıcı", "Aşçı", "Bahçıvan"], m: "Gülsüm, bakıcının hastalara verdiği ilaçların hileli olduğunu bildirecekti.", h: "Dosya 66-K: yıllar önce kaybolan bir muhasebecinin ifadesi, sayfaların yarısı yırtık." },
    { t: "Whispers in the Infirmary", v: "Gülsüm Er|head nurse", r: ["Physician", "Pharmacist", "Orderly", "Cook", "Gardener"], m: "Gülsüm was going to report that the orderly's medicines were fakes.", h: "File 66-K: the statement of an accountant who vanished years ago, half the pages torn out." }],
  ["gazete", "A5R3:2", 1,
    { t: "Matbaa Kazası", v: "Atilla Doğru|yazı işleri müdürü", r: ["Muhabir", "Mürettip", "Fotoğrafçı", "Köşe Yazarı", "Reklamcı"], m: "Atilla, mürettibin reklam parasını zimmetine geçirdiğini yazmıştı.", h: "Yırtık sayfanın öbür yarısı gazetenin arşivinde: «Komiser de biliyordu.»" },
    { t: "Accident at the Press", v: "Atilla Doğru|managing editor", r: ["Reporter", "Typesetter", "Photographer", "Columnist", "Ad Seller"], m: "Atilla had written that the typesetter pocketed ad money.", h: "The other half of the torn page sat in the newspaper archive: «The Commissioner knew too.»" }],
  ["gemi", "B5", 0,
    { t: "Kamarada Sessizlik", v: "Ferit Salman|armatör", r: ["Çarkçı", "Kaptan", "Aşçı", "Telsizci", "Zabit"], m: "Ferit, çarkçının yük kayıtlarıyla oynadığını görmüştü.", h: "Kamarada Müfettiş Aras'ın el yazısıyla bir not: «Kimseye söyleme. — A.»" },
    { t: "Silence in the Cabin", v: "Ferit Salman|shipowner", r: ["Engineer", "Captain", "Cook", "Radio Operator", "Mate"], m: "Ferit had seen the engineer tampering with the cargo records.", h: "A note in Inspector Aras's handwriting in the cabin: «Tell no one. — A.»" }],
  ["tiyatro", "C5", 4,
    { t: "Locada Cinayet", v: "Süreyya Ün|tiyatro eleştirmeni", r: ["Işıkçı", "Dekorcu", "Sufle", "Biletçi", "Kostümcü"], m: "Süreyya, kostümcünün çaldığı kostümleri ifşa edecekti.", h: "Locanın perdesine iğnelenmiş bir fotoğraf: Aras, Komiser Vedat Oral ve yüzü yırtılmış üçüncü bir kişi." },
    { t: "Murder in the Box", v: "Süreyya Ün|theatre critic", r: ["Lighting Tech", "Set Builder", "Prompter", "Usher", "Costumer"], m: "Süreyya was going to expose the costumer's stolen costumes.", h: "A photo pinned to the box curtain: Aras, Commissioner Vedat Oral, and a third person with the face torn away." }],
  ["otel", "A5R4", 1,
    { t: "Misafir Defteri", v: "Bülent Ozan|otel sahibi", r: ["Kâhya", "Resepsiyonist", "Aşçı", "Müşteri", "Çiçekçi"], m: "Bülent, resepsiyonistin misafir defterinden sahte kayıt sildiğini bulmuştu.", h: "Komiser Vedat Oral dosyayı kapattı: «Kaza.» Müfettiş Aras itiraz etmedi." },
    { t: "The Guest Book", v: "Bülent Ozan|hotel owner", r: ["Steward", "Receptionist", "Cook", "Guest", "Florist"], m: "Bülent had found the receptionist erasing false entries from the guest book.", h: "Commissioner Vedat Oral closed the file: «Accident.» Inspector Aras did not object." }],
  ["liman", "B5", 2,
    { t: "Rıhtımda Pazar", v: "Nuri Aydoğan|balık mezatçısı", r: ["Hamal", "Mezatçı", "Balıkçı", "Kayıkçı", "Gümrükçü"], m: "Nuri, balıkçının kaçak sevkiyatından pay almıştı; pay yüzünden tartıştılar.", h: "Mezat defterinin arka kapağında Mavi Mühür'ün özel işareti: iki çapraz çapa." },
    { t: "Market on the Quay", v: "Nuri Aydoğan|fish auctioneer", r: ["Porter", "Auctioneer", "Fisherman", "Boatman", "Customs Clerk"], m: "Nuri had taken a cut of the fisherman's smuggling; they argued over it.", h: "On the back cover of the auction ledger: the Blue Seal's own mark, two crossed anchors." }],
  ["konak", "C5", 1,
    { t: "Şömine Başında", v: "Vecihi Ocak|emekli yargıç", r: ["Uşak", "Yeğen", "Aşçı", "Bahçıvan", "Hemşire"], m: "Vecihi, yeğenin sakladığı sahte vasiyeti ortaya çıkaracaktı.", h: "Yargıcın masasında bir Mavi Mühür dava dosyası: tarih, Müfettiş Aras'ın göreve başladığı gün." },
    { t: "By the Fireplace", v: "Vecihi Ocak|retired judge", r: ["Butler", "Nephew", "Cook", "Gardener", "Nurse"], m: "Vecihi was going to expose the fake will his nephew had hidden.", h: "On the judge's desk: a Blue Seal case file dated the day Inspector Aras started his career." }],
  ["carsi", "A6R2:3", 3,
    { t: "Han'da Kan Var", v: "Rıfkı Çelik|han kâhyası", r: ["Çaycı", "Kuyumcu", "Hamal", "Tellal", "Antikacı", "Berber"], m: "Rıfkı, tellalın çalıntı mal pazarlığını duymuştu.", h: "Müfettiş Aras sabah ofise gelmedi. Odasında devrik bir sandalye; masada mavi çapalı kapalı bir zarf." },
    { t: "Blood in the Inn", v: "Rıfkı Çelik|innkeeper", r: ["Tea Boy", "Jeweler", "Porter", "Auctioneer", "Antiquarian", "Barber"], m: "Rıfkı had overheard the auctioneer haggling over stolen goods.", h: "Inspector Aras did not come in this morning. His office: an overturned chair, and on the desk a closed envelope with a blue anchor." }],
  ["gazete", "B5", 4,
    { t: "Aranan Müfettiş", v: "Bahri Eser|eski editör", r: ["Muhabir", "Mürettip", "Arşivci", "Fotoğrafçı", "Editör Yardımcısı"], m: "Bahri, editör yardımcısının Mühür'e para karşılığı haber sattığını öğrenmişti.", h: "Sırdaş'tan yeni not: «Aras'ı bulmak istiyorsan Eski Fener'e git. Ama yalnız değilsin.»" },
    { t: "The Missing Inspector", v: "Bahri Eser|former editor", r: ["Reporter", "Typesetter", "Archivist", "Photographer", "Deputy Editor"], m: "Bahri had learned the deputy editor sold stories to the Seal for money.", h: "A new note from the Confidant: «If you want to find Aras, go to the Old Lighthouse. But you are not alone.»" }],
  ["liman", "C5", 0,
    { t: "Eski Fener", v: "Haydar Kıran|fener bekçisi", r: ["Fenerci", "Kaptan", "Tayfa", "Balıkçı", "Gümrükçü"], m: "Haydar, fenerci olarak gördüğü gece operasyonunu ihbar etmek istemişti.", h: "Eski Fener'in tepesinde Aras'ın şapkası bulundu; kendisi yok. İçinde mavi çapa mührü: «Henüz yaşıyor.»" },
    { t: "The Old Lighthouse", v: "Haydar Kıran|lighthouse keeper", r: ["Lamp Keeper", "Captain", "Deckhand", "Fisherman", "Customs Clerk"], m: "Haydar, as lamp keeper, had wanted to report the night operation he saw.", h: "Aras's hat was found atop the Old Lighthouse, but not Aras. A blue anchor seal inside: «Still alive.»" }],
  ["hastane", "A5R4", 2,
    { t: "Zemin Katta Sessizlik", v: "Dr. Ayten Güler|cerrah", r: ["Hemşire", "Laborant", "Eczacı", "Hasta", "Bahçıvan"], m: "Ayten, eczacının sahte ilaç kayıtlarını bulmuştu.", h: "Sırdaş: «Aras yaşıyor, Tepebaşı'nda bir yerde tutuluyor. Zamanın az.»" },
    { t: "Silence on the Ground Floor", v: "Dr. Ayten Güler|surgeon", r: ["Nurse", "Lab Tech", "Pharmacist", "Patient", "Gardener"], m: "Ayten had found the pharmacist's fake drug records.", h: "The Confidant: «Aras is alive, held somewhere in Tepebaşı. Time is short.»" }],
  ["kabare", "B5", 0,
    { t: "Perde Arası", v: "Jale Dinçer|kabare şarkıcısı", r: ["Barmen", "Piyanist", "Garson", "Kapıcı", "Kasiyer"], m: "Jale, barmenin içkilere uyuşturucu kattığını görmüştü.", h: "Barın altında gizli bir kapı: Mühür'ün toplantı odası. Boş. Masada bir isim listesi; Vedat Oral adı karalanmış." },
    { t: "Intermission", v: "Jale Dinçer|cabaret singer", r: ["Bartender", "Pianist", "Waiter", "Doorman", "Cashier"], m: "Jale had seen the bartender spiking the drinks.", h: "A hidden door under the bar: the Seal's meeting room. Empty. On the table, a list of names, Vedat Oral's scribbled out." }],
  ["rasat", "A6R3:2", 4,
    { t: "Yıldız Haritası", v: "Dr. Sevgi Tüzün|astronom", r: ["Asistan", "Teknisyen", "Bekçi", "Misafir", "Gözlemci", "Aşçı"], m: "Sevgi, gözlemcinin yıldız haritasına gizlediği şifreyi çözmüştü.", h: "Yıldız haritası bir adres veriyor: Tepebaşı 66. Gittiğinde kimse yok, yalnızca masada çay sıcak." },
    { t: "The Star Chart", v: "Dr. Sevgi Tüzün|astronomer", r: ["Assistant", "Technician", "Night Watch", "Guest", "Observer", "Cook"], m: "Sevgi had cracked the code the observer hid in the star chart.", h: "The star chart gives an address: Tepebaşı 66. When you get there, nobody is home; only the tea on the table is warm." }],
  ["tren", "C5", 2,
    { t: "Son Sefer", v: "Zafer Bulut|başkondüktör", r: ["Makinist", "Biletçi", "Aşçı", "Hemşire", "Yolcu"], m: "Zafer, aşçının kaçak kutuları taşıdığını fark etmişti.", h: "Trende bir mektup: «Müfettiş son vagonda. Son durak: Eski Fener.»" },
    { t: "The Last Run", v: "Zafer Bulut|chief conductor", r: ["Driver", "Ticket Clerk", "Cook", "Nurse", "Passenger"], m: "Zafer had noticed the cook carrying smuggled crates.", h: "A letter on the train: «The Inspector is in the last car. Final stop: the Old Lighthouse.»" }],
  ["muze", "B5", 1,
    { t: "Gece Nöbeti", v: "Selma Uğur|müze bekçisi", r: ["Rehber", "Restoratör", "Bağışçı", "Sigortacı", "Bahçıvan"], m: "Selma, restoratörün eserleri değiştirdiğini not etmişti.", h: "Müze kasasında Aras'ın saati; içinde minik bir kâğıt: «Vedat.»" },
    { t: "Night Watch", v: "Selma Uğur|museum watchwoman", r: ["Guide", "Restorer", "Donor", "Insurer", "Gardener"], m: "Selma had noted that the restorer was swapping pieces.", h: "Aras's watch in the museum vault; inside, a tiny slip of paper: «Vedat.»" }],
  ["otel", "A6R4", 5,
    { t: "Çatıdan Düşen", v: "Burak Er|otel müdürü", r: ["Kâhya", "Aşçı", "Doktor", "Müşteri", "Resepsiyonist", "Teknisyen"], m: "Burak, teknisyenin odalara gizli kamera yerleştirdiğini bulmuştu.", h: "Teknisyenin telefonunda Mühür'e giden mesajlar: «Aras fenerde. Sabah erken.»" },
    { t: "Fallen from the Roof", v: "Burak Er|hotel manager", r: ["Steward", "Cook", "Doctor", "Guest", "Receptionist", "Technician"], m: "Burak had found the technician planting hidden cameras in the rooms.", h: "Messages to the Seal on the technician's phone: «Aras is at the lighthouse. Early morning.»" }],
  ["carsi", "C5", 0,
    { t: "Çatıda Fısıltı", v: "Sabri Dal|çay ocağı sahibi", r: ["Hamal", "Tellal", "Kuyumcu", "Berber", "Antikacı"], m: "Sabri, hamalın Mühür adına taşıdığı kutuları duymuştu.", h: "Berberin aynasında yeni bir mesaj: «Vakit geldi. Fenerde buluşuruz.»" },
    { t: "Whispers on the Roof", v: "Sabri Dal|tea house owner", r: ["Porter", "Auctioneer", "Jeweler", "Barber", "Antiquarian"], m: "Sabri had overheard the crates the porter carried for the Seal.", h: "A new message on the barber's mirror: «It is time. We meet at the lighthouse.»" }],
  ["liman", "C5", 3,
    { t: "Eski Fenerde Son Gece", v: "Fevzi Kınay|fener bekçisi", r: ["Fenerci", "Kaptan", "Tayfa", "Balıkçı", "Gümrükçü"], m: "Fevzi, Aras'ın saklandığı yeri Mühür'e ihbar edecekti. Balıkçı onu önce susturdu.", h: "Aras Müfettiş bulundu! Yaralı ama sağ. Dudaklarından tek cümle döküldü: «Sırdaş... aramızda. Emniyetin içinde.»" },
    { t: "Last Night at the Old Lighthouse", v: "Fevzi Kınay|lighthouse keeper", r: ["Lamp Keeper", "Captain", "Deckhand", "Fisherman", "Customs Clerk"], m: "Fevzi was about to tip the Seal off about where Aras was hidden. The fisherman silenced him first.", h: "Inspector Aras was found! Hurt but alive. One sentence slipped out: «The Confidant... is among us. Inside the police.»" }],

  // ===== SEZON 3 · SIRDAŞ (41–60) =====
  ["konak", "A6R2:3", 2,
    { t: "Mühür Mahzeni", v: "Oktay Sönmez|sanayici", r: ["Uşak", "Avukat", "Aşçı", "Bahçıvan", "Yeğen", "Şoför"], m: "Oktay, Mühür'ün para trafiğini ifşa edecekti.", h: "Müfettiş Aras toparlandı: «Sırdaş sol elini kullanıyor ve polis arşivine erişimi var. Aradığımız kişi bu iki özelliği taşıyor.»" },
    { t: "The Seal's Cellar", v: "Oktay Sönmez|industrialist", r: ["Butler", "Lawyer", "Cook", "Gardener", "Nephew", "Chauffeur"], m: "Oktay was going to expose the Seal's money trail.", h: "Inspector Aras recovered: «The Confidant is left-handed and has access to the police archive. Whoever we seek has both.»" }],
  ["gazete", "B5", 3,
    { t: "Mürekkep Lekesi", v: "Pervin Taş|muhabir", r: ["Mürettip", "Editör", "Fotoğrafçı", "Arşivci", "Çaycı"], m: "Pervin, arşivcinin sahte belgelerle haber ürettiğini yazacaktı.", h: "Arşivde Nehir Aydın'ın masasında mavi çapalı bir kalem. Nehir: «Herkesin masasında bir şey bulunur.»" },
    { t: "Ink Stain", v: "Pervin Taş|reporter", r: ["Typesetter", "Editor", "Photographer", "Archivist", "Tea Boy"], m: "Pervin was going to write that the archivist built stories on fake documents.", h: "On Nehir Aydın's archive desk: a pen with a blue anchor. Nehir: «You can find something on anyone's desk.»" }],
  ["hastane", "C5", 1,
    { t: "Eski Hastane", v: "Dr. Eylem Aktaş|başhekim", r: ["Hemşire", "Eczacı", "Hasta", "Hizmetli", "Bekçi"], m: "Eylem, eczacının gizli depodaki zehirli ilaç stokunu bulmuştu.", h: "Depoda bir bayrak: mavi çapa ve bir tarih. Aras: «Mühür'ün kuruluş günü.»" },
    { t: "The Old Hospital", v: "Dr. Eylem Aktaş|chief physician", r: ["Nurse", "Pharmacist", "Patient", "Janitor", "Watchman"], m: "Eylem had found the pharmacist's secret stock of poisonous medicine.", h: "A flag in the storeroom: a blue anchor and a date. Aras: «The day the Seal was founded.»" }],
  ["tiyatro", "A6R3:2", 0,
    { t: "Son Perde", v: "Cüneyt Ak|tiyatro yönetmeni", r: ["Sufle", "Işıkçı", "Dekorcu", "Oyuncu", "Kostümcü", "Biletçi"], m: "Cüneyt, suflörün sahne arkasında yaptığı şantajı ifşa edecekti.", h: "Locaya bırakılmış bir kitap: sayfa kenarlarında mavi çapa. Kenar notu: «Doğru taraftasın. — S.»" },
    { t: "The Final Curtain", v: "Cüneyt Ak|theatre director", r: ["Prompter", "Lighting Tech", "Set Builder", "Actor", "Costumer", "Usher"], m: "Cüneyt was going to expose the prompter's backstage blackmail.", h: "A book left in the box: blue anchors on the page edges. A margin note: «You are on the right side. — S.»" }],
  ["tren", "B5", 2,
    { t: "Gece Ekspresi", v: "Nermin Soy|restoran şefi", r: ["Makinist", "Biletçi", "Aşçı", "Yolcu", "Hemşire"], m: "Nermin, aşçının kaçak malları taşıdığını görmüştü.", h: "Vagonda bir gazete: haberin altında mavi çapa. Haber: «Kıyıpınar Emniyeti'nde değişiklik.»" },
    { t: "The Night Express", v: "Nermin Soy|restaurant chef", r: ["Driver", "Ticket Clerk", "Cook", "Passenger", "Nurse"], m: "Nermin had seen the cook carrying smuggled goods.", h: "A newspaper in the car: a blue anchor under a headline: «Shake-up at the Kıyıpınar Police.»" }],
  ["muze", "C5", 4,
    { t: "Sessiz Salon", v: "Ahmet Işık|müzeci", r: ["Rehber", "Restoratör", "Bağışçı", "Güvenlik", "Sigortacı"], m: "Ahmet, sigortacının sahte hasar kayıtlarını bulmuştu.", h: "Sigortacının defterinde «V.O.» harfleri. Aras gözlerini kapattı: «Biliyordum.»" },
    { t: "The Silent Hall", v: "Ahmet Işık|curator", r: ["Guide", "Restorer", "Donor", "Security", "Insurer"], m: "Ahmet had found the insurer's fake damage records.", h: "The initials «V.O.» in the insurer's ledger. Aras closed his eyes: «I knew it.»" }],
  ["carsi", "A6R4", 1,
    { t: "Han'daki Gölge", v: "Fadime Yel|han sahibi", r: ["Hamal", "Tellal", "Kuyumcu", "Berber", "Çaycı", "Antikacı"], m: "Fadime, tellalın Mühür'ün çalıntı mallarını pazarladığını biliyordu.", h: "Han'ın gizli odasında mavi çapalı mühür kalıpları: tam on altı tane." },
    { t: "Shadow in the Inn", v: "Fadime Yel|innkeeper", r: ["Porter", "Auctioneer", "Jeweler", "Barber", "Tea Boy", "Antiquarian"], m: "Fadime knew the auctioneer sold the Seal's stolen goods.", h: "In the inn's secret room: seal molds with blue anchors, exactly sixteen of them." }],
  ["gemi", "B5", 1,
    { t: "Ambarın Sırrı", v: "Rüştü Çınar|gemi sahibi", r: ["Aşçı", "Telsizci", "Çarkçı", "Zabit", "Kaptan"], m: "Rüştü, telsizcinin Mühür'e gönderdiği mesajları fark etmişti.", h: "Telsizcinin defterinde şifreli bir not; çözülünce: «Komiser fenerde.»" },
    { t: "The Hold's Secret", v: "Rüştü Çınar|shipowner", r: ["Cook", "Radio Operator", "Engineer", "Mate", "Captain"], m: "Rüştü had noticed the radio operator's messages to the Seal.", h: "A coded note in the radio operator's log; deciphered: «The Commissioner is at the lighthouse.»" }],
  ["rasat", "C5", 0,
    { t: "Teleskop Odası", v: "Doç. Cenk Yurt|astronom", r: ["Asistan", "Teknisyen", "Bekçi", "Misafir", "Gözlemci"], m: "Cenk, asistanın verileri Mühür'e sattığını öğrenmişti.", h: "Teleskop odasında Sırdaş'ın mesajı: «Bu bir oyun değil. Her vaka bir parçaydı.»" },
    { t: "The Telescope Room", v: "Assoc. Prof. Cenk Yurt|astronomer", r: ["Assistant", "Technician", "Night Watch", "Guest", "Observer"], m: "Cenk had learned the assistant sold data to the Seal.", h: "The Confidant's message in the telescope room: «This is not a game. Every case was a piece.»" }],
  ["kabare", "A6R2:3", 5,
    { t: "Işıklar Sönerken", v: "Berrin Duru|kabare yıldızı", r: ["Barmen", "Piyanist", "Garson", "Kapıcı", "Kasiyer", "Işıkçı"], m: "Berrin, ışıkçının kapıdan kaçak adam soktuğunu görmüştü.", h: "Işıkçının cebinde «Aras Kervan fenerde» yazan telgraf: Aras'ın kaybolmasından iki gün önceki tarih." },
    { t: "As the Lights Go Out", v: "Berrin Duru|cabaret star", r: ["Bartender", "Pianist", "Waiter", "Doorman", "Cashier", "Lighting Tech"], m: "Berrin had seen the lighting tech sneaking in smugglers through the door.", h: "In the lighting tech's pocket: a telegram reading «Aras Kervan at the lighthouse», dated two days before Aras vanished." }],
  ["konak", "B5", 0,
    { t: "Sera Gecesi", v: "Gülten Ayaz|konak sahibi", r: ["Bahçıvan", "Yeğen", "Hizmetçi", "Avukat", "Aşçı"], m: "Gülten, bahçıvanın Mühür'e sakladığı mal depolarını fark etmişti.", h: "Seradaki saksının altında mavi çapalı bir anahtar. Aras: «Arşiv odasının anahtarı.»" },
    { t: "Night in the Greenhouse", v: "Gülten Ayaz|lady of the manor", r: ["Gardener", "Niece", "Maid", "Lawyer", "Cook"], m: "Gülten had noticed the gardener's hidden stores for the Seal.", h: "Under a flowerpot in the greenhouse: a key with a blue anchor. Aras: «The key to the archive room.»" }],
  ["liman", "C5", 3,
    { t: "Mezatta Şüphe", v: "Sinan Kara|mezatçı", r: ["Hamal", "Balıkçı", "Kayıkçı", "Gümrükçü", "Tayfa"], m: "Sinan, gümrükçünün kaçak yük listelerini imzaladığını görmüştü.", h: "Gümrük kayıtlarındaki bütün sahte imzalar aynı elden: sol elini kullanan biri." },
    { t: "Suspicion at the Auction", v: "Sinan Kara|auctioneer", r: ["Porter", "Fisherman", "Boatman", "Customs Clerk", "Deckhand"], m: "Sinan had seen the customs clerk signing smuggled cargo lists.", h: "Every forged signature in the customs records came from one hand: a left-handed writer." }],
  ["otel", "A6R3:3", 4,
    { t: "Süit 66", v: "Hande Yurt|otel müdürü", r: ["Resepsiyonist", "Kat Görevlisi", "Barmen", "Müşteri", "Teknisyen", "Kâhya"], m: "Hande, teknisyenin odalardan gizlice belge kopyaladığını yakalamıştı.", h: "Süit 66'nın duvarında gizli bir dolap: içinde Sırdaş'ın defteri. Sayfalar boş, yalnızca bir çapa çizili." },
    { t: "Suite 66", v: "Hande Yurt|hotel manager", r: ["Receptionist", "Housekeeper", "Bartender", "Guest", "Technician", "Steward"], m: "Hande had caught the technician secretly copying documents from the rooms.", h: "A hidden cupboard in the wall of Suite 66: the Confidant's notebook. The pages are blank, with only an anchor drawn." }],
  ["gazete", "B5", 1,
    { t: "Baskı Öncesi", v: "Orhan Pak|baş editör", r: ["Muhabir", "Mürettip", "Fotoğrafçı", "Arşivci", "Çaycı"], m: "Orhan, mürettibin Mühür adına gazeteye sahte haber soktuğunu öğrenmişti.", h: "Ertesi günün baskısı: manşet «Komiser Vedat Oral Emekliye Ayrılıyor.» Aras: «Kaçıyor.»" },
    { t: "Before the Press Run", v: "Orhan Pak|editor-in-chief", r: ["Reporter", "Typesetter", "Photographer", "Archivist", "Tea Boy"], m: "Orhan had learned the typesetter slipped fake stories in for the Seal.", h: "Tomorrow's print run: headline «Commissioner Vedat Oral to Retire.» Aras: «He is running.»" }],
  ["hastane", "C5", 2,
    { t: "Son Ameliyat", v: "Dr. Faik Yücel|cerrah", r: ["Hemşire", "Anestezi Teknisyeni", "Eczacı", "Hasta Bakıcı", "Bahçıvan"], m: "Faik, eczacının kayıtlı ilaçları Mühür'e sattığını yakalamıştı.", h: "Ameliyathane dolabında bir polis rozeti: Vedat Oral'a ait. Burada ne işi var?" },
    { t: "The Last Operation", v: "Dr. Faik Yücel|surgeon", r: ["Nurse", "Anesthesia Tech", "Pharmacist", "Orderly", "Gardener"], m: "Faik had caught the pharmacist selling controlled drugs to the Seal.", h: "A police badge in the operating-room cabinet: Vedat Oral's. What is it doing here?" }],
  ["muze", "A6R4", 3,
    { t: "Gece Sergisi", v: "Zerrin Sarı|sergi küratörü", r: ["Rehber", "Restoratör", "Sigortacı", "Bağışçı", "Güvenlik", "Müdür"], m: "Zerrin, bağışçının sahte eserleri Mühür adına sattığını ispatlayacaktı.", h: "Sergide Mühür'ün on altı tablosu: her birinin arkasında bir isim. Sonuncusu: Nehir Aydın'ın babası." },
    { t: "The Night Exhibition", v: "Zerrin Sarı|exhibition curator", r: ["Guide", "Restorer", "Insurer", "Donor", "Security", "Director"], m: "Zerrin was going to prove the donor sold fake pieces for the Seal.", h: "The Seal's sixteen paintings at the exhibition: a name behind each one. The last: Nehir Aydın's father." }],
  ["tiyatro", "B5", 1,
    { t: "Son Alkış", v: "Kaan Tezel|başrol oyuncusu", r: ["Kostümcü", "Işıkçı", "Sufle", "Yönetmen", "Dekorcu"], m: "Kaan, ışıkçının şantajını ifşa etmişti.", h: "Sahnede bir arşiv kutusu: Nehir Aydın'ın babasının dosyası. Kimse Nehir'in kim olduğunu bilmiyordu." },
    { t: "The Last Applause", v: "Kaan Tezel|lead actor", r: ["Costumer", "Lighting Tech", "Prompter", "Director", "Set Builder"], m: "Kaan had exposed the lighting tech's blackmail.", h: "An archive box on the stage: Nehir Aydın's father's file. Nobody knew who Nehir really was." }],
  ["tren", "C5", 4,
    { t: "Son Durak", v: "Berkay Ilgaz|şef", r: ["Makinist", "Biletçi", "Aşçı", "Hemşire", "Yolcu"], m: "Berkay, yolcunun çaldığı bavulları fark etmişti.", h: "İstasyonda Sırdaş: yüzü şapkanın altında. «Yarın Emniyet'te. Vedat'ı bulacağız.»" },
    { t: "Last Stop", v: "Berkay Ilgaz|station master", r: ["Driver", "Ticket Clerk", "Cook", "Nurse", "Passenger"], m: "Berkay had noticed the passenger stealing suitcases.", h: "The Confidant at the station, face under a hat: «Tomorrow at headquarters. We find Vedat.»" }],
  ["gemi", "A6R3:3", 2,
    { t: "Kaptanın Defteri", v: "Cahit Bay|gemi kaptanı", r: ["Çarkçı", "Aşçı", "Telsizci", "Zabit", "Tayfa", "Doktor"], m: "Cahit, telsizcinin Mühür'e gönderdiği mesajları kaydetmişti.", h: "Defterin son sayfası: Vedat Oral'ın imzası ve Mühür damgası. Delil tamam." },
    { t: "The Captain's Log", v: "Cahit Bay|ship's captain", r: ["Engineer", "Cook", "Radio Operator", "Mate", "Deckhand", "Doctor"], m: "Cahit had logged the radio operator's messages to the Seal.", h: "The last page of the log: Vedat Oral's signature and the Seal's stamp. The evidence is complete." }],
  ["gazete", "C5", 0,
    { t: "Emniyet'te Son Gece", v: "Selim Arda|emniyet müdürü", r: ["Komiser Vedat Oral", "Nöbetçi Memur", "Arşivci Nehir Aydın", "Müfettiş Yardımcısı", "Muhasebeci"], ad: ["Vedat Oral", "Kâmil", "Nehir Aydın", "Rasim", "Sevda"], m: "Selim, Mavi Mühür'ün listesini bulmuştu. Komiser Vedat Oral, listede kendi adı olduğu için onu susturdu.", h: "Vedat Oral tutuklandı. Sırdaş maskesini indirdi: Nehir Aydın. «Babamın katilini bulmak için sizi kullandım. Özür dilerim... ve teşekkür ederim.» Aras: «Çıraklık bitti; artık sen de bir dedektifsin.»" },
    { t: "The Last Night at Headquarters", v: "Selim Arda|police chief", r: ["Commissioner Vedat Oral", "Duty Officer", "Archivist Nehir Aydın", "Deputy Inspector", "Accountant"], ad: ["Vedat Oral", "Kâmil", "Nehir Aydın", "Rasim", "Sevda"], m: "Selim had found the Blue Seal's list. Commissioner Vedat Oral silenced him because his own name was on it.", h: "Vedat Oral was arrested. The Confidant took off the mask: Nehir Aydın. «I used you to find my father's killer. I'm sorry... and thank you.» Aras: «Your apprenticeship is over; you are a detective now.»" }]
];

// ---------------- sezonlar ----------------
const SEZON = [
  { tr: { t: "Sezon 1 · Sis Limanı", a: "Kıyıpınar'a yeni gelen çırak dedektifsin. Müfettiş Aras Kervan seni yanına aldı. Limandaki her ölümün altında mavi çapa çizili bir not çıkıyor ve imzası tek harf: S. Kim bu Sırdaş?" }, en: { t: "Season 1 · Fog Harbor", a: "You are the new apprentice detective in Kıyıpınar. Inspector Aras Kervan took you in. Every death at the harbor leaves a note with a blue anchor, signed with one letter: S. Who is this Confidant?" },
    son: { tr: "Sezon 1 bitti. Sırdaş ilk kez göründü ama yüzünü kimse görmedi.", en: "Season 1 is over. The Confidant appeared for the first time, but no one saw a face." } },
  { tr: { t: "Sezon 2 · Mavi Mühür", a: "Mavi Mühür'ün gölgesi şehre yayılıyor. Aras Müfettiş'in bir sırrı var ve tepeden aşağı sızan ipuçları Komiser Vedat Oral'a uzanıyor. Ama önce Aras'ı bulmalısın." }, en: { t: "Season 2 · The Blue Seal", a: "The Blue Seal's shadow spreads across the city. Inspector Aras has a secret, and clues trickling down point to Commissioner Vedat Oral. But first you must find Aras." },
    son: { tr: "Sezon 2 bitti. Aras sağ, ama Sırdaş emniyetin içinde.", en: "Season 2 is over. Aras is alive, but the Confidant is inside the police." } },
  { tr: { t: "Sezon 3 · Sırdaş", a: "Sırdaş sol elini kullanıyor, polis arşivine erişimi var. Her vaka bir parça. Mozaiği tamamla ve kimin yüzünü gördüğünü öğren." }, en: { t: "Season 3 · The Confidant", a: "The Confidant is left-handed and has access to the police archive. Every case is a piece. Complete the mosaic and find whose face you see." },
    son: { tr: "Zincir tamamlandı. Mavi Mühür çöktü ve Sırdaş'ın yüzü açıldı.", en: "The chain is complete. The Blue Seal has fallen and the Confidant's face is revealed." } }
];

// Sırdaş dosyası: belirli vaka sayısına ulaşınca açılan bilgiler ("kimdir bu?")
const GOLGE = [
  { at: 1, tr: "Notlar mavi çapa çiziyor ve tek harfle imzalı: S.", en: "The notes draw a blue anchor and are signed with one letter: S." },
  { at: 6, tr: "Sırdaş kapalı kapıların içini de biliyor.", en: "The Confidant knows what is behind locked doors." },
  { at: 16, tr: "Çizgilerin eğimi: Sırdaş sol elini kullanıyor.", en: "The slant of the lines: the Confidant is left-handed." },
  { at: 22, tr: "Yırtık sayfalar ve eski dosya numaraları: Sırdaş polis arşivini biliyor.", en: "Torn pages and old file numbers: the Confidant knows the police archive." },
  { at: 31, tr: "Müfettiş Aras'ı arayanlardan biri değil, Aras'ı önceden tanıyan biri.", en: "Not just one of those searching for Aras, but someone who knew him before." },
  { at: 41, tr: "Sırdaş, Mavi Mühür'ün listesini yıllardır tutuyor olabilir.", en: "The Confidant may have kept the Blue Seal's list for years." },
  { at: 52, tr: "Her ipucunun arkasında bir ad var: Sırdaş bir aileyi arıyor.", en: "A name stands behind every clue: the Confidant is looking for a family." },
  { at: 56, tr: "On altı tablonun sonuncusu: Nehir Aydın'ın babası.", en: "The last of sixteen paintings: Nehir Aydın's father." },
  { at: 60, tr: "Sırdaş: Nehir Aydın. Babasının katilini bulmak için herkesi yönlendirdi.", en: "The Confidant: Nehir Aydın. She steered everyone to find her father's killer." }
];

// ---------------- bonus (yan dosya) havuzları ----------------
const ROL_HAV = {
  tr: ["Kâhya", "Aşçı", "Doktor", "Ressam", "Barmen", "Şoför", "Gazeteci", "Avukat", "Bekçi", "Hemşire", "Garson", "Piyanist", "Mühendis", "Antikacı", "Kaptan", "Sekreter", "Bahçıvan", "Muhasebeci", "Fotoğrafçı", "Terzi", "Eczacı", "Saatçi", "Çevirmen", "Gezgin"],
  en: ["Steward", "Cook", "Doctor", "Painter", "Bartender", "Driver", "Journalist", "Lawyer", "Watchman", "Nurse", "Waiter", "Pianist", "Engineer", "Antiquarian", "Captain", "Secretary", "Gardener", "Accountant", "Photographer", "Tailor", "Pharmacist", "Watchmaker", "Translator", "Wanderer"]
};
const BONUS_ALT = {
  tr: ["Kayıp Anahtar", "Soğuk Çay", "Kırık Saat", "Gri Zarf", "Islak Ayak İzi", "Yarım Mektup", "Sönen Mum", "Paslı Kilit", "Üçüncü Kadeh", "Eski Fotoğraf", "Kapalı Pencere", "Sahte İmza", "Çalan Telefon", "Yanık Defter", "Son Vagon", "Boş Çerçeve", "Gece Postası", "Tuzlu Rüzgâr", "Kırmızı Şemsiye", "Gizli Merdiven"],
  en: ["The Lost Key", "Cold Tea", "The Broken Watch", "The Grey Envelope", "Wet Footprints", "Half a Letter", "The Snuffed Candle", "The Rusty Lock", "The Third Glass", "The Old Photograph", "The Shut Window", "The Forged Signature", "The Ringing Phone", "The Burnt Ledger", "The Last Car", "The Empty Frame", "Night Post", "Salt Wind", "The Red Umbrella", "The Secret Stair"]
};
const BONUS_KURBAN = {
  tr: ["Sermet Bulut|emekli kaptan", "Hatice Ulu|antikacı", "Ferdi Sarı|saatçi", "Meral Taş|kütüphaneci", "Doğan Er|iş insanı", "Şükran Ay|ressam", "Haldun Kor|gazeteci", "Ruhsar Çam|terzi", "Mümtaz Yurt|doktor", "Lale Tunç|şarkıcı", "Nihat Su|bankacı", "Zehra Kaplan|bahçıvan"],
  en: ["Sermet Bulut|retired captain", "Hatice Ulu|antique dealer", "Ferdi Sarı|watchmaker", "Meral Taş|librarian", "Doğan Er|businessman", "Şükran Ay|painter", "Haldun Kor|journalist", "Ruhsar Çam|tailor", "Mümtaz Yurt|doctor", "Lale Tunç|singer", "Nihat Su|banker", "Zehra Kaplan|gardener"]
};
const BONUS_ITIRAF = {
  tr: ["{ad} borçlarını örtmek için kurbanın kasasına göz dikmişti; kurban bunu fark edince işi tek hamlede bitirdi.", "{ad}, yıllar önceki bir hakareti unutmamıştı. Gecenin sessizliğinde hesabı kapattı.", "Kurban, {ad}'ın saklı mektuplarını bulmuştu. {ad} sırrın çıkmasına izin vermedi.", "{ad} bir mirası paylaşmak istemedi. Kurban yolun tek engeliydi.", "{ad}, kurbanın yayımlamak üzere olduğu yazıdan korkuyordu ve onu susturdu.", "{ad} kurbanın sahte belgelerini fark ettiği için tehdit altındaydı; çözümü şiddette buldu."],
  en: ["{ad} had eyed the victim's safe to cover debts; when the victim noticed, {ad} ended it in one move.", "{ad} had never forgotten an insult from years ago and settled the score in the silence of the night.", "The victim had found {ad}'s hidden letters. {ad} could not let the secret out.", "{ad} refused to share an inheritance. The victim was the only obstacle.", "{ad} feared the piece the victim was about to publish and silenced them.", "{ad} was threatened because the victim had spotted the forged papers; violence was the answer."]
};
const BONUS_KANCA = {
  tr: ["Yan dosya kapandı. Sırdaş'ın çapası bir kez daha göründü: dosyanın köşesinde minik bir mavi iz.", "Yan dosyanın arkasında yırtık bir sayfa vardı. Ne yazdığını okuyamadın.", "Dosyanın içinden bir kibrit kutusu çıktı: üstünde mavi çapa."],
  en: ["The side file is closed. The Confidant's anchor showed up again: a tiny blue mark in the corner.", "There was a torn page behind the side file. You could not read what it said.", "A matchbox fell out of the file: a blue anchor on its lid."]
};

// Diğer 14 dilin hikâye metinleri hikaye/<kod>.js içinde HIKAYE.<kod> olarak kayıtlıdır (yoksa İngilizceye düşer). Düzen: { vaka:[60 x {t,v,r,m,h}], sezon:[3 x {t,a,son}], golge:[9], rol:[24], alt:[20], kurban:[12], itiraf:[6], kanca:[3] }
const HIKAYE = {};

if (typeof module !== "undefined") module.exports = { HIKAYE, ISIMLER, YER, VAKALAR, SEZON, GOLGE, ROL_HAV, BONUS_ALT, BONUS_KURBAN, BONUS_ITIRAF, BONUS_KANCA };
