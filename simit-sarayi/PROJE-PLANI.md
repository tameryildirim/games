# Simit Sarayı — Proje Planı

## Tek cümle
İstanbul'da küçük bir simit tezgâhıyla başla; malzemeleri birleştirerek müşterilerin siparişini yetiştir, müdavimlerini memnun ettikçe mahalleler açılsın.

## Çekirdek döngü
1. Dar bir tahta (5×6). Her hamlede yeni malzeme düşer.
2. Aynı iki ürünü birleştir: susam → simit → açma → poğaça tepsisi → börek tepsisi.
3. Müşteri sırası: her biri bir ürün ister; zamanında verirsen bahşiş ve kalp.
4. 90 saniyelik "sabah mesaisi" turu; sonunda günlük kazanç.

## Meta katman
- Müdavimler: emekli öğretmen, martıyla simit paylaşan çocuk, vapura yetişen memur. Her birinin küçük hikâyesi.
- Mahalleler: Balat sabahı, Kadıköy akşamı, Eminönü öğle; her biri yeni ürün ve görsel tema.
- Tezgâh dekorasyonu (kozmetik).

## Görsel ve ses
- Vapur düdüğü, martı, çay bardağı tıkırtısı. Sıcak, çizgi roman üslubu.

## Teknoloji
- Godot 4 ya da React Native + Skia; birleştirme mantığı basit, görsel cila önemli.

## Yol haritası
- v0.1: tek mahalle, 6 ürün, 3 müdavim.
- v0.2: 3 mahalle, bahşiş ve dekor.
- v0.3: günlük görev, haftalık mahalle etkinliği.
- v1.0: yerelleştirme (yurt dışı için "İstanbul" egzotik tema olarak).

## Riskler
- Birleştirme türü kalabalık. Fark: zaman baskısı + yerel atmosfer + müdavim hikâyeleri.

## Zorluk eğrisi
- 🧩 Usta bulmacası 1000 bölüm. Zorluk beş oyunda ortak motordan gelir: `zorluk.js` (asıl kopya `Games/zorluk.js`, klasöre bayt bayt aynı kopyalanır, değiştirilmez).
- Motor bölüm numarasından z (0–1) üretir: yavaş büyüyen logaritmik taban + 10 bölümlük testere dişi (dişin 1. bölümü nefes, 10. bölümü "zor", her 50. bölüm "çok zor").
- Yeni mekanik bir dişin ilk bölümünde kolay bir bulmacayla tanıtılır, sonra eskilerle karışır: 11 müşteriye teslim (ver) · 21 iki parçalık takım · 41 iki müşteri · 61 üç parçalık takım · 81 saray tepsisi hedefi. İlk 10 bölüm yalnız temel kural ("şu ürünü yap").
- z tahtayı (3×3 → 5×6), en kısa çözümü (3 → 15 hamle) ve "fark" şartını (en kısa çözüm kaba alt sınırdan en az bu kadar uzun) belirler. Eski 60 bulmacanın hissi z ≈ 0–.55'e yayıldı (eski 20. ≈ 90–100. bölüm, eski 60. ≈ 220–250. bölüm); sonrası bugünün ötesidir.
- Zor / çok zor bölümde listedeki kartta ⚡ / ⚡⚡, bulmacanın başında "⚡ Zor bölüm" rozeti görünür.
- Bulmacalar numaradan tohumlu: aynı numara hep aynı bulmaca. `USTA_ADAY` tablosu (çevrim dışı taranır) yalnız hızlandırır; her bulmaca açılırken çözücüyle yeniden doğrulanır.
- Çözücü bütçesi aday başına 40 000 düğüm: kabul edilen her bulmaca hızlı doğrulanır (tabloyla açılış ort. ~0,1 sn, en çok ~0,5 sn). En zor bölümlerde ilk 300 aday uymazsa sonraki adaylar aynı mekaniklerle bir alt zorlukta üretilir ("yedek basamak"; 1000 bölümün 90'ı, hepsi 260 sonrası).

## Çekicilik (aşama 1/4: harita, sandık, albüm, rozetler)
- Ortak çekirdek `cekicilik.js` + `cekicilik.css` (asıl `Games/`, bayt bayt aynı, değiştirilmez). Bağlantı `cekim.js`, 16 dilde metinler `dil/cekim.js`; tema `style.css` içindeki `--ck-*` değişkenleri.
- Yeni veri yalnız `simit-sarayi-cekim-v1` anahtarında. Ana kayıt `simit-sarayi-v1` yüklenirken yazılmaz (geriye dönük albüm ödülü bellekte bekler, ilk dokunuşta oyunun kendi `kaydet()`iyle yazılır). Örnek oynanış hiçbir olay göndermez.
- Ana ekran: tek birincil düğme (▶ Mesaiye başla), usta kartı (sıradaki bulmaca + bölge adı), sandık şeridi, Kaptan (martı rehber); alt sekmeler 🏠 Ana · 🗺️ Harita · 📔 Albüm · 📒 Defter; ⚙️ menüsü (erişilebilirlik, isimler, öğretmen/veli, örnek oynanış).
- 1000 usta bulmacası 50 bölgede (20'şer, 10 tema × 5 tur). Bölge sonu: Kaptan'ın getirdiği hatıra sahnesi + ödül (☕ çay molası / ❤ kalp / süs). Sandık eşikleri 10…1145 ★ (usta yıldızı + mesai yıldızı); ödül hiçbir zaman para değil.
- Albüm 7 set, 54 öğe: Ürünler, Müdavimler, Hikâyeler, Mahalleler (oyunun mevcut koleksiyonları, geriye dönük sayılır), İstanbul Hatıraları, Fırın Aletleri, Sokak Kedileri. 25 rozet.
- Usta bulmacasında ⏸ Mola: Devam · 🗺️ Harita · ⚙️ · 🏠. Normal kipte 3 Baştan ya da 2 ipucu sonrası "Sonrakine geç" teklifi. Süsler tanımlı (ödül olarak açılır); tezgâhta çizimi aşama 2'de.
- Eski oyuncu ilk açışta geriye dönük kazanımları tek tek değil özet bildirimle görür ("📔 Albüme yeni parça! +18", rozet 3’ten çoksa "🏅 +N"); set/bölge kutlamaları korunur. Hizmet çalışanı önbelleği `simit-sarayi-v4`.

## Çekicilik (aşama 2/4: günlük, seri, paylaşım, bağlantı, süsler, mevsim)
- 📅 Günün bulmacası (Ana'da usta kartının üstünde; 3. bulmaca çözülünce görünür): herkes aynı gün aynı bulmacayı alır. Tohum çekirdeğin tarih tohumu; zorluk hafta gününe göre (Pzt en kolay ●○○○○ … Cmt en zor ●●●●●, Paz orta). Bulmaca, o zorluk bandına yakın bir bölümün kalıbından (`ustaAday`, `ustaCoz` aynen) tohumla üretilir; ilk uyan aday seçilir. Ana açılınca boşta dilim dilim önceden hazırlanır.
- Günlük `kayit.usta`'ya yazmaz, bölüm açmaz, hikâyeyi ilerletmez. Günün ilk çözümü: ☕ +1 (en çok 9; doluysa "çayın zaten dolu"), seri ve 7 günlük takvim kartta. Aynı gün yeniden çözmek yalnız denemeyi artırır. Seri koparsa teselli: "Yeni bir seri başlıyor! En uzun serin N gün". 7 gün seri → Ankara kedisi, Cumartesi ve tam hafta sayaçları. Oyuncunun görmediği mekanik çıkarsa önce resimli "Yeni bir kural" kartı.
- Paylaşım: emoji metni + `?gun=` bağlantısı; `navigator.share` yoksa panoya kopyalanır ve "Kopyalandı" bildirimi çıkar. Mesai paylaşımında WhatsApp bağlantısı kaldırıldı (dış bağlantı yok): resim indirilir, metin panoya.
- 👫 Arkadaş bağlantısı `?bolum=N`: çözülmüşse tekrar, açıksa normal, değilse misafir kip. Misafir hiçbir şey açmaz, kayda yazmaz, kaldığın bölüm değişmez; "Kendi bulmacama dön". Geçersiz N (abc, 0, 5000) → "bulunamadı" balonu; geçersiz/ileri `?gun=` → bugünün günlük sayfası; sorgu adres çubuğundan silinir.
- Süsler (`cekim-sus.js`): tente (lale, gece, gökkuşağı), tabela (çini, pirinç), tezgâh (çini, ceviz), başlık (kırmızı bere, usta kepi: Kaptan ve simitçi portresi), bardak (lale, yaldız) gerçekten çizilir; çekirdek mağazasında küçük önizleme.
- Mevsim (cihaz takvimi): kış kar şeridi, saçak buzu, müşterilerde atkı; yılbaşı (15 Ara–7 Oca) tente ampulleri, tabelada çam dalı, logo fiyonku, 1 Ocak'ta açılışta kısa havai fişek; ilkbahar lale saksıları/yaprak, yaz güneş gözlüğü/ayran, sonbahar yaprak. Azaltılmış harekette parçacık yok. Gerçek hava isteği kapatıldı (dış istek yok); hava mevsime göre seçilir, gündüz/gece cihaz saatinden. Gece başlığı "… Gecesi".
- Yeni dosyalar: `cekim-sus.js`, `dil/cekim2.js` (16 dil, çoğul kuralları `Intl.PluralRules`). Hizmet çalışanı önbelleği `simit-sarayi-v5`.

## Çekicilik (aşama 3/4: eğitim ve erişilebilirlik)
- 💡 14 bilgi kartı (`cekim-egitim.js`, metinler `dil/cekim3.js`, 16 dil): mekanik ilk görülünce, usta kazanma kartından ya da mesai özetinden sonra bir kez açılır (bir kazanmada en çok bir kart); Kaptan anlatır, "Hayatta nerede?" satırı ve 3 şıklı mini soru vardır. İlk doğru cevap ☕ +1 (çay doluysa ❤ +2); yanlışta ceza yok, Kaptan düşünceli bakar (kanat çenede, "…" balonu). Kartlar Harita/Albüm sayfasındaki 💡 Bilgi köşesinde yeniden açılır. Örnek oynanışta kart ve ödül yok.
- Beceri puanı (mantık, planlama, uzamsal, örüntü, sabır) usta, mesai, tekrar ve kart olaylarından hesaplanır; öğretmen/veli ekranı (⚙️ → çarpma sorusu kapısı) ilerleme, ipucusuz oran, bugün/hafta süre, beceri çubukları, rozetler, ayarlar ve mola hatırlatıcısını gösterir. Mola kartı oyun ortasında değil, özet/kazanma kartından sonra gelir.
- Usta kural kartında 3 resimli panel (birleştir · yan kare · hedef); yeni mekanik kartı (11, 21, 41, 61, 81 ve günlük) resimli panelle. Klavye: oklar, Enter/boşluk al-bırak, Esc bırak, Z/R/H; tuvalin `aria-label`'ı bulmaca durumunu söyler.
- Erişilebilirlik oyunun kendi ekranlarında: büyük yazı (`--simit-olcek` 1,2; tuval yazıları da), yüksek karşıtlık (siyah zemin, beyaz çerçeve, sarı vurgu), renk körü dostu (birleşme karesinde ＋ rozeti, en üst ürünün rozeti köşeli, süre azalınca ⏳ ve çizgili çubuk), az hareket (yağış seyrek ve sabit, nabız/sallanma yok, geçişler kısa saydamlık). Dokunma hedefleri en az 44 px. Hizmet çalışanı önbelleği `simit-sarayi-v6`.

## Çekicilik (aşama 4/4: karakterler ve arayüz cilası)
- Karakterler (`game.js` `kisiCiz`): kollar (yan · al · salla · alkis · cene …), yeni yüzler `saskin` (yanlış ürün) ve `dusunceli`, 3–5 sn'de bir göz kırpma, sıradan müşteriye rastgele bekleme hareketi (bakınır · gazete · saat · eğilir), beş müdavime özgü bekleme/sevinç tepkisi. Sipariş balonu karakterin başının üstünde; yüzü örtmez. Özette simitçi 72 px, ifade yıldıza göre.
- Kaptan (`cekim.js` `kaptanCiz`, çekirdeğin maskotu): beş ifade (bekle · mutlu · saskin · uzgun=düşünceli "…" · kutla), nefes/göz kırpma/baş eğme, başlık süsü ve mevsim eki, `kayit.hikaye.kerem>=3` ile yavrular. Mesai sırasında konuşmaz. Sokak kedileri (`kediCiz`): Ana'da, mesaide kaldırımdan geçen tek kedi, tezgâh kedisi; az harekette sabit.
- Arayüz: yedi yazı boyu ve geçiş süresi değişkenleri (`--simit-y*`, `--simit-sure-*`), düğme basma 0,96 + ses, kilitte 🔒, balon alt düğmelerin üstüne binmez, dokunma hedefleri ≥ 44 px, 💰 her yerde. Metinler `dil/cekim4.js` (16 dil). Azaltılmış harekette yalnız saydamlık geçişi; göz kırpma kalır. Hizmet çalışanı önbelleği `simit-sarayi-v7`.
