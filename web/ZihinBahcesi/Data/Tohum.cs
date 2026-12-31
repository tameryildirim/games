using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Data;

public static class Tohum
{
    public static void Calistir(AppDb db, IConfiguration cfg, string icerikKoku, ILogger log)
    {
        db.Database.EnsureCreated();
        if (!db.Oyunlar.Any())
        {
            db.Oyunlar.AddRange(
                O("fener-adasi", "Fener Adası", "Ayna ve ışık bulmacası", "Sisli bir adanın fener bekçisisin. Aynaları çevir, ışığı gemilere ulaştır; kurtardığın her gemi adana bir hediye bırakır.", "#1f3a6b", "11+", "Işık yolunu önceden kurgulama\nAda süsleme ve kedi arkadaş\nHer gün yeni bir bulmaca", 3, 2, 3, 1, 2, 1),
                O("gece-treni", "Gece Treni", "Yolcu yerleştirme mantığı", "Kondüktörsün. Yolcuları isteklerine göre vagonlara oturt; geri dönen yolcuların hikâyeleri senin ellerinde.", "#3b2a63", "12+", "Kısıtlara göre yerleştirme\nGelişen yolcu hikâyeleri\nGünün seferi", 3, 3, 1, 2, 2, 2),
                O("kok", "Kök", "Yol çizme bulmacası", "Tohumdan parmağını sürükle, toprağın altında suya ulaş ve ağacını büyüt. Engelleri aşacak en iyi yolu bul.", "#6b4a2b", "10+", "Bin farklı kök yolu\nOrman ve ağaç koleksiyonu\nGünlük bulmaca ve seri", 2, 3, 3, 2, 3, 3),
                O("simit-sarayi", "Simit Sarayı", "Birleştirme ve sıralama", "İstanbul'da bir simit tezgâhı işletiyorsun. Aynı ürünleri birleştir, müşterilere yetiştir; martı Kaptan sana eşlik eder.", "#7a3a28", "11+", "Bin usta bulmacası, 50 bölge\nİstanbul mahalleleri hikâyesi\nAlbüm, defter ve rozetler", 2, 3, 2, 3, 1, 4),
                O("uykucu", "Uykucu", "Rüya bulmacaları", "Kedin uyuyor ve her gün beş yeni rüya görüyor. Rüya balonlarına dokun, rüyaları gez, bulmacaları çöz.", "#3b3a6e", "10+", "Her gün beş yeni rüya\nRüya defteri\nSakin, stressiz oyun", 2, 1, 2, 3, 3, 5));
        }
        // Sonradan eklenen oyunlar: kısa adı yoksa ekle (yöneticinin düzenlemelerine dokunmaz)
        foreach (var yo in YeniOyunlar())
            if (!db.Oyunlar.Any(x => x.Slug == yo.Slug)) db.Oyunlar.Add(yo);
        db.SaveChanges();
        foreach (var (k, v) in new Dictionary<string, string>
        {
            ["SiteBasligi"] = "Zihin Bahçesi",
            ["SiteAciklamasi"] = "Ortaokul öğrencilerinden yetişkinlere öğretici, zihin açıcı oyunlar.",
            ["SaklamaGunu"] = "365",
            ["IpAnonimlestir"] = "0",
            ["TakipAcik"] = "1",
            ["IletisimEposta"] = "",
        })
            if (!db.Ayarlar.Any(a => a.Anahtar == k)) db.Ayarlar.Add(new Ayar { Anahtar = k, Deger = v });
        db.SaveChanges();

        if (!db.Yoneticiler.Any())
        {
            var kullanici = cfg["Yonetici:KullaniciAdi"] ?? "admin";
            var parola = cfg["Yonetici:Parola"];
            var uretildi = string.IsNullOrWhiteSpace(parola);
            if (uretildi) parola = Uret(16);
            var y = new Yonetici { KullaniciAdi = kullanici, SifreDegistirmeli = uretildi };
            y.ParolaHash = new PasswordHasher<Yonetici>().HashPassword(y, parola!);
            db.Yoneticiler.Add(y);
            db.SaveChanges();
            if (uretildi)
            {
                var dosya = Path.Combine(icerikKoku, "App_Data", "ilk-yonetici.txt");
                File.WriteAllText(dosya, $"Kullanıcı adı: {kullanici}\nParola: {parola}\nİlk girişten sonra parolayı değiştirin ve bu dosyayı silin.\n");
                log.LogWarning("İlk yönetici oluşturuldu. Giriş bilgileri: {Dosya}", dosya);
            }
            else log.LogInformation("Yönetici '{K}' yapılandırmadaki parolayla oluşturuldu.", kullanici);
        }
    }

    static IEnumerable<Oyun> YeniOyunlar()
    {
        var v = O("varil-dagi", "Varil Dağı", "Pixel arcade tırmanış", "Eski salon oyunlarının ruhu: fıçıları aş, merdivenleri çık, çekiçle yoluna çık ve zirvedeki kediyi kurtar. 100 ayrı ekran: her ekran yeni bir yerleşim, her dünya yeni bir tuzak.", "#7a1f30", "14+", "100 farklı ekran, 10 dünya\nÇekiç, alev, konveyör, buz, boşluk\nSüre bonusu ve 3 yıldız", 1, 2, 2, 3, 2, 6);
        v.Seviye = Seviye.Orta; v.Resim = "/img/varil-dagi.png";
        yield return v;
        var t = O("tapinak", "Taş Tapınağı", "Pixel platform macerası", "Jetpackli küçük kâşifle tapınağın yüzen platformlarında koş, zıpla, tüm kristalleri topla ve kapıyı aç. Kollar, hareketli platformlar, dikenler ve böcekler bölüm bölüm geliyor.", "#2f6b8f", "14+", "Sonsuz platform bölümü\nKristal, kol, hareketli platform\nSüre hedefi ve 3 yıldız", 1, 2, 3, 2, 2, 7);
        t.Seviye = Seviye.Orta; t.Resim = "/img/tapinak.png";
        yield return t;
        var so = O("sorgu-odasi", "Sorgu Odası", "Noir deduksiyon", "Yağmurlu bir gecede şüphelileri sorgula, ifadelerdeki çelişkiyi yakala, kimin yalan söylediğini bul ve gerçek suçluyu işaretle. Her dava tek bir doğru cevaba çıkar.", "#1d2a4a", "18+", "1000 dava, tek çözümlü\nAlibi, tanıklık, yalan kuralları\nNot defteri ve 3 yıldız", 3, 2, 0, 2, 2, 8);
        so.Seviye = Seviye.Gelismis; so.Resim = "/img/sorgu-odasi.png";
        yield return so;
        var gk = O("gizli-kural", "Gizli Kural", "Laboratuvar tümevarım", "Makine bazı kartları kabul, bazılarını reddediyor. Sınırlı denemeyle kartları sına, deney defterine bak ve gizli kuralı parçalardan kurup yaz.", "#1f4a7a", "18+", "1000 bölüm, kural zorlaşır\nVe, veya, değil, ilişki kuralları\nİpucu ve 3 yıldız", 3, 2, 1, 3, 2, 9);
        gk.Seviye = Seviye.Gelismis; gk.Resim = "/img/gizli-kural.png";
        yield return gk;
        var kulekum = O("kule-kum", "Kule Kum", "Pixel blok kulesi", "Blokları üst üste diz, kule yükseldikçe puan katlanır. Devrilirse çoğu gider; 'bankaya yatır' ile puanı güvene al. Dur mu, devam mı?", "#a8742f", "14+", "Günlük kule ve seri\nRüzgâr, deprem, buz blok\nAtölye, doku ve gökyüzü temaları", 1, 2, 3, 2, 3, 10);
        kulekum.Seviye = Seviye.Orta; kulekum.Resim = "/img/kule-kum.png";
        yield return kulekum;
        var hamsterborsasi = O("hamster-borsasi", "Hamster Borsası", "Pixel pazar ve ticaret", "Ucuza al, pahalıya sat. Fiyatlar şans değil: dalgaları oku, ilanları yakala. Sen yokken de pazar çalışır, döndüğünde gece ne olduğunu görürsün.", "#8a5a2b", "14+", "Günlük pazar ve seri\nHaber, mevsim, yardımcı hamster\nÇevrimdışı kazanç özeti", 2, 3, 1, 3, 2, 11);
        hamsterborsasi.Seviye = Seviye.Orta; hamsterborsasi.Resim = "/img/hamster-borsasi.png";
        yield return hamsterborsasi;
        var ucsaniye = O("uc-saniye", "Üç Saniye", "Refleks ve kural zinciri", "Üç saniyen var. Her beş turda bir kural eklenir ve eskileri geçerli kalır. Kaç kuralı aynı anda aklında tutabilirsin?", "#d9a521", "14+", "Günün kuralı ve haftalık liste\nSekiz kural, 17 rozet\nRenk körü desteği", 3, 2, 1, 3, 1, 12);
        ucsaniye.Seviye = Seviye.Orta; ucsaniye.Resim = "/img/uc-saniye.png";
        yield return ucsaniye;
        var kolonigecesi = O("koloni-gecesi", "Koloni Gecesi", "Planlama ve hayatta kalma", "Karınca yuvanı her gece bir tehdit bekler. Hangi tüneli kapatacağını ve karıncaları nereye göndereceğini planla. Her karıncanın adı ve kişiliği var; kaybettiklerin anı defterine yazılır.", "#4a2d5c", "16+", "Günlük gece ve seri\nSıra tabanlı plan, kazanılabilir geceler\nAnı defteri ve rozetler", 3, 3, 2, 2, 2, 13);
        kolonigecesi.Seviye = Seviye.Gelismis; kolonigecesi.Resim = "/img/koloni-gecesi.png";
        yield return kolonigecesi;
        var dedektifzinciri = O("dedektif-zinciri", "Dedektif Zinciri", "Hikâyeli vaka serisi", "Günde bir vaka, üç dakikada çözülür ve çözüm bir sonrakini açar. Sırdaş kimdir? 60 hikâye vakası, üç sezon ve her gün yeni bir kanca.", "#1d3a5a", "16+", "60 hikâye vakası, tek çözümlü\nYalancı, alibi, zaman çizelgesi\nSırdaş mozaiği ve arşiv", 3, 2, 1, 2, 2, 14);
        dedektifzinciri.Seviye = Seviye.Gelismis; dedektifzinciri.Resim = "/img/dedektif-zinciri.png";
        yield return dedektifzinciri;
        var pixelduello = O("pixel-duello", "Pixel Düello", "İki kişilik hızlı bulmaca", "İki taraf aynı bulmacayı aynı anda çözer, ilk bitiren turu alır. Bota karşı, aynı cihazda iki kişi ya da arkadaşına link at.", "#a02f3a", "12+", "Bot, iki kişi, günlük düello\nMeydan okuma linki\nRövanş ve galibiyet serisi", 2, 1, 1, 2, 1, 15);
        pixelduello.Seviye = Seviye.Orta; pixelduello.Resim = "/img/pixel-duello.png";
        yield return pixelduello;
        var eksikparca = O("eksik-parca", "Eksik Parça", "Örüntü ve çoklu kural", "3×3 desenin bir karesi boş. Satırlara ve sütunlara bak, kuralı çöz, alttaki dört parçadan doğrusunu seç. Zorlaştıkça aynı anda iki, üç, dört kural çalışır.", "#1f7a7a", "10+", "120 bölüm ve sonsuz zincir\nGünün bulmacası ve seri\nRenk, şekil, boyut, adet, doku kuralları", 3, 1, 2, 3, 2, 16);
        eksikparca.Seviye = Seviye.Orta; eksikparca.Resim = "/img/eksik-parca.png";
        yield return eksikparca;
        var zincirreaksiyon = O("zincir-reaksiyon", "Zincir Reaksiyon", "Neden-sonuç ve patlama zinciri", "Bomba, dinamit, yağ fıçısı ve roketler ızgarada dizili. Tek bir kıvılcımı nereye atacağını seç; zincirin hepsini patlatmasını sağla.", "#140f1c", "12+", "1000 bölüm, günlük bulmaca\nBomba, dinamit, yağ, tuz, roket\nYıldız ve seri sistemi", 3, 3, 2, 2, 1, 17);
        zincirreaksiyon.Seviye = Seviye.Orta; zincirreaksiyon.Resim = "/img/zincir-reaksiyon.png";
        yield return zincirreaksiyon;
        var ciftparmak = O("cift-parmak", "Çift Parmak", "İki elle eş güdüm", "Sol elin kargoyu halkaya taşırken sağ elin nabız hücrelerine dokunur. İki el, iki görev, tek dikkat. Eller uyum yakalarsa bonus büyür.", "#2a6fb0", "10+", "100 bölüm ve günlük bulmaca\nSol, sağ ve çift antrenman\nÇok dokunuşlu ve klavye desteği", 1, 1, 3, 2, 2, 18);
        ciftparmak.Seviye = Seviye.Orta; ciftparmak.Resim = "/img/cift-parmak.png";
        yield return ciftparmak;
        var sakinaynisi = O("sakin-aynisi", "Sakın Aynısı", "Mantık bulmacası", "Bütün taşları topla; ama sıradaki taş son taşla ne aynı renkte ne aynı şekilde olabilir. Tek cümlelik kural, son taşta çıkmaza girmemek için gerçek plan ister.", "#7c3aed", "8+", "120 bölüm, günlük bulmaca ve serbest seri\nÖrnek oynama izleme, ipucu ve geri al\n16 dil, çevrimdışı çalışır, renk körü ve az hareket desteği", 3, 3, 1, 2, 2, 19);
        sakinaynisi.Seviye = Seviye.Orta; sakinaynisi.Resim = "/img/sakin-aynisi.png";
        yield return sakinaynisi;
        var sicakiz = O("sicak-iz", "Sıcak İz", "Ağ ve mesafe bulmacası", "Ağda saklı hazineyi bul: dokunduğun her düğüm hazineye kaç adım uzakta olduğunu söyler ve çelişen düğümler solar. Sınırlı dokunuşla hazineye ulaş; ilk dokunuşunu akıllıca seç.", "#0e7490", "10+", "120 bölüm, günün üç duraklı izi ve serbest iz\nSayılarla akıl yürüt: kanıta dayalı eleme, ipucu ve yıldızlar\n16 dil, çevrimdışı çalışır, renk körü ve az hareket desteği", 3, 2, 2, 2, 1, 20);
        sicakiz.Seviye = Seviye.Orta; sicakiz.Resim = "/img/sicak-iz.png";
        yield return sicakiz;
        var hangitorba = O("hangi-torba", "Hangi Torba", "Olasılık bulmacası", "Bilyeler tek tek çekilirken gizli bilyenin hangi torbadan geldiğini en az bilyeyle bul. Kanıtı tart, doğru anda karar ver; yanılırsan can gider.", "#be185d", "8+", "120 bölüm, günlük bulmaca ve sonsuz mod\nHata sonrası idealle karşılaştırma, kavram köşesi\n16 dil, çevrimdışı çalışır, renk körü ve az hareket desteği", 3, 2, 1, 2, 2, 21);
        hangitorba.Seviye = Seviye.Orta; hangitorba.Resim = "/img/hangi-torba.png";
        yield return hangitorba;
        var bukalemun = O("bukalemun", "Bukalemun", "El çabukluğu ve sayma", "Bukalemun renkli şeritlerde yürür; her dokunuş rengini çarkta bir adım ilerletir. Şeride girmeden doğru sayıda dokunup o renge dön: geri dönüş yok, saymak zorundasın.", "#15803d", "10+", "100 bölüm, günlük koşu ve sonsuz mod\nHer renk kendi desenini taşır (renk körü dostu), ses ve titreşim ayarı\n16 dil, çevrimdışı çalışır, dokunmatik öncelikli", 2, 3, 1, 3, 2, 22);
        bukalemun.Seviye = Seviye.Orta; bukalemun.Resim = "/img/bukalemun.png";
        yield return bukalemun;
        var tamyari = O("tam-yari", "Tam Yarı", "El çabukluğu", "Düzensiz bir şekil çizginin altından kayar; tek dokunuşla tam hedef oranında kesmeye çalışırsın. Göz kararı, alan sezgisi ve zamanlamanı sınayan 120 bölüm, günlük bulmaca ve sonsuz mod var.", "#dc2626", "10+", "120 bölüm, günlük bulmaca ve sonsuz kesim\nTek dokunuşla oynanır, çevrimdışı çalışır\n16 dil, renk körü ve az hareket desteği", 1, 1, 3, 2, 2, 23);
        tamyari.Seviye = Seviye.Orta; tamyari.Resim = "/img/tam-yari.png";
        yield return tamyari;
        var yorungesekmesi = O("yorunge-sekmesi", "Yörünge Sekmesi", "El çabukluğu / zamanlama", "Kuyruklu yıldız bir gezegenin çevresinde döner; doğru anda dokunup onu sıradaki gezegenin çekim halkasına fırlat. Teğetin nereye gideceğini önceden sez, ipek gibi girişlerle çarpanı büyüt.", "#4338ca", "10+", "120 bölüm, günün bulmacası ve sonsuz koşu\nTek dokunuş, ipek serisi, kalkan ve yakıt baskısı\n16 dil, renk körü ve az hareket desteği", 1, 2, 3, 2, 2, 24);
        yorungesekmesi.Seviye = Seviye.Orta; yorungesekmesi.Resim = "/img/yorunge-sekmesi.png";
        yield return yorungesekmesi;
        var yanki = O("yanki", "Yankı", "Refleks / planlama", "Verdiğin şerit değiştirme komutları birkaç vuruş sonra uygulanır: şimdiyi değil geleceği sürersin. Hayaleti izleyip önden planla, çarptığında hatayı kaç vuruş önce yaptığını gör.", "#0369a1", "10+", "120 bölüm, günün parkuru ve sonsuz yol\nGecikme 2'den 4'e çıkar, hayalet ve pullar kapanır\n16 dil, renk körü ve az hareket desteği", 2, 3, 2, 1, 2, 25);
        yanki.Seviye = Seviye.Orta; yanki.Resim = "/img/yanki.png";
        yield return yanki;
        var kortunel = O("kor-tunel", "Kör Tünel", "Zamanlama bulmacası", "Top tünele girip gözden kaybolur; zemin işaretlerinden hızını hesapla ve görünmez çizginin tam üstünde dokun. Tünel saydamlaşınca ne kadar kaçırdığını milisaniyeyle görürsün.", "#475569", "10+", "120 bölüm, günlük bulmaca ve sonsuz kip\nBuz, çamur ve düz zemin: hızı oku, süreyi say\n16 dil, öğretici ve örnek oynama, ritim kalibrasyonu", 2, 3, 2, 1, 3, 26);
        kortunel.Seviye = Seviye.Orta; kortunel.Resim = "/img/kor-tunel.png";
        yield return kortunel;
        var terazitelasi = O("terazi-telasi", "Terazi Telaşı", "Karma · zihinden işlem", "Yukarıdan düşen sayılı yükleri sol ya da sağ kefeye yolla, teraziyi devirmeden dengede tut. Fark sıfırlandığı her an tam denge puanı yağar ve zincir çarpanı büyür.", "#ca8a04", "10+", "Her bölümde garantili çözüm ve 'mümkün olan en iyi' hesabı\nGünlük bulmaca, sonsuz kip ve örnek oynama\n16 dil, renk körü ve az hareket desteği", 2, 3, 1, 2, 2, 27);
        terazitelasi.Seviye = Seviye.Orta; terazitelasi.Resim = "/img/terazi-telasi.png";
        yield return terazitelasi;
        var inatcikarinca = O("inatci-karinca", "İnatçı Karınca", "Mantık", "Karınca hep en kısa yoldan şekere gider; sen taş koyarak yolunu kırıntıların üzerinden geçecek şekilde bükersin. 120 bölüm, günlük harita ve maraton modu ile planlama ve mantık becerini sınar.", "#b45309", "10+", "120 bölüm, günlük harita ve maraton modu\n16 dil, çevrimdışı çalışır (PWA)\nİpucu, geri alma ve öğretici ile her yaşa uygun", 3, 3, 2, 1, 2, 28);
        inatcikarinca.Seviye = Seviye.Orta; inatcikarinca.Resim = "/img/inatci-karinca.png";
        yield return inatcikarinca;
    }

    static Oyun O(string slug, string ad, string tur, string ozet, string renk, string yas, string oz, int m, int p, int u, int o, int s, int sira) => new()
    {
        Slug = slug, Ad = ad, Tur = tur, Ozet = ozet, Renk = renk, Yas = yas, Ozellikler = oz,
        Mantik = m, Planlama = p, Uzamsal = u, Oruntu = o, Sabir = s, Sira = sira,
        Resim = $"/img/{slug}.webp", Yol = $"{slug}/index.html", Seviye = Seviye.Basit, Yayinda = true
    };

    static string Uret(int n)
    {
        const string a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        return new string(Enumerable.Range(0, n).Select(_ => a[RandomNumberGenerator.GetInt32(a.Length)]).ToArray());
    }
}
