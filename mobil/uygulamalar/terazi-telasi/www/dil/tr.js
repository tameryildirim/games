"use strict";
// Terazi Telaşı · Türkçe (kaynak dil). Öbür 15 dosya aynı anahtar ağacını taşır.
DILLER.tr = {
  ad: "Terazi Telaşı", baslik: "TERAZİ TELAŞI", ana: "Ana sayfa", dur: "Duraklat", kapat: "Kapat", tamam: "Tamam",
  hud: { puan: "PUAN", yuk: "YÜK", tam: "TAM", carpan: "ÇARPAN", sinir: "SINIR {n}", siradaki: "SIRADAKİ", fark: "FARK", gozAt: "Göz at" },
  yan: { sol: "sol", sag: "sağ", solB: "SOL", sagB: "SAĞ", hizli: "Hızlı bırak" },
  bolumAd: "Bölüm {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Oyna", devam: "Bölüm {n}", gunluk: "Günün bulmacası", gunlukAlt: "Bugün herkese aynı yükler", gunlukBitti: "Bugün çözüldü ✓ · {a}/{b}", gunlukBittiKisa: "Bugün çözüldü ✓",
    sonsuz: "Sonsuz terazi", sonsuzAlt: "Devrilene kadar devam", nasil: "Nasıl oynanır?", demo: "Örnek oynamayı izle", ayarlar: "Ayarlar",
    rekor: "Rekor: {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} bölüm"
  },
  oyun: {
    hazir: "Hazır!", basla: "Başla!", hedef: "Hedef: {n} tam denge", tam: "Tam denge!", tamX: "Tam denge ×{n}", kilPayi: "Kıl payı!", donus: "Büyük dönüş!", gec: "Geç kaldın",
    tehlike: "Dikkat! Sınırdasın", zincirBitti: "Zincir koptu", dalga: "Dalga {n}", sonBolge: "Son {n} yük!", sonYuk: "Son yük!", gunEtiket: "Günün bulmacası", sonsuzEtiket: "Sonsuz terazi",
    onKarar: "Sıradaki yük: {yan}", gizliFark: "Fark gizli", daraldi: "Sınır daraldı: {n}", genisledi: "Sınır açıldı: {n}", cevir: "Telefonu dik çevir"
  },
  kurgu: { ayni: "Ritim turu: hep aynı sayı", merdiven: "Merdiven: 1 + 2 = 3", yagmur: "Balon yağmuru" },
  gorev: { baslik: "Görev", hizli5: "En az 5 hızlı bırak", zincir3: "×3 zincir kur", sinirsiz: "Sınıra hiç değmeden bitir", sonTam: "Mükemmel bitiş yap", tamam: "Görev tamam! +1 ⭐", olmadi: "Görev bu kez olmadı" },
  ipucu: { iri: "Önce bir kefe en az {k} ağır olsun", tekerlek: "→ {n}" },
  ar: {
    sahne: "Terazi", durumSol: "Fark {n}, sol ağır", durumSag: "Fark {n}, sağ ağır", durumDenge: "Dengede", dusen: "Düşen yük: {deger}, {yan} kefeye gidiyor",
    agirlik: "ağırlık {n}", iri: "iri ağırlık {n}", balon: "balon eksi {n}", ikiz: "ikiz {a} ve {b}", solTus: "Sol kefeye yolla", sagTus: "Sağ kefeye yolla", fitil: "Zincir süresi"
  },
  sonuc: {
    bolumTamam: "Bölüm tamam!", devrildi: "Terazi devrildi!", birFark: "Bir farkla devrildi!", sonKalan: "Son {n} yük kalmıştı!", hedefKaldi: "Hedefe {n} kaldı!", gunTamam: "Günün bulmacası çözüldü!",
    sonsuzBitti: "Terazi devrildi", mukemmel: "Mükemmel bitiş!", kusursuz: "Kusursuz! En iyisine ulaştın", puan: "Puan", tam: "Tam denge", tamEniyi: "{a} / en iyi {b}",
    eniyiNot: "En iyi: bütün dizi bilinerek mümkün olan.", zincirEn: "En uzun zincir", kilPayi: "Kıl payı", yuk: "Konan yük", dalga: "Dalga", yildiz: "Yıldız", yeniRekor: "Yeni rekor!", bolumRekor: "Yeni bölüm rekoru!",
    yildizaKalan: "{n} yıldıza {k} tam denge kaldı", otopsiDiger: "{deger} {yan} kefeye gitseydi fark {n} kalırdı", otopsiAsil: "Asıl hata {k}. yükte: {deger} {yan} kefeye gitmeliydi",
    otopsiGec: "Geç kaldın: {deger} çizgiyi geçmişti.", otopsiKacan: "{k}. yükte {deger} {yan} kefeye gitseydi bir tam denge daha", farkIzi: "Fark izi: {iz}", enIyi: "En iyi: {a} (−{b})", enIyiDalga: "En iyi dalga: {n}", oncekiEn: "Önceki en iyi: {n}",
    ilkYildiz: "Yıldızlar, mümkün olan en iyiye ne kadar yaklaştığını gösterir.", ilkGunluk: "Her gün herkese aynı yüklerle bir günün bulmacası var.",
    tekrar: "Tekrar dene", ucIcin: "3 yıldız için tekrar", sonraki: "Sonraki bölüm", yenidenOyna: "Yeniden oyna", menu: "Menü", harita: "Harita", paylas: "Paylaş", gonder: "Arkadaşına gönder",
    gunZaten: "İlk denemen kayıtlı; en iyin de saklanır", gunDeneme: "Deneme: {n}"
  },
  paylas: { ilk: "İlk deneme {a}/{b}", eniyi: "en iyi {a}/{b}" },
  yeni: {
    iri: "Yeni: iri ağırlık! Boş teraziye konmaz. Önce öbür kefeyi ağırlaştır, sonra iriyi hafif yana yolla.",
    balon: "Yeni: balon! Bağlandığı kefeyi hafifletir. −3 balonu, o kefeden 3 çıkarır.",
    tek: "Yeni: sis! Artık yalnız bir sonraki yükü görüyorsun.",
    gizli: "Yeni: fark sayısı gizli! Farkı aklında tut; kolun eğimi sana yardım eder. 👁 ile tur başına bir kez göz atabilirsin.",
    ikiz: "Yeni: ikiz ağırlık! Büyük olan dokunduğun yana, küçük olan öbür yana gider. Etkisi ikisinin farkıdır.",
    anladim: "Anladım"
  },
  ogr: {
    baslik: "Nasıl oynanır?", adim: "Adım {a}/{b}", ileri: "İleri", geri: "Geri", bitir: "Başla", atla: "Atla", izle: "Örneğini izle",
    s: [
      { b: "Teraziyi dengede tut", m: "Yukarıdan sayılı yükler düşer. Her yükü sol ya da sağ kefeye yolla; terazi devrilmesin." },
      { b: "Dokun, yönü seç", m: "Ekranın sol yarısına dokunursan yük sola, sağ yarısına dokunursan sağa gider. Dokunmazsan doğduğu yana düşer." },
      { b: "Kilit çizgisi", m: "Yük ince çizgiyi geçince yönü kilitlenir. Kararını çizgiden önce ver. Aynı yana bir daha dokunursan yük hemen iner." },
      { b: "Fark, sınır ve hedef", m: "Ortadaki sayı iki kefe arasındaki farktır. Fark sınırı aşarsa terazi devrilir. Turu geçmek için hedef kadar tam denge yap." },
      { b: "Tam denge", m: "Fark sıfır olduğunda kefeler boşalır ve puan yağar. Amaç yalnız ayakta kalmak değil, sık sık sıfırlamak." },
      { b: "Zincir ve yıldız", m: "Tam dengeleri art arda yaparsan çarpan büyür; hızlı bıraktığın yük zinciri yormaz. Mümkün olan en iyiye yaklaştıkça yıldız artar." },
      { b: "İleriye bak", m: "Sıradaki yükler yukarıda görünür. Önceden plan yap. Her gün herkes için aynı günün bulmacası seni bekler." }
    ]
  },
  demo: {
    baslik: "Örnek oynama", atla: "Atla", tekrar: "Tekrar izle", oyna: "Şimdi sen oyna",
    d1: "3 düşüyor. Sola yollayalım: fark 3, sol ağır.", d2: "Sırada 2 var. Sağa: fark 1'e indi.", d3: "1 gelirse sağa: fark sıfır. Tam denge! Kefeler boşaldı.",
    d4: "4 sola, sonra 4 sağa: bir tam denge daha. Çarpan ×2!", d5: "5 sola, 1 de sola: fark 6. Sınırdayız, terazi gıcırdıyor!",
    d6: "Sırada 6 var. Sağa yollarsak fark sıfırlanır: büyük dönüş!", d7: "Aynı yana ikinci dokunuş yükü hemen indirir.", d8: "Son yük farkı sıfırladı: mükemmel bitiş. Şimdi sıra sende!"
  },
  balon: {
    b1: "Sola ya da sağa dokun: yük o kefeye gider.", b5: "Aynı sayıyı öbür kefeye yolla.", b2: "Fark sıfır! Kefeler boşaldı, puan senin.",
    b3: "Sınıra yaklaştın. Sıradaki yükü hafif kefeye yolla.", b4: "Çizgiyi geçen yükün yönü değişmez. Daha erken dokun.",
    b6: "Art arda tam denge: çarpan büyür!", b7: "Sıradaki yükler yukarıda. Önceden plan yap.", hz: "Karar verdiysen ▼ ile hızlı bırak: puan artar.", ok: "Yük inerken sıradakinin yanını önceden seçebilirsin."
  },
  ay: {
    baslik: "Ayarlar", ses: "Ses", tit: "Titreşim", hiz: "Düşme hızı", hizTam: "Normal", hiz75: "Yavaş", hiz60: "Çok yavaş", hizNot: "Yavaş hızda yıldızlar aynı kalır.",
    tus: "Ekran düğmeleri", dil: "Dil", erisim: "Erişilebilirlik", acik: "Açık", kapali: "Kapalı", tuslar: "Klavye: ← → yön, ↓ ya da Boşluk hızlı bırak, G göz at, P duraklat, R yeniden"
  },
  duraklat: { baslik: "Duraklatıldı", devam: "Devam", yeniden: "Baştan başla", menu: "Menüye dön", sayim: "{n}" },
  rozetAd: { tam50: "Dengeci", tam500: "Denge Ustası", zincir3: "Üçlü Zincir", zincir5: "Beşli Zincir", kilpayi: "Kıl Payı", sontam: "Temiz Bitiş", kusursuz: "Kusursuz", iri: "Kaya Taşıyan", balon: "Balon Avcısı", gizli: "Akılda Tutan", sonsuz: "Sonsuz Terazi", usta: "Terazi Ustası" },
  rozetAlt: {
    tam50: "50 tam denge yap.", tam500: "500 tam denge yap.", zincir3: "3'lü zincir kur.", zincir5: "5'li zincir kur.", kilpayi: "10 kez sınırda ayakta kal.", sontam: "10 turu tam dengede bitir.",
    kusursuz: "5 turda mümkün olan en iyiye ulaş.", iri: "İri ağırlıklı 10 tur bitir.", balon: "Balonlu 10 tur bitir.", gizli: "Fark gizliyken 10 tur bitir.", sonsuz: "Sonsuz terazide 8. dalgaya ulaş.", usta: "100 bölümü bitir."
  },
  cek: {
    maskot: "Kefe", yildiz: "Yıldız", hesap: "Zihinden hesap", hafiza: "Akılda tutma", hiz: "Hız",
    bolge: ["Pazar Tezgâhı", "Balon Panayırı", "Sisli Rıhtım", "Kuyumcu Atölyesi", "İkizler Kulesi"],
    set: { yuk: "Yükler", olcu: "Ölçü Aletleri" },
    oge: { y0: "Elma", y1: "Tuğla", y2: "Kaya", y3: "Cıvata", y4: "Çanta", y5: "Halter", o0: "Terazi", o1: "Cetvel", o2: "Kronometre", o3: "Termometre", o4: "Pusula", o5: "Ölçü kaşığı" },
    yuva: { sapka: "Şapka", gozluk: "Gözlük", fular: "Fular" },
    sus: { sapka1: "Silindir şapka", sapka2: "Taç", gozluk1: "Koyu gözlük", gozluk2: "Bilgin gözlüğü", fular1: "Atkı", fular2: "Madalya" },
    kart: [
      { b: "Denge nedir?", m: "İki kefedeki toplam eşitse terazi dengededir. Denklem de böyledir: eşittirin iki yanı aynı değeri taşır.", h: "Tahterevalli, mutfak terazisi, denklemler.", q: "Solda 5, sağda 2 var. Dengelemek için sağa kaç eklenir?", s: ["2", "3", "5"] },
      { b: "Fark almak", m: "Fark, büyük sayıdan küçüğü çıkarınca kalandır. Farkı bilirsen hangi yükün dengeyi kuracağını bilirsin.", h: "Para üstü hesaplamak, skor farkı, sıcaklık farkı.", q: "Solda 7, sağda 4 var. Fark kaç?", s: ["3", "4", "11"] },
      { b: "Önce hazırlan", m: "İri ağırlık boş teraziyi devirir. Önce öbür kefeyi ağırlaştırırsan iri yük teraziyi düzeltir. Plan yapmak budur.", h: "Satrançta hamle hazırlamak, ağır çantayı iki omza paylaştırmak.", q: "Sınır 6, iri yük 8. Öbür kefe en az kaç ağır olmalı?", s: ["0", "1", "2"] },
      { b: "Negatif sayılar", m: "Balon yükün tersidir: bağlandığı kefeden çıkarır. Eksi 3 eklemek, 3 çıkarmakla aynıdır.", h: "Sıfırın altındaki sıcaklık, borç, bodrum katlar.", q: "Fark sol 4. Sol kefeye −3 balonu bağlanırsa fark kaç olur?", s: ["7", "1", "3"] },
      { b: "İleriye bakmak", m: "Sıradakini görmek karar vermeyi kolaylaştırır. Az şey görüyorsan teraziyi ortada tutmak en güvenlisidir.", h: "Trafikte ilerideki ışığa bakmak, hava tahmini.", q: "Sıradaki yükü göremiyorsan en güvenlisi hangisi?", s: ["Farkı küçük tutmak", "Farkı büyütmek", "Hiç dokunmamak"] },
      { b: "Akılda tutmak", m: "Sayı görünmüyorsa her yükte farkı kendin güncelle: ekle ya da çıkar, sonucu aklında tut.", h: "Alışverişte toplamı akılda tutmak, oyun skorunu saymak.", q: "Fark 2 idi, ağır yana 3 daha kondu. Yeni fark?", s: ["1", "3", "5"] },
      { b: "İki sayının farkı", m: "İkiz ağırlıkta iki kefeye birden yük gider. Değişen yalnız ikisinin farkıdır: 9 ve 6, tek başına 3 gibidir.", h: "İki takımın gol farkı, gelir ile gider.", q: "İkiz 8 ve 5. Büyüğü sola giderse fark sola kaç artar?", s: ["13", "3", "5"] }
    ]
  }
};
