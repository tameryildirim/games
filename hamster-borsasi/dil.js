"use strict";
// Hamster Borsası · metinler (tr + en). Eksik anahtar önce en'e, sonra anahtarın kendisine düşer.
const DIL = {
  tr: {
    baslik: "HAMSTER BORSASI", ad: "Hamster Borsası", ana: "Ana sayfa", duraklat: "Duraklat", altyazi: "Ucuza al, pahalıya sat. Fiyatlar şans değil: dalgayı oku, haberi yakala.",
    devamPazar: "Pazara devam", baslaPazar: "Pazarı aç", gunlukPazar: "Günün pazarı", seri: "Seri", nasil: "Nasıl oynanır", ayarlar: "Ayarlar", tamam: "Tamam", menu: "Menü", dukkanKapat: "Dükkânı kapat (menü)",
    enIyiNet: "En yüksek net", enIyiGunluk: "Günlük en iyi", enUzun: "En uzun seri", bugunTamam: "Bugün tamam", bugunBekliyor: "Bugünü oyna",
    ses: "Ses", muzik: "Müzik", azHareket: "Az hareket", otomatik: "Otomatik", acik: "Açık", kapali: "Kapalı", dil: "Dil", pazariSifirla: "Pazarı sıfırla", eminMisin: "Emin misin?", sifirla: "Sıfırla",
    duraklatildi: "Duraklatıldı", duraklatNot: "Zaman durdu; hiçbir şey kaybetmedin.", devam: "Devam", yeniden: "Baştan başla",
    net: "Net", gun: "Gün {n}", gunlukBas: "Tik {n}/{m}", sonraki: "Yeni fiyat {n} sn", mev0: "Bahar", mev1: "Yaz", mev2: "Güz", mev3: "Kış",
    tPazar: "Pazar", tSiparis: "Sipariş", tTezgah: "Tezgâh", tDefter: "Defter",
    mal0: "Tohum", mal1: "Ayçiçeği", mal2: "Peynir", mal3: "Kuru üzüm", mal4: "Altın tane",
    haberYok: "Pazar sakin. Şimdilik haber yok.", suruyor: "sürüyor ~{n} sn", kalan: "~{n} sn sonra",
    h_kitlik: "{m} kıtlığı yolda: fiyat fırlayacak", h_bolluk: "{m} bolluğu geliyor: fiyat düşecek", h_festival: "{m} festivali: talep artıyor", h_rakipal: "{r} bir sürü {m} topluyor", h_rakipsat: "{r} elindeki {m}'i satıyor",
    rakip0: "Kuzgun", rakip1: "Pofuduk", rakip2: "Kıtır", hb_kitlik: "KITLIK", hb_bolluk: "BOLLUK", hb_festival: "FESTIVAL", hb_rakipal: "ALIYOR", hb_rakipsat: "SATIYOR", simdi: "SİMDİ", sakin: "SAKİN",
    kilitMetin: "net {n} olunca açılır", ucuz: "UCUZ", pahali: "PAHALI", tahmin: "Sonraki fiyat eğilimi", ort: "ort.", stokYok: "stokta yok", al: "AL", sat: "SAT", miktar: "Miktar", hepsi: "Hepsi",
    unvan0: "Çırak Tüccar", unvan1: "Esnaf", unvan2: "Usta Tüccar", unvan3: "Borsa Kaptanı", unvan4: "Pazarın Efsanesi", itibar: "İtibar", sonrakiUnvan: "sonraki ünvan: net {n}", enUst: "en üst ünvan",
    siparisNot: "Müşteriler piyasadan yüksek fiyata mal ister. Stoğun hazırsa teslim et: bonus + itibar.", adet: "adet", bugunBiter: "bugün biter", gunKaldi: "{n} gün kaldı", gunKaldi1: "1 gün kaldı", emirAdet: "Kaç adet", elinde: "Elinde", piyasa: "piyasa", teslim: "TESLİM", siparisYok: "Şu an sipariş yok. Yeni gün yeni sipariş getirir.",
    gelistir: "Geliştir", upDepo: "Depo", upDepoD: "Kapasite {a} → {b}", upTezgah: "Tezgâh", upTezgahD: "Komisyon %{a} → %{b} ve daha derin pazar", upDefter: "Hesap defteri",
    upDefterD0: "Sonraki fiyat eğilimini gösterir ↗↘", upDefterD1: "Grafikte tahmini dalga çizgisini gösterir", upDefterD2: "Haberlerin tahmini etkisini (%) gösterir", upYardimci: "Çırak hamster", upYardimciD: "Yeni emir yuvası (kârından %{p} pay alır)", azami: "En üst seviye",
    cirakBas: "Çırak emirleri", cirakYok: "Çırak tutunca fiyat hedefi koyarsın: çırak ucuzken alır, pahalıyken satar. Sen yokken de çalışır.", cirakNot: "Çırak, satıştaki kârının %{p}'ini alır; zarardan pay almaz, günlük ücret yok. Sen kapalıyken de hedef fiyatlarda işlem yapar.",
    cirak: "Çırak", durAl: "alım fiyatını bekliyor", durSat: "{n} adet tutuyor, satış fiyatını bekliyor", durBos: "emir yok", guncelle: "GÜNCELLE", kur: "KUR", alAlt: "Bu fiyatta ya da altında AL", satUst: "Bu fiyatta ya da üstünde SAT", emirSil: "Emri sil", emirTamam: "Emir hazır!",
    rekorlar: "Rekorlar", istatYaz: "Alınan {a} · satılan {b} · teslim {c}", rozetBas: "Rozetler", nasilOku: "Fiyat nasıl okunur", yeniRozet: "Yeni rozet", acildi: "{m} tezgâha eklendi!",
    r_ilkis: "İlk iş", r_kar100: "100 kâr", r_haber: "Haberi okudun", r_siparis: "İlk sipariş", r_siparis10: "10 sipariş", r_peynir: "Peynirci", r_altin: "Altın tane", r_cirak: "Çırak tuttun", r_emir10: "Sağ kolum", r_defter: "Defter ustası", r_esnaf: "Esnaf", r_zengin: "Zengin hamster", r_gunluk: "Günlük pazar", r_yildiz3: "3 yıldız", r_seri3: "3 gün seri", r_seri7: "7 gün seri",
    ipucuL1: "Kesik çizgi normal fiyattır. Fiyat çizginin altındaysa ucuz, üstündeyse pahalıdır.", ipucuL2: "Her malın kendi dalga süresi var. Zirveyi ve dibi grafikten gör, bir sonraki dalgayı bekle.", ipucuL3: "Haber duyurulduktan ~20 sn sonra fiyat gerçekten değişir. Önce al, sonra sat.", ipucuL4: "Çok mal almak fiyatı yukarı iter, çok satmak düşürür. Büyük satışları bölmek daha kârlıdır.",
    gunRaporu: "Gün raporları", raporYok: "Henüz biten gün yok.", gunBitti: "Gün {n} bitti: {f} ◉", gecedeNe: "Sen yokken ne oldu?", yoktun: "{s} yoktun.", sinir: "(Çevrimdışı süre en çok 4 saat sayılır.)",
    cirakIs: "Çıraklar {n} işlem yaptı.", cirakYokOff: "Çırağın yoktu: pazar işledi ama senin yerine kimse alım satım yapmadı.", kar: "Kâr", ucret: "Çırak payı", sa: "sa", dk: "dk",
    ogr1: "Ucuza AL, pahalıya SAT.\nYeşil UCUZ etiketli maldan başla.", ogr2: "Güzel! Şimdi fiyatın yükselmesini bekle.\nGrafikteki dalga tekrar eder.", ogr3: "İlk kârın! Haber şeridini izle:\nfiyat hareketleri önceden duyurulur.", zarar: "Zarar ettin: hemen satmak komisyon ve fiyat baskısı yer.\nDalgayı bekle.",
    ogrGunluk: "Günün pazarı: 18 tikin var.\nSonunda net değerin sayılır.", gunSonu: "Günün pazarı bitti", skor: "Skor", yeniRekor: "Yeni rekor!", ustaSkor: "Usta hamster", kazanc: "Kazanç", tekrarDene: "Aynı pazarı tekrar dene",
    hata_adet: "Geçersiz miktar", hata_kilitli: "Bu mal kilitli", hata_bitti: "Oyun bitti", hata_depo: "Depo dolu", hata_para: "Paran yetmiyor", hata_stok: "Stokta yok", hata_yok: "Yapılamaz", hata_tam: "Zaten en üstte", hata_gecersiz: "Geçersiz fiyatlar", hata_yuva: "Boş çırak yuvası yok"
  },
  en: {
    baslik: "HAMSTER MARKET", ad: "Hamster Market", ana: "Home", duraklat: "Pause", altyazi: "Buy low, sell high. Prices aren't luck: read the waves, catch the news.",
    devamPazar: "Continue market", baslaPazar: "Open the market", gunlukPazar: "Daily market", seri: "Streak", nasil: "How to play", ayarlar: "Settings", tamam: "OK", menu: "Menu", dukkanKapat: "Close the shop (menu)",
    enIyiNet: "Best net worth", enIyiGunluk: "Daily best", enUzun: "Longest streak", bugunTamam: "Done today", bugunBekliyor: "Play today",
    ses: "Sound", muzik: "Music", azHareket: "Reduced motion", otomatik: "Auto", acik: "On", kapali: "Off", dil: "Language", pazariSifirla: "Reset market", eminMisin: "Are you sure?", sifirla: "Reset",
    duraklatildi: "Paused", duraklatNot: "Time is frozen; you lose nothing.", devam: "Resume", yeniden: "Restart",
    net: "Net", gun: "Day {n}", gunlukBas: "Tick {n}/{m}", sonraki: "New price in {n}s", mev0: "Spring", mev1: "Summer", mev2: "Autumn", mev3: "Winter",
    tPazar: "Market", tSiparis: "Orders", tTezgah: "Stall", tDefter: "Ledger",
    mal0: "Seeds", mal1: "Sunflower", mal2: "Cheese", mal3: "Raisins", mal4: "Golden grain",
    haberYok: "The market is calm. No news for now.", suruyor: "ongoing ~{n}s", kalan: "in ~{n}s",
    h_kitlik: "{m} shortage coming: prices will spike", h_bolluk: "{m} glut coming: prices will drop", h_festival: "{m} festival: demand rises", h_rakipal: "{r} is buying lots of {m}", h_rakipsat: "{r} is dumping their {m}",
    rakip0: "Raven", rakip1: "Fluffy", rakip2: "Crumb", hb_kitlik: "SHORTAGE", hb_bolluk: "GLUT", hb_festival: "FESTIVAL", hb_rakipal: "BUYING", hb_rakipsat: "SELLING", simdi: "NOW", sakin: "CALM",
    kilitMetin: "unlocks at net {n}", ucuz: "CHEAP", pahali: "PRICEY", tahmin: "Next price trend", ort: "avg", stokYok: "none in stock", al: "BUY", sat: "SELL", miktar: "Amount", hepsi: "All",
    unvan0: "Apprentice Trader", unvan1: "Shopkeeper", unvan2: "Master Trader", unvan3: "Market Captain", unvan4: "Legend of the Market", itibar: "Reputation", sonrakiUnvan: "next title: net {n}", enUst: "highest title",
    siparisNot: "Customers pay above market for goods. Deliver from your stock for a bonus and reputation.", adet: "pc", bugunBiter: "ends today", gunKaldi: "{n} days left", gunKaldi1: "1 day left", emirAdet: "Amount", elinde: "In stock", piyasa: "market", teslim: "DELIVER", siparisYok: "No orders right now. A new day brings new ones.",
    gelistir: "Upgrades", upDepo: "Storage", upDepoD: "Capacity {a} → {b}", upTezgah: "Stall", upTezgahD: "Fee {a}% → {b}% and a deeper market", upDefter: "Ledger",
    upDefterD0: "Shows the next price trend ↗↘", upDefterD1: "Draws the expected wave on charts", upDefterD2: "Shows the expected effect (%) of news", upYardimci: "Helper hamster", upYardimciD: "New order slot (takes a {p}% cut of its profit)", azami: "Max level",
    cirakBas: "Helper orders", cirakYok: "Hire a helper to set price targets: it buys when cheap and sells when pricey, even while you're away.", cirakNot: "A helper takes {p}% of the profit on each sale: no cut on losses, no daily wage. They trade at your targets even while the shop is closed.",
    cirak: "Helper", durAl: "waiting for the buy price", durSat: "holding {n}, waiting for the sell price", durBos: "no order", guncelle: "UPDATE", kur: "SET", alAlt: "BUY at or below", satUst: "SELL at or above", emirSil: "Delete order", emirTamam: "Order set!",
    rekorlar: "Records", istatYaz: "Bought {a} · sold {b} · delivered {c}", rozetBas: "Badges", nasilOku: "Reading the prices", yeniRozet: "New badge", acildi: "{m} added to your stall!",
    r_ilkis: "First deal", r_kar100: "100 profit", r_haber: "Read the news", r_siparis: "First order", r_siparis10: "10 orders", r_peynir: "Cheesemonger", r_altin: "Golden grain", r_cirak: "Hired help", r_emir10: "Right paw", r_defter: "Ledger master", r_esnaf: "Shopkeeper", r_zengin: "Rich hamster", r_gunluk: "Daily market", r_yildiz3: "3 stars", r_seri3: "3-day streak", r_seri7: "7-day streak",
    ipucuL1: "The dashed line is the normal price. Below it is cheap, above it is pricey.", ipucuL2: "Each good has its own wave length. Spot the peaks and dips on the chart and wait for the next wave.", ipucuL3: "About 20s after an announcement the price really moves. Buy first, sell after.", ipucuL4: "Buying a lot pushes the price up, selling a lot pushes it down. Splitting big sales pays better.",
    gunRaporu: "Day reports", raporYok: "No finished day yet.", gunBitti: "Day {n} over: {f} ◉", gecedeNe: "What happened while you were away?", yoktun: "You were away for {s}.", sinir: "(Offline time counts for 4 hours at most.)",
    cirakIs: "Helpers made {n} trades.", cirakYokOff: "You had no helper: the market ran but nobody traded for you.", kar: "Profit", ucret: "Helper cut", sa: "h", dk: "min",
    ogr1: "Buy LOW, sell HIGH.\nStart with a good tagged CHEAP.", ogr2: "Nice! Now wait for the price to rise.\nThe chart wave repeats.", ogr3: "Your first profit! Watch the news strip:\nprice moves are announced in advance.", zarar: "A loss: selling right away costs fees and price pressure.\nWait for the wave.",
    ogrGunluk: "Daily market: you have 18 ticks.\nYour net worth counts at the end.", gunSonu: "Daily market finished", skor: "Score", yeniRekor: "New record!", ustaSkor: "Master hamster", kazanc: "Gain", tekrarDene: "Retry the same market",
    hata_adet: "Invalid amount", hata_kilitli: "This good is locked", hata_bitti: "The run is over", hata_depo: "Storage is full", hata_para: "Not enough coins", hata_stok: "Out of stock", hata_yok: "Not possible", hata_tam: "Already at max", hata_gecersiz: "Invalid prices", hata_yuva: "No free helper slot"
  }
};
// Çok dil: 16 dil kodu ve görünen adları (dil/<kod>.js dosyaları DIL.<kod> doldurur; eksik anahtar en'e düşer)
const DIL_ADLARI = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands",
  pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia"
};
