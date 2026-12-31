# Fener Adası — Proje Planı

## Tek cümle
Sisli bir adanın fenercisisin; aynaları çevirip ışığı kayalara çarptırmadan gemilere ulaştır, kurtardığın her gemi adaya bir şey bırakır.

## Çekirdek döngü
1. Tek ekranlık deniz haritası: fener, aynalar, prizmalar, kayalar, gemiler.
2. Aynaya dokun → 45° döner. Işık ışını gerçek zamanlı yansır.
3. Bütün gemiler ışıkla buluşunca gemiler limana süzülür.
4. Her gemi bir ödül bırakır: sandık, mektup, kedi, süs, bitki. Ada görsel olarak büyür.

## Mekanik genişlemesi
- Renkli ışık (prizma ayırır, filtre seçer), hareketli gemiler, sis bulutları (ışığı yutar), dönen deniz feneri zamanlaması.

## Mantık katmanı ("önce düşün, sonra dene")
- **Karanlıkta kur, sonra yak (11+, kalıcı):** fizik lazer bulmacalarındaki gibi ışık yalnız 🔥 Yak'a basınca görünür. Bir parça dönünce fener söner, son ışığın soluk izi kalır. Yıldız yakış sayısına bağlı: ilk yakış (ipucusuz) ★★★, ikinci ★★. Yağ: ilk yakış +1, ilk yakış + hedef hamle +2, üst üste 3 ilk yakış +1.
- **Zincirli aynalar (41+, 141+ üçlü zincir):** dişli bulmacaları gibi; aynı renk zincirdeki aynalar birlikte döner. Hedef hamle çözümlerden geriye BFS ile hesaplanır, ipucu da aynı uzaklık tablosunu kullanır. Zincir çizgisi başka bir parçanın üstünden geçmez.
- **Korsan gemisi (61+):** ışık ona değmemeli. Yalnız tek bir parça yanlış dönünce ışığın gideceği hücrelere konur (süs korsan yok).
- Metinler `mantik.js` (16 dil).

## Zorluk eğrisi (1–1000 bölüm)
- Ortak motor `zorluk.js` (beş oyunda bayt bayt aynı; asıl kopya `Games/zorluk.js`, burada yalnız kopyası). `parametre(no)` bütün sayıları motorun `z` değerinden (0–1, testere dişi) türetir; bölüm numarası tohumdur, aynı numara hep aynı bölümdür.
- Diş: 10 bölümde bir; dişin ilk bölümü nefes, 10. bölümü **⚡ zor**, her 50. bölüm **⚡⚡ çok zor** (bölüm başında rozet balonu, numara rozet renginde). Taban logaritmik: uzun kuyrukta yavaş zorlaşır.
- Tanıtım sırası (`MEKANIK`): 1–10 temel oyun (ayna, gemi; kaya 4+, yem 3+, sabit ayna 6+) · 11 karanlık (kalıcı) · 21 prizma · 41 zincir · 61 korsan · 81 sis (sarı cam) · 111 renk · 141 üçlü zincir. Tanıtım bölümü yalnız yeni mekaniği taşır, dişin en kolayıdır; sonra eskilerle `ZORLUK.sec` ile karışır (z < .5'te en çok 2, sonra 3 seçmeli mekanik).
- Ayar: eski eğrinin 20. bölüm hissi ≈ z .30 (~95. bölüm), eski tavan (45. bölüm) ≈ z .55 (~250. bölüm). Ötesi: ışık yolunda 14'e dek ayna, 6 gemi, 5 korsan, 3 zincir (ilki 4'lü), hedef hamle 10. Tavan: 7×9 ızgara, en çok 14 dönen parça.
- Zincir hamle sayısını azalttığı için kabul eşiği önce zincirdeki fazla aynaların yarısı, 8 çözülen yerleşimden sonra tamamı kadar düşer (deneme sayısına bağlı). Başlangıç, çözüme en az hedef kadar uzak bileşimlerden tohumlu seçilir. Seçilen mekanik yerleşimde çıkmazsa (ör. korsana tuzak hücre yok) başka yerleşim denenir. Süre sınırı yok (yalnız en çok 160 deneme): bölüm cihaz hızından bağımsızdır, yavaş tablet ile hızlı bilgisayar aynı bölümü üretir (günün bulmacası ve arkadaş bağlantısı buna dayanır).
- 1–1000 bölümün hepsi üretilip denetlendi: çözülebilir, ipucu yolu hedef hamlede çözüme varıyor, korsanlar yalnız tuzak hücrede, zincir çizgisi parça üstünden geçmiyor, yedek bölüm yok. Ortalama hedef hamle 100'lük bloklarda 4,2 → 5,9 → 6,9 → 7,6 → 7,9 → 8,0 → 8,2 → 8,3 → 8,6 → 8,7.

## Hikâye katmanı
- Toplanan mektuplar eski fenercinin kayboluşunu anlatır. 12 bölümde bir yeni mektup; 5. bölümde ilk büyük sır.

## Görsel ve ses
- Sisin içinde hacimsel ışık, saatle uyumlu gece/gündüz, gemi düdüğü, dalga ambiyansı.

## Teknoloji
- Godot 4 (2D, ışık ve parçacık sistemi güçlü) → iOS / Android dışa aktarım.

## Yol haritası
- v0.1: ayna + kaya + gemi, 30 bölüm, ada ödülleri.
- v0.2: prizma ve renk, mektuplar.
- v0.3: hareketli gemi, sis, gece modu.
- v1.0: 150 bölüm, mağaza.

## Riskler
- Işık bulmacası türü bilinen bir tür; fark ada inşası ve hikâyede. Ada sahnesine erken yatırım yapılmalı.

## Çekicilik aşama 1 (bölge haritası · yıldız sandığı · albüm · rozetler)
- Ortak çekirdek `cekicilik.js` + `cekicilik.css` (Games kökündeki asılla bayt bayt aynı, değiştirilmez) `cekim.js` ile bağlandı; oyuna özgü 16 dil metni `dil/cekim.js`. Tasarım: `TASARIM-CEKICILIK.md` § 1.
- Ana ekran: ada adı · canlı ada · "Bölge n · ad · ★ y/60" · tek birincil (Feneri yak / Devam) · sandık şeridi · altta 🏠 Fener · 🗺️ Harita · 📔 Albüm. Oyun üst çubuğunda ◀ ana ekrana döner (bölüm kaldığı yerde bekler).
- 50 bölge adı (20 bölümde bir), 13 tema anıtı adanın arka sırasında birikir; bölge sonunda kutlama sahnesi + 2 yağ + Fener Kartı (+ her 5 bölgede seyir defteri sayfası). Haritadan bitmiş bölüm tekrar oynanabilir: yalnız yıldız iyileşir; hediye, mektup, yağ, gemi sayısı artmaz.
- Yıldız sandığı: hazineler sabit sırayla (24), her sandıkta 1 yağ (kandil doluysa verilmez, kayıp vurgulanmaz); 25. sandıktan sonra altın kabuk.
- Albüm 6 set / 80 öğe (Adanın Hediyeleri, Kediler, Gemiler, Deniz Hazineleri, Mektuplar ve Seyir Defteri, Fener Kartları); öğeler ana kayıttan türetilir, set ödülleri adada görünür. Rozetler: verisi olan 15 rozet (öbürleri seri / günlük / bilgi kartı aşamalarıyla).
- Kayıt: yeni veriler yalnız `fener-adasi-cekim-v1` anahtarına; `fener-adasi-v1` yüklenirken yazılmaz, yeni alan eklenmez. Ana adada son 40 hediye görünür (eskiler kayıtta kalır).

## Çekicilik aşama 2 (günün bulmacası · fener nöbeti · paylaşım · arkadaş bağlantısı · süsler · mevsim)
- `gunluk.js` + 16 dil `dil/gunluk.js`. Tasarım: `TASARIM-CEKICILIK.md` § 2. 11. bölüm (ilk karanlık bölüm) bitince ana ekranda "Günün bulmacası" kartı açılır.
- Günün bulmacası: tohum `fener-adasi|gunluk|YYYY-AA-GG` (cihazın yerel tarihi) → herkes aynı gün aynı bulmaca; zorluk hafta gününe göre (Pzt kolay … Cmt en zor, Paz aile günü). Ekran: haftalık şerit (🐚 çözüldü · ● bugün · 💤 bu hafta kaçırılan gün oynanabilir), zorluk mumları, fener nöbeti, sonuç ve paylaş. İlk çözüşte: günün kabuğu (Haftanın Kabukları seti, 7 günde parlak inci), yıldız (toplam yıldıza eklenir), +1 yağ. Tekrar oynamak ödül vermez; sonuç kilitli.
- Fener nöbeti: o gün çözülen günler; haftada (Pzt–Paz) bir kaçırılan gün nöbeti bozmaz, ikincisi yeni nöbet başlatır; saat geri alınırsa sayılmaz. 3/7/14/30/50/100'de kutlama; rozetler Üç Gün, Bir Hafta, Ay Işığı, Haftanın İncisi, Cumartesi Kaptanı.
- Kayıt: günlük sonuç, nöbet ve günlük yıldızları yalnız çekirdek anahtarındaki (`fener-adasi-cekim-v1`) sayaçlarda (fg*); çekirdeğin kendi günlük kaydı kullanılmaz (her çözüşte albümden rastgele öğe verir). `fener-adasi-v1`'e yalnız +1 yağ yazılır.
- Paylaşım: emoji metni (#N, tarih, gün, her yakışta ⛵/🌑 satırı, 👀 korsan, ⭐, 💡, nöbet; bağlantısız, kişisel veri yok); `navigator.share` → panoya kopyala + bildirim → seçilebilir metin kutusu. Kazanma kartındaki 📤: adanın resmi · bölümü arkadaşına gönder.
- Arkadaş bağlantısı `?bolum=N` (1–100000, yalnız rakam): açılış kartı → misafir oyun; ilerleme, hediye, mektup, yağ ve kayıtlı seviye değişmez (yıldız çekirdekte misafir alanında); geçersiz N bildirimle yok sayılır, parametre adres çubuğundan silinir. `?gun=YYYY-AA-GG` bu haftanın gününü açar.
- Süsler (çekirdek dükkânı, 🎀 sekmesi): 12 süs, 5 yuva (fener, Fitil, oyun alanı, ada, gökyüzü); takılan süs ada ve oyun çiziminde görünür (yeşil kubbe, mavi şerit, oymalı ayna, halat çerçeve, Fitil'in fuları / kaptan şapkası, yıldız tozu, iskele fenerleri, martı, kayan yıldız, kuzey ışıkları, çiçekli yol). Işın, gemi, renkli cam ve zincir renkleri değişmez.
- Mevsim: kış (kar örtüsü, buz saçakları, kar yağışı, buzlu harita), yılbaşı (1 Ara–7 Oca; çekirdeğin yılbaşı aralığı 15 Ara–7 Oca, süsler TASARIM § 2.F.2 gereği Aralık başında açılır: fener balkonunda renkli ampuller, iskele kandili, gemi ışık zinciri, kazanma kartında kar tanesi; 31 Ara 18:00–1 Oca 01:00 havai fişek), ilkbahar (çiçekler, gökkuşağı, kırlangıç), yaz (şemsiye, yunus), sonbahar (yapraklar, göçmen kuşlar). Azaltılmış harekette parçacık yok. Test: `?tarih=2026-12-31T23:00`, `?mevsim=kis|ilkbahar|yaz|sonbahar|yilbasi|fisek`.

## Çekicilik aşama 3 (eğitim katmanı ve erişilebilirlik)
- bilgi.js + dil/bilgi.js (16 dil): 14 bilgi kartı (Fitil, canlandırma, "Gerçek hayatta", mini soru ● ▲ ■, doğru = +1 yağ), Bilgi köşesi, beceri puanları (`fBeceri`), öğretmen ekranında kavram tablosu, mola kartı yalnız uygun anda, eski oyuncuya tek seferlik tanıtım.
- Erişilebilirlik oyunun kendi ekranında: büyük yazı (canvas dahil, tuval yeniden ölçülür), yüksek karşıtlık, renk körü dostu (● ▲ ■ biçim işaretleri, zincir desenleri, korsan silüeti), azaltılmış hareket (zaman durur).
- Düzeltmeler: cekim.js `mektupCiz` adı game.js'i eziyordu (mektup boş açılıyordu) → `mektupZarfCiz`; en küçük yazı 13 px; büyük yazıda üst çubuk/alt düğme sığma.
- sw.js önbellek sürümü fener-adasi-v7. Kayıt anahtarları değişmedi; yeni veri yalnız `fener-adasi-cekim-v1`.

## Çekicilik aşama 4 (karakterler ve arayüz cilası)
- `karakter.js` + 16 dil `dil/karakter.js`. Tasarım: `TASARIM-CEKICILIK.md` § 4. Fitil artık ada şeridinde (iskelede) ve ana ekranda (büyük) yaşar: boşta nefes, göz kırpma, kulak seğirmesi, 30 sn dokunulmazsa uyur (zz); gemi ışık alınca mutlu, korsan uyanınca şaşkın (?/!), başarısız yakışta üzgün (en çok 1,2 sn; üç yakışta bir "Olsun!" balonu), kazanınca kutlar (★★★'te takla). Dokunmak mırlama + kalp (44 px'ten küçük olmayan alan; ızgarayı etkilemez). Süsler (fular, kaptan şapkası) Fitil'in üstünde.
- Konuşma balonu Fitil'e bağlı: sağda, kuyruğu Fitil'e dönük, ızgaraya binmez; bölümde kendiliğinden en çok bir konuşma (+ bir "takıldı": 3 başarısız yakış ya da 90 sn; yalnız İpucu düğmesini parlatır). Öğretmen/⚙️ ayarından "Fitil konuşsun" kapatılır.
- Gemi: krem kontur, pruva feneri, tayfa (bakar / el sallar), ışık alınca yelken %20 şişer, 3 tür (yelkenli, balıkçı, vapur; yalnız süs). Korsan: uyanınca sepetten bandanalı baş + dürbün, yumuşak "aha" sesi (siren yok), uyurken horlama (15 sn). Fener: nefes alan parıltı, "Yak"ta 1,4 kat büyüyüp oturur, kazanınca Mors V, başarısız yakışta ışın iki kez titrer.
- Sesler (ton ile): yanlış, aha, rozet (çekirdek "ac"), tik, horlama, miyav. Üç ayrı anahtar: efekt (kayit.ses), dalga sesi, titreşim + Fitil konuşması → yeni ayrı anahtar `fener-adasi-ses-v1` (yalnız anahtar değişince yazılır).
- Cila: karanlık bölümde Geri al / Baştan / İpucu simge (tek satır, 44 px), dil düğmesi dar ekranda yalnız ana ekranda (hamle satırı kesilmesin), yağ etiketi başlığı yinelemez, bildirimler alt düğmelerin üstünde, çekirdek sekme çubuğu dar ekranda kelime bölmez, geniş ekranda yan zemin gece denizi, kaplama/kart geçişleri tek eğri (azaltılmış harekette yalnız saydamlık), düğme basınç parlaklığı, ızgarada dokunma halka dalgası.
- sw.js önbellek sürümü fener-adasi-v8.
