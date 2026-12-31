"use strict";
// Simit Sarayı · ürün zinciri, mahalleler, müdavimler, hikâyeler, sözler (Türkçe kaynak)
// Türkçe metinler buradan dil/dil.js'teki trIcerik() ile DILLER.tr'ye aktarılır; öbür diller dil/<kod>.js'te.
// Kural: hikâye satırlarında müdavim adı asla ek ya da unvan almaz (yabancı adlarla değiştirilir).
//        Ad ya cümle sonunda ya da tek başına (hitap) geçer.

// ---------- Ürün zinciri ----------
// 1 susam → 2 simit → 3 açma → 4 poğaça tepsisi → 5 börek tepsisi → 6 çay tepsisi → 7 saray tepsisi
// Fiyat = içindeki susam sayısı (aynı iki ürün birleşince bir üst ürün olur).
const URUN_SAYI = 7;
const FIYAT = [0, 0, 2, 4, 8, 16, 32, 64];

// ---------- Mahalleler ----------
// kalp: açılması için gereken toplam kalp · ust: o mahallede çıkabilen en üst ürün (yeni ürün)
// siparis: sipariş edilen ürünlerin ağırlıkları · firin: fırının kendiliğinden malzeme attığı aralık (sn)
// dusme: fırından düşen malzemenin seviye olasılıkları [susam, simit, açma] · hava: gerçek havası sorulan yer adı
// takim: sıradan bir müşterinin takım siparişi (ör. 1 simit + 1 açma) isteme olasılığı (3 mesaiden sonra)
const MAHALLELER = {
  balat:   { sira: 0, kalp: 0,  ust: 5, vakit: "sabah", siparis: { 2: 5, 3: 4, 4: 2, 5: .5 }, sabir: 1, firin: 3.0, dusme: [.9, .1, 0], takim: .12,
             hedef: { musteri: 9, para: 45 }, hava: "Balat" },
  kadikoy: { sira: 1, kalp: 20, ust: 6, vakit: "aksam", siparis: { 2: 3, 3: 4, 4: 3, 5: 1.4, 6: .6 }, sabir: 1, firin: 2.6, dusme: [.8, .18, .02], takim: .18,
             hedef: { musteri: 11, para: 75 }, hava: "Kadıköy" },
  eminonu: { sira: 2, kalp: 50, ust: 7, vakit: "ogle", siparis: { 2: 2, 3: 3, 4: 3, 5: 2, 6: 1, 7: .35 }, sabir: .92, firin: 2.2, dusme: [.72, .23, .05], takim: .22,
             hedef: { musteri: 12, para: 115 }, hava: "Eminönü" },
};
const MAHALLE_SIRA = ["balat", "kadikoy", "eminonu"];

// ---------- Müdavimler ----------
// mahalle: hangi mahallede tezgâha uğrar · sever: ilk siparişi (hikâye ilerledikçe bir üst ürünü ister)
// gorunus: koddan çizilen yüz ve kıyafet
const MUDAVIMLER = {
  nevin: { ad: "Nevin Öğretmen", kisa: "Nevin", mahalle: "balat", sever: 2, sabir: 1.25,
           ozellik: "Kırk yıl çocuklara okuma yazma öğretmiş emekli öğretmen. Ters asılmış harfi uzaktan görür.",
           gorunus: { ten: "#f1c9a5", sac: "#d4d4dc", sacTip: "topuz", ust: "#7d5a9e", gozluk: true, kolye: true, yas: "yasli", kalem: true } },
  kerem: { ad: "Kerem", kisa: "Kerem", mahalle: "balat", sever: 2, sabir: 1.3,
           ozellik: "Sekiz yaşında. Simidinin yarısını her sabah Kaptan adlı martıyla paylaşır.",
           gorunus: { ten: "#f3cfae", sac: "#3b2a1e", sacTip: "kasket", sapka: "#d94b3d", ust: "#3d8ed9", yas: "cocuk", cil: true, marti: true } },
  melis: { ad: "Melis", kisa: "Melis", mahalle: "kadikoy", sever: 3, sabir: 1.25,
           ozellik: "Konservatuvarda keman okuyor. Akşamları iskelede çalar, şapkasına bozuk para toplar.",
           gorunus: { ten: "#e9b996", sac: "#5b3420", sacTip: "kivircik", ust: "#2f8f83", atki: "#f2b134", yas: "genc", keman: true } },
  sinan: { ad: "Sinan Bey", kisa: "Sinan", mahalle: "kadikoy", sever: 2, sabir: 1.0,
           ozellik: "Belediyede memur. Akşam vapuruna hep son saniyede yetişir.",
           gorunus: { ten: "#e2b08a", sac: "#2b2018", sacTip: "kisa", ust: "#2d3e66", kravat: "#c0392b", biyik: true, yas: "orta", ter: true } },
  rasim: { ad: "Rasim Reis", kisa: "Rasim", mahalle: "eminonu", sever: 2, sabir: 1.3,
           ozellik: "Elli yıldır Galata Köprüsü'nde olta atar. Simidinin kırıntısını balıklara serper.",
           gorunus: { ten: "#d9a07a", sac: "#e8e8e8", sacTip: "bere", sapka: "#2b3f66", ust: "#5d6b4a", sakal: "#f0f0f0", yas: "yasli", olta: true } },
};

// ---------- Hikâyeler ----------
// Her müdavimin 3 adımlık küçük hikâyesi. Adım, o müdavime zamanında servis yapılan mesainin sonunda açılır.
// Konuşanlar: müdavim ya da "sen" (tezgâhın simitçisi). {tezgah} = oyuncunun tezgâh adı.
const HIKAYELER = [
  {
    id: "nevin", baslik: "Kırmızı Kalem",
    adimlar: [
      [["nevin", "Günaydın! Tabelandaki S harfi ters asılmış, biliyor musun?"],
       ["sen", "Ters mi? Her sabah bakıyorum, hiç fark etmedim."],
       ["nevin", "Kırk yıl öğretmenlik yaptım. Ters harfi sokağın başından tanırım."],
       ["sen", "Tabelayı çırağım asmıştı. Hemen düzeltirim."],
       ["nevin", "Acele etme. Önce bir simit ve sıcak bir çay lütfen."],
       ["sen", "Simit benden. Harf avcısı öğretmenlere ilk simit bedava."]],
      [["nevin", "Emekli oldum ama elim hâlâ kırmızı kalemimi arıyor."],
       ["sen", "Mahallenin çocukları ödevlerine bakacak birini arıyor, biliyor musun?"],
       ["nevin", "Gerçekten mi? Evde bulmaca çözmekten zaten sıkıldım."],
       ["sen", "Tezgâhın yanına bir masa koyarım. Simit kokusunda ders daha tatlı olur."],
       ["nevin", "Anlaştık. Ama önce herkes kahvaltısını yapacak."],
       ["sen", "Haklısın. Aç karnına çarpım tablosu ezberlenmez."]],
      [["nevin", "Dün ilk kitabını baştan sona okuyan öğrencim kimdi, biliyor musun? Kerem."],
       ["sen", "Gördüm, sesli okuyordu. Martılar bile susup dinledi."],
       ["nevin", "Sana bir hediye getirdim. Yeni bir tabela, kendi elimle boyadım."],
       ["sen", "Üstünde ne yazıyor?"],
       ["nevin", "Büyük harflerle tezgâhının adı, altında da Okuma Köşesi. Bütün harfler düz, iki kez baktım."],
       ["sen", "O zaman her sabahın ilk simidi okuma köşesinin öğretmenine."]],
    ],
  },
  {
    id: "kerem", baslik: "Martı Kaptan",
    adimlar: [
      [["kerem", "Bir simit lütfen! Yarısı benim, yarısı Kaptan için."],
       ["sen", "Kaptan kim? Baban mı?"],
       ["kerem", "Yok canım! Şu çatıdaki martı. Her sabah okula kadar bana eşlik ediyor."],
       ["sen", "Martılar simidi çok sever. En çok da susamını."],
       ["kerem", "O yüzden susamlı tarafı ona veriyorum. Arkadaşlık böyle bir şey."],
       ["sen", "O zaman Kaptan için bir avuç susam da benden."]],
      [["kerem", "Kaptan iki gündür gelmiyor. Çatıya baktım, yok."],
       ["sen", "Belki yuva yapıyordur. Bahar geldi, martılar yuva kurar."],
       ["kerem", "Yuva mı? Yani Kaptan anne mi olacak?"],
       ["sen", "Olabilir. O zaman ona biraz zaman tanıyalım."],
       ["kerem", "Simidin en güzel yerini ona saklarım. Cebimde, peçeteye sarılı."],
       ["sen", "Peçete iyi fikir. Yoksa cebin susam tarlasına döner."]],
      [["kerem", "Geldiler! Kaptan ve üç tüylü yavru! Çatıda sıraya dizildiler."],
       ["sen", "Üç yavru mu? Bu sabah dört kişilik simit lazım o zaman."],
       ["kerem", "Kaptan önce yavrularına verdi, sonra kendi yedi. Tıpkı annem gibi."],
       ["sen", "İyi anneler hep böyle yapar."],
       ["kerem", "Öğretmenim martılarla ilgili bir ödev verdi. Kaptan ile yavrularını yazacağım."],
       ["sen", "Ödevin sonuna bir simit resmi çiz. O da hikâyenin kahramanı sayılır."]],
    ],
  },
  {
    id: "melis", baslik: "Simit Valsi",
    adimlar: [
      [["melis", "Bir açma alabilir miyim? Bugün kemanım bana küstü."],
       ["sen", "Keman nasıl küser?"],
       ["melis", "Teli koptu. Sınavım cuma, yenisini alacak param yok."],
       ["sen", "İskelede çalarken şapkana para atan oluyor ama, değil mi?"],
       ["melis", "Oluyor. Ama yarısı düğme, yarısı simit kırıntısı."],
       ["sen", "Bu açma benden. Tel parası da yakında çıkar, göreceksin."]],
      [["melis", "Yeni tel aldım! Biri şapkama koca bir banknot bırakmış."],
       ["sen", "Kimmiş o cömert insan?"],
       ["melis", "Bilmiyorum. Elinde bir dosya vardı, vapura koşuyordu."],
       ["sen", "Galiba tanıyorum. Her akşam aynı saatte koşar."],
       ["melis", "Ona teşekkür için bir şarkı yazıyorum. Adı Simit Valsi olacak."],
       ["sen", "Simit Valsi mi? Tezgâhım ünlü olacak desene!"]],
      [["melis", "Sınavı geçtim! Jüri Simit Valsi'ni ayakta alkışladı."],
       ["sen", "Tebrikler! Kadıköy'ün yeni yıldızı."],
       ["melis", "O cömert yolcuyu da buldum. Adı Sinan."],
       ["sen", "Ona teşekkür edebildin mi?"],
       ["melis", "Vapur kalkana kadar valsi çaldım. Bütün iskele dinledi."],
       ["sen", "Bu akşamki açma benden. Konserden sonra karnın acıkmıştır."]],
    ],
  },
  {
    id: "sinan", baslik: "Son Vapur",
    adimlar: [
      [["sinan", "Bir simit, çabuk! Vapur kalkmak üzere!"],
       ["sen", "Al, para üstünü yarın verirsin. Koş!"],
       ["sinan", "Sağ ol! Bu hafta üçüncü kez son saniyede yetişiyorum."],
       ["sen", "Neden hep geç kalıyorsun?"],
       ["sinan", "Masamda evrak bitmiyor. Bitti derken bir dosya daha geliyor."],
       ["sen", "Vapurda simidini martılara kaptırma!"]],
      [["sinan", "Bugün vapuru kaçırdım. Ama ilk kez hiç üzülmedim."],
       ["sen", "Hayırdır? Her akşam nefes nefese koşardın."],
       ["sinan", "İskelede oturdum, gün batımını izledim. Yıllardır hiç bakmamışım."],
       ["sen", "Kadıköy'ün akşamı başkadır. Deniz pembeye döner."],
       ["sinan", "Bir sonraki vapura kadar bir açma ve bir çay. Acelesi yok."],
       ["sen", "İşte şimdi gerçek bir müdavim oldun."]],
      [["sinan", "Müdürüme bir öneri götürdüm: herkes on dakika erken çıksın."],
       ["sen", "Kabul etti mi?"],
       ["sinan", "Etti! Artık bütün daire aynı vapura yürüyerek gidiyor."],
       ["sen", "Koşmadan vapura binen memur mu? İlk kez duyuyorum."],
       ["sinan", "Bugün arkadaşlar için bir tepsi istiyorum. Vapurda paylaşacağız."],
       ["sen", "Afiyet olsun. Martılara yalnızca kırıntı, söz mü?"]],
    ],
  },
  {
    id: "rasim", baslik: "Köprüdeki Olta",
    adimlar: [
      [["rasim", "Bir simit, evlat. Kırıntıları da balıklara."],
       ["sen", "Balıklar simit sever mi?"],
       ["rasim", "Haliç'in balıkları susamlısını sever. Elli yıldır gözlüyorum."],
       ["sen", "Elli yıl mı? Hep bu köprüde mi?"],
       ["rasim", "Eski köprüde de, bunda da. Babam da burada olta atardı."],
       ["sen", "O zaman bu simit köprünün en eski balıkçısına."]],
      [["rasim", "Torunum yarın ilk kez benimle gelecek. Ama balık tutmak istemiyor."],
       ["sen", "Neden? Sıkılır mı ki?"],
       ["rasim", "Balıklar üzülür, diyor. Yedi yaşında, kalbi kocaman."],
       ["sen", "Belki tutup geri bırakırsınız. Sadece merhaba demek için."],
       ["rasim", "Merhaba demek için… Güzel fikir. Ona söyleyeceğim."],
       ["sen", "Yarın ikinize iki simit ayırırım. Biri balıklar için."]],
      [["rasim", "Dün torunumla on balık tuttuk. Onunu da geri bıraktık."],
       ["sen", "Kova boş mu kaldı yani?"],
       ["rasim", "Kova doldu: kahkahayla. Her balığa bir isim taktı."],
       ["sen", "En büyüğüne ne isim verdi?"],
       ["rasim", "Simit. Pulları susam gibi parlıyordu çünkü."],
       ["sen", "O zaman o balığın şerefine bugün çaylar benden."]],
    ],
  },
];

// Müdavimin gelirken söylediği sözler (hikâye bittikten sonra da uğrarlar)
const SOZLER = {
  nevin: ["Günaydın! Bugün tabelanda hiç ters harf yok, aferin.", "Kitap ve simit: güne başlamanın en güzel yolu.", "Çayın demini de iyi tutturmuşsun."],
  kerem: ["Kaptan çatıda bekliyor, çabuk olalım!", "Bugün matematikten yıldız aldım!", "Susamları dökmeden taşıyabilirim, bak!"],
  melis: ["Bu akşam iskelede yeni bir parça çalacağım.", "Açmanın yumuşaklığı tam bir piyano sesi gibi.", "Bugün şapkama bir çocuk şeker attı. En güzel bahşiş."],
  sinan: ["Bugün koşmadan geldim, inanabiliyor musun?", "Vapurun düdüğünü duydun mu? Daha beş dakikam var.", "Evrak bitti, simit başladı."],
  rasim: ["Bugün balıklar nazlı ama simit yerinde.", "Köprüde rüzgâr serttir, simit sıcak olmalı.", "Torunum selam söyledi. Simit adlı balığı soruyor."],
};

// Müşterilerin havayla ilgili sözleri (gerçek hava durumuna göre)
const YORUMLAR = {
  gunesli: ["Güneş açmış, simit de sıcacık. Daha ne olsun!", "Böyle güzel havada simit martılarla paylaşılır."],
  acik: ["Yıldızlar çıkmış. Günün son simidini alayım bari.", "Gece simidi bir başka güzel oluyor."],
  bulut: ["Hava kapalı ama simidin rengi güneş gibi.", "Bulutlar toplanıyor. Simidimi alıp eve koşayım."],
  yagmur: ["Yağmurda sıcak simit gibisi yok!", "Şemsiyemi unuttum ama simidi unutmadım."],
  firtina: ["Bu rüzgârda vapurlar sallanıyor, ben simidime sarıldım.", "Fırtına var diye kahvaltıdan vazgeçilmez!"],
  kar: ["Kar yağıyor! Simidin üstüne kar susamı yağmış sanki.", "Eldivenimi çıkarmadan simit yiyebilirim, bak."],
  sis: ["Sisten karşı kıyı görünmüyor ama simit kokusu her yere geliyor.", "Vapur düdüğünü duydum ama sisten vapuru göremedim."],
};

// Sıradan müşterilerin sözleri
const GENEL = {
  mutlu: ["Elinize sağlık!", "Tam istediğim gibi, sıcacık!", "Yarın yine gelirim.", "Bu kokuya dayanılmaz."],
  uzgun: ["Çok bekledim, vapuru kaçıracağım…", "Başka zaman artık."],
};
