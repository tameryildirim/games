# Uykucu — Proje Planı

## Tek cümle
Uyuyan bir kedinin rüyalarında gezin; her rüya birkaç hamlelik, tek dokunuşla oynanan ve her seferinde farklı bir mekanik sunan küçük bir bulmaca odası.

## Çekirdek döngü
1. Gün başında kedi uyur; o günün 5 rüyası açılır.
2. Her rüya 20–60 saniyelik bir mikro bulmaca (WarioWare hızında değil, sakin).
3. Bütün rüyalar bitince kedi uyanır, rüya albümüne bir sayfa eklenir.

## Rüya mekanikleri havuzu (her biri ayrı modül)
- Yün yumağını çöz (düğüm topolojisi), yerçekimini çevir (tavanda yürü), gölgeyle fareyi kandır, süt denizinde yüzen kutuları sırala, kanepe dağına tırman (zıplama zamanlaması), balığı akvaryumdan döküp kurtarmadan yakala.

## Zorluk eğrisi
- Ortak motor `zorluk.js` (oyunlar klasöründeki kaynaktan bayt bayt kopya; burada düzenlenmez). Biten her gün 5 bölüm ilerletir: bugünün rüyaları bölüm n = biten gün × 5 + 1 … + 5.
- Rüya zorluğu `ruya/arac.js` → `ruyaZorlugu`: z = .08 + .70 × motor z + rüya sırası × .065 (gün içi ısınma) + hafta sonu .05 (nefes bölümünde yok) ± .025 oynama. 1. gün .08–.37 (hafta içi); eski "7 gün sonrası" düzeyi (.44 temel, gün ortalaması .58) ≈ 53. gün; z = 1 ilk kez 150. günde (çok zor bölüm), zor bölümlerde 174. gün; motorun tavanı (bölüm 1000) 200. gün.
- Motorun testere dişi: her 10 bölümde bir nefes (kolay) ve bir zor bölüm, her 50. bölüm çok zor. Zor bölümler ⚡, çok zorlar ⚡⚡ rozetiyle giriş kartında, rüya alt başlığında ve odadaki balonda görünür.
- Modüller z ≤ .88'de eski çıktıyı bire bir verir (eski planlar ve örnek oynanış değişmez); .88–1 üst bandında biraz daha zorlaşır (daha çok fare / parça / yastık, daha uzun en az hamle). z = 1'de üretim ≤ 500 ms.
- Kayda yazılmış planlar (z dizisi dahil) asla değişmez; yeni kural yalnız planı olmayan günlere uygulanır.

## Neden sürükleyici
- Bir sonraki rüyanın ne olacağı bilinmez; sıkılma oluşmaz.
- Kaçırılan günün rüyası geri gelmez → nazik bir günlük alışkanlık.

## Görsel ve ses
- Suluboya, yumuşak geçişler, rüya mantığıyla serbest sahneler. Mırıltı tabanlı ambiyans müzik.

## Teknoloji
- Godot 4; her rüya ayrı sahne, ortak "rüya" arayüzü.

## Yol haritası
- v0.1: 6 rüya mekaniği, günlük döngü.
- v0.2: 15 mekanik, rüya albümü.
- v0.3: kedi özelleştirme, hafta sonu "kâbus" (zor) rüyaları.
- v1.0: 30+ mekanik, aylık yeni rüya paketi.

## Riskler
- Her mekanik ayrı iş; modüler mimari şart. Mekanikler ortak bir araç seti (sürükle, dokun, döndür) üstüne kurulmalı.

## Çekicilik — Aşama 1 (Aralık 2026)
- Ortak çekirdek `cekicilik.js` + `cekicilik.css` (oyunlar klasöründen bayt bayt kopya; burada düzenlenmez) `cekim.js` ile bağlandı; metinler `dil/cekim.js` (16 dil). Tasarım: `TASARIM-CEKICILIK.md`.
- Bölge haritası: 50 bölge × 20 rüya (25 tema, 26–50 " II" gece devresi). Odada 🗺️ düğmesi; harita düğümünden geçmiş rüya "anı rüyası" olarak yeniden oynanır (kayda yazılmaz, yıldız değişmez).
- Yıldız sandığı: odadaki oyuncak sandık, eşikler 10/25/45/70/100/135/175/220/270/330 ⭐ (sonrası çekirdek uzatır); ödül 🐾 +1 (her 5. sandık +2) ve bir albüm parçası. Can tavanı 9: taşan can 2 ⭐ olur.
- Albüm: 6 set, 63 parça (pul, kartpostal, kedi pozu, rüya dostu, pencere havası, hafta günü); eski "albüm" adı karışmasın diye günlük sayfalar "Rüya Defteri" oldu, defterden albüme hap düğme.
- 25 rozet (Ay Rüyası ve seri rozetleri Aşama 2'ye dek kilitli). Süs ödülleri Aşama 2'de; o zamana dek yerine can verilir, hak `susHakki_<id>` sayacına yazılır.
- Kayıt: yeni veriler yalnız `uykucu-cekim-v1`'e; `uykucu-v1`'e tek dokunuş ödül canının oyunun kendi `canEkle` + `kaydet` yoluyla eklenmesi. Örnek oynanışta çekicilik kapalı.
- Görünüm notları: bölge sonu sahnesi yatay ekranda imzayı sağa, kediyi sola alır; çekirdek bildirimleri odada dikey ekranda alt çubuğun üstünde, yatayda sağ üst köşede (ipucu yazısıyla çakışmaz), defter açıkken altta. Uzun dillerde albüm parça adlarına 4 satır ve en az 90 px sütun (telefonda 3, masaüstünde 4 sütun), oda düğmesinde "· n/5" sığmazsa bırakılır; harita düğmesinde sayı değil yalnız nokta.
- Rüya Defteri (tasarım § 1.1.7): sayfa başlığı gün adıyla, her dilin kendi uzun tarih biçiminde ("4 Temmuz 2026 Cumartesi", "Samstag, 4. Juli 2026"); paylaş düğmesi sayfanın köşesinde 44×44 📤 simgesi; sayfadaki rüya resmine dokununca bugünse olağan tekrar, eski günse anı rüyası açılır (kayda yazmaz). Uzun birleşik kelimeler (de/nl/ru…) albüm kutusunda `CEK_HECE` yumuşak tire haritasıyla hecesinden bölünür. Arapçada tarih yanındaki ayraç "·" yerine "،" (Arapça sıfır ٠ ile karışıp "٣٠" gibi okunmasın).

## Çekicilik — Aşama 2 (Aralık 2026)
- Ay Rüyası (günün bulmacası): odanın tavanından iple sarkan kâğıt ay (ilk yıldızdan sonra iner). Bugün herkes aynı bulmacayı oynar. Tohumu çekirdekteki `gunlukBilgi` verir, mekanik 6 günlük sırayla döner (`AY_SIRA`). Zorluk haftanın gününe bağlı (`AY_Z`): Pzt .15, Sal .25 … Cum .55, Cmt .70, Paz .40. Ay'a dokununca ya da gün bitince birincil düğme "🌙 Ay Rüyası"na basınca çekirdeğin takvim ve seri ekranı açılır, ▶ Oyna ile başlar. Sonuç kartında şunlar yer alır: yıldız, en az hamle ya da deneme, ipucu, süre, 🔥 seri, kopunca "yeni seri" notu, birincil "Sonucu paylaş" (emoji metni ve `?gun=` bağlantısı), ⟲ Tekrar. Can harcamaz, `uykucu-v1`'e yazmaz; sonuç yalnız `uykucu-cekim-v1`'e gider. 00:00–01:00 arası biten dünkü bulmaca düne sayılır.
- Bölüm bağlantısı: normal sonuç kartında 44 px 🤝 "Arkadaşına gönder" düğmesi var, `?bolum=N` üretir. Açılan bölüm `kanonik(N)` ile her cihazda aynıdır: bölüm tohumu `uykucu:bolum:N`. `TOHUM_GECIS` = 2026-12-11'den itibaren yeni günler de bu blok planını kullanır; eski günlerin planı değişmez. Bölüm oyuncunun sıradaki bölümü değilse misafir olarak açılır: kayda yazılmaz, kilit açmaz, can harcamaz. 1–100000 dışındaki ya da sayı olmayan N yok sayılır; sorgu adresten silinir.
- Paylaşım: `navigator.share` yoksa metin panoya kopyalanır ve "Kopyalandı" bildirimi çıkar. Rüya Defteri sayfa resmi paylaşılamazsa bir resim kutusu açılır: "Resmi kaydet" yalnız dokunulunca indirir. Dış bağlantı (wa.me) yok.
- Süsler: 12 süs, 7 yuva (baş, yüz, boyun, minder, lamba, duvar, raf), toplam 1850 ⭐. Harcanabilir yıldızla açılır; kazanılan yıldız sayısı eksilmez. Merkez penceresinde 4. sekme "Süsler". Kedi süsleri `kediCiz` içinde, oyuncunun kendi kedisine çizilir: oda, rüya sahneleri ve maskot. Başka renkli kediler ve albüm pozları süssüzdür. Oda süsleri: bulut minder, hilal lamba, yıldızlı tavan, akvaryum. Aşama 1'de can olarak verilen süs hakları (`susHakki_<id>`) bir kez süs olarak geri verilir.
- Mevsim teması:
  - Kış: karlı tepe, çatılarda kar, kar günü kardan adam, buzlu cam köşeleri, battaniye, buharı tüten süt.
  - Yılbaşı (15 Ara–7 Oca): pencere ve rafta ışık zinciri, mini çam, camda kâğıt kar taneleri, sandıkta kurdele. 31 Ara 23:00–01:00 arası havai fişek.
  - İlkbahar: çiçekli saksı, lale, kelebek. Yaz: limonata, güçlü güneş. Sonbahar: turuncu yaprak, düşen yapraklar, balkabağı.
  - Azaltılmış harekette yağış ve parçacıklar durur, ışıklar yanıp sönmez.
- Testler: `test/cekim2.html` (53 sınama): Ay Rüyası belirlenimi, tarih enjeksiyonuyla seri, bağlantı ayrıştırma, paylaşım metni, kanonik plan, süs piksel farkı. `sw.js` önbelleği `uykucu-v5`.
- Düzeltme: oda lambasının ışığı geniş (yatay) ekranda çizilmiyordu; ışık dikdörtgeninin sol sınırı düzeltildi.

## Çekicilik — Aşama 3/4: eğitim katmanı ve erişilebilirlik (Aralık 2026)
- 13 bilgi kartı (`dil/egitim.js`, 16 dil): mekaniğin ilk karşılaşmasından sonra, oda ziyareti başına en çok bir kart, rüya sırasında asla; mini soru doğruysa +3 beceri. Beceri puanları `beceriPuani` ile (§ 3.3 ağırlıkları, rüya başına 8 tavan, misafir 0). Mola varsayılan 20 dk.
- Öğretmen/veli ekranı ayarlar panelindeki 🎓 düğmesiyle (çarpma kapısı); Uykucu eki (rüya türleri, tartışma sorusu, son 14 gün) MutationObserver ile eklenir.
- Erişilebilirlik tuvalde de: büyük yazı (×1.2, tuval font ayarlayıcısı), yüksek karşıtlık, renk körü (Okabe–Ito, desen/✕/✓/✗/!/saniye rakamı), azaltılmış hareket (tuval zamanı donar). Yastık (1–3) ve şifre (1–6, Enter, Backspace) klavyeyle; yakınlaştırma açık. Çekirdek pencere açıkken rüya durur.
- Önbellek uykucu-v6; yeni: dil/egitim.js, test/egitim.html, test/egitim.js.

## Çekicilik — Aşama 4/4: karakterler ve arayüz cilası (Aralık 2026)
- Kedi ifadeleri (`ruya/arac.js` `kediCiz`, geriye uyumlu): `o.ifade` mutlu · kutla · saskin · uzgun · uykulu; `o.kulak`, `o.kulakSeg` (sağ kulak seğirmesi), `o.esneme`, `o.bak` (göz bebeği yönü), `o.yanak`. Canlı çizimlerde (`o.t` verilmiş, başka renkli kedi/siluet/süssüz değil) ifade verilmezse oyunun anlık tepkisi uygulanır (`kediTepki`): kazanınca `kutla` (sıçrama, ^ ^ gözler, 3 yıldız), dağılınca `uzgun` 0,8 sn → `mutlu`. Albüm pozları ve Bulut etkilenmez.
- Odada bekleme: uyurken kulak seğirir (8 sn) ve dokununca seğirir; uyanıkken 12 sn'de bir esner (+ "mrrr"), 7 sn'de bir kulak oynar, göz bebekleri son dokunulan noktaya 5 sn bakar; uyanık kediye dokunma 1,5 sn `mutlu`; uyanış gerinmesinin tepesinde esneme. Azaltılmış harekette (zaman 0) hepsi durağan.
- Fare (`fareCiz` 8. arg) ve balık (`balikCiz` 9. arg) `ifade`: gölge değince şaşkın fare, bitince mutlu; düşen balık şaşkın, kâsedeki/kaçan balık mutlu, balık gözünü kırpar; raftaki resimdeki balık hafifçe yüzer. Şifredeki Bulut ve tektaş izleyicisi aşama 4'te yalnız ortak tepkiyi alır (açık kalanlar).
- Sonuç ve dağıldı kartında emoji yerine 88 px canlı kedi portresi (`kediPortre`, tek döngüde çizilir, DOM'dan çıkan tuval silinir): kazanınca kutlar sonra gülümser, dağılınca üzgün → mutlu; "{ad} rüyadan düştü. Olsun {ad}! Bir daha deneyelim." Aynı rüya arka arkaya 2 kez dağılırsa maskot küçük portreyle nefes aldırır. Dönen oyuncuyu maskot karşılar (oturum başına bir kez).
- Kedisiz rüyada (yün) kazanınca alttan kedi başı uzanır. Maskot (`cekim.js maskotCiz`): rüya halesi, dönen 3 yıldız, bekleme (göz kırpma, kulak, esneme), kışın boyunda kırağı, yılbaşında kulakta kar tanesi, üzgün → 0,8 sn sonra mutlu.
- Arayüz: girişte emoji yerine çizilmiş "ay üstünde uyuyan kedi" logosu; ruya tuvaline dokunma halkası (parmak altında beyaz halka, azaltılmış harekette yok); oda balon numarası 11 → 14 birim, 2. balon pencere pervazından 10 birim aşağı; yeni sesler (albüm parçası, rozet, seri, süs takma, uzun kâğıt ay çınlaması; tepe kazancı ≤ .05) ve rozette `[10,40,10]` titreşimi.
- Metin: `dil/karakter.js` (16 dil): cek.dustu, cek.olsun, cek.nefes, cek.hosgeldin. Önbellek `uykucu-v7`.

- Denetim düzeltmeleri (önbellek `uykucu-v8`): öğretmen kutucukları büyük yazıda tek sütun, kelime bölünmez; kutular 3. sal bayrağı sığar; dil düğmesi 44 px; geçersiz ?bolum=/?gun= adresten silinir; paylaşım ✅/▫️; başlık sığdırma; bilgi kartı dar ekranda sığar; kutlama rüya açılınca bekler; yüksek karşıtlık oda yıldızı/numara; "Ay Rüyası" tek ad; 1280 px üst çubuk sahneye hizalı; Arapça sayı çifti yönü.
