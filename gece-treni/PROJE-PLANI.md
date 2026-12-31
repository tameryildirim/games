# Gece Treni — Proje Planı

## Tek cümle
Hiç durmayan bir gece treninde kondüktörsün; yolcuları isteklerine göre koltuklara yerleştir, tekrar binen yolcuların hikâyeleri senin yerleştirmene göre değişsin.

## Çekirdek döngü
1. Her vagon bir mantık bulmacası: 6–16 koltuk, 4–10 yolcu, her yolcunun 1–3 isteği.
2. Yolcuyu sürükle → koltuğa bırak. Tatmin olmayan istekler yolcunun üstünde balon olarak görünür.
3. Bütün yolcular mutlu olunca tren bir sonraki istasyona geçer.

## İstek türleri
- Cam kenarı / koridor, yanında kimse olmasın, X'in yanında olmasın, X'in karşısında olsun, horlayanın uzağında, bebekle aynı sırada değil, valizi üst rafa sığsın.

## Hikâye katmanı (asıl kanca)
- 40+ tekrarlayan karakter. Her biri 3–6 bölümlük bir küçük hikâyeye sahip.
- İki karakteri yan yana oturtmak isteğe bağlı bir "hikâye düğmesi"dir: barışırlar, tanışırlar, kavga ederler.
- Karakter defteri: tanıdığın yolcular, açtığın hikâye dalları.

## Görsel ve ses
- Pencereden akan gece manzarası (paralaks), sarı vagon ışığı, ray ritmi. Sıcak, illüstratif üslup.

## Teknoloji
- Unity 2D ya da Godot 4; diyalog için Ink.

## Yol haritası
- v0.1: 30 bulmaca, 8 karakter, 2 hikâye dalı.
- v0.2: karakter defteri, günlük istasyon.
- v0.3: 20 karakter, sezon 1 hikâyesi.
- v1.0: sezon sistemi (her sezon yeni hat).

## Zorluk eğrisi (uygulamada)
- 1000 bölüm, ortak motor `zorluk.js` (`ZORLUK.bilgi`): bölüm no → z (0–1, testere dişi), tür (yeni/nefes/normal/zor/çok zor), açık mekanikler. Aynı numara hep aynı bölüm.
- Mekanik sırası: sağ/sol + gidiş yönü (11) → sessiz vagon (21, kalıcı) → çapraz/aynı taraf (41) → koridorun karşısı (61) → önünde/arkasında (81) → olumsuz istekler (111). Tanıtım bölümü dişin en kolayı, yeni istek o bölümde mutlaka görünür, öğretici balon ilk karşılaşmada çıkar.
- Ayar: z .25 ≈ eski 10. bölüm (7 yolcu), z .55 ≈ eski tavan / 25. bölüm (11 yolcu, ~200–250. bölüm), z .55–1 ötesi: 12 yolcu (bütün karakterler), olumsuz ve dolaylı ipucu payı ~%70, daha derin çıkarım. Her bölüm tek çözümlü (kalp çiftiyle birlikte).
- Zor (dişin 10.) ve çok zor (her 50.) bölümde başta kısa rozet balonu (⚡ / ⚡⚡, `zr.*`, 16 dil). Yıldızlar motorun z'sine bağlı.

## Riskler
- İçerik üretimi pahalı (yazı + karakter çizimi). Bulmacalar üretici ile, hikâye elle yazılmalı.

## Çekicilik — Aşama 1 (2026-12-09): bölge haritası, yıldız sandığı, albüm, rozetler
- Ortak çekirdek `cekicilik.js` / `cekicilik.css` (Games kökündekilerle bayt bayt aynı) + oyun bağlantısı `cekim.js`, metinler `dil/cekim-metin.js` (16 dil). Ayrıntılı tasarım: `TASARIM-CEKICILIK.md`.
- Kayıt: `gece-treni-v1` yalnız kampanyada ve oyunun `kaydet()`iyle yazılır; çekirdek `gece-treni-cekim-v1`e, yıldızlar ve Defter set ödülleri `gece-treni-ek-v1`e yazılır. Açılışta hiçbir anahtara yazılmaz. Haritadan geçilmiş bölüm "tekrar" kipinde oynanır: hak harcanmaz, hikâye/ana kayıt değişmez, yalnız yıldız iyileşir.
- 50 bölge (10 tema × 5 tur; 50. bölge Şafak Garı), her bölge sonunda tren sahnesi + kartpostal + 🎫 (cep doluysa 🎟️ Eski Bilet). Sandık eşikleri çekirdeğin (10, 25, 45 ⭐ …). Çekirdek albümü: Sözler (48), Hava Pulları (12), Eski Biletler (12). Deterministik setler (Yolcular, Hikâye Sayfaları, Hatıralar, Kartpostallar) geçici olarak oyunun Defterinde; Albüm sekmesinde Defter kartı var. 25 rozet.
- Giriş: tek birincil "▶ Sefere devam · Bölüm N" (alt satır: bölge · ⭐), altında Harita · Albüm · Defter kareleri; oyunda üst çubuk: rota, hava, 🎫, ☰ (alttan menü). Varış kartında yıldızlar + en çok 2 satır kazanım şeridi; büyük kutlamalar kart kapanınca gelir, öğretici balonlar (ör. sessiz vagon) bu pencereler kapanınca başlar. Süs ödülleri, günlük sefer, misafir bölüm ve ?bolum= bağlantısı sonraki aşamalarda.

## Çekicilik — Aşama 2 (2026-12-10): Günün Seferi, arkadaş bağlantısı, süsler, mevsim
- 📅 Günün Seferi: herkes aynı gün aynı vagonu görür (çekirdeğin tarih tohumu → yolcular, istekler, duraklar, çevrim dışı hava). Haftanın gününe göre zorluk (çekirdek bandı: Pzt 8 · Sal 20 · Çar 40 · Per 70 · Cum 110 · Cmt 160 · Paz 50; ●○ noktaları). Hak harcanmaz, `gece-treni-v1`/ek kayda yazılmaz; seri, takvim, sonuç kartı ve emoji paylaşımı çekirdekte. Varışta "📅 Sonucu gör" → çekirdeğin günlük ekranı (birincil düğme 📤 Paylaş; `navigator.share` yoksa panoya kopyalar).
- 📤 Arkadaşına gönder (varış kartında ikincil): `?bolum=N`. Açılınca adres temizlenir; N = seviye → kendi seferin, N < seviye → tekrar, N > seviye → misafir kartı ("Arkadaşının gönderdiği sefer · Kendi yolculuğun değişmez", ▶ Bu seferi dene). Misafir sefer hiçbir şeyi açmaz, seviyeyi ve ana kaydı değiştirmez. Geçersiz N yok sayılır.
- Bölüm üretimi artık yalnız bölüm numarasına bağlı (hikâye seçimi de tohumlu): aynı numara her cihazda aynı bölüm. Kampanya dışı kiplerde öğretici balon bayrakları yalnız oturumda tutulur.
- 🎀 Süsler (`gorunum.js`): rehber kedi Pamuk + 12 süs (8 yuva). 10'u yıldızla (15–260 ⭐), 💞 Kalpli zımba ve 🎺 Altın düdük her 5. sandıkta ve Defter setlerinde (Hikâye Sayfaları, Hatıralar). Takılı süs oyunda görünür: Pamuk pencere pervazında oturur (boyun/şapka/el süsleri), perde, yıldız lambalar, koltuk kılıfı, gece mavisi duvar, zümrüt lokomotif (harita ve sahneler), ay rozeti (pencerede hilal), düdük (kalkışta altın buhar + ses), zımba (bırakınca kalpler).
- ❄️ Mevsim (çekirdeğin saati): kış karlı tepeler, kırağı, buzlu cam, direk başlarında kar; yılbaşı (15 Ara–7 Oca) renkli ampuller, direklerde çelenk, ışıklı çam, varışta "✨ Yeni yıl seferi" şeridi, düdüğe çan sesi. İlkbahar çiçekleri, yaz ateş böcekleri, sonbahar yaprakları; Pamuk mevsime göre bere / çiçek tacı / hasır şapka / turuncu atkı. Az harekette yağan kar, yanıp sönme ve parçacık yok.

## Çekicilik — Aşama 3 (2026-12-10): bilgi kartları, beceriler, öğretmen ekranı, erişilebilirlik
- 💡 14 bilgi kartı (`egitim.js`, metinler `dil/cekim-metin3.js`, 16 dil): Pamuk kartı mekaniğin ilk geçtiği yerde bir kez sunar. Bölüm başında: yön (11), sessiz vagon (21), eleme (sessiz kartından sonraki ilk sessiz vagon), çapraz (41), koridor karşısı (61), önünde/arkasında (81), olumsuz (111), tablo (ilk 10+ yolculu vagon ya da sessiz vagonda ikinci başarısız 🔔 Kalkış). Varışta (en çok bir): kondüktör, ♥ hikâye çifti, cam/koridor, karşı/masa, horlayan, yanı boş. Vagon başına en çok 2 kart (günlük/misafirde 3): eski kayıtla gelen oyuncu kartları yavaş yavaş görür. Kartlar ☰ → 💡 Bilgi köşesi'nde yeniden açılır. Mini soru: doğru cevap ilgili beceriye +3 (yalnız ilk doğru), yanlış cevapta ceza yok; doğruda küçük "+3 beceri" rozeti.
- Beceri puanları TASARIM 3.2 tablosuyla (6 beceri, 💞 empati oyuna özgü). Tekrar kipinde aynı bölüm günde bir kez puan verir. Hikâye replikleri sonuna kadar görünürse 💞 +1.
- 🎓 Öğretmen ekranı (çekirdeğin kapı sorusu ve bölümleri + oyuna özgü bölüm): öğrenilen kavramlar (✓ soru doğru · 👁 görüldü · ○ henüz), sessiz vagonda ilk denemede kalkış oranı, tamamlanan hikâyeler, "İnternetten gerçek hava durumu al" anahtarı (kapalıyken ağa hiç çıkılmaz; istasyon + gün tohumlu hava), "Yolcu adlarını çocuklar seçsin" (Ayarlar kartını "Ben seçeyim" ile açar), gizlilik notu. Oyunun ⚙️ Ayarlar kartına 🔠 Görünüm ve 🎓 Öğretmen ekranı düğmeleri eklendi. Mola hatırlatıcısı çekirdeğin.
- Erişilebilirlik (oyunun kendi ekranları): 🔠 büyük yazı (bilgi paneli 16, istek 15, yolcu adı ≥14, rota 17, replik 17 px; tuvaldeki numaralar ×1,2; `olcekle()` yeniden ölçer), 🌓 yüksek karşıtlık (koyu duvar, krem kenarlı koltuk, kenarlı etiketler, pencere %30 koyu), 🎨 renk körü (mavi/turuncu, ilişkili koltuk kesikli + ok, cam kenarı minik pencere, hak azaldı "!", mutsuz desenli), 🐢 az hareket (çekirdeğin ayarı ya da `prefers-reduced-motion`: vagon sallanmaz, manzara kaymaz, yağış 1/4 ve yavaş, şimşek parlaması yok, zıplama/nabız yok, seçili yolcu altın halkalı). En küçük yazı 12 px.
- Klavye ve ekran okuyucu: yolcu jetonu ve koltuk `role="button"`, `aria-label` ("Elif: 2 istek, peronda bekliyor" / "Koltuk 3, Cam kenarı, Koridorun solu, boş"); Tab ile gezilir, Enter/Boşluk seçer ve oturtur, Delete perona döndürür, Esc seçimi bırakır; varışta odak birincil düğmede. Dokun-dokun yerleştirme: bekleyen yolcuya dokun, sonra boş koltuğa (boş koltuklar kesikli çerçeveyle işaretlenir; Pamuk ilk seferde bir kez söyler).
- Yazılan yerler: kart ve beceri çekirdeğin anahtarına (`gece-treni-cekim-v1`), gerçek hava / dokun ipucu / tekrar günlüğü ek anahtara (`gece-treni-ek-v1`). `gece-treni-v1`'e yeni alan yok. Örnek oynanışta hiçbir kart ve puan tetiklenmez.

- Aşama 4/4 (karakterler ve cila): 12 yolcu için canvas portre (karakter.js: nefes, göz kırpma, 5 ifade; sessiz vagonda ifade durumu sızdırmaz, Kalkış sonrası tepki), Pamuk balon/giriş maskotu/dokununca mırlama, 20 istek için SVG ikon, ses cilası (bilet zımbası, pentatonik, yumuşak hata), 900 px+ iki sütun yerleşim, pencere boşluk dengesi, az harekette tüm animasyon durur. sw.js v16. Çekirdek dosyalar değişmedi.
