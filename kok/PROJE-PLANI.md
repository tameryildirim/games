# Kök — Proje Planı

## Tek cümle
Tek parmakla toprağın altına kök çiz, suya ulaş; bölüm bitince çizdiğin kökün şeklinden **sana özel bir ağaç** büyür ve ormanına eklenir.

## Neden tutar
- **Dokunma hissi:** Parmağın altında canlı bir şey uzuyor. Öğrenmesi 3 saniye.
- **Kişisel ödül:** Her ağaç kökün uzunluğundan, dallanmasından, yayılımından ve topladığın minerallerden türetilir. İki oyuncunun ormanı asla aynı olmaz.
- **Kısa el:** Bir bölüm 30–90 saniye, tam bir metro durağı.
- **Paylaşılabilirlik:** Orman ekran görüntüsü kendiliğinden güzel.

## Çekirdek döngü
1. Tohum yüzeyde durur. Parmağı tohumdan ya da kökün herhangi bir noktasından sürükle → kök uzar (yeni dal).
2. Engeller: **taşlar** (çarparsan kök durur), **kendi kökün** (kesişemez), **kök bütçesi** (toplam uzunluk sınırlı).
3. Hedef: bütün **su ceplerine** ulaş. Yolda **mineraller** topla (isteğe bağlı, nadir ağaç verir).
4. Kazanınca kamera yukarı çıkar, ağaç büyür, ormana eklenir.
5. Geri Al (son dal) ve Baştan her an serbest. Ceza yok.

## Ağaç üretimi (kök → ağaç eşlemesi)
| Kök özelliği | Ağaçtaki karşılığı |
|---|---|
| En derin nokta | Gövde boyu |
| Yatay yayılım | Dal açısı / taç genişliği |
| Dal (çizgi) sayısı | Dallanma derinliği |
| Kıvrımlılık | Dalların eğriliği |
| Toplanan mineral | Çiçek / meyve; hepsi toplanırsa nadir renk |
| Bölüm numarası | Mevsim paleti (ilkbahar, yaz, sonbahar, kış) |

## Zorluk eğrisi
- Bölümler 1000'e kadar (sonrası da çalışır) numaradan üretilir; aynı numara hep aynı bölümdür. Zorluk beş oyunun ortak motorundan gelir: `zorluk.js` (asıl kopya `Games/zorluk.js`, klasöre bayt bayt aynı kopyalanır, değiştirilmez).
- Eğri testere dişidir: 10 bölümlük dişin ilk bölümü nefes, son bölümü zor (⚡ rozet), her 50. bölüm çok zor (⚡⚡ rozet); taban logaritmik, uzun kuyrukta yavaş zorlaşır.
- İlk 10 bölüm yalnız temel oyun (kök, su, taş); solucan, gübre ve kil zorlukla yavaşça girer. Mekanikler kolay bir tanıtım bölümüyle gelir: 11 sıralı su · 21 tek çizgi · 41 iki dal · 61 bir saklı su · 81 sıralı + iki dal · 111 iki saklı su. Sonra karışırlar (saklı su yalnız serbest dallı, sırasız bölümde).
- Kalibrasyon: z 0,25 (~70. bölüm) eski 10. bölüm hissi, z 0,5 (~200. bölüm) eski tavan (eski 20. bölüm). Ötesinde: 6 cebe kadar, 22 taş, 7 kil, daha sıkı bütçe (çözümün 1,06–1,18 katı) ve süre, saklı suda "?" olan nem sayıları (tek çözüm korunur).
- Her bölüm bir çözüm rotasıyla gelir; rota oyunun kurallarıyla oynatılıp bütçeye ve dal hakkına sığdığı doğrulanmadan oyuncuya verilmez.

## Teknoloji
- **HTML5 Canvas + saf JavaScript**, derleme yok, bağımlılık yok.
- Neden: telefonda tarayıcıdan anında oynanır, PWA olarak ana ekrana eklenir, çevrimdışı çalışır. Sonra Capacitor ile App Store / Play Store paketine sarılabilir.
- Kayıt: `localStorage` (seviye, orman).
- Bölümler tohumlu rastgele üretilir, her bölüm çözülebilirlik için ızgara BFS ile doğrulanır.

## Dosyalar
- `index.html` — kabuk ve arayüz katmanı
- `style.css` — arayüz
- `game.js` — oyun motoru, bölüm üretici, ağaç üretici, orman
- `bulmaca.js` — bölüm türü ve zorluk parametreleri, çözüm rotası ve doğrulayıcı · `zorluk.js` — ortak zorluk motoru
- `manifest.webmanifest`, `sw.js` — PWA / çevrimdışı
- `cekicilik.js`, `cekicilik.css` — ortak çekicilik çekirdeği (oyunlar arası bayt bayt aynı; değiştirilmez) · `cekim.js` — Kök bağlantısı (bölgeler, sandık, albüm, rozetler, Ana, sekmeler, ☰ menü) · `album.js` — albüm/bölge/konuk çizimleri · `dil/cekim.js` — 16 dilde çekicilik metinleri · `karakter.js` — Filiz ve su cebi yüzleri, Kıvrım balonu, dokunma geri bildirimi

## Yol haritası
- **v0.1 (bu sürüm):** çekirdek çizim, taş/su/mineral, bütçe, geri al, ağaç büyümesi, orman, kayıt, ses, titreşim.
- **v0.2:** yeni engeller (kök yiyen köstebek, akan yeraltı suyu, sert kil = pahalı bütçe), günlük bölüm, paylaşılan orman resmi.
- **v0.3:** mevsim olayları, nadir ağaç koleksiyon albümü, ormana kuş/hayvan gelmesi.
- **v1.0:** Capacitor paketleme, mağaza yayını, reklamsız tek seferlik ücret ya da "bahçıvan" kozmetik paketi.

## Başarı ölçütleri
- İlk oturumda 10+ bölüm oynanması.
- 1. gün geri dönüş ≥ %40.
- Orman paylaşma oranı.

## Çekicilik — aşama 1 (Aralık 2026)
- Bölge haritası (10 bölge teması: Bahçe Toprağı → Tundra; 20 bölümde bir bölge sonu sahnesi + konuk/hatıra), yıldız sandığı (38 eşik; tohum süsü, yağmur, albüm parçası), albüm (7 set, 53 parça; eski orman ve mineraller geriye dönük sayılır), 24 rozet.
- Giriş: Ana ekranı + sekme çubuğu (Ana · Harita · Albüm · Ormanım), oyunda ☰ menü. Kazanma ekranı opak alt sayfa.
- Kayıt: yeni veriler yalnız `kok-cekim-v1` (çekirdek). `kok-kayit-v1` yükleme sırasında yazılmaz; Harita'dan tekrar oynanan bölüm seviyeyi değiştirmez, yalnız yıldızı yükseltir. Yağmur ödülü en çok 9.
- sw.js önbelleği kok-v12.

## Çekicilik — aşama 2 (Aralık 2026)
- **Günün bulmacası:** herkese aynı gün aynı bölüm (çekirdeğin tarih tohumu → mevcut bölüm kalıbı + `bolumUret(no, tohum)`; tohumsuz üretim bayt bayt eskisi). Zorluk haftanın gününe göre: Pzt kolay → Cmt en zor (gün başına bölüm aralığı + zorluk penceresi), Pazar orta ve süre ×1,5. Ana'da "📅 Günün bulmacası" kartı (çözülünce yıldız + yarının günü + 🔥 seri), sonuç ekranında "📤 Sonucu paylaş" + "🏠 Ana ekran", seri takvimi çekirdeğin günlük sayfasında. Günlük bölüm ana ilerlemeyi, yıldız toplamını, ormanı ve hikâyeyi değiştirmez.
- **Paylaşım ve bağlantı:** `navigator.share` yoksa panoya kopyalanır + bildirim. Kazanınca "👫 Gönder" → `?bolum=N` bağlantısı. Bağlantıyla açılan bölüm misafir kartıyla sorulur; misafir/tekrar olarak oynanır, kilit açmaz, kayıtlı seviyeyi değiştirmez. Geçersiz N → "Bu bölüm bulunamadı" bildirimi, adres temizlenir.
- **Süsler:** 10 yuva, 18 süs (tohum rengi, şapka, atkı, kök rengi/ucu, su cepleri, gökyüzü, orman zemini/evi/göğü); yıldızla açılır, takılan süs oyunda, ormanda, paylaşım kartında ve Kıvrım'da çizilir. Çizimler `mevsim.js` (`KokSus`), metinler `dil/cekim2.js` (16 dil).
- **Mevsim:** takvimden (çekirdek `mevsim()`): kışta kar yağışı, karlı zemin/ağaç, kış atkısı hediyesi; yılbaşında (15 Ara–7 Oca) ağaçlarda ve logoda ışık dizisi, Filiz'in yanında fener, 31 Ara 23:00–1 Oca havai fişek ve Kıvrım'dan bir kez "Mutlu yıllar". İlkbahar papatya/yağmur, yaz uzun çim/güneş halesi, sonbahar yaprak/mantar. Azaltılmış harekette kar 20 durağan tane, fişek ve yanıp sönme yok.
- Kayıt: yeni veriler yine yalnız `kok-cekim-v1`; günlük/misafir yalnız öğretici "görüldü" bayraklarını yazar. sw.js önbelleği kok-v13 (`mevsim.js`, `dil/cekim2.js` eklendi).

## Çekicilik — aşama 3 (Aralık 2026): eğitim katmanı ve erişilebilirlik
- **Bilgi kartları (14, 16 dil):** mekaniğin ilk karşılaşmasında, kazanma alt sayfası açıldıktan ~1 sn sonra Kıvrım'la bir kez açılır (bir kazanmada en çok bir kart; oyun hiç bölünmez). Albüm › 💡 Bilgi köşesi'nden yeniden okunur. Her kartta mini soru; doğru cevap → pekiştirme cümlesi, kartın becerisine +1 ve bir kez +1 ⭐ bilgi yıldızı (yıldız toplamına ve sandığa sayılır; çekirdeğin kart kaydından hesaplanır). Kod `bilgi.js`, metinler `dil/cekim3.js`.
- **Beceriler:** Kök'ün puan tablosu (`beceriPuani`, § 3.2): bölüm türü, kil, mineral, tasarruf, "önce düşün", vazgeçmeme, ipucusuz; bölüm başına beceri başına en çok 5, tekrar/aynı günün bulmacası yarım, misafir yok.
- **💡 İpucu:** alt çubuğun üçüncü düğmesi. İlk 10 sn sönük ("Biraz düşün…"), kuruma ya da 2 Baştan'dan sonra parlar; çözüm rotasından sıradaki suya 3 sn parlak kesikli iz. Her kullanım `olay("ipucu")`; `bolumBitti.ipucu` gerçek sayıyı taşır (öğretmen ekranının ipucusuz oranı, ipucusuz/dedektif rozetleri ipuçlu bölümde verilmez). Sayı yalnız bellekte (Ek A 10).
- **Öğretmen/veli ekranı:** çekirdeğin kapı sorulu ekranı; Ana'nın üstündeki 🎓 ve ☰ menüden açılır. Mola hatırlatıcısı bölüm ortasında çıkmaz, bölüm sonunu bekler.
- **Erişilebilirlik Kök'ün kendi ekranlarında:** büyük yazı (DOM ×1,2; nem rakamları 17 px, orman etiketleri ≥15/16 px), yüksek karşıtlık (opak paneller, krem kök, taş/su/mineral dış çizgileri, koyu saklı bölgeler, düz ızgara), renk körü dostu (kil çapraz tarama + kesikli kenar, nem damlaları boş/dolu/noktalı, bütçe ⚠ + çizgili çubuk, ☆ dış çizgili, engellenen uçta ✕), azaltılmış hareket (sarsıntı, bulut, çim, nabız, yağmur çizgisi yok; parçacık ×0,3; ağaç ~0,8 sn). İşletim sistemi tercihleri (`prefers-reduced-motion`, `prefers-contrast`) de uygulanır.
- Kayıt: `kok-kayit-v1`'e yeni alan yok. sw.js önbelleği kok-v14 (`bilgi.js`, `dil/cekim3.js` eklendi).

## Çekicilik — aşama 4 (Aralık 2026): karakterler ve arayüz cilası
- **Filiz** (`karakter.js`): nefes alır, göz kırpar, parmağa bakar; 10 hâl: bekle · kararlı (kök uzarken) · taşa çarptı · suya ulaştı · saklı su · süre az · yağmur · kuruma · kutlama · eyvah (bütçe/dal hakkı bitti, engel). Su cepleri uyur, uyanır, sevinir, şaşırır, esner; solucan kalp atıp toprağa dalar; "kök +n", "+4 sn" ve ◆ sayaçlara uçar.
- **Kıvrım konuşur** (balon, 16 dil, `dil/cekim4.js`): ilk 1. bölümde tanışma, 2× Baştan → ipucu önerisi, kuruma → teselli, bilgi kartından önce, seri günlerinde; öğretici balonun köşesinde, örnek oynanış altyazısında, bölge sonu sahnesinde; Ana'da Filiz'in yanında bekler. Geniş ekranda (≥ 1100 px) balon yana oturur.
- **Ortak görsel dil:** `--kok-*` palet, yazı ölçeği (14–34 px), boşluk ve hareket süreleri; basınca .96 küçülme; yumuşak ekran geçişleri; çekirdek sesleri yumuşatıldı. 1280'de oyun alanı kenarı yumuşak gölge, toprak dokusu ekran kenarına kadar; Ana'da logo Filiz'e binmez.
- Azaltılmış harekette karakterler durağan, uçuş ve sallanma yok. Kayıt: yeni alan yok. sw.js önbelleği kok-v15 (`karakter.js`, `dil/cekim4.js` eklendi).
