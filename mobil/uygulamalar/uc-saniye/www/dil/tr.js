"use strict";
DILLER.tr = {
  ad: "Üç Saniye", baslik: "ÜÇ SANİYE", ana: "Ana sayfa", dur: "Duraklat",
  puan: "PUAN", tur: "TUR", seri: "SERİ", can: "CAN", sure: "Süre",
  oyna: "Oyna", gunluk: "Günün oyunu", gunlukAlt: "Bugün herkes için aynı kurallar", serbest: "Serbest oyun",
  nasil: "Nasıl oynanır?", rozetler: "Rozetler", ayarlar: "Ayarlar", menu: "Menü", kapat: "Kapat", devam: "Devam", yeniden: "Yeniden başla", bitir: "Oyunu bitir",
  rekor: "Rekor", gunSeri: "{n} günlük seri", gunSeriYok: "Seri: günün oyununu oyna", hafta: "Bu hafta (bu cihazda)", haftaBos: "Henüz oyun yok. İlk puanın burada görünür.",
  altyazi: "Her turda üç saniyen var. Kurallar birikir: eskileri unutma!",
  klavye: "Klavye: 1–6 kutular · Boşluk: ATLA · P: duraklat",
  yeniKural: "YENİ KURAL", anladim: "Anladım", hazir: "Hazır olunca dokun. Süre henüz işlemiyor.",
  atla: "ATLA", duraklatildi: "Duraklatıldı",
  bitti: "Oyun bitti", skor: "Skor", yeniRekor: "Yeni rekor!", rekoraKaldi: "Rekora {n} puan kaldı", turSayisi: "Tur", isabet: "İsabet", enSeri: "En uzun seri",
  gunRekor: "Bugünün en iyisi: {n}", yarin: "Günün oyunu her gün değişir. Seri: {n} gün.", tekrar: "Tekrar", yeniRozet: "Yeni rozet", haftaSira: "Bu hafta {n}. sıradasın",
  nedenYanlis: "Yanlış", nedenSure: "Süre doldu", dogruSuydu: "Doğrusu buydu",
  ses: "Ses", muzik: "Müzik", dil: "Dil", acik: "Açık", kapali: "Kapalı", otomatik: "Otomatik", az: "Az hareket", azAlt: "Sarsıntı ve parlamaları kapatır.", desen: "Renk desenleri", desenAlt: "Renk körlüğü için renklere desen ekler.", tema: "Tema", kilitli: "{n} puanda açılır",
  temalar: { gece: "Gece", neon: "Neon", gunbatimi: "Gün batımı" },
  renkler: ["Kırmızı", "Mavi", "Yeşil", "Sarı", "Mor"], renkYe: ["Kırmızıya", "Maviye", "Yeşile", "Sarıya", "Mora"],
  sekiller: ["Daire", "Kare", "Üçgen", "Elmas"], sekilYe: ["Daireye", "Kareye", "Üçgene", "Elmasa"],
  kisa: { banRenk: "{a} yok", banSekil: "{a} yok", cift: "Yalnız çift", tek: "Yalnız tek", enBuyuk: "En büyük", enKucuk: "En küçük", ayna: "Ayna", atla: "Yoksa ATLA" },
  uzun: {
    banRenk: "{a} dokunma!", banSekil: "{a} dokunma!", cift: "Yalnızca ÇİFT sayılara dokun.", tek: "Yalnızca TEK sayılara dokun.",
    enBuyuk: "Kalanlar arasından EN BÜYÜK sayıyı seç.", enKucuk: "Kalanlar arasından EN KÜÇÜK sayıyı seç.",
    ayna: "AYNA! Dokunuşların yatayda ters çalışır: hedef kutunun karşı tarafındaki kutuya dokun.", atla: "Hiçbir kutu uymuyorsa ATLA düğmesine bas."
  },
  rozetAd: { ilk: "İlk adım", p100: "Yüzlük", p500: "Beşyüzlük", p1000: "Binlik", p2500: "Usta", kombo10: "Seri 10", kombo25: "Seri 25", tur10: "On tur", tur25: "Yirmibeş tur", tur40: "Kırk tur", kural8: "Kuralların efendisi", gunluk1: "Günün oyuncusu", seri3: "3 gün üst üste", seri7: "7 gün üst üste", ayna: "Aynada ustalık", atla: "Doğru atlayış", kusursuz: "Kusursuz" },
  rozetAlt: { ilk: "İlk oyununu bitir.", p100: "Bir oyunda 100 puan yap.", p500: "Bir oyunda 500 puan yap.", p1000: "Bir oyunda 1000 puan yap.", p2500: "Bir oyunda 2500 puan yap.", kombo10: "Art arda 10 doğru.", kombo25: "Art arda 25 doğru.", tur10: "10 tur dayan.", tur25: "25 tur dayan.", tur40: "40 tur dayan.", kural8: "Sekiz kuralın hepsi açıkken oyna (36. tur).", gunluk1: "Günün oyununu bir kez bitir.", seri3: "Günün oyununu 3 gün üst üste oyna.", seri7: "Günün oyununu 7 gün üst üste oyna.", ayna: "Ayna açıkken 10 doğru cevap.", atla: "ATLA ile 5 doğru cevap.", kusursuz: "Hiç yanlış yapmadan en az 15 tur oyna ve bitir." },
  // --- öğretim
  izle: "Örnek oyunu izle", tekrarIzle: "Tekrar izle", demoAtla: "Atla", ileri: "İleri", onceki: "Geri", adim: "{a}/{b}", basla: "Oynamaya başla",
  ilkOneri: "İlk kez mi oynuyorsun? Örnek oyunu 30 saniyede izle.", simdiDegil: "Şimdi değil", demoEtiket: "ÖRNEK OYUN", digerAyar: "Diğer ayarlar", izliyorsun: "Örnek oyun: hiçbir şey kaydedilmez.",
  adimB: ["Amaç", "Üç saniye", "Tek doğru kutu", "Kurallar birikir", "Sekiz kural", "Çarpan", "Canlar", "ATLA ve AYNA", "İpuçları ve sık hatalar"],
  adimM: [
    "Amacın: olabildiğince çok tur dayanıp en yüksek puanı yapmak.",
    "Her turda üç saniyen var. Üstteki çubuk azalır; bitmeden dokun.",
    "Her turda yalnızca BİR kutu doğrudur. Kuralları okuyup onu bul ve dokun.",
    "Her 5 turda yeni bir kural gelir. Eski kurallar da geçerli kalır: hepsini birlikte düşün!",
    "Sekiz kuralın her biri aşağıda. Yeşil çerçeve doğru kutudur, çarpı yanlış.",
    "Art arda her 5 doğru, puan çarpanını büyütür (en çok ×5). Yanlış yaparsan çarpan sıfırlanır.",
    "3 canın var. Yanlış kutu ya da biten süre bir can götürür. Canlar bitince oyun biter.",
    "ATLA: hiçbir kutu kurallara uymuyorsa bas. AYNA: dokunuşların yatayda ters çalışır.",
    "İpucu: önce yasaklıları ele, sonra en büyük/en küçüğü seç. Sık hatalar: eski kuralı unutmak, Ayna'yı unutmak, telaşla basmak."
  ],
  ornek: { banRenk: "Kırmızı yasak: mavi olana dokun.", banSekil: "Daire yasak: kare olana dokun.", cift: "Yalnız çift: 4'e dokun.", tek: "Yalnız tek: 5'e dokun.", enBuyuk: "Kalanların en büyüğü: 9.", enKucuk: "Kalanların en küçüğü: 3.", ayna: "Doğru kutu solda; sağdakine dokun.", atla: "Hiçbiri uymuyor: ATLA!" },
  dm: [
    "Bu bir örnek oyun. Sen sadece izle: hiçbir şey kaydedilmez.",
    "Her turda 3 saniyen var. Üstteki çubuk azalıyor.",
    "Kuralı oku: «{k}»",
    "Kurala uyan tek kutu bu. Ona dokunuyoruz!",
    "Doğru! Süreden ne kadar artarsa o kadar çok puan.",
    "Yeni kural geldi: «{k}» Eskileri de geçerli!",
    "Art arda doğrular çarpanı büyütür.",
    "Hiçbir kutu uymuyor. Böyle olunca ATLA'ya basılır!",
    "Hazırsın! Şimdi sıra sende."
  ],
  bal: ["Kuralı oku, uyan tek kutuya dokun. Çubuk bitmeden!", "Yanlış dokunuş bir can götürür. Acele etme, kuralı yeniden oku.", "Art arda doğrular çarpanı büyütüyor!", "Yeni kural geldi: eskilerini de unutma!"],
  // --- çekicilik içeriği
  cek: {
    parilti: "Parıltı", refleks: "Refleks", maskot: "Pikselli",
    bolge: ["Başlangıç Sokağı", "Renk Meydanı", "Şekil Atölyesi", "Ayna Salonu", "Hız Tüneli", "Üç Saniye Kulesi"],
    set: { renk: "Renk taşları", sekil: "Şekil koleksiyonu" },
    oge: { r0: "Kırmızı taş", r1: "Mavi taş", r2: "Yeşil taş", r3: "Sarı taş", r4: "Mor taş", s0: "Daire", s1: "Kare", s2: "Üçgen", s3: "Elmas", s4: "Saat" },
    yuva: { sapka: "Şapka", gozluk: "Gözlük", fular: "Fular" },
    sus: { sapka1: "Kırmızı şapka", sapka2: "Taçlı şapka", gozluk1: "Güneş gözlüğü", gozluk2: "Yıldız gözlük", fular1: "Mavi fular", fular2: "Altın fular" },
    kart: [
      { b: "Tepki süresi", m: "Gözün bir şeyi görür, beynin karar verir, parmağın hareket eder. Bu yolculuk yaklaşık çeyrek saniye sürer.", h: "Araba kullanırken fren yapmak buna bağlıdır.", q: "Tepki süresi neyi gösterir?", s: ["Gördüğüne ne kadar çabuk karşılık verdiğini", "Ne kadar güçlü olduğunu", "Boyunun ne kadar uzun olduğunu"] },
      { b: "Kısa süreli bellek", m: "Beynin birkaç şeyi aynı anda aklında tutabilir. Çoğu kişi bir seferde yaklaşık 4 ile 7 şeyi tutar.", h: "Telefon numarasını yazana kadar aklında tutarsın.", q: "Kısa süreli bellek ne işe yarar?", s: ["Bir şeyi kısa süre aklında tutmaya", "Uyurken rüya görmeye", "Yemek yemeye"] },
      { b: "Çift ve tek sayılar", m: "2'ye tam bölünen sayılar çifttir: 2, 4, 6, 8. Bölünmeyenler tektir: 1, 3, 5, 7, 9.", h: "Sokakta evlerin numaraları bir yanda çift, öbür yanda tek olur.", q: "Hangisi çift sayıdır?", s: ["7", "8", "9"] },
      { b: "Ayna ve sağ-sol", m: "Aynada sağ elin solda görünür. Beyin, alıştığı şeyi tersine çevirirken biraz yavaşlar.", h: "Aynaya bakarak saçını tararken eline dikkat edersin.", q: "Aynadaki görüntüde sağ elin hangi yanda görünür?", s: ["Sol yanda", "Sağ yanda", "Hiçbir yanda"] },
      { b: "Hata yapmak", m: "Hata yapmak öğrenmenin parçasıdır. Aceleyle basmak yerine bir nefes alıp bakmak daha çok doğru yaptırır.", h: "Bisiklet öğrenirken düşüp tekrar denersin.", q: "Yanlış yapınca ne işe yarar?", s: ["Hemen pes etmek", "Bir daha denemek", "Oyunu bırakmak"] },
      { b: "Gözlerini dinlendir", m: "Ekrana uzun bakınca gözler yorulur. Arada uzağa bakmak onları dinlendirir.", h: "Pencereden dışarıdaki ağaçlara bakmak iyi gelir.", q: "Gözlerin yorulunca ne yapmalı?", s: ["Ekrana daha yakından bakmak", "Bir süre uzağa bakmak", "Ekranı çok parlak yapmak"] }
    ]
  }
};
