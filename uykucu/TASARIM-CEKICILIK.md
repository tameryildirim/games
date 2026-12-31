# Uykucu — Çekicilik, Eğitim ve Karakter Tasarımı

> Tarih: 9 Aralık 2026 · Bu bir tasarım belgesidir; kod yazılmadı. Uygulayıcı bu belgeyi dört aşamada uygular
> (1 harita-sandık-albüm-rozet · 2 günlük-seri-paylaşım-bağlantı-süs-mevsim · 3 eğitim-erişilebilirlik · 4 karakter-arayüz cilası).
> Metinler Türkçe yazıldı; uygulayıcı 16 dile (tr en de fr it es pt nl pl ru zh ja ko ar hi id) çevirir, yer tutucular (`{n}`, `{ad}`) her dilde aynı kalır, ar sağdan soladır.
> Belgedeki küçük kod parçaları **tarif**tir, kopyalanacak kod değildir.

---

## 0. Başlamadan önce

### 0.1 Oyunun bugünkü hâli (koddan okundu)

- **Döngü.** Kedi odasında uyur. Her takvim gününün 5 rüyası vardır (`game.js` → `gunPlani`). Rüyalar sırayla oynanır. Beşi bitince kedi uyanır (`uyanis`), günün sayfası **Rüya Albümü**'ne eklenir (`album.js`). Bitmemiş geçmiş günler `gunHazirla` içinde silinir: "kaçırılan günün rüyası geri gelmez".
- **Rüya modülleri** (`ruya/*.js`, ortak arayüz `ruya/arac.js`). 10 mekanik var: `yun`, `yercekimi`, `golge`, `kutular`, `kanepe`, `balik` (el becerisi ve görsel), `yastik` (Hanoi), `tektas` (tek taş), `mobilya` (çıkış bulmacası), `sifre` (Mastermind). Mantık rüyaları `MANTIK_RUYALAR = yun, yastik, tektas, mobilya, sifre`; her günde en az ikisi bulunur.
- **Zorluk.** Ortak motor `zorluk.js` kullanılır. Biten her gün 5 bölüm ilerletir: bugünün rüyaları `n = biten gün × 5 + 1 … + 5`. `ruyaZorlugu(n, i, haftaSonu, r)` şu bileşenlerden oluşur: taban .08 + .70 × motor z, gün içi +.065, hafta sonu +.05, ±.025 oynama. Planlar `t, z, n, k` alanlarıyla kayda yazılır ve bir kez yazılan plan değişmez.
- **Yıldız.** Her rüya 1–3 ★ verir: bitti / hatasız / (mantıkta) az hamle ya da (ötekilerde) çabuk. Günde en çok 15 ★ toplanır.
- **Para birimi.** 🐾 **can** (5 ile başlar, en çok 9). Rüya dağılınca 1 can harcanır ve rüya kaldığı yerden sürer. Kazanma yolları: üst üste 3 rüyayı dağılmadan bitirmek (+1), kusursuz gün (+2). Oyunun başka para birimi yok.
- **Koleksiyon.** Rüya Albümü, biten günlerin sayfalarını tutar (`sayfaCiz`). "Sayfayı paylaş" 1080×1350 bir PNG kart üretir (`paylasimKarti`).
- **Kayıt.** `uykucu-v1` → `{ ad, can, seri, ses, titresim, renk, ipucu{}, gunler{ "YYYY-AA-GG": {t,z,r,b,o,n?,k?} } }`. Dil `uykucu-dil` anahtarında tutulur. Dikkat: `kayit.seri`, "dağılmadan üst üste biten rüya" sayacıdır ve can ödülünde kullanılır. **Günlük seriyle ilgisi yoktur.**
- **Çizim.** Dünya 400×720 birimdir; `boyutla()` ekrana sığdırır, `GORUNUR` görünen alanı tutar. Ortak çizerler `ruya/arac.js` içindedir: `kediCiz(c,x,y,s,poz,o)` (pozlar: `uyku`, `otur`, `ger`, `yuru`, `zipla`; seçenekler: `ters`, `siluet`, `renk`, `goz`, `golge`), `balikCiz`, `fareCiz`, `elCiz`, `bulutYol`, `yildizYol`, `yuvarlakYol`, `yumusakDaire`, `kucukCerceve`, `suluboyaArka`, `lekeUret`, `kagitDeseni`, `kagitUstu`, `ruyaHaresi`, `parcacikEkle/Ciz`. Oda çizimi `oda.js` içindedir (`odaCiz`, `saatCiz`, `balonlariCiz`), pencere ve hava `hava.js` içindedir (`pencereCiz`, `havaGuncelle`, `gunIsigi`, `saatIkonu`). Her rüyanın küçük resmi `RUYALAR[tur].kucuk(c)` ile çizilir (`kucukRenk` iki renk verir). Modüllerin iç çizerleri modüle özeldir ve dışarıdan çağrılamaz: `yastikCiz`, `kutuCiz`, `yumakCiz`, `minderCiz`, `mobilyaCiz`, `sepetCiz`, `fenerCiz`, `kaseCiz`, `patiCiz`.
- **Ses.** Tamamen WebAudio ile üretilir: mırıltı ambiyansı (`ambiyansKur`), pentatonik tonlar (`ton`, `sesKazan`, `sesDagildi`, `sesMirr`). Titreşim için `titre()` kullanılır.

### 0.2 Değişmez kurallar

1. **Kayıt.** `uykucu-v1` hiçbir zaman silinmez ve ezilmez. Bu belgedeki bütün yeni veriler çekirdeğin anahtarına yazılır: `uykucu-cekim-v1` (`Cekicilik.kur` → `anaKayit: "uykucu-v1"`). Yeni veriler yalnız çekirdek API'siyle yazılır: sayaçlar için `olay(ad, {miktar})`, kazanımlar için `albumVer`, `susAc` ya da ödüldeki `{sus}`, ayarlar için `ayarla`. Oyun, `uykucu-v1`'e **yalnız bugün yazdığı alanları** yazar (rüya yıldızı, can, ad, renk, ses, titreşim, ipucu bayrakları). Yeni alan eklenmez. Gün planına da yeni alan eklenmez (§ 2.4'teki geçiş kuralı bu yüzden tarihe dayanır).
2. **Ortak dosyalar.** `zorluk.js`, `cekicilik.js` ve `cekicilik.css` Games kökündeki asıllarıyla bayt bayt aynı kalır (`cmp`). Çekirdeğin yapamadığı bir şey gerekirse oyunda geçici çözüm yapılır ve istek **Ek A**'ya yazılır.
3. **Çevrim dışı.** `sw.js` `DOSYALAR` listesine `cekicilik.js` ve `cekicilik.css` eklenir. Dosya değişen her aşamada `ONBELLEK` sürümü artırılır. Yazı tipi, resim ya da ses dosyası indirilmez; her şey tuval ve WebAudio ile üretilir.
4. **Reklam, satın alma, izleme ve dış bağlantı yoktur.** Bugünkü bir ihlal: `album.js` → `sayfaPaylas` yedeği `https://wa.me/...` açıyor. Bu kaldırılır (§ 2.3).
5. **16 dil.** Her yeni metin 16 dilde yazılır ve yer tutucuları eşleşir. Uzun dillerde (de, ru, hi) taşma olmamalı. Tarih ve gün adları `toLocaleDateString(DIL_YEREL[DIL])` ile üretilir, çeviri gerektirmez.
6. **Gerçek tarayıcı kanıtı.** Ekrana dokunan her iş 375×812 ve 1280×800'de ekran görüntüsüyle kanıtlanır ve görüntüye bakılır. Taşma, binme ve kesik metin olmaz. Dokunma hedefleri en az 44 px'tir.
7. **Ekran başına en çok bir birincil düğme** olur (bugünkü `.birincil` degrade düğme).

### 0.3 Temel kararlar

| No | Karar | Gerekçe |
|---|---|---|
| K-1 | **Günün bulmacası = "Ay Rüyası"**, beş kişisel rüyadan ayrı, herkese aynı tek bir rüyadır. Mekaniği tarihten, yerleşimi çekirdeğin günlük tohumundan, zorluğu haftanın gününden gelir. Oyuncunun ilerlemesine bakmaz. | Beş kişisel rüyanın zorluğu oyuncunun kaç gün oynadığına göre değişir. Bu yüzden sınıftaki çocuklar aynı rüyayı görmez. Gazete bulmacası gibi "herkes aynı" bulmaca ancak ayrı bir rüyayla olur. Kişisel ilerleme eğrisi (200 gün) bozulmaz. |
| K-2 | **Bölüm numarası her yerde `n`'dir**: haritada, bağlantıda, öğretmen ekranında. Bir rüya günü 5 bölümdür. Bölge = 20 bölüm = 4 rüya günüdür. | Motor zaten bu sayımı kullanıyor (`ruyaBolumNo`). |
| K-3 | **Bölüm `n` yalnız `n`'den türer** (yeni planlar, § 2.4): mekanik blok tohumundan, yerleşim `"uykucu:bolum:"+n` tohumundan gelir. Yeni planlarda hafta sonu eki yoktur, haftalık ritmi Ay Rüyası taşır. Eski planlar olduğu gibi kalır. | `?bolum=342` bağlantısının arkadaşta **aynı** rüyayı açması için gerekli. Yeni alan yazmadan, bir geçiş tarihiyle (`TOHUM_GECIS`) yapılır. |
| K-4 | **Rehber maskot, oyuncunun kendi kedisinin "rüyadaki hâli"dir** (adı oyuncunun verdiği addır). | Çekirdeğin tek `maskot`'u hem bilgi kartlarını sunar hem süsleri taşır (`durum.susler`). Süsler kediye takılır, bu yüzden ikisi aynı karakter olmalı. Kedi zaten 10 rüyanın 9'unda var. Çocuk kendi adını verdiği kediden öğrenir; bağ güçlenir. |
| K-5 | **Mevcut "Rüya Albümü" (gün sayfaları) arayüzde "Rüya Defteri" adını alır.** Anahtarlar aynı kalır, yalnız metin değişir. Çekirdeğin "Albüm"ü çıkartma koleksiyonudur. | İki ayrı "albüm" kelimesi çocuğu şaşırtır. Defter gün gün yazılır, albüm setlerle dolar. |
| K-6 | **Ekonomide yeni para birimi yok.** Sandık ve bölge ödülü 🐾 can'dır. Süsler ⭐ ile açılır. Can doluysa ödül ⭐'a çevrilir. | Canın 9 tavanı enflasyonu kendiliğinden keser. Zorlanan çocuk (sık can harcayan) ödülden en çok yararlanan olur. |
| K-7 | **Kazanılan yıldız asla geri alınmaz.** Çekirdeğe giden `toplamYildiz` çekirdek sayaçlarından okunur: `yildizTaban + yildiz` (§ 1.3.4). | Yarım kalan gün ertesi gün silindiğinde haritadaki yıldızlar düşer. Süs ve sandık hesabı bundan etkilenmemeli. |
| K-8 | **Haritadan ya da defterden geçmiş bir rüyayı tekrar oynamak "anı rüyası"dır.** Sonuç gösterilir ama kayda yazılmaz. | Defter o günün anısıdır. Eski güne yıldız eklemek `uykucu-v1`'deki eski planları değiştirmek olur. Bugünün rüyaları ise bugünkü gibi tekrar oynanıp yıldız yükseltilebilir. |

### 0.4 Çekirdekle eşleme (`Cekicilik.kur`, kayıt yüklendikten sonra bir kez)

`index.html`: `cekicilik.css`, `style.css`'ten **önce** bağlanır. `cekicilik.js`, dil dosyaları ve `zorluk.js`'ten sonra, `game.js`'ten **önce** yüklenir. `kur` çağrısı `game.js` başlangıcında, `gunHazirla()`'dan sonra yapılır.

| Alan | Uykucu değeri |
|---|---|
| `oyun`, `ad`, `simge` | `"uykucu"`, `() => t("ui.baslik")`, `"🌙"` |
| `anaKayit` | `"uykucu-v1"` |
| `dil`, `t` | `() => DIL`, `(k, v) => t(k, v)` |
| `ilerleme` | § 1.2.6'daki işlev. `seviye` = oynanacak bölüm, `yildizlar` = `{n: 1–3}`, `toplamYildiz` = yıldız defteri (K-7). |
| `odul`, `odulTurleri` | Tek tür: `can`. `odul("can", m)` → `canEkle(m)`. Eklenemeyen kısım (tavan 9) ⭐'a çevrilir (§ 1.3.3). `odulTurleri: { can: { simge: "🐾", ad: t("cek.can") } }` |
| `bolumAc(no, {misafir, tekrar, kaynak})` | § 2.4.3'teki kip seçimi |
| `gunlukBaslat(b)` | § 2.1.1: Ay Rüyası |
| `toplamBolum` | `1000` |
| `albumAraligi` | `1000` (pratikte kapalı). Albüm parçaları sandıktan, bölge sonundan ve oyunun özel kazanımlarından gelir (§ 1.4.3). |
| `sandikAlbum` | `true` |
| `sandik` | `{ esikler: [10,25,45,70,100,135,175,220,270,330], odul: i => ... }` (§ 1.3) |
| `bolgeler` | 25 kayıt (§ 1.2.2). Çekirdek 26–50. bölgelere kendisi " II" ekler. |
| `album.setler` | 6 set, 63 öğe (§ 1.4) |
| `rozetler`, `varsayilanRozetler: false` | § 1.5'teki 25 rozet. Çekirdeğin 18 varsayılan rozeti kapatılır, çünkü onlar "bölüm" diliyle yazılmış ve Uykucu'nunkilerle çakışıyor. |
| `yuvalar`, `susler` | 7 yuva, 12 süs (§ 2.5) |
| `bilgiKartlari` | 13 kart (§ 3.1) |
| `beceriler`, `beceriPuani` | Çekirdeğin 5 becerisi; puanlar § 3.3'teki işlevle verilir |
| `maskot` | `{ ad: () => kediAdi(), ciz: (c, w, h, d) => ruyaKedisiCiz(c, w, h, d) }` (§ 4.1.2) |
| `sesAyari` | `{ oku: () => kayit.ses, yaz: b => sesAyarla(b) }`. 🔊 düğmesiyle aynı ayar kullanılır. |
| `sesCal` | § 4.5'teki eşleme (`dokun`, `ac`, `kazan`, `hata`, `sandik`, `tik`) |
| `ayarDegisti(ad, v)` | `azHareket`, `buyukYazi`, `renkKoru`, `yuksekKarsitlik` → oyunun tuval bayrakları yenilenir (§ 3.5) |
| `susDegisti(o)` | Oda çizimi önbelleği tazelenir; ilk takmada `olay("susTakildi")` |

### 0.5 Olay sırası ve kipler

**Normal kip** (bugünün rüyası, ilk bitiriş):
1. `sonucGoster` kendi kaydını yazar (bugünkü gibi).
2. Yıldız defteri güncellenir: önce bellekteki toplam artar, sonra `olay("yildiz", {miktar: artış})` çağrılır (K-7).
3. `olay("bolumBitti", { no: n, yildiz, ipucu: r.ipucu ? 1 : 0, hamle: modul.hamle || 0, sure: round(modul.sure − r.kalan) })`
4. Uykucu sayaçları gönderilir (yalnız normal ve günlük kipte): `oyna_<tur>`, `uc_<tur>` (3★), `enAz_<tur>` (mantık rüyasında `hamle ≤ enAz`), `ipucusuz_<tur>`, `sifre5` (şifre ≤ 5 denemede), gün bitince `gunTamam`, kusursuzsa `kusursuzGun`.
5. Özel albüm kazanımları için `albumVer(id)` çağrılır (§ 1.4.3).
6. **Bekletme.** `Cekicilik.bekle(true)`, `ruyaBaslat`'ta çağrılır ve rüya süresince tutulur; böylece çekirdek pencereleri oyunun ortasında açılmaz. Sonuç kartı açılıp yıldız animasyonu bitince (≈ 1,1 s) `bekle(false)` çağrılır. Bölge sonunda bekletme, bölge sahnesi bitene kadar sürer (§ 1.2.5).

**Diğer kipler:**
- **Bugünün bitmiş rüyasını tekrar:** `bolumBitti` gönderilmez. Yıldız yükselirse yalnız adım 2 çalışır.
- **Günlük (Ay Rüyası):** `bolumBitti` → `{..., gunluk: b.anahtar}`. Kayda yazılmaz. Cumartesi 3★ ise ek olarak `olay("cmt3")`.
- **Misafir (arkadaş bağlantısı):** `bolumBitti` → `{..., misafir: true}`. Kayda yazılmaz.
- **Anı rüyası (geçmiş gün):** `bolumBitti` gönderilmez. Yalnız `olay("aniRuya")`. Kayda yazılmaz.
- **Baştan / Kaldığın yerden:** `olay("tekrar")` (sabır puanı). Kaldığın yerden seçilirse ek olarak `olay("canKullan")`.
- **İpucu:** `olay("ipucu")`.
- **Kediyi sevmek:** `olay("sev")`.

### 0.6 Bu belge için alınan ekran görüntüleri

Görüntüler kendi portumda alındı: sunucu 8786, başsız Edge 9386, yeni profil. Dil tr, tarih 9 Aralık 2026 Çarşamba, saat 22.06 (gece). Hepsine bakıldı. Klasör: `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/uykucu-tasarim-ekran/`

| Ekran | 375×812 | 1280×800 |
|---|---|---|
| Giriş | `375-1-giris.png` | `1280-1-giris.png` |
| Oda (yeni gün) | `375-2-oda.png` | `1280-2-oda.png` |
| Rüya giriş kartı (Tek taş) | `375-3-ruya-kart.png` | `1280-3-ruya-kart.png` |
| Oyun (Tek taş) | `375-4-oyun.png` | — |
| Kazanma (sonuç kartı) | `375-5-kazanma.png` | `1280-5-kazanma.png` |
| Oda (gün bitti, kedi uyandı) | `375-6-oda-bitti.png` | — |
| Koleksiyon (Rüya Albümü, 3 sayfa) | `375-7-album.png` | `1280-7-album.png` |
| Ayarlar | `375-8-ayarlar.png` | — |
| Rüya dağıldı | `375-9-dagildi.png` | — |

Görülen sorunlar § 4.7'de ekran yollarıyla listelendi.

---

# AŞAMA 1 — Harita, sandık, albüm, rozetler

## 1.1 Giriş noktaları ve ekran yapısı

### 1.1.1 İlkeler
- **Oda ana ekrandır.** Yeni özelliklerin çoğuna odanın kendisinden girilir (sahneye gömülü giriş): asılı kâğıt ay → Ay Rüyası, oyuncak sandık → sandık, raftaki çerçeve → Rüya Defteri. Bunlar düğme kalabalığı yaratmaz, çünkü sahnenin parçasıdırlar. Hepsinin bir de düğmeli yolu vardır (erişilebilirlik).
- **Alt çubukta üç öğe kalır:** sol yuvarlak, orta birincil, sağ yuvarlak. Birincil düğmenin işi duruma göre değişir; her durumda tek birincil vardır.
- **Koleksiyon ekranları tek bir sayfada toplanır:** çekirdeğin `merkez` sekmeli sayfası (Harita · Albüm · Rozetler · Süsler · Bilgi). Ayrı ayrı düğme konmaz.
- Yeni bir şey varsa giriş düğmesinde **nokta** görünür (çekirdeğin `ck-nokta`'sı). Rakam ve sayaç gösterilmez.

### 1.1.2 Gezinme ağacı
```
Giriş ──► Oda ─┬─ 💭/🌙/📤 birincil ──► Rüya | Ay Rüyası | paylaş
               ├─ 5 rüya balonu (tuval) ──► Rüya
               ├─ asılı kâğıt ay (tuval) ──► Cekicilik.ac("gunluk")
               ├─ oyuncak sandık (tuval) ──► ac("sandik")  (hazır değilse ac("harita"))
               ├─ raftaki çerçeve (tuval) ──► Rüya Defteri
               ├─ kedi (tuval) ──► sev (kalpler, mırıltı)
               ├─ 📓 sol yuvarlak ──► Rüya Defteri ──► "📔 Albüm 23/63 ›" ──► ac("album")
               ├─ 🗺️ sağ yuvarlak ──► ac("merkez")  [Harita | Albüm | Rozetler | Süsler | Bilgi]
               └─ ⚙️ üst çubuk ──► Ayarlar ─┬─ 🌐 Dil
                                             ├─ ♿ Kolay görünüm ve mola ──► ac("ayarlar")
                                             └─ 🎓 Öğretmen / Veli ──► ac("ogretmen")
```

### 1.1.3 Oda — 375×812 taslağı
```
┌─────────────────────────────────────┐
│ Pamuk uyuyor… ✏️        🐾5  🔊  ⚙️  │ üst çubuk; üç düğme 44×44 (bugün 38)
│ 🌙 9 Aralık · ★ 6/15                 │ 13 px
│                                     │
│ ┌pencere┐     ╎          (saat)     │
│ │ ❄ ☾  │    (☾)🔥4      ┌raf────┐   │ asılı kâğıt ay = Ay Rüyası (dünya ≈ x236 y128 r22)
│ └───────┘                │🖼  🪴 │   │ çerçeve = Rüya Defteri
│        ◯2      ◯3       └───────┘   │
│  ◯1                 ◯4              │ 5 balon; numara 14 px; balon 2 pencere
│                          ◯5         │ pervazından 10 birim aşağı (§ 4.7-2)
│ 🛋lamba                              │
│          (kedi minderde)      [🎁]  │ oyuncak sandık (dünya ≈ x346 y556), hazırsa ışır
│                                     │
│ ┌────┐ ┌─────────────────────┐ ┌────┐│
│ │ 📓 │ │ 💭 Sıradaki rüya · 2/5│ │ 🗺️•││ 54 px yuvarlaklar; 🗺️ çekirdek düğmesi (noktalı)
│ └────┘ └─────────────────────┘ └────┘│
└─────────────────────────────────────┘
```
**Birincil düğmenin durumları** (her zaman tek):
1. Gün bitmedi → `💭 Sıradaki rüya · n/5` (bugünkü gibi).
2. Gün bitti, Ay Rüyası çözülmedi (ve açık, § 2.1.2) → `🌙 Ay Rüyası` → `ac("gunluk")`.
3. İkisi de bitti → `📤 Sayfayı paylaş` (bugünkü gibi).

**Üst çubuk değişikliği:** 🌐 odadan kalkar, yerine ⚙️ gelir. Dil seçimi Ayarlar'a taşınır. Giriş ekranında 🌐 kalır. Rüyada üst çubuk: ✕ · başlık · 🐾 · 🔊 · ⚙️. ⚙️ açılınca rüya süresi durur (bugünkü `ayarAcikMi` kuralı).

**Asılı kâğıt ay** (Ay Rüyası, § 2.1). İnce bir iple tavandan sarkar ve yavaşça sallanır (±3°, 4 s). Uykulu bir yüzü vardır (§ 4.1.6). Durumları şekille de ayrışır:
- Bugün çözülmedi → altın sarısı, gözleri açık, çevresinde ışıltı.
- Çözüldü → gümüş, gözleri kapalı ve gülümsüyor, yanında küçük `✓`.

Altında küçük bir etiket seriyi gösterir: `🔥4` (13 px). Dokunma alanı en az 52×52 birimdir.

**Oyuncak sandık.** Tahta, üstü bombeli, metal köşeli küçük bir sandıktır.
- Hazır değilken sönük durur; dokununca harita açılır ve sandık şeridi "Sonraki sandığa 7 ⭐" der.
- Hazırken kapağı her 3 saniyede bir hafifçe zıplar, sarı bir ışık sızdırır ve üstünde `!` balonu belirir.
- Yılbaşında kurdeleyle sarılıdır (§ 2.6.2).

### 1.1.4 Rüya ekranı — 375 (bugünkü düzen korunur, üç düzeltme)
- **Giriş kartı.** Emoji (`#kart-ikon`) yerine rüyanın **çizilmiş** küçük resmi gelir: 64 px tuval, `kucukCerceve(c, 32, 32, 30, tn.kucukRenk[0], tn.kucukRenk[1], k => tn.kucuk(k))`. Emojiler her işletim sisteminde farklı görünüyor, çizim her yerde aynı görünür.
- **Kartın üst satırı:** `Rüya 3/5 · Bölüm 23 · Yün Ormanı` (12 px, soluk). Uzun dilde önce bölge adı düşer.
- **Kart metni.** Mekaniğe ilk kez girildiğinde tam "nasıl" metni gösterilir. Sonraki girişlerde **tek satırlık özet** (`r.<tur>.kisa`, 10 yeni anahtar) ve hedef satırı yeterlidir. Ayrıntı isteyen için kartın altında "Nasıl oynanır?" bağlantısı (ikincil, 44 px) tam metni açar.
- **Kart açıkken** alt köşelerdeki 💡 ve ⟲ gizlenir (bugün görünüyor ama işe yaramıyor, § 4.7-4).

### 1.1.5 Sonuç kartı — 375
```
┌───────────────────────────────────┐
│     Rüya 3/5 · Bölüm 23           │
│ [kedi 72px, kutla]  Harika rüya!  │ maskot başlığın solunda (ar'da sağında)
│    ★          ★          ★        │
│  bitti     hatasız   az hamle     │ 13 px (bugün 11)
│ 🗺️ Yün Ormanı 12/20 · 🎁 4 ⭐ kaldı │ ilerleme şeridi, 13 px, tek satır, sığmazsa sandık kısmı düşer
│ ┌───────────────────────────────┐ │
│ │       Sıradaki rüya ▶         │ │ birincil
│ └───────────────────────────────┘ │
│ [⟲ Tekrar oyna]  (🤝)  [Odaya dön] │ 🤝 = Arkadaşına gönder, 44×44 simge düğme
└───────────────────────────────────┘
```

### 1.1.6 `merkez` sayfası (çekirdek) — 375
Çekirdeğin alttan açılan sayfasında beş sekme bulunur. Sekme etiketleri çekirdek metnidir:
`🗺️ Harita · 📔 Albüm · 🏅 Rozetler · 🎀 Süsler · 💡 Bilgi`.
Harita sekmesinin başında çekirdeğin sandık şeridi, altında bölge kartları vardır (§ 1.2.4).
Oyun bu sayfaya yalnız tanım verir: bölgeler, sahneler, setler, rozetler, süsler, kartlar.

### 1.1.7 Rüya Defteri (bugünkü albüm) — 375
- **Başlık:** `📓 Rüya Defteri · 3 sayfa`, sağda ✕ (44 px).
- **Başlığın altında:** ikincil bir hap düğme, `📔 Albüm 23/63 ›` → `Cekicilik.ac("album")`.
- **Sayfalar** (bugünkü `sayfaCiz`):
  - Her sayfada tam genişlikteki "Sayfayı paylaş" düğmesi kalkar. Yerine sayfanın sağ üst köşesine 44×44'lük bir `📤` simge düğme konur.
  - Sayfadaki bir rüya resmine dokununca o rüya **anı rüyası** olarak açılır (K-8).
  - Tarihin yanına gün adı eklenir: "Çarşamba, 9 Aralık 2026" (`weekday: "long"`).
- **"Kapat" birincil olmaktan çıkar.** Bu ekranda birincil düğme yoktur; kapatmak için ✕ ve Esc kullanılır.

### 1.1.8 Giriş ekranı — 375
- **Dönen oyuncu.**
  - Ad kutusu gizlenir; ad odada ✏️ ile ya da Ayarlar'dan değiştirilir.
  - En üstte **çizilmiş logo** yer alır: hilal ayın üstünde uyuyan kedi, 120 px tuval (`kediCiz(..., "uyku")` ve `paylasimKarti`'ndaki ay çizimi). Bugünkü 🌙 emojisinin yerine geçer.
  - Logonun altında başlık ve tek satır "Tekrar hoş geldin! {ad} seni bekliyor." yazar.
  - Sonra durum hapları gelir: `🔥 4 · ★ 312 · 🗺️ Bölüm 46` (13 px).
  - Birincil düğme: **Odaya gir**.
  - En altta ikincil bir sıra: `▶ Örnek oynanış` · `🌐 Türkçe`.
  - Rüya Albümü ve Ayarlar düğmeleri girişten kalkar; ikisi de odada var.
- **Yeni oyuncu:** bugünkü gibi ad kutusu ve **Odaya gir**.
- **Arka plan.** Arkadaki oda daha koyu bir perdeyle örtülür: `rgba(29,24,56,.9)` ve `backdrop-filter: blur(6px)` (desteklenmiyorsa yalnız koyu perde). Böylece balonlar ve yıldızlar yazının arkasında görünmez (§ 4.7-1).

### 1.1.9 1280×800 düzeni
- Sahne 400×720 birimlik bir dikey alandır ve yüksekliğe sığdırılır: 1280×800'de ≈ 444 px genişlik. Arayüz bu sütuna yaslanır.
  - `boyutla()` sahnenin sol ve sağ kenarını `--sahne-sol` ve `--sahne-gen` CSS değişkenlerine yazar.
  - ≥ 700 px genişlikte `#ust`, `#oda-alt` ve `.alt-kart` en çok 560 px olur ve ortalanır.
  - Rüyadaki 💡 ve ⟲, ekranın uzak köşeleri yerine sahnenin alt köşelerine konur (`left: calc(var(--sahne-sol) + 12px)`).
- **Odanın boş yan duvarları.** `GORUNUR.x0 < −60` olduğunda iki yana süs çizilir:
  - Sol: uzun bir kitaplık, en üst rafta yün sepeti, alt rafta kitaplar.
  - Sağ: yere kadar inen perde ve büyük saksı bitkisi.
  - Kenarlara doğru hafif bir koyulaşma (vinyet) eklenir; göz ortadaki odaya gider.
- **Lamba ışığı hatası düzeltilir** (§ 4.7-3): ışık dikdörtgeni lambanın çevresine çizilir (`fillRect(57 − 190, 250, 380, …)`), görünen alanın soluna değil.

## 1.2 Bölge haritası

### 1.2.1 Hesap
- 1000 bölüm ÷ 20 = **50 bölge**. 1 rüya günü = 5 bölüm, yani 1 bölge = **4 rüya günü**. Her dört oyun gününde bir bölge sonu gelir: çocuğa sık ama yorucu olmayan bir ödül ritmi.
- 25 tema tanımlanır. Çekirdek 26–50. bölgeleri döngüyle yeniden kullanır ve adın sonuna kendisi " II" ekler ("Yün Ormanı II").
- II. devre **gece hâli**dir: aynı tema, koyu gökyüzü, yıldızlar, yanan pencereler ve ay. Sahne işlevine `gece = i >= 25` verilir.
- 1000'den sonraki bölgeler çekirdekte III, IV … diye sürer; tema döngüsü de sürer.

### 1.2.2 Elli bölge (25 tema × 2 devre)

Sütunlar: **renk** = vurgu (düğüm halkası, şimdiki bölüm işareti) · **zemin** = kart zemini · **imza** = sahnenin odak çizimi.

| # | Bölge (II = 25 sonrası) | Simge | Renk / zemin | İmza ve sahne |
|---|---|---|---|---|
| 1 · 26 | Minder Ovası | 🛋️ | `#e79bb4` / `#fde8ef` | Pastel minderlerden tepeler, düğmeli dikiş izleri. En tepedeki minderde küçük kedi uyur. |
| 2 · 27 | Yün Ormanı | 🧶 | `#d98ab0` / `#fbe4ee` | Tepesi yumak olan ağaçlar (daire ve yay iplikler), ağaçlar arasında sarkan iplikler. |
| 3 · 28 | Süt Denizi | 🥛 | `#8fb8e0` / `#eef5ff` | Kremsi dalgalar, desenli kutular (nokta, çizgi, yıldız) ve bir sal. |
| 4 · 29 | Yastık Dağları | 🛏️ | `#a68fe0` / `#efeaff` | Büyükten küçüğe yastıklardan üç doruk: Hanoi'nin üç kulesi. |
| 5 · 30 | Fare Köyü | 🐭 | `#c9a27a` / `#fbf1e4` | Peynir dilimi evler, yuvarlak kapılar; kapılardan fareler bakar (`fareCiz`). |
| 6 · 31 | Ters Gökyüzü | 🙃 | `#6f6fc8` / `#e9e8ff` | Alttan ve üstten bulutlar, tavandan sarkan ters ağaçlar. Tavanda yürüyen kedi (`kediCiz(..., "yuru", {ters:true})`). |
| 7 · 32 | Gölge Tiyatrosu | 🔦 | `#5b4f8f` / `#e8e4f5` | Sahne perdesi, fener huzmesi; perdede kedi, fare ve balık gölgeleri (`siluet`). |
| 8 · 33 | Akvaryum Koyu | 🐟 | `#5fb6c9` / `#e4f6f8` | Fanus biçimli adalar, kabarcıklar, yay çizerek zıplayan balıklar (`balikCiz`). |
| 9 · 34 | Mobilya Çarşısı | 🧺 | `#d9a066` / `#fcefe0` | Izgaraya dizili kayan mobilyalardan bir sokak. Sonunda açık kapı ve sepet. |
| 10 · 35 | Şifreli Kule | 🔐 | `#9b7fd6` / `#f1ebfd` | Dört yuvarlak pencereli kule; her pencerede desenli bir yumak. |
| 11 · 36 | Bulut Pazarı | ☁️ | `#9fc3e8` / `#eef6fe` | Uçan bulut tezgâhlar, çizgili tenteler, satılan yıldızlar ve aylar. |
| 12 · 37 | Ay Bahçesi | 🌙 | `#c9b46a` / `#f8f3dc` | Hilal biçimli çalılar, parlayan ay çiçekleri. |
| 13 · 38 | Kurabiye Kasabası | 🍪 | `#d6a26b` / `#fdf0e0` | Kurabiye evler; bacalardan süt buharı çıkar. |
| 14 · 39 | Kar Küresi | ❄️ | `#8fc0d9` / `#eaf6fb` | İçinde minik ev olan büyük bir kar küresi, yavaş taneler. |
| 15 · 40 | Saat Kulesi | 🕰️ | `#b08a5e` / `#f6ecdf` | `saatCiz` benzeri büyük kadranlı kule, dişliler. |
| 16 · 41 | Masal Kitaplığı | 📚 | `#c47a6a` / `#fbe9e5` | Göğe uzanan raflar, merdiven, içinden yol çıkan açık kitap. |
| 17 · 42 | Çay Fincanı Gölü | ☕ | `#c98fa8` / `#fbe8f0` | Dev fincanın içinde göl, tabak ada, şeker küpü kayalar. |
| 18 · 43 | Ateşböceği Vadisi | ✨ | `#8fbf6a` / `#eef8e4` | Alacakaranlık vadi, süzülen ışık noktaları (`yumusakDaire`). |
| 19 · 44 | Kâğıt Gemi Limanı | ⛵ | `#7aa7d9` / `#e9f2fc` | Mürekkep mavisi su üstünde katlanmış kâğıt gemiler. |
| 20 · 45 | Mırıltı Mağarası | 🎵 | `#8f7ab8` / `#efe9f8` | Sıcak bir mağara, nota biçimli kristaller, iç içe mırıltı halkaları. |
| 21 · 46 | Gökkuşağı Köprüsü | 🌈 | `#e3a06f` / `#fdf0e6` | Altı şeritli kemer köprü; şeritlerin her birinin kendi deseni vardır. |
| 22 · 47 | Yıldız Tozu Çölü | 🏜️ | `#d7b46a` / `#fbf3df` | Parıltılı kumullar, uyuyan bir bulut. |
| 23 · 48 | Balon Adaları | 🎈 | `#e08aa0` / `#fde9ee` | Balonlarla havaya kalkmış adalar, altta deniz. |
| 24 · 49 | Kuzey Işıkları | 🌌 | `#5fbfa8` / `#e1f6f1` | Gece göğünde aurora kurdeleleri, karlı tepeler. |
| 25 · 50 | Ay Şatosu | 🏰 | `#b9a7e8` / `#f1ecfd` | Hilalin üstünde şato, bayraklar, bulut merdiven. **25 ve 50 büyük bölge sonudur.** |

İlk on tema on rüya mekaniğine bağlıdır. Çocuk her mekaniğin "yerini" bir kez gezer. Sonraki 15 tema serbest rüya yerleridir.

### 1.2.3 Görsel kimlik ve sahne çizimi (`bolgeler[i].sahne(c, w, h, t)`)
Tek bir parametreli işlev bütün sahneleri çizer: `bolgeSahne(c, w, h, t, tema, gece)`. Katmanlar şöyledir:
1. **Gök:** `zemin`'den biraz koyuya dikey degrade. `gece` ise `#1f2155 → #5b4b96` aralığında koyu gök, 30 yıldız (tohumlu konum) ve hilal (`paylasimKarti`'ndaki ay çizimi).
2. **Suluboya lekeler:** `lekeUret(rastgele(metinTohum("bolge:" + i)), [renk, zemin], 4, alan)` ve `suluboyaArka`.
3. **Uzak tepeler:** iki katman sinüs çizgisi (`hava.js`'teki tepe çizimi gibi), `renk`'in %35 ve %55 karışımı.
4. **İmza.**
   - İlk 10 temada imza, rüyanın kendi küçük resmidir: `RUYALAR[tur].kucuk(c)`. Sahnenin sağ üçte birine 1,3 ölçekle, `kucukCerceve` olmadan, doğrudan çizilir.
   - Öteki 15 tema basit şekillerle çizilir: `bulutYol`, `yildizYol`, `yuvarlakYol`, daire ve yaylar. Örneğin kar küresi için daire, taban ve 12 tane; fincan için iki elips ve kulp.
5. **Kedi işareti:** sol alt köşede, oyuncunun tüy renginde küçük uyuyan kedi (`kediCiz(..., .35, "uyku")`). Kilitli bölgede çizilmez.
6. **Kâğıt dokusu:** `kagitUstu(c, .5)`.

**Hareket.**
- `t` ile yalnız iki şey kıpırdar: bulutlar ±4 px kayar, ışık noktaları yanıp söner.
- Azaltılmış harekette `t = 0` gelir (çekirdek böyle verir) ve sahne durağan çizilir.
- Çizim 340×120 px'te 4 ms'yi geçmemeli. Gerekirse durağan katmanlar bir kez çizilip önbelleklenir.

### 1.2.4 Harita çizim fikri
- Haritayı çekirdek çizer: bölge kartları, düğümler, sandık şeridi. Uykucu yalnız sahne, renk, zemin ve ad verir.
- Uykucu'ya özgü istek (Ek A-10): bir bölgenin 20 düğümü **4 satır × 5** dizilsin. Her satır bir rüya günüdür; satırın başında o günün tarihi küçük yazılır (oyuncu oynadıysa). Böylece çocuk "bir sıra = bir gün" diye okur.
- Çekirdek bunu yapana kadar varsayılan düzen kullanılır.
- Şimdiki düğümde çekirdeğin "Buradasın" işareti durur. Düğüm halkası bölge `renk`'iyle çizilir; durum, rengin yanında ★ ve 🔒 ile de gösterilir (çekirdek kuralı).

### 1.2.5 Bölge sonu sahnesi ve ödülü
**Ne zaman:** bir bölgenin 20. bölümü (`n % 20 === 0`) ilk kez bitince.

**Akış:**
1. Sonuç kartında birincil düğme `🎉 Bölgeyi tamamla` olur.
2. Düğmeye basılınca tuvalde **2,5 saniyelik** tam ekran bir sahne oynar: `bolgeSonuCiz(c, t, tema)`. Kart kapanır, bekletme sürer.
3. Sahne bitince `Cekicilik.bekle(false)` çağrılır. Çekirdeğin "Bölge tamamlandı!" kutlaması (maskot `kutla`), ödülü ve rastgele albüm parçası sırayla gelir.
4. Ardından oyun o bölgenin kartpostalını verir: `albumVer("kp-" + (tema + 1))` (eksikse).

**Sahneler.** Hepsi aynı kalıpta: bölge sahnesi tam ekran, kedi ön planda, kısa bir olay, yıldız yağmuru.

| Tema | 2,5 sn'lik sahne |
|---|---|
| Minder Ovası | Kedi en büyük minderin tepesine zıplar, minderler "puf" diye toz bulutu çıkarır, bayrak dikilir. |
| Yün Ormanı | Ağaçlardaki düğümler çözülür, yumaklar düşer, kedi birini patiler. |
| Süt Denizi | Kutular sala dizilir, sal kediyi karşı kıyıya taşır. |
| Yastık Dağları | Son yastık kuleye oturur, kedi tepeye konar. Yanında "7 → 15 → 31" yazılı küçük bir tabela (2ⁿ−1). |
| Fare Köyü | Fareler tek tek zıplayarak evlerine girer, son kalan fare kediye el sallar. |
| Ters Gökyüzü | Yerçekimi döner, kedi havada takla atar, yıldızlar yukarı yağar. |
| Gölge Tiyatrosu | Perde iner; gölge kedi, fare ve balık selam verir. |
| Akvaryum Koyu | Balık havada takla atıp kedinin kasesine düşer, kalp biçimli kabarcık çıkar. |
| Mobilya Çarşısı | Kapı açılır, sepet kayarak çıkar, kapıdan güneş ışığı girer. |
| Şifreli Kule | Dört pencere sırayla yanar (dolu patiler), kapı açılır, Bulut çıkıp alkışlar. |
| Bulut Pazarı | Bulut satıcısı kediye yıldız biçimli bir balon verir. |
| Ay Bahçesi | Ay çiçekleri sırayla açılır, dolunay doğar. |
| Kurabiye Kasabası | Fırından çıkan kurabiyeye kedi pati izi bırakır. |
| Kar Küresi | Küre sallanır, kar yükselip yavaşça yağar. |
| Saat Kulesi | Akrep ve yelkovan 12'de buluşur, kapakçıktan minik bir ay çıkar. |
| Masal Kitaplığı | Kitap açılır, sayfalardan kâğıt kuşlar uçar. |
| Çay Fincanı Gölü | Kaşık dalga yapar, kedi fincan kayığında süzülür. |
| Ateşböceği Vadisi | Ateşböcekleri toplanıp bir yıldız şekli çizer. |
| Kâğıt Gemi Limanı | Yelkeninde 🐾 olan kâğıt gemi yola çıkar. |
| Mırıltı Mağarası | Kristaller mırıltıyla çınlar (pentatonik arpej), mağara aydınlanır. |
| Gökkuşağı Köprüsü | Kedi köprüden kayar, ucunda bir yün sepeti bulur. |
| Yıldız Tozu Çölü | Yıldız tozu gökte bir takımyıldız çizer (Büyükayı'nın "kepçesi"). |
| Balon Adaları | Bir balon konfetiyle patlar, ada yavaşça denize iner. |
| Kuzey Işıkları | Aurora dalgalanıp kedinin siluetini çizer. |
| Ay Şatosu (büyük) | Kedi bulut merdivenden çıkar, şato kapısında tacını alır, 4 saniyelik yıldız yağmuru. |

**Sahne kuralları.**
- **Azaltılmış hareket:** sahne tek bir durağan kare olarak 1,2 saniye gösterilir, sonra kutlama gelir.
- Sesi `sesKazan` ve bölgeye özgü üç notalık bir motiftir (§ 4.5).
- Dokununca sahne atlanır.

**Ödüller (`bolgeler[i].odul`).**

| Bölge | Ödül |
|---|---|
| Her bölge | 🐾 +1 |
| Her 5. bölge (5, 10, 15 …) | 🐾 +3 |
| Bölge 25 | Süs **🌸 Çiçek tacı**; zaten açıksa 🐾 +3 |
| Bölge 50 | Süs **👑 Yıldız tacı**; zaten açıksa 🐾 +3 |

Bunlara ek olarak her bölge sonunda çekirdeğin rastgele bir albüm parçası ve oyunun kartpostalı gelir. 25 ve 50 için ödül işlev olarak verilir: `i => susAcik(id) ? {tur:"can", miktar:3} : {sus:id}`. `susAcik`, `Cekicilik.durum().sus.acik` dizisinden okunur.

**Bölge girişi.** Yeni bir bölgenin ilk rüyası açılırken bildirim gösterilir: `Cekicilik.bildir({ simge, baslik: "Yeni bölge!", metin: ad })`.

### 1.2.6 `ilerleme()` ve haritadan oynama

`ilerleme()` tarifi:
```
yildizlar = {}; sira = 0
gunler = biten günler ve bugün, tarihe göre sıralı (kayit.gunler)
her g için:
    taban = g.n ? g.n[0] − 1 : sira × 5        // eski planlarda n yok: biten gün sırası
    her i için: g.r[i].y > 0 ise yildizlar[g.n ? g.n[i] : taban + i + 1] = g.r[i].y
    g.b ise sira++
seviye = (bugün bitmedi) ? (gun.n ? gun.n[siradakiRuya()] : sira × 5 + siradakiRuya() + 1) : sira × 5 + 1
toplamYildiz = yildizDefteri()                  // K-7, § 1.3.4
```
Sonuç bellekte tutulur. Yalnız `kaydet()` çağrılınca ya da gün değişince yeniden hesaplanır.

**Haritadan bölüm açma** (`bolumAc(no, {tekrar, misafir, kaynak:"harita"})`):
- `no === seviye` → bugünün sıradaki rüyası açılır (normal kip).
- `no < seviye` →
  - bölüm bugünün planındaysa: bugünün rüyası, tekrar.
  - değilse: o günün planından **anı rüyası** (K-8). Tohum, planın tarihine göre seçilir (eski kural ya da § 2.4 kuralı). Kart üstünde `🕰️ Anı rüyası · 7 Aralık` yazar. Sonuç kartında yıldızlar gösterilir ve "Defterdeki yıldızlar değişmez." notu düşülür.
- `no > seviye` → çekirdek kilitli gösterir. Bağlantıyla gelirse misafir kipi uygulanır (§ 2.4).

## 1.3 Yıldız sandığı

### 1.3.1 Ekonomi
- **Gelir.** Günde en çok 15 ★. Ortalama çocuk ≈ 12 ★ toplar. 200 günde ≈ 2400 ★ eder.
- **Harcama.** Süsler (§ 2.5) toplam 1850 ★ tutar. Hepsini almak ≈ 150 gün sürer. İlk süs (30 ★) 3. günde alınabilir.
- **Sandık.** Ödül 🐾 can'dır, tavanı 9'dur. Çekirdek her sandıkta bir albüm parçası da verir.

### 1.3.2 Eşikler
`esikler: [10, 25, 45, 70, 100, 135, 175, 220, 270, 330]`. Çekirdek sonrasını son aralıkla sürdürür: +60 (390, 450, 510 …).

| Sandık | Eşik ★ | 12 ★/gün ile yaklaşık gün |
|---|---|---|
| 1 | 10 | 1. gün (ilk gün kancası) |
| 2 | 25 | 2 |
| 3 | 45 | 4 |
| 4 | 70 | 6 |
| 5 | 100 | 9 |
| 6 | 135 | 12 |
| 7 | 175 | 15 |
| 8 | 220 | 19 |
| 9 | 270 | 23 |
| 10 | 330 | 28 |
| 11 ve sonrası | +60 | yaklaşık her 5 günde bir |

200 günde ≈ 45 sandık açılır.

### 1.3.3 Ödüller (`sandik.odul: i => …`)

| Sandık | Ödül |
|---|---|
| `i % 5 === 4` (5., 10., 15. …) | 🐾 +2 |
| Öteki sandıklar | 🐾 +1 |
| Her sandık (çekirdek, `sandikAlbum: true`) | eksik bir albüm parçası |

**Can doluysa** (`canEkle` eksik eklerse):
- Eklenemeyen her can 2 ⭐'a çevrilir: `olay("yildiz", {miktar: 2 × eksik})`.
- `Cekicilik.bildir({ simge: "⭐", baslik: "Canların dolu!", metin: "Yerine +{n} ⭐ kazandın" })`.
- Çekirdeğin kendi "+1 🐾" satırı yine görünür. Bunu düzeltmek için öneri Ek A-9'da.

### 1.3.4 Eski oyuncular ve yıldız defteri (K-7)
- **İlk `kur`'da** `Cekicilik.durum().sayac.yildizTaban` tanımsızsa: `olay("yildizTaban", {miktar: Σ biten günlerin yıldızı + bugünün yıldızı})` (0 da olabilir). Bu tek seferlik bir çekirdek-anahtarı yazımıdır; `uykucu-v1`'e dokunmaz.
- **Sonrası.** Her yıldız artışında `olay("yildiz", {miktar})` çağrılır. `toplamYildiz = sayac.yildizTaban + sayac.yildiz`, bellekte tutulur.
- **Sandık ofseti.** Eski oyuncu kurulumda yüzlerce yıldızla gelir; ona 19 sandığı birden açtırmamak gerekir. Sandık sayımı tabandan başlar: ilk sandık `taban + 10`'da açılır.
  - Çekirdek bunu desteklemiyor (Ek A-6). Geçici çözüm: `kur`'dan hemen sonra `S.sandik.esikler` dizisi yerinde `taban` kadar kaydırılır. Çekirdek `sandik` nesnesini paylaşıyor (sığ kopya).
  - Eski oyuncu biriktirdiği yıldızları süslere harcayabilir. Bu bir "hoş geldin" armağanıdır ve bilerek açık bırakıldı.

### 1.3.5 Sandık görünümü
- **Çekirdek penceresi** `--ck-sandik: #b9825a` (odadaki mobilyalarla aynı sıcak tahta) ve `--ck-sandik-metal: #f6c76b` (oyunun altını) ile temalanır.
- **Odadaki oyuncak sandık** (`odaCiz` içinde `sandikCiz(c, 346, 556, durum)`), 56×40 birim:
  - Gövde `yuvarlakYol`, kapak bombeli yay, köşelerde altın üçgenler, ön yüzde 🐾 kabartması.
  - Hazırken kapak 3 saniyede bir 6° açılıp kapanır, aralıktan ışık sızar (`yumusakDaire`, `255,214,110`).
  - Azaltılmış harekette kapak hafif aralık ve durağan durur; yanında `!` balonu bulunur.

## 1.4 Albüm

### 1.4.1 Genel
- Çekirdeğin albümü **çıkartma koleksiyonu**dur: 6 set, 63 öğe. Eksik öğeler gölge görünür (çekirdeğin `--ck-golge-filtre`'si). Bütün öğeler `ciz(c, w, h, oge, acik)` ile **tuvalde çizilir**. `emoji` yalnız yedektir.
- Gün sayfaları **Rüya Defteri**'nde kalır (K-5). İkisi arasında karşılıklı giriş var (§ 1.1.7).

### 1.4.2 Setler, öğeler, kazanım ve çizim

**Set 1 — Rüya Pulları 📮** (10 öğe; set ödülü: 👓 Yuvarlak gözlük)

| Öğeler | Nasıl kazanılır | Çizim |
|---|---|---|
| `pul-yun`, `pul-yercekimi`, `pul-golge`, `pul-kutular`, `pul-kanepe`, `pul-balik`, `pul-yastik`, `pul-tektas`, `pul-mobilya`, `pul-sifre`. Ad: `"{ad} pulu"`, `{ad}` = `t("r.<tur>.ad")`. | O mekanikte **ilk kez 3★** (normal ya da günlük kip) → `albumVer`. | Krem pul kâğıdı (`yuvarlakYol`). Kenarları tırtıklı: kenar boyunca 12 küçük daire `destination-out` ile oyulur. İçinde `kucukCerceve(c, w/2, h*.44, w*.32, tn.kucukRenk[0], tn.kucukRenk[1], k => tn.kucuk(k))`. Altta üç minik `yildizYol`. |

**Set 2 — Rüya Yerleri 🗺️** (25 öğe; set ödülü: ✨ Yıldız tavan)

| Öğeler | Nasıl kazanılır | Çizim |
|---|---|---|
| `kp-1` … `kp-25`. Ad = bölge adı. | Bölge sonunda o bölgenin kartpostalı (eksikse, II. devrede de) + çekirdeğin rastgele parçaları. | Kartpostal: yuvarlak köşeli krem zemin, üstte `bolgeSahne(c, …, tema, false, t=0)` kırpılmış. Sağ üst köşede pati damgalı küçük bir pul, altta iki ince "adres" çizgisi. |

**Set 3 — Kedi Pozları 🐈** (8 öğe; set ödülü: ☁️ Bulut minder)

Çizimin hepsinde ortak kural: oyuncunun tüy renginde (`kediRenk()`), **süssüz** (albüm sabit kalsın), yumuşak bir dairenin üstünde `kediCiz` ile çizilir.

| Öğe | Nasıl kazanılır | Çizim |
|---|---|---|
| `poz-uyku` (Uykucu) | İlk rüya biter | `kediCiz(c, w/2, h*.78, s, "uyku", {goz:false})` |
| `poz-ger` (Gerinen) | İlk uyanış (gün biter) | `"ger", {ger: 1}` |
| `poz-otur` (Uslu) | Uyanık kediyi ilk sevme | `"otur", {goz: true}` |
| `poz-yuru` (Gezgin) | Ters dünya ilk kez biter | `"yuru"` |
| `poz-ters` (Tavandaki) | Ters dünyada 3★ | `"yuru", {ters: true}` |
| `poz-zipla` (Zıpzıp) | Kanepe dağı ilk kez biter | `"zipla"` |
| `poz-golge` (Gölge kedi) | Gölge oyunu ilk kez biter | `"otur", {siluet: "#3b3366"}` |
| `poz-sepet` (Sepetteki) | Mobilya ilk kez biter | Basit hasır sepet (`yuvarlakYol` ve çapraz çizgiler) + `"uyku"` |

**Set 4 — Rüya Dostları 🐭** (8 öğe; set ödülü: 🐠 Akvaryum)

| Öğe | Nasıl kazanılır | Çizim |
|---|---|---|
| `dost-fare` (Oyuncak fare) | Tek taş ilk kez biter | `fareCiz(c, w/2, h*.6, 2, 0)` |
| `dost-utangac` (Utangaç fare) | Gölge oyununda 3★ | `fareCiz(..., kac .45)` ve delik elipsi |
| `dost-turuncu` (Turuncu balık) | Akvaryum ilk kez biter | `balikCiz(c, w/2, h/2, 2.2, 1, 0)` |
| `dost-mavi` (Mavi balık) | Akvaryumda 3★ | `balikCiz(..., "#7fb2e8", "#bcd8f6")` |
| `dost-bulut` (Şifreci Bulut) | Yumak şifresi ilk kez biter | `kediCiz(..., "otur", {renk: KEDI_RENKLER[3]})` ve yanında minik yumak |
| `dost-yumak` (Yün yumağı) | Yün yumağı ilk kez biter | Daire, üç yay iplik, sarkan uç |
| `dost-ay` (Kâğıt ay) | İlk Ay Rüyası çözülür | § 4.1.6'daki uykulu ay yüzü |
| `dost-ates` (Ateşböceği) | Bölge 18 (Ateşböceği Vadisi) biter | Küçük gövde, iki kanat, `yumusakDaire` ışıltı |

**Set 5 — Penceremden 🪟** (5 öğe; set ödülü: 🧣 Atkı)

| Öğeler | Nasıl kazanılır | Çizim |
|---|---|---|
| `pen-acik`, `pen-bulut`, `pen-yagmur`, `pen-sis`, `pen-kar` | Oda o hava durumuyla en az 2 sn göründüğünde (`HAVA.tur`) bir kez `albumVer`. Kar yalnız kış aylarında yağar: bu set mevsimlik bir keşiftir. | `pencereCiz(c, x, y, w, h, 0, { tur, saat: 12 })`. `hava.js`'e isteğe bağlı **zorla** parametresi eklenir (Aşama 1'de küçük bir değişiklik): `tur` ve `saat` verilirse `HAVA` ve gerçek saat yerine onlar kullanılır. |

**Set 6 — Haftanın Günleri 📅** (7 öğe; set ödülü: 🌙 Ay lambası)

| Öğeler | Nasıl kazanılır | Çizim |
|---|---|---|
| `hg-1` … `hg-7` (Pazartesi … Pazar). Ad: `toLocaleDateString(DIL_YEREL[DIL], {weekday: "long"})`; çeviri gerekmez. | O hafta gününde bir günün 5 rüyasını bitirmek. Mevcut defter koleksiyonunun albüme köprüsüdür. | Takvim yaprağı: krem kâğıt, üstte günün kendi renginde bir şerit. Şeridin içinde kısa gün adı, ortada o güne özgü ay evresi simgesi (Pzt hilal … Paz dolunay), altta 5 küçük balon noktası. |

### 1.4.3 Kazanım dengesi ve sınırlar
- **Rastgele kaynaklar:** sandık (≈ 45 / 200 gün) ve bölge sonu (50). Üstüne oyunun özel kazanımları gelir. Tam albüm ≈ 90–110. günde dolar; geri kalan yolculukta rozet, süs ve seri sürer.
- **Bilinen sınır.** Çekirdeğin rastgele havuzu bütün eksik öğelerden seçer. Bu yüzden "Pazartesi yaprağı" Pazartesi oynanmadan da şans eseri gelebilir. Kabul edildi: yalnız erken gelir, haksızlık değildir. Kalıcı çözüm için `rastgele: false` önerisi Ek A-1'de.
- **Set ödülü işlevdir:** `() => susAcik(id) ? {tur:"can", miktar:2} : {sus:id}`. Süs daha önce satın alındıysa ödül boşa gitmez.
- **Geriye dönük kazanım** (eski oyuncu, ilk `kur`):
  - Geçmiş günlerden hak edilen pul, poz, dost ve hafta günü öğeleri hesaplanır.
  - Bildirim seli olmasın diye her oda ziyaretinde en çok 3 öğe verilir.
  - Çekirdek "sessiz ver" seçeneğini sunarsa hepsi tek bir "Geçmiş rüyalarından 9 parça geldi!" bildirimiyle verilir (Ek A-1).

### 1.4.4 Set ödülleri özeti

| Set | Öğe | Ödül |
|---|---|---|
| Rüya Pulları | 10 | 👓 Yuvarlak gözlük |
| Rüya Yerleri | 25 | ✨ Yıldız tavan |
| Kedi Pozları | 8 | ☁️ Bulut minder |
| Rüya Dostları | 8 | 🐠 Akvaryum |
| Penceremden | 5 | 🧣 Atkı |
| Haftanın Günleri | 7 | 🌙 Ay lambası |
| **Toplam** | **63** | |

## 1.5 Rozetler (25)

Çekirdeğin varsayılan rozetleri kapalıdır (`varsayilanRozetler: false`). Sayaç adları: çekirdeğin hazır sayaçları (`bolum`, `seviye`, `bolge`, `ucYildiz`, `ipucusuz`, `seri` (en uzun seri), `gunluk`, `kart`, `misafir`) ve § 0.5'teki Uykucu sayaçları.

| # | Simge | Ad | Koşul (çocuğa görünen metin) | Tür | Tanım |
|---|---|---|---|---|---|
| 1 | 🌱 | İlk Rüya | İlk rüyanı bitir. | İlerleme | `bolum` ≥ 1 |
| 2 | ☀️ | Günaydın! | Bir günün beş rüyasını bitir. | İlerleme | `gunTamam` ≥ 1 |
| 3 | 📓 | On Sayfa | Rüya Defteri'ne 10 sayfa ekle. | İlerleme | `gunTamam` ≥ 10 |
| 4 | 🌠 | Yüz Rüya | 100. bölüme ulaş. | İlerleme | `seviye` ≥ 100 |
| 5 | 🗺️ | Rüya Gezgini | 5 bölgeyi bitir. | İlerleme | `bolge` ≥ 5 |
| 6 | 🏰 | Ay Şatosu | 1000. bölümü bitir. | İlerleme | `seviye` ≥ 1000 |
| 7 | ✨ | Kusursuz Gün | Bir günün beş rüyasını hiç dağılmadan bitir. | Ustalık | `kusursuzGun` ≥ 1 |
| 8 | ⭐ | Yıldız Avcısı | 30 rüyada üç yıldız al. | Ustalık | `ucYildiz` ≥ 30 |
| 9 | 🛏️ | Kule Ustası | Yastık kulesini 5 kez en az hamlede bitir. | Ustalık | `enAz_yastik` ≥ 5 |
| 10 | 🔍 | Şifre Dedektifi | Yumak şifresini 5 ya da daha az denemede çöz. | Ustalık | `sifre5` ≥ 1 |
| 11 | 🐭 | Tek Fare | Tek taşı 5 kez en az hamlede bitir. | Ustalık | `enAz_tektas` ≥ 5 |
| 12 | 🧺 | Yol Açıcı | Mobilyayı 5 kez en az hamlede bitir. | Ustalık | `enAz_mobilya` ≥ 5 |
| 13 | 🧠 | Kendi Başıma | 20 rüyayı ipucusuz bitir. | İpucusuz | `ipucusuz` ≥ 20 |
| 14 | 💎 | Parlak Fikir | 100 rüyayı ipucusuz bitir. | İpucusuz | `ipucusuz` ≥ 100 |
| 15 | 🔥 | Üç Gece | Ay Rüyasını 3 gün üst üste çöz. | Seri | `seri` ≥ 3 |
| 16 | 🌛 | Bir Hafta | 7 günlük seri yap. | Seri | `seri` ≥ 7 |
| 17 | 🌕 | Dolunay | 30 günlük seri yap. | Seri | `seri` ≥ 30 |
| 18 | 🌙 | Ay Rüyası | İlk Ay Rüyanı çöz. | Günlük | `gunluk` ≥ 1 |
| 19 | 📅 | Ay Takvimi | 20 Ay Rüyası çöz. | Günlük | `gunluk` ≥ 20 |
| 20 | 🦉 | Cumartesi Baykuşu | Bir Cumartesi Ay Rüyasını üç yıldızla çöz. | Günlük | `cmt3` ≥ 1 |
| 21 | 💡 | Meraklı Kedi | 5 bilgi kartı aç. | Eğitim | `kart` ≥ 5 |
| 22 | 🎓 | Bilge Kedi | 13 bilgi kartının hepsini aç. | Eğitim | `kart` ≥ 13 |
| 23 | 🧩 | Mantık Yıldızı | Mantık becerinde 300 puana ulaş. | Beceri | `kosul: d => (d.beceri.mantik \|\| 0) >= 300`, `ilerleme: d => [d.beceri.mantik \|\| 0, 300]` |
| 24 | 💗 | Sevgi Dolu | Kedini 30 kez sev. | Keşif | `sev` ≥ 30 |
| 25 | 🤝 | Rüya Postacısı | Bir arkadaşının gönderdiği rüyayı oyna. | Keşif | `misafir` ≥ 1 |

**Notlar.**
- Rozet 4 ve 6 çekirdeğin `seviye` sayacına bağlıdır (`seviye − 1`, yani biten bölüm). Eski oyuncunun geçmişi de sayılır.
- Seri rozetleri en uzun seriyle verilir (çekirdek kuralı). Seri bozulsa da rozet gitmez.
- Rozet simgeleri, bildirimlerde ve rozet sayfasında çekirdeğin emojileriyle gösterilir. Uykucu'da ayrıca çizim gerekmez.

## 1.6 Aşama 1 kayıt notları
- Yazımların hepsi `uykucu-cekim-v1`'e gider: `olay`, `albumVer`, sandık açma.
- Aşama 1'de `uykucu-v1`'e **yeni hiçbir şey yazılmaz.**
- Aşama 1'deki tek kod değişikliği dışarıdan görünmeyen bir eklemedir: `hava.js` → `pencereCiz`'e isteğe bağlı parametre. Davranış değişmez; parametre verilmezse bugünkü gibi çizer.

---

# AŞAMA 2 — Günlük, seri, paylaşım, bağlantı, süsler, mevsim

## 2.1 Günün bulmacası: Ay Rüyası

### 2.1.1 Nasıl üretilir (`gunlukBaslat(b)`)
- **Tohum:** çekirdeğin `b.tohum`'u (`"uykucu|gunluk|YYYY-AA-GG"`'den). Her cihazda aynıdır. Seviye numarası **kullanılmaz** (K-1).
- **Mekanik** tarihten seçilir, yalnız hamle sayılabilen rüyalardan. Böylece sonuç karşılaştırılabilir olur:
  - `AY_SIRA = ["yastik", "yun", "kutular", "tektas", "mobilya", "sifre"]`
  - `tur = AY_SIRA[gunNo % 6]`, `gunNo = Math.floor(Date.UTC(y, a − 1, g) / 86400000)`
  - 6 ile 7 aralarında asal olduğundan her hafta günü zamanla her mekaniği görür. Örnek: 9 Aralık 2026 → `gunNo 20796 % 6 = 0` → **Yastık kulesi**.
- **Zorluk** haftanın gününden gelir. Gazete kuralı uygulanır: Pazartesi kolay, Cumartesi en zor. Çekirdeğin `b.z`'si kullanılmaz; yalnız `b.haftaGunu` okunur:

| Gün | Pzt | Sal | Çar | Per | Cum | Cmt | Paz |
|---|---|---|---|---|---|---|---|
| z | .15 | .25 | .35 | .45 | .55 | .70 | .40 |
| Çekirdeğin zorluk noktası | ●○○○○ | ●●○○○ | ●●●○○ | ●●●○○ | ●●●●○ | ●●●●● | ●●●○○ |

  Örnek: Yastık kulesi z .35'te 4 yastık, en az 15 hamle; z .15'te 3 yastık, 7 hamle.
- **Açılış:** `ruyaAc(−1, { tur, tohum: b.tohum, z, gunluk: b.anahtar })`. Bugünkü `ozel` yolu kullanılır, kayda yazmaz. Giriş kartı da gösterilir (bugün `ozel` yolu kartı atlıyor; günlükte atlanmaz).

### 2.1.2 Oynanış kuralları
- **Açılma koşulu.** Ay Rüyası, oyuncu hayatında **ilk rüyasını** bitirdikten sonra görünür. Yeni gelen çocuğun ilk dakikası sade kalır.
- **İlk çıkış.** Kâğıt ay ilk kez belirdiğinde ışıltıyla iner ve bir kez ipucu gösterilir: "Yeni: Ay Rüyası! Bugün herkes aynı rüyayı görüyor 🌙".
- **İstenen an oynanır.** Beş kişisel rüyayı beklemek gerekmez. Birincil düğme ancak gün bitince Ay Rüyasına döner (§ 1.1.3).
- **Can ve ipucu** bugünkü gibi çalışır. İpucu üçüncü yıldızı götürür.
- **Birden çok deneme** yapılabilir. Çekirdek en iyi sonucu ve deneme sayısını tutar; seri ilk çözümle sayılır.
- **Geçmiş günlerin Ay Rüyası** çekirdeğin günlük ekranından oynanabilir. Seriye sayılmaz (çekirdek).

### 2.1.3 Sonuç kartı (Ay Rüyası)
```
┌───────────────────────────────────┐
│ 🌙 Ay Rüyası · Çarşamba, 9 Aralık  │
│ [kedi 72px, kutla]  Ay Rüyası tamam!│
│      ★        ★        ★           │
│ 👣 15 hamle (en az 15) · 💡 0 · ⏱ 1:42 │ 13 px; şifrede "🔍 5 deneme"
│ 🔥 Seri: 4 gün                     │
│ ┌───────────────────────────────┐ │
│ │        📤 Sonucu paylaş        │ │ birincil → Cekicilik.gunlukPaylas()
│ └───────────────────────────────┘ │
│           [ Odaya dön ]            │
└───────────────────────────────────┘
```

### 2.1.4 Paylaşım metni
**Hedef biçim:** emoji ağırlıklıdır ve renk tek başına bilgi taşımaz (✅ / ▫️ biçimce ayrışır). Örnek:
```
🌙 Uykucu · Ay Rüyası
Çarşamba, 9 Aralık 2026 · ●●●○○
🛏️ Yastık kulesi: ⭐⭐⭐
👣 15/15 · 💡 0 · ⏱ 1:42
🔥 4 gün · en uzun 9
✅✅▫️✅✅✅✅
https://…/uykucu/?gun=2026-12-09
```
- **Satır 3:** mekaniğin simgesi ve adı (`RUYALAR[tur].ikon`, `t("r.<tur>.ad")`).
- **Satır 4:** `hamle/enAz`. Şifrede `🔍 deneme`.
- **Son satır:** son 7 gün. ✅ çözüldü, ▫️ çözülmedi.
- **Yedek kural.** Çekirdeğin `paylasimMetni` biçimi bugün sabit: ad, tarih ve noktalar, ⭐ 💡 👣 ⏱, 🔥, 🟩/⬜ takvim. Çekirdek satır özelleştirmeyi sunana kadar (Ek A-4) çekirdeğin biçimi kullanılır. Ad, simge ve 👣 Uykucu'dan doğru gelir.
- **Gizlilik.** Paylaşımda kedinin adı ve çocuğun adı **yoktur**.

## 2.2 Seri kuralları
1. Bir gün, o gün Ay Rüyası en az 1★ ile çözülürse seriye eklenir. Gece 00.00–00.59 arasında çözülen bir önceki güne sayılır (çekirdek kuralı).
2. Üst üste günler seriyi büyütür. Kaçırılan bir gün seriyi 0'a indirir (çekirdek kuralı). **Önerilen okul kuralı:** Cumartesi ve Pazar oynanmazsa seri bozulmaz, oynanırsa sayılır. Öğretmen ekranında bir anahtarla açılıp kapanır (Ek A-7). Çekirdek sunana kadar varsayılan kural geçerlidir.
3. **En uzun seri** asla kaybolmaz. Seri rozetleri de en uzun seriye göre verilir.
4. Geçmiş günün bulmacası bozulan seriyi onarmaz.
5. **Dil suçlamaz.** Seri bitince "Serin bozuldu" denmez; "Yeni bir seri başlıyor 🌱" denir. 3, 7, 14 ve 30. günlerde küçük kutlama (çekirdek bildirimi) ve rozet gelir.
6. **Görünür olduğu yerler:** kâğıt ayın altındaki `🔥4` etiketi, çekirdeğin günlük ekranı, giriş ekranındaki durum hapı.
7. **Karışıklık önlemi:** `kayit.seri` (dağılmadan üst üste rüya, can ödülü) arayüzde **"seri" diye adlandırılmaz.** Bugünkü can metinleri de bu kelimeyi kullanmıyor; öyle kalmalı.

## 2.3 Günün sayfası paylaşımı (mevcut PNG kart)
- `paylasimKarti` kalır; çok güzel.
- **Kartın altına bir satır eklenir:** varsa `🔥 {n}`.
- **Metin** yeni biçimi alır. Kedinin adı yalnız kartın resminde kalır:
```
🌙 Uykucu · 9 Aralık 2026
🐭⭐⭐⭐ 🙃⭐⭐⭐ 📦⭐⭐☆
🛏️⭐⭐⭐ 🧺⭐⭐⭐
★ 14/15 · ✨ Kusursuz gün
```
- **Yedek akış düzeltmesi (zorunlu):**
  - `navigator.share({files})` yoksa: resim yalnız kullanıcı "💾 Resmi kaydet" düğmesine basınca indirilir, metin `Cekicilik.paylas(metin)` ile panoya kopyalanır.
  - `window.open("https://wa.me/…")` **kaldırılır**, çünkü dış bağlantı yasak.
  - Otomatik indirme de kaldırılır (okul tabletlerinde istenmeyen dosya oluşturuyor).

## 2.4 Arkadaşa bölüm gönderme (`?bolum=342`)

### 2.4.1 Neden bölüm tanımı değişmeli
- Bugün `n` numaralı rüyanın mekaniği ve yerleşimi **tarihten** türüyor: `metinTohum("uykucu:" + tarih)` ve `metinTohum(tarih + ":" + i)`.
- Arkadaşın cihazında aynı `n` başka bir rüya olur. "Aynı bölümü açar" sözü ancak bölüm `n`'den türeyince tutar (K-3).

### 2.4.2 Yeni kural (geçiş tarihinden sonraki günler)
- **Sabit:** `TOHUM_GECIS = "<Aşama 2'nin yayın günü, ör. 2027-01-11>"`. Gün planına yeni alan **yazılmaz**; hangi kuralın geçerli olduğu yalnız günün tarihinden anlaşılır.
- **`blokPlani(d)`.** `d` rüya günü sırasıdır (`d = oynanan`, yani `n0 = d × 5 + 1`).
  - Bugünkü `gunPlani` algoritmasının aynısıdır; yalnız tohum farklıdır: `rastgele(metinTohum("uykucu:blok:" + d))`.
  - Mekanik seçimi, en az 2 mantık rüyası kuralı ve karıştırma aynı kalır.
  - Zorluk `ruyaZorlugu(n, i, false, r)` ile hesaplanır (hafta sonu eki yok).
- **Rüya yerleşimi:** `tohum = metinTohum("uykucu:bolum:" + n)`.
- **`gunPlani(a)`:**
  - `a ≥ TOHUM_GECIS` ise `blokPlani(oynanan)` döner. Biçim bugünküyle aynıdır: `t, z, n, k, r, b, o`.
  - Değilse bugünkü kural uygulanır. Kayıtlı planlar hiç değişmez.
- **`ruyaAc`:** `gunAnahtar ≥ TOHUM_GECIS` ise `n` tohumu, değilse tarih tohumu kullanılır.
- **`kanonik(N)`:** `d = ⌊(N−1)/5⌋`, `i = (N−1) % 5` → `{ tur: blokPlani(d).t[i], tohum: metinTohum("uykucu:bolum:" + N), z: blokPlani(d).z[i] }`.
- **Testler.** `ruyaZorlugu` değişmediği için `test/testler.js § 4` kalibrasyonu geçerli kalır. Tablodaki "parantezde hafta sonu" sütunu yeni planlar için bilgi olarak kalır. Yeni testler eklenir:
  - `kanonik(N)` ile `blokPlani(⌊(N−1)/5⌋)` aynı rüyayı verir.
  - Geçiş öncesi planlar bayt bayt aynı kalır.
  - `kanonik(1…1000)` 500 ms altında üretilir.
- **Bilinen sınır.** Geçişten önce oynanmış bir bölümün bağlantısı aynı numaralı **kanonik** rüyayı açar; gönderenin o gün oynadığı rüyayı değil. Belgeye ve öğretmen notuna yazılır.

### 2.4.3 Kip seçimi (`bolumAc(no, { misafir, tekrar, kaynak })`)

| Durum | Ne olur |
|---|---|
| `kaynak === "baglanti"` ve `no` bugünün sıradaki bölümü | Normal kip: bugünün rüyası |
| `kaynak === "baglanti"`, başka her durum | **Misafir kip.** `ruyaAc(−1, kanonik(no))`. Kartın üstünde `🤝 Arkadaşından gelen rüya · Bölüm 342` ve "Bu rüya senin ilerlemeni değiştirmez." notu. Sonuç `misafir: true` ile bildirilir, kayda yazılmaz. |
| `kaynak === "harita"` | § 1.2.6 |

### 2.4.4 Gönderme yerleri
1. Sonuç kartındaki `🤝` simge düğmesi → `Cekicilik.bolumPaylas(n)`. Çekirdeğin metni şöyle: "{oyun} · Bölüm {n}. Bu bölümü sen de dener misin?" ve bağlantı.
2. Haritada bitmiş bir düğüm (çekirdek sunuyorsa düğüm sayfasından).
- Misafir kipte ve anı rüyasında `🤝` görünmez. Ay Rüyası için `?gun=` paylaşımı kullanılır.

## 2.5 Süsler (12)

**Yuvalar (7):**

| `id` | Konum (çekirdek) | Nerede görünür |
|---|---|---|
| `bas` | `bas` | Kedinin başı |
| `yuz` | `yuz` | Gözler, alın |
| `boyun` | `boyun` | Boyun |
| `minder` | `arka` | Odadaki minder |
| `lamba` | `arka` | Yan sehpadaki lamba |
| `duvar` | `arka` | Duvar kâğıdı |
| `raf` | `arka` | Raftaki çerçeve |

**Süs listesi:**

| # | `id` | Süs | Yuva | ⭐ | Nasıl çizilir | Nerede görünür |
|---|---|---|---|---|---|---|
| 1 | `kurdele` | 🎀 Pembe kurdele | bas | 30 | Sol kulak dibinde iki üçgen kanat ve düğüm dairesi; `#f48fb1`, kontur `#c25b84`. | Oda, rüyalar, paylaşım kartı, maskot |
| 2 | `uyku-basligi` | 🧢 Uyku başlığı | bas | 60 | Baştan yana sarkan kavisli külah; lila-krem **çizgili** (yalnız renk değil desen); ucunda beyaz ponpon. Ponpon kuyruk salınımıyla aynı ritimde sallanır. | Aynı |
| 3 | `cicek-taci` | 🌸 Çiçek tacı | bas | 120 (bölge 25 ödülü) | Başın üstünde 5 küçük çiçek (5 yaprak daire + sarı göbek). | Aynı |
| 4 | `yildiz-taci` | 👑 Yıldız tacı | bas | 250 (bölge 50 ödülü) | Altın taç; üç ucu `yildizYol`. 5 saniyede bir küçük bir parıltı geçer (azaltılmış harekette durağan). | Aynı |
| 5 | `uyku-maskesi` | 😴 Uyku maskesi | yuz | 90 | Uyurken gözlerin üstünde koyu lila bant, üstünde işlenmiş iki kapalı göz çizgisi. Uyanıkken alnın üstüne itilmiş. | Oda, maskot. Rüyada gözü kapatmaz, alında durur. |
| 6 | `gozluk` | 👓 Yuvarlak gözlük | yuz | 150 (Pullar seti ödülü) | Gözlerin üstünde ince altın iki daire ve köprü; camda küçük parıltı. "Bilge kedi": bilgi kartlarında maskot bununla çok yakışır. | Hepsi |
| 7 | `tasma` | 🔔 Çıngıraklı tasma | boyun | 40 | Kırmızı bant ve altın çan (yarıklı daire). Kedi sevilince çan da çalar (1568 Hz, 80 ms). | Hepsi |
| 8 | `atki` | 🧣 Atkı | boyun | 80 (Penceremden seti ödülü) | Boyna sarılı krem-kırmızı **çizgili** atkı, yana sarkan püsküllü uç. | Hepsi |
| 9 | `bulut-minder` | ☁️ Bulut minder | minder | 200 (Pozlar seti ödülü) | Minder elipsleri yerine beyaz-lila kabarık bulut (`bulutYol`) ve yumuşak gölge. | Oda, maskot (kedinin altında) |
| 10 | `ay-lambasi` | 🌙 Ay lambası | lamba | 180 (Hafta seti ödülü) | Lamba başlığı yerine hilal. Gece ışığı serin altın (`255,226,170`), gündüz soluk ay. | Oda |
| 11 | `yildiz-tavan` | ✨ Yıldız tavan | duvar | 300 (Yerler seti ödülü) | Duvar kâğıdındaki yıldızlar fosforlu çıkartmaya döner. Gece (`isik < .5`) hafifçe parlar, aralarında soluk takımyıldız çizgileri. | Oda |
| 12 | `akvaryum` | 🐠 Akvaryum | raf | 350 (Dostlar seti ödülü) | Raftaki balık resmi yerine küçük yuvarlak fanus: 2 hareketli balık (`balikCiz`), kabarcıklar. Uyanık kedi ara sıra fanusa bakar. | Oda |

**Toplam fiyat 1850 ⭐.** Altı süs set ödülü, ikisi bölge ödülüyle de gelir; ama hepsi yıldızla da alınabilir. Böylece hiçbir süs şansa bağlı kalmaz.

**Çizim tekniği** (Aşama 2'de `kediCiz` genişletilir):
- `kediCiz(c, x, y, s, poz, o)` → `o.susler` (`{yuva: süs}`) verilirse süsler **kedinin kendi koordinat sisteminde** çizilir. Ölçek, `yon` ve `ters` kendiliğinden doğru olur.
- Her poz için baş merkezi ve yarıçapı bugünkü `yuz()` çağrılarından bellidir:
  - `uyku`: (25, −19, r 13,5)
  - `otur` ve `ger`: (4, hy, 15)
  - `yuru` ve `zipla`: (24, −33, 12)
- Boyun noktası baş merkezinin `r × 0,95` altıdır. Bunlar sabit bir tabloda tutulur: `SUS_NOKTA[poz]`.
- `o.siluet` varsa süsler de aynı siluet renginde çizilir. Gölge oyununda tacın gölgesi görünür; küçük ama sevimli bir sürpriz.
- `renk` ile başka bir kedi çizilirken (Bulut, albüm, renk seçici) süs çizilmez (`o.susler: false`).
- Oda süsleri (`minder`, `lamba`, `duvar`, `raf`) `odaCiz`'de ilgili parçanın yerine çizilir.
- Takılı süsler `Cekicilik.susTakililar()`'dan okunur ve `susDegisti` gelince önbelleğe alınır; her karede okunmaz.

## 2.6 Mevsim

Mevsim çekirdekten okunur: `Cekicilik.mevsim()` ve `<html>` sınıfları (`ck-mevsim-kis`, `ck-yilbasi`). Tuvalde `mevsimDurumu = {ad, yilbasi}` her gün bir kez okunur.

### 2.6.1 Kış (Aralık–Şubat) — şu an etkin
- **Pencere.**
  - Kışın kar olasılığı artar: `havaGuncelle` içinde `x` eşikleri açık .40 · bulut .58 · yağmur .66 · kar .90 · sis. Bugün kar yalnız %10.
  - Cam köşelerinde kırağı (köşelerden içeri beyaz yaylar), dış pervazda kar yığını, penceredeki evlerin damlarında kar.
  - Karlı günlerde tepede küçük bir kardan adam durur.
- **Oda.**
  - Minderin bir kenarında **örgü battaniye** (zikzak örgü deseni) bulunur. Uyuyan kedi kuyruğunu burnuna dolar (kuyruk yayı biraz kısalır).
  - Yan sehpada buharı tüten bir süt kupası (iki dalgalı buhar çizgisi; azaltılmış harekette durağan).
  - Lamba ışığı biraz daha sıcak (`255,190,120`) ve %10 geniş.
- **Balonlar:** kenarda beyaz noktalı bir kırağı halkası ve küçük bir kar tanesi parıltısı.
- **Rüyalar değişmez.** Oyun alanına parçacık eklenmez, dikkat dağılmasın. Yalnız giriş kartının üst satırında `❄️` görünür.
- **Arayüz:** çekirdek kış parçacığını (`Cekicilik.parcacik`) harita başlığına ekler.

### 2.6.2 Yılbaşı (15 Aralık – 7 Ocak), kışın üstüne
- **Işık zinciri.** Pencerenin üst kenarı ve rafın altı boyunca 14 ampul. Ampuller daire, yıldız ve damla biçimlerinde dönüşümlüdür; renkleri altın, pembe, nane ve lila.
  - Yavaş yanıp sönerler (3 s döngü, sırayla).
  - Azaltılmış harekette hepsi sabit yanar.
- **Raftaki saksı** küçük bir çama dönüşür: tepesinde altın `yildizYol` yıldız, üç süs topu.
- **Pencere:** camda kâğıttan kesilmiş üç kar tanesi (beyaz, altı kollu, `yildizYol` ile).
- **Oyuncak sandık** kırmızı kurdeleyle sarılır ve hediye kutusuna benzer.
- **Yılbaşı gecesi** (31 Aralık 23.00 – 1 Ocak 01.00 yerel): pencerede sessiz havai fişek ışıltıları. Ses yoktur, uyuyan kedi uyanmaz. Azaltılmış harekette durağan yıldız patlakları.
- **1 Ocak:** Ay Rüyası kartının üst satırı "🎆 Yeni yılın ilk rüyası!".
- **Dil ve kültür:** dinî simge yok. Çam, ışık ve kar tanesi yılbaşı süsüdür ve 16 dilde yansızdır.

### 2.6.3 Diğer mevsimler (kısa)
- **İlkbahar (Mart–Mayıs):** saksı çiçek açar (pembe), pencerede yeşil tepeler, iki kelebek, sık hafif yağmur. Yan sehpada vazoda lale.
- **Yaz (Haziran–Ağustos):** pencere aralık, perde esintiyle dalgalanır, güneş huzmesi güçlü. Kedi kıvrılmak yerine uzanarak uyur (gövde elipsi %15 uzun). Sehpada buzlu limonata.
- **Sonbahar (Eylül–Kasım):** pencerede düşen turuncu yapraklar, tepeler turuncuya döner. Minderin yanında şişli bir yün sepeti (Yün Ormanı'na göz kırpar). Yağmur olasılığı yüksek.

---

# AŞAMA 3 — Eğitim ve erişilebilirlik

## 3.1 Bilgi kartları (13)

**Kart biçimi** (çekirdek): `{ id, mekanik, simge, baslik, metin, hayat, soru: { metin, secenekler: [3], dogru }, beceri }`.
- Kartı rehber sunar: rüyadaki kedi, adı oyuncunun verdiği ad.
- Metinler kısa ve cesaretlendiricidir. Hedef 7 yaşındaki çocuğun anlaması; 14 yaşındaki de sıkılmasın.

| # | `id` / `mekanik` | Ne zaman çıkar | Başlık | Metin | Hayatta nerede? | Mini soru | Seçenekler (✓ doğru) | Beceri |
|---|---|---|---|---|---|---|---|---|
| 1 | `kart-yastik` / `yastik` | Yastık kulesi ilk kez bitince | Hanoi Kuleleri | Yastık kulesi çok eski bir bulmaca: Hanoi Kuleleri. 3 yastık en az 7 hamlede, 4 yastık en az 15 hamlede taşınır. Her yeni yastık hamleyi ikiye katlar ve bir ekler: 2 × 7 + 1 = 15. | Büyük bir işi küçük parçalara bölmek gibi: küçük kuleyi kenara al, büyük yastığı taşı, küçük kuleyi üstüne koy. Bilgisayarlar da büyük işleri böyle çözer. | 5 yastıklı kule en az kaç hamlede taşınır? | 16 · **31 ✓** · 25 | planlama |
| 2 | `kart-tektas` / `tektas` | Tek taş ilk kez bitince | Geriye doğru düşün | Bu bulmacayı biz sondan başa kurduk: tek fareden başlayıp geriye doğru zıpladık. Takılınca sen de sondan düşün: son fare nerede kalmalı? | Okula 8.30'da varmak istiyorsan saati geriye sayarsın. Dedektifler ve satranççılar da sondan düşünür. | Okul 8.30'da başlıyor, yol 20 dakika sürüyor. En geç kaçta yola çıkmalısın? | **8.10 ✓** · 8.50 · 8.20 | mantik |
| 3 | `kart-mobilya` / `mobilya` | Mobilya ilk kez bitince | Önce plan, sonra hamle | Sepetin yolunu kapatan mobilyayı hemen itemezsin; önce onun önündekini kaydırman gerekir. Hangi parçanın hangisini beklediğini bulmak bir plan yapmaktır. | Otoparktan çıkan araba, dolabı düzenlemek, oyuncak kutusunu yerleştirmek: hepsinde sıra önemlidir. | Sepetin önünde bir dolap, dolabın önünde bir masa var. İlk neyi kaydırmalısın? | Dolabı · **Masayı ✓** · Sepeti | planlama |
| 4 | `kart-sifre` / `sifre` | Yumak şifresi ilk kez bitince | Bilim insanı gibi tahmin et | Her tahmin küçük bir deneydir. Patiler deneyin sonucudur: dolu pati "doğru renk, doğru yer", boş pati "doğru renk, yanlış yer". Sonuçlara uyan yeni bir tahmin kurmak bilimsel yöntemdir. | Bilim insanları bir fikir kurar, deneyle sınar, sonuca bakıp fikrini düzeltir. Doktorlar ve tamirciler de böyle çalışır. | Bir tahminde hiç pati çıkmadı. Bu ne demek? | Hepsi doğru yerde · Şifre bozuk · **Bu renklerin hiçbiri şifrede yok ✓** | mantik |
| 5 | `kart-yun` / `yun` | Yün yumağı ilk kez bitince | Kesişmeyen yollar | İpliklerin birbirinin üstünden geçmemesini istiyoruz. Matematikçiler buna düzlemsel çizim der. Önce en çok kesişen ipliğin yumağını taşımak çoğu zaman en hızlı yoldur. | Metro haritaları, elektrik devreleri ve yollar, karışmasınlar diye böyle tasarlanır. | İplikleri çözerken önce hangi yumağı taşımak iyi olur? | **En çok kesişen ipliğin yumağını ✓** · En küçük yumağı · Hiçbirini, beklemek | uzamsal |
| 6 | `kart-kutular` / `kutular` | Süt denizi ilk kez bitince | Sıralamak ve gruplamak | Kutuları büyükten küçüğe dizmek sıralamaktır. Renklerine göre ayırmak gruplamaktır. İkisini birlikte yapınca her şey kolayca bulunur. | Kütüphanede kitaplar, markette raflar, sınıfta boy sırası. | 7, 3, 9, 5 sayılarını büyükten küçüğe dizersen ilk hangisi gelir? | 7 · **9 ✓** · 3 | oruntu |
| 7 | `kart-golge` / `golge` | Gölge oyunu ilk kez bitince | Işık dümdüz gider | Işık dümdüz ilerler; önüne bir şey çıkınca arkasında gölge oluşur. Fener kediye yaklaşınca gölge büyür, uzaklaşınca küçülür. | Güneş saatleri saati gölgeyle gösterir. Elinle duvarda tavşan gölgesi yapabilirsin. Öğlen gölgeler kısa, akşam uzundur. | Feneri kediye yaklaştırırsan gölgesi ne olur? | Küçülür · Kaybolur · **Büyür ✓** | uzamsal |
| 8 | `kart-kanepe` / `kanepe` | Kanepe dağı ilk kez bitince | Ritmi yakala | Minderler hep aynı aralıkla gidip gelir; bu bir örüntüdür. Örüntüyü fark edersen zıplama anını önceden bilirsin. | İp atlamak, trafik ışıkları, şarkıda alkış tutmak: hepsinde tekrar eden bir ritim var. | Bir minder her 2 saniyede bir kedinin üstüne geliyor. Az önce geldi. Bir dahaki ne zaman? | **2 saniye sonra ✓** · 1 saniye sonra · 5 saniye sonra | oruntu |
| 9 | `kart-yercekimi` / `yercekimi` | Ters dünya ilk kez bitince | Yerçekimi | Dünya her şeyi kendine doğru çeker; buna yerçekimi denir. Rüyada yerçekimini çevirince kedi tavana "düşer". Gerçekte bunu yapamayız ama uzayda astronotlar süzülür. | Elinden düşen kalem, kayan kızak, akan su: hepsi yerçekimiyle olur. | Elinden bıraktığın top neden yere düşer? | Rüzgâr iter · **Dünya onu kendine çeker ✓** · Top yorulur | uzamsal |
| 10 | `kart-balik` / `balik` | Akvaryum ilk kez bitince | Su hep düz durur | Fanusu eğsen bile suyun yüzü yatay kalır. Fanusun ağzı su seviyesinin altına inince su dökülür. Ne kadar çok eğersen o kadar hızlı dökülür. | Bardağı eğince suyun yüzüne bak: hep düz. Ustaların su terazisi de düz yeri böyle bulur. | Bir bardağı eğersen suyun yüzeyi nasıl durur? | **Düz (yatay) kalır ✓** · Bardakla birlikte eğilir · Dik durur | uzamsal |
| 11 | `kart-uyku` / `uyanis` | İlk uyanışta (ilk gün bitince) | Uyurken beyin çalışır | Uyurken beynin gün içinde öğrendiklerini düzenler ve saklar. İyi uyuyan çocuk ertesi gün daha kolay hatırlar ve bulmacaları daha iyi çözer. | Senin yaşındaki çocukların her gece 9–11 saat uyuması önerilir. Yatmadan önce ekranları kapatmak uykuyu kolaylaştırır. | Uyku öğrenmemize nasıl yardım eder? | Hiç yardım etmez · **Beyin öğrendiklerini düzenler ✓** · Yalnız boyumuzu uzatır | sabir |
| 12 | `kart-kedi` / `sev` | Kedi 5. kez sevilince | Kediler neden çok uyur? | Kediler günde 12–16 saat uyur. Avcı oldukları için enerji biriktirirler. Çoğu zaman hafif uyurlar; kulakları hep tetiktedir. | Uyuyan bir kedi kulağını oynatıyorsa sesleri hâlâ dinliyordur. Uyuyan bir hayvanı rahatsız etmemek gerekir. | Bir kedi günde yaklaşık kaç saat uyur? | 2 · **14 ✓** · 24 | sabir |
| 13 | `kart-ay` / `ay` | İlk Ay Rüyası çözülünce | Ay'ın evreleri | Ay kendi ışığını yaymaz, Güneş'in ışığını yansıtır. Her gece biraz farklı görünür: hilal, yarım ay, dolunay. Bir dolunaydan ötekine yaklaşık 29,5 gün geçer. | Takvimler eskiden Ay'a göre yapılırdı. Bu gece Ay'ın şekline bak, bir hafta sonra yeniden bak! | Bir dolunaydan sonraki dolunaya yaklaşık kaç gün geçer? | 7 · **30 ✓** · 365 | oruntu |

**Kart simgeleri:** 🛏️ 🐭 🧺 🔐 🧶 📦 🔦 🛋️ 🙃 🐟 😴 🐈 🌙 (`RUYALAR[tur].ikon` ile aynı).

## 3.2 Zamanlama (oyunu kesmesin)
- **`olay("mekanik", {id})` rüyanın ortasında ya da sonuç kartında gönderilmez.** Oda her açıldığında oyun bir sıra hazırlar: bitirilmiş (`kayit.gunler`'de `y > 0`) ama kartı görülmemiş (`Cekicilik.durum().kart`) mekanikler. Odaya girdikten 1,2 sn sonra **en çok bir** kart gösterilir.
- **Gerekçe.** İlk gün beş yeni mekanik birden gelir; beş kartı arka arkaya göstermek çocuğu boğar. Geri kalanlar Bilgi sekmesinde noktayla bekler.
- **Öncelik sırası:**
  1. `uyanis` (ilk uyanış anı)
  2. `ay` (ilk Ay Rüyasından dönüş)
  3. o gün ilk kez biten mekanikler, oynanış sırasıyla
  4. `sev` (5. sevgi)
- **`kayit.ipucu` kullanılmaz.** Ayarlardaki "ipuçlarını yeniden göster" o bayrakları sıfırlıyor; "oynandı" bilgisi gün kayıtlarından okunur.

## 3.3 Beceri eşlemesi (`beceriPuani(olay, veri)`)

- Çekirdek `bolumBitti` olayının ek alanlarını `beceriPuani`'ye geçirmiyor (Ek A-5). Bu yüzden oyun, az önce biten rüyanın olgularını bellekte tutar: `sonRuya = { tur, hamle, enAz, deneme, ipucu, kip }`.
- `veri.misafir` ise `{}` döner. Misafir kip beceri vermez; başkasının bölümünde puan toplanmaz.
- **Taban:** her rüyada `ağırlık × (1 + yıldız)`. Mekanik ağırlıkları:

| Mekanik | mantik | planlama | uzamsal | oruntu | sabir | Neden |
|---|---|---|---|---|---|---|
| yastik (Hanoi) | 1 | 2 | | 1 | | Özyineleme bir plandır; 2ⁿ−1 bir örüntüdür. |
| tektas | 2 | 1 | 1 | | | Geriye doğru çıkarım |
| mobilya | | 2 | 2 | | | Sıralı plan, 2B blokaj |
| sifre | 3 | | | 1 | | Hipotez kurup sınama |
| yun | 1 | | 2 | | | Düzlemsel çizim |
| kutular | | 1 | | 2 | | Sıralama ve sınıflama |
| golge | | | 2 | | | Işık ve gölge geometrisi |
| kanepe | | | | 1 | 1 | Ritim, zamanlama, bekleme |
| yercekimi | | | 1 | 1 | | Yön değiştirme, zamanlama |
| balik | | | 1 | | 1 | Eğim ve sabırlı döküm |

**Ekler:**

| Olay | Puan |
|---|---|
| İpucusuz | sabir +2 (çekirdek varsayılanı) |
| Mantık rüyasında `hamle ≤ enAz` | planlama +2 |
| Şifre ≤ 5 deneme | mantik +2 |
| Ay Rüyası | toplam × 1,5 |
| `tekrar` (baştan ya da kaldığın yerden) | sabir +1 |
| `kartDogru` (mini soru doğru) | ilgili beceri +3 (çekirdek) |

- **Tavan:** bir rüyada beceri başına en çok 8 puan.
- **Gösterim:** öğretmen ekranında çubuk olarak (çekirdek). Çocuğa ayrı bir beceri ekranı gösterilmez; rozet 23 bu puanları dolaylı ödüllendirir.

## 3.4 Öğretmen / veli ekranı
- **Kapı:** çekirdeğin çarpım sorusu. Sıfırlama düğmesi yoktur.
- **Ayarlar'dan girilir:** `🎓 Öğretmen / Veli`.

**Çekirdeğin bugün gösterdikleri** (oyun veri sağlar):
- ilerleme: şimdiki bölüm, biten bölüm, toplam ⭐
- ipucusuz oranı
- seri / en uzun
- çözülen günlük sayısı
- oynama süresi (bugün, bu hafta)
- beş becerinin çubukları
- mola hatırlatıcısı ayarı (0 / 15 / 20 / 30 / 45 / 60 dk)

**Uykucu'ya özgü bölüm** (çekirdek `ogretmenEk`'i sunana kadar gösterilemez, Ek A-8):
1. **Rüya türleri tablosu.** Her mekanik için: oynanma (`oyna_<tur>`), üç yıldız oranı (`uc_<tur>`), ipucusuz oranı (`ipucusuz_<tur>`), en az hamle oranı (`enAz_<tur>`, yalnız mantık rüyaları). Örnek satır: "Yastık kulesi · 12 kez · ⭐⭐⭐ %58 · en az hamle %42".
2. **"Sınıfta konuşun" önerisi.** Bu hafta en çok oynanan mantık rüyasının bilgi kartından bir soru. Örnek: "Yastık kulesi: 3 yastık 7, 4 yastık 15 hamle. 6 yastık kaç hamle?" Bir sonraki adım: 2ⁿ−1 tablosu.
3. **Israr göstergesi.** `tekrar` ve `canKullan` sayaçları ("Vazgeçmeden yeniden denedi: 23 kez"). Olumlu dille yazılır.
4. **Son 14 gün.** Defter sayfası olan günler ve Ay Rüyası günleri, ✅ / ▫️ ile.

**Mola varsayılanı.** Mola ayarı hiç yazılmamışsa ilk `kur`'da `ayarla("mola", 20)` yapılır (yalnız çekirdek anahtarı). Okul yaşına uygun bir varsayılandır; öğretmen değiştirebilir. Mola penceresinde maskot gerinir (§ 4.1.2).

## 3.5 Erişilebilirlik

**Çekirdeğin ayarları** (`<html>` sınıfları) Ayarlar → "♿ Kolay görünüm ve mola"dan açılır. Oyun her birine şöyle uyar:

| Ayar | DOM (style.css) | Tuval |
|---|---|---|
| `ck-buyuk-yazi` | `--ck-olcek: 1.2`. `#kart-metin` 18 px, `.birincil` 19 px, `#bilgi` 16 px, `#ipucu` 17 px, `.yildiz small` 15 px. | Balon numaraları 14 → 18 birim. Rüya içi metinler (`metinSigdir`) ×1,2, alt sınır korunur. |
| `ck-yuksek-karsitlik` | Kart zemini `#ffffff`, yazı `#120e24`, kenarlar 2 px `#2b2350`. İkincil düğmelerde dolu zemin. `#ust` degradesi yerine düz `rgba(20,16,40,.92)`. | `ruyaHaresi` gücü .32 → .12. Sürüklenebilir parçalara 3 px koyu kontur. Balon "?" opak, kenar 4 px. |
| `ck-renk-koru` | Zor rozeti zaten ⚡ ve yazı taşıyor; değişmez. | Okabe–Ito paleti: `kutular` RENKLER → `#CC79A7`, `#009E73`, `#F0E442`; `sifre` 6 renk → `#E69F00`, `#56B4E9`, `#009E73`, `#F0E442`, `#0072B2`, `#D55E00`; `yun` iplikleri Okabe–Ito ve her ipliğe ayrı kesik çizgi deseni. Desenler (nokta, çizgi, yıldız, kalp, ay, çiçek) bugün de var; bu ayarda **daha belirgin** çizilir (1,4×). |
| `ck-az-hareket` (ve `prefers-reduced-motion`) | Bugünkü CSS kuralı kalır. | Tuval CSS kuralını duymaz; oyun `Cekicilik.azHareket()`'e bakar. Durdurulanlar: balon sallanması, Zzz (tek durağan "z"), kalpler (tek kalp, solma), `gecis` beyaz parlaması (yerine 150 ms solma), konfeti (6 durağan yıldız), `ruyaHaresi` kıpırtısı, süre çubuğunun nabzı, kâğıt ayın salınımı, ışık zinciri. Kedinin nefesi ±%1'e iner. |

**Renk tek başına bilgi taşımasın: modül modül düzeltmeler**

| Yer | Bugün | Düzeltme |
|---|---|---|
| `kanepe` ipucu | Metin "yeşilse zıpla" diyor; bilgi yalnız renkte. | Soluk kedinin üstünde güvenli inişte **✓**, düşüşte **✗** çizilir. Metin: "Soluk kedide ✓ varsa zıpla". |
| `yun` kesişen iplik | Kırmızı nabızlı parıltı | Kesişme noktalarına küçük **✕** işareti çizilir. Kesişen iplik kesik konturla da gösterilir. |
| `kutular` sallar | Yalnız salın rengi | Salın direğine kutunun desen simgesiyle bir bayrak takılır. |
| `golge` parlayan delik | Parıltı | Çevresinde dönen kesik bir halka ve küçük "!" |
| Süre çubuğu "az" | Renk ve nabız | Son 5 saniyede çubuğun sağında saniye sayısı (`5`, `4` …) görünür. Sesli tik zaten var. |
| Balon durumları | Parlayan ve sönük | Sıradaki balon %10 büyük ve üstünde küçük bir 👆 ok sallanır. Bitenlerde küçük resim ve yıldız var. |
| Kâğıt ay | Altın / gümüş | Açık ya da kapalı göz ve `✓` |

**Diğer kurallar:**
- **Dokunma hedefleri.** `.ust-dugme` 38 → **44 px** (≤ 360 px ekranda 34 → 44; başlık yazısı 15 px'e iner). Sonuç kartındaki `🤝` 44×44. Defterdeki `📤` 44×44.
- **Odak sırası** üst çubuk → kart → alt çubuk. Kart açılınca odak birincil düğmeye gider; kart kapanınca odak açan öğeye döner.
- **Ekran okuyucu.**
  - Sonuç kartı `aria-live="polite"` ile duyurulur: "Rüya tamam. 3 yıldızdan 3. Bitti, hatasız, az hamle".
  - `#bilgi` (hamle sayacı) her değişimde değil, 1,5 saniyede bir duyurulur.
  - Tuvaldeki etkileşimli parçalar (balonlar, kâğıt ay, sandık, çerçeve, kedi) için tuvalin üstüne görünmez `<button>`'lar konur (`aria-label`: "Rüya 2, sıradaki", "Ay Rüyası, bugün çözülmedi", "Sandık hazır", "Rüya Defteri", "Pamuk'u sev").
- **Klavye** (Aşama 3, mantık rüyaları):
  - Yastık kulesi: `1` `2` `3` ile yığın seçilir, ikinci tuş bırakır.
  - Yumak şifresi: `1`–`6` renk, `Enter` dene, `Backspace` sil.
  - Tek taş ve mobilya: `Tab` parça seçer, ok tuşları yön verir.
  - El becerisi rüyalarında: `Boşluk` = dokun (kanepe, ters dünya).
- **Yakınlaştırma.** `index.html` görüntü alanındaki `maximum-scale=1, user-scalable=no` kaldırılır. Tuval zaten `touch-action: none` taşıyor; oyun bozulmaz ama az gören çocuk yakınlaştırabilir.
- **Süre baskısı.** "Büyük yazı" ya da "Azaltılmış hareket" açıkken değişiklik yok. Öğretmen için ayrı bir "süre yok" anahtarı ise Ek A-12 önerisidir. El becerisi rüyalarında süre oyunun parçası olduğu için oyun içinden kapatılmaz.

---

# AŞAMA 4 — Karakterler ve arayüz cilası

## 4.1 Karakterler

### 4.1.1 Oyuncunun kedisi (5 tüy rengi: Tarçın, Duman, Gece, Pamuk, Fındık)
Bugün: nefes (uyku), göz kırpma (`Math.sin(tm*1.3) > .985`), kuyruk salınımı, uyanış gerinmesi ve sevince kalpler var. İfadesi yok; tepkisi az.

**`kediCiz`'e eklenecek seçenekler** (geriye uyumlu: verilmezse bugünkü çizim):
- `o.ifade`: `"mutlu"` | `"saskin"` | `"uzgun"` | `"uykulu"` | `"kutla"` | yok
- `o.kulak`: −1…1 (geri yatık … dik)
- `o.esneme`: 0…1
- `o.bak`: `{x, y}` (göz bebeği yönü, birim vektör)
- `o.yanak`: true (pembe yanak)
- `o.susler` (§ 2.5)

**İfadeler** (`yuz()` içinde çizilir; hepsi şekil farkıyla okunur):

| İfade | Gözler | Ağız | Kulak ve beden |
|---|---|---|---|
| mutlu | Ters U yay (^ ^) | Küçük açık "w" | Kulak dik, pembe yanaklar |
| kutla | ^ ^ | Geniş açık ağız | `zipla` pozu, iki ön pati yukarıda, çevrede 3 yıldız |
| saskin | Büyük yuvarlak, iki parıltı | Küçük "o" | Kulak dimdik; başın üstünde 0,4 sn'lik "!" kıvılcımı |
| uzgun | Yarı kapalı, aşağı bakan | Küçük ters yay | Kulaklar yana yatık (`kulak −1`), kuyruk bedene dolanık |
| uykulu | Göz kapakları yarıda | Düz | Baş 4° eğik |

**Bekleme animasyonları (odada).**
- **Uyurken:**
  - kulak seğirmesi: 6–10 sn'de bir, 150 ms, 8°
  - kuyruk ucunun kıvrılması: 9 sn'de bir
  - rüyada gülümseme: düşünce balonu oluşurken ağız 1 sn yay olur
  - Mevcut "z" harfleri kalır.
- **Uyanıkken:**
  - göz kırpma (var)
  - kuyruk salınımı (var)
  - 12 sn'de bir esneme: `esneme` 0 → 1 → 0, 0,9 sn, ağız elips, gözler sıkılır; sesi alçak bir "mrrr" (§ 4.5)
  - 15 sn'de bir pati yalama: ön pati ağza kalkar
  - göz bebekleri son dokunulan noktaya döner (`o.bak`, 0,3 sn yumuşak geçiş)
  - akvaryum süsü varsa ara sıra fanusa bakar

**Tepkiler.**
- **Uyuyan kediye dokunma:** kalpler (var), kulak seğirmesi, mırıltı (var), titreşim 6 ms. 3. dokunuşta ön patilerle **yoğurma** (iki pati sırayla 0,2 sn iner kalkar, 1,2 sn) ve göğüste üç kısa mırıltı yayı.
- **Uyanık kediye dokunma:** `mutlu` ifadesi 1,5 sn, kalpler, baş dokunulan yana 6° eğilir.
- **Rüyayı kazanma:** kedinin bulunduğu rüyalarda (kanepe, yercekimi, golge, kutular, yastik, mobilya sepeti, tektas izleyicisi, balik, sifre) `bitis` evresinde kedi `kutla` olur: tek zıplama, ^ ^ gözler, yıldız parçacığı.
  - Kedinin olmadığı rüyada (`yun`) ekranın altından küçük bir kedi başı 1 sn uzanır ve ^ ^ yapar.
  - Tek taşta bugün köşede duran küçük izleyici kedi büyür (0,6 → 0,8 ölçek), her doğru zıplamada başını sallar, son farede zıplar.
- **Rüya dağılınca:** sonuç kartında 💭 emojisi yerine **72 px kedi portresi**, `uzgun` ifadesiyle. 0,8 sn sonra `mutlu`'ya döner ve metin cesaret verir: "Olsun {ad}! Bir daha deneyelim." Bugünkü "Kedi rüyadan düştü." yerine adla yazılır: "{ad} rüyadan düştü."
- **Uyanış:** gerinmenin tepesinde esneme, ardından oturup oyuncuya bakma ve kalp. "{ad} uyandı!" başlığıyla eş zamanlı olur.

### 4.1.2 Rehber maskot: "Rüyadaki {ad}" (K-4)
- **Kim:** oyuncunun kendi kedisi, rüyadaki uyanık hâliyle. Adı oyuncunun verdiği addır (`maskot.ad: () => kediAdi()`).
- **Nasıl görünür:**
  - `kediCiz(c, w/2, h*.86, w/96, "otur", { renk: kediRenk(), ifade, susler, goz: true, t })`
  - Arkasında yumuşak lila bir **rüya halesi** (`yumusakDaire`, `200,180,255`, .35) ve çevresinde ağır dönen üç küçük yıldız (8 sn tur). Bu, onun "rüyadaki" hâli olduğunu söyler.
  - Kışın atkı süsü takılı değilse boynunda ince bir kırağı parıltısı olur; yılbaşında kulak ucunda küçük bir kar tanesi. Mevsim, `d.mevsim`'den okunur.
- **Çekirdek ifadeleri:**

| Çekirdek ifadesi | Maskot |
|---|---|
| `bekle` | otur, göz kırpar, kuyruk sallar, 5 sn'de bir kulak, 12 sn'de bir esneme |
| `mutlu` | ^ ^, "w" ağız, yanak |
| `kutla` | `zipla` döngüsü, patiler yukarıda, yıldızlar |
| `saskin` | büyük gözler, dik kulak, "!" |
| `uzgun` | yatık kulak, aşağı bakış; 0,8 sn sonra kendiliğinden `mutlu`'ya döner (cesaret) |

- **Ne zaman konuşur:**
  1. Bilgi kartlarında (§ 3.2 zamanlaması).
  2. İlk Ay Rüyası çıktığında, kâğıt ayın yanında konuşma balonu: "Bugün herkes aynı rüyayı görüyor!"
  3. İlk uyanışta uyku kartı.
  4. Mola hatırlatıcısında (çekirdek `bekle` gönderir). Ek A-3 kabul edilirse mola bağlamında `ger` pozu ve "Benim gibi gerin!" yazısı.
  5. Aynı rüya **arka arkaya 2 kez** dağılınca, oyunun ipucu balonunda 40 px portre ve tek cümle: "Bir nefes al. 💡 İpucu yardım eder; rüyayı yine bitirirsin."
  6. Sandık, bölge ve set kutlamalarında (çekirdek `kutla`).
- **Konuşmadığı yerler:** rüyanın ortası ve sonuç kartı (kendi ifadesi dışında).
- **Neden ayrı bir baykuş ya da ay değil:** çekirdeğin tek maskot yuvası süsleri de taşıyor; süsler oyuncunun kedisine takılıyor (K-4). Tek karakter daha az çizim demek, bağ da daha güçlü olur.

### 4.1.3 Bulut — Yumak şifresinin beyaz kedisi (bugün adsız, `KEDI_RENKLER[3]`)
- **Kimlik.** Ad verilir: **Bulut**, şifreyi saklayan oyunbaz kedi. Öğreticiye bir cümle eklenir: "Bulut dört yumağı gizli bir sıraya dizdi."
- **Bekleme.** Yumakları arkasına saklamış gibi bir patisi arkadadır. 4 sn'de bir başını yana eğer.
- **Tepki.**
  - Oyuncu yumak seçerken göz bebekleri o yumağa bakar.
  - Bir tahminde 2 ya da daha çok dolu pati çıkarsa `saskin` (kulak dik, "!").
  - Şifre çözülünce bugünkü zıplama (`acik > 0 → zipla`) korunur; üstüne `mutlu` ve alkış (iki pati birleşir).
  - Denemeler biterse `mutlu` kalır ve şifreyi gururla gösterir. Asla alay etmez.
- **Albüm:** `dost-bulut`.

### 4.1.4 Fareler (Tek taş oyuncak fareleri, Gölge oyununun delik fareleri)
- **Tek taş.**
  - Boşta her fare 2–4 sn'de bir bıyık oynatır ya da kulak sallar.
  - Seçilen fare 4 birim havalanır, kulakları dikilir.
  - Üstünden atlanan fare küçük bir "puf" bulutu (6 parçacık) içinde tepsiye koşar ve el sallar.
  - Son kalan fare iki kez zıplar, başında yıldız belirir.
  - "Hamle kalmadı" durumunda fareler omuz silker (kulaklar bir an iner).
- **Gölge oyunu.**
  - Delikten bakan fare göz kırpar (var).
  - Gölge değince **şaşkın yüz**: göz 1,5×, ağız "o", başın üstünde "!" (0,3 sn). Sonra kaçar (var).
  - Kaçmadan son anda gölgeden çıkarsa dil çıkarır (1 kare): şakacı bir an.
- **`fareCiz` eki:** `o.ifade` (`"saskin"` | `"mutlu"`), `o.kuyruk` (kuyruk dalgası).

### 4.1.5 Balıklar (Akvaryum rüyası, raftaki resim, Akvaryum süsü)
- **`balikCiz` eki:** `o.ifade`, `o.kirp`.
- **Boşta:** göz kırpma (4 sn'de bir), ağızdan kabarcık (2–5 sn).
- **Akvaryum rüyasında:**
  - Akıntıya kapılınca `saskin` (göz büyük, ağız "o").
  - Kaseye düşünce `mutlu`: kuyruk hızlı çırpınır, kalp biçimli kabarcık çıkar.
  - Süt denizine kaçarken tek kare dönüp el sallar gibi yüzgecini oynatır. Rüya dağılınca bile kötü bir an olmasın.
- **Raftaki resimdeki balık** bugün donuk (`tm = 0`). Hafifçe yüzsün: ±2 birim, 3 sn.

### 4.1.6 Kâğıt Ay — Ay Rüyasının yüzü (yeni, küçük)
- **Görünüş:**
  - Krem kâğıttan hilal, kenarında ince bir dikiş çizgisi, ipte asılı.
  - Uykulu bir yüz: iki yay göz ve küçük bir gülümseme. Yanağında pembe nokta.
- **Durumlar:**
  - **Bugün çözülmedi:** gözler açık ve parıltılı, 6 sn'de bir göz kırpar, çevresinde 3 küçük yıldız yanıp söner.
  - **Çözüldü:** gümüşe döner, gözler kapanır, yanında `✓`, bir "z".
- **Dokunma:** ip yaylanır (±8°, sönümlü). Sesi tek bir cam çınlaması (2093 Hz) olur.
- **Albüm:** `dost-ay`.

## 4.2 Renk paleti

**Mevcut palet korunur ve adlandırılır:**

| Ad | Değer | Kullanım |
|---|---|---|
| gece | `#1d1838` | Dünya zemini |
| mürekkep | `#2b2350` | Yazı ve kart yazısı |
| krem | `#fff6ea` | Kart zemini |
| lila | `#b9a7e8` | |
| pembe | `#f4b6c2` | |
| altın | `#f6c76b` | Odak (koyu zeminde), sandık metali |
| birincil degrade | `#ffd88c → #f7a9bf` | Birincil düğme |
| yıldız | `#f2b81e` / `#ffd45e` | Yıldızlar |

**Çekirdek değişkenleri** (`style.css :root`):
```
--ck-yuzey:#fff6ea;  --ck-yuzey2:#f3e9f7;  --ck-yazi:#2b2350;  --ck-soluk:#6b5a8e;
--ck-vurgu:#ffcf8c;  --ck-vurgu-yazi:#2b2350;  --ck-vurgu2:#8a6fd1;  --ck-cizgi:rgba(43,35,80,.14);
--ck-iyi:#2e8f62;  --ck-uyari:#c9503a;  --ck-yildiz:#f2b81e;  --ck-perde:rgba(20,16,40,.72);
--ck-golge:0 18px 50px rgba(15,10,40,.45);  --ck-yaricap:26px;  --ck-maskot:#f0a35e;
--ck-sandik:#b9825a;  --ck-sandik-metal:#f6c76b;  --ck-odak:#8a6fd1;  --ck-yazi-tipi:var(--yazi);
--ck-giris-zemin:rgba(255,248,240,.9);  --ck-giris-cizgi:rgba(43,35,80,.12);  --ck-nokta:#ff6f86;
```

**Kontrast denetimi** (krem `#fff6ea` üstünde):
- mürekkep ≈ 13:1
- soluk `#6b5a8e` ≈ 5,6:1
- vurgu2 (odak halkası) ≈ 4,2:1, halka için yeterli
- vurgu `#ffcf8c` üstünde mürekkep ≈ 10:1

**Koyu zemin üstündeki odak halkası** (oyun arayüzü) altın kalır.

**Bölge renkleri** § 1.2.2'deki gibidir. Hepsi krem zeminde halka olarak kullanılır; içerik bilgisini her zaman ★ ve 🔒 taşır.

## 4.3 Yazı ölçeği
- **Yazı ailesi** bugünkü `--yazi` yığınıdır (dosya indirilmez, 16 dilde kapsam var).

| Öğe | Bugün | Öneri |
|---|---|---|
| Giriş başlığı (h1) | 40 | 40 (kısa ekranda 32) |
| Kart başlığı | 22 | 22 |
| Kart metni, giriş alt metni | 15 | **16** |
| Birincil düğme | 17 | 17 |
| İkincil düğme | 15 | 15 |
| Bilgi hapı (`#bilgi`), ipucu balonu | 14–15 | 15 |
| Üst başlık | 16 | 16 |
| Alt başlık | 12 | 13 |
| Yıldız etiketleri | 11 | **13** |
| Balon numaraları (tuval) | 10,3 px | **≈ 13 px** (14 birim) |
| En küçük yazı | 11 | **13 px**, istisnasız |

- **Satır yüksekliği:** gövdede 1,45, düğmede 1,2.
- **Uzun dil (de, ru, hi):** bugünkü `altBaslikRozet` sığdırma kuralı gibi önce yazı 1 px küçülür (en az 13), sonra ikincil bilgi düşer. Asla üç nokta ile kesilmez. İstisna yalnız kedinin adıdır; uzun adlar `…` ile kısalabilir.

## 4.4 Geçişler
- **Odadan rüyaya, "balona dalış":**
  - Dokunulan balon 450 ms'de (`cubic-bezier(.2,.8,.2,1)`) ekranı kaplayacak kadar büyür. İçinde rüyanın ilk karesi belirir, sonra giriş kartı alttan gelir.
  - Bugünkü beyaz parlamanın (`gecis = 1`) yerine geçer.
- **Rüyadan odaya:**
  - Ters yön: rüya, balonun yerine küçülür.
  - Balonda yeni küçük resim "pıt" diye belirir (ölçek 1,15 → 1), yıldızlar 120 ms arayla tek tek yanar.
- **Kart:** bugünkü yaylı giriş kalır (`kartGel .38s`). Çıkış 200 ms aşağı kayma ve solmadır.
- **Kazanma:** `bitis` evresi 1,25 sn sürer (bugünkü gibi). Bu sürede kedi `kutla` olur (§ 4.1.1) ve parçacıklar oynar; sonra kart gelir.
- **Bölge sonu sahnesi:** § 1.2.5.
- **Çekirdek sayfaları:** çekirdeğin kendi geçişleri kullanılır.
- **Azaltılmış hareket:** bütün ölçek ve kayma geçişleri 150 ms solmaya iner; sahneler durağan karedir.

## 4.5 Sesler (hepsi WebAudio ile üretilir, dosya yok)
- `sesCal(tur)` eşlemesi (çekirdeğin arayüz sesleri):

| `tur` | Uykucu sesi |
|---|---|
| dokun | Yumuşak tik: 1200 Hz sinüs, 30 ms, kazanç .02 |
| ac | Sayfa açılışı: 660 Hz → 880 Hz, iki ton |
| kazan | `sesKazan` (var) |
| hata | Alçak üçgen 300 Hz, 80 ms (var olan "olmaz" sesi) |
| sandik | Tahta gıcırtısı (bant geçiren gürültü, 180 ms) ve C-E-G-C' arpeji |
| tik | 1568 Hz, 20 ms |

- **Uykucu'ya özgü sesler:**

| Olay | Ses |
|---|---|
| Albüm parçası | Kâğıt hışırtısı (beyaz gürültü, 60 ms, yüksek geçiren) ve 1046 Hz "ding" |
| Rozet | İki çan: 784 ve 1175 Hz |
| Seri | Yumuşak "vuuş" (gürültü, süzgeç kayması) ve 1319 Hz |
| Süs takma | "Pop": 440 → 880 Hz, 60 ms |
| Kâğıt ay | Cam çınlaması 2093 Hz, uzun sönüm |
| Esneme | Mırıltı kanalında 0,8 sn kazanç kabarması (`sesMirr` benzeri), perde 1,2 sn aşağı |
| Çıngıraklı tasma | Kedi sevilince 1568 ve 2093 Hz, 80 ms |
| Bölge motifi | Üç pentatonik nota; tema numarasından seçilir (`PENTA[(i×3)%7]` …) |

- **Ses düzeyi.** Ambiyans bugünkü gibi kalır. Yeni seslerin tepe kazancı .06'yı geçmez. Rüya sırasında arayüz sesleri yarım düzeyde çalar. 🔊 kapalıysa hiçbiri çalmaz (`sesAyari` aynı ayar).

## 4.6 Dokunma geri bildirimi
- **Titreşim** (`titre`, Ayarlar'daki titreşim açıksa):

| Olay | Desen |
|---|---|
| Dokun | 6 ms |
| Kazan | `[20, 50, 20]` (var) |
| Dağıl | `[40, 40, 80]` (var) |
| Sandık açılışı | `[15, 30, 15, 30, 60]` |
| Rozet | `[10, 40, 10]` |
| Albüm parçası | 12 ms |

- **Görsel:**
  - Rüya tuvaline her dokunuşta parmağın altında yumuşak bir halka belirir: beyaz %35, 250 ms'de 8 → 22 birim. Modülün kendi geri bildirimi bunun üstüne gelir.
  - Odadaki balon, kâğıt ay, sandık ve çerçeve dokununca 120 ms'de %6 küçülüp geri büyür.
  - DOM düğmeleri bugünkü gibi davranır (`:active` ölçek).
- **Kural.** Her dokunuşa ses **ya da** titreşimle birlikte bir görsel yanıt verilir. Yanıtsız dokunuş olmaz. Kilitli balona dokunulursa bugünkü "sırayla" balonu çıkar ve balon kısa bir sallanma yapar.

## 4.7 Bugünkü ekranlarda görülen sorunlar
Ekran görüntüleri § 0.6'daki klasördedir.

| # | Sorun | Ekran | Çözüm |
|---|---|---|---|
| 1 | Girişte açıklama yazısı odadaki balonların, rüya resimlerinin ve yıldızların üstünden okunuyor ("★★★" yazının arkasında). Kedi (kahraman) düğmelerin arkasında kalıyor. 🌙 emoji logosu platforma göre değişiyor. | `375-1-giris.png`, `1280-1-giris.png` | § 1.1.8: koyu perde ve bulanıklık, çizilmiş kedili logo, dönen oyuncuda sade giriş |
| 2 | Odada 2. balon pencere pervazına biniyor. Balon numaraları ≈ 10 px. Kedi ile alt çubuk arası boş. Gün bitince ipucu balonu saati ve pencereyi örtüyor. | `375-2-oda.png`, `375-6-oda-bitti.png` | `BALON_YER[1].y` 248 → 258 ya da `x` 124 → 130 (pervaz y ≈ 214). Numara 14 birim. İpucu balonu odadayken `top` = pencerenin altı (≈ dünya y 222). |
| 3 | 1280'de lamba ışığı kesik: ışık dikdörtgeni `fillRect(g.x0, 250, 260, …)` görünen alanın soluna çiziliyor. Lamba ışıksız kalıyor ve dünya x ≈ −116'da dikey bir ışık kenarı görünüyor. Yan duvarlar bomboş. | `1280-2-oda.png` | Dikdörtgen lambanın çevresine taşınır (§ 1.1.9). Yan süsler ve vinyet. |
| 4 | Rüya giriş kartında "nasıl" metni 4–5 satır (7 yaş için uzun). Simge emoji. Kart açıkken 💡 ve ⟲ görünüyor. 1280'de 💡 ve ⟲ ekranın uzak köşelerinde, tahtadan ≈ 1000 px uzakta. | `375-3-ruya-kart.png`, `1280-3-ruya-kart.png` | § 1.1.4 ve § 1.1.9 |
| 5 | Oyunda izleyici kedi küçük ve hareketsiz; ekranın alt %20'si boş. | `375-4-oyun.png` | § 4.1.1: izleyici büyür ve tepki verir |
| 6 | Kazanma kartında karakter tepkisi yok (emoji fare). Yıldız etiketleri 11 px. İlerleme bilgisi yok (bölge, sandık). 1280'de 💡 ve ⟲ kart açıkken de görünüyor. | `375-5-kazanma.png`, `1280-5-kazanma.png` | § 1.1.5 |
| 7 | Dağıldı kartında kedi yok (💭 emoji). Metin "Kedi rüyadan düştü" diyor (ad yok). Cesaretlendirici bir şey söylenmiyor. | `375-9-dagildi.png` | § 4.1.1: üzgün → mutlu portre, adlı ve cesaretli metin |
| 8 | Albümde "Kapat" birincil düğme (degrade). Her sayfada tam genişlikte "Sayfayı paylaş", yani ekranda üç ikincil düğme. 1280'de ilk ve son resim sayfa kenarına değiyor. Masaüstünde gri, biçimsiz kaydırma çubuğu. Gün adı yok. | `375-7-album.png`, `1280-7-album.png` | § 1.1.7. `sayfaCiz`'de `R = Math.min(w / 12.5, …)` ve `x = w * (.11 + i * .195)`. Kaydırma çubuğu `scrollbar-width: thin; scrollbar-color: #b9a7e8 transparent`. |
| 9 | Ayarlarda erişilebilirlik ve öğretmen girişi yok. "Kapat" birincil. | `375-8-ayarlar.png` | § 1.1.2: üç yeni satır. "Tamam" birincil kalabilir; ekranın tek birincilidir. |
| 10 | Üst çubuk düğmeleri 38×38 (ölçüldü). 44 px kuralının altında. | `375-2-oda.png` | § 3.5 |
| 11 | `album.js sayfaPaylas` yedeği wa.me'yi açıyor (dış bağlantı) ve resmi kendiliğinden indiriyor. | (kod) | § 2.3 |
| 12 | Görüntü alanı yakınlaştırmayı engelliyor (`user-scalable=no`). | (kod) | § 3.5 |
| 13 | Tuval animasyonları azaltılmış hareket tercihini duymuyor (balon salınımı, Zzz, beyaz parlama, konfeti). | (kod) | § 3.5 |
| 14 | `kanepe` ipucu yalnız renge dayanıyor ("yeşilse zıpla"). | (kod) | § 3.5 |

---

# Kabul ölçütleri

Her madde için genel koşullar şunlardır:
- `test/index.html` testleri 0 başarısız.
- `cmp` ile `zorluk.js`, `cekicilik.js` ve `cekicilik.css` asıllarıyla aynı.
- `uykucu-v1` içeriği işlemden önce ve sonra karşılaştırılır: yalnız bugünkü alanlar değişmiş olmalı.
- Ekran görüntüsü 375×812 ve 1280×800'de, en az tr, de ve ar dillerinde alınıp bakılmış olmalı.
- Çevrim dışı açılış: hizmet çalışanı yeni dosyaları önbellekte tutuyor.

## Aşama 1
- **Giriş noktaları.**
  - Odada alt çubukta yalnız 📓 · birincil · 🗺️ var. ⚙️ üst çubukta.
  - Kâğıt ay, sandık ve çerçeve dokununca doğru ekranı açıyor ve görünmez düğme karşılıkları var.
  - Her ekranda en çok bir birincil düğme var.
  - Yeni öğe noktası görünüyor ve görülünce kayboluyor.
- **Harita.**
  - 25 tema tanımı var. 26. bölge "Minder Ovası II" adıyla ve gece sahnesiyle görünüyor.
  - `ilerleme()` eski planlı (n'siz) bir kayıtla doğru `seviye` ve `yildizlar` veriyor (test).
  - 20. bölüm bitince 2,5 sn'lik sahne, ardından çekirdek kutlaması, +1 🐾 ve kartpostal geliyor. 5. bölgede +3 🐾.
  - Sahne azaltılmış harekette durağan ve dokununca atlanıyor.
- **Sandık.**
  - 10 ⭐'da ilk sandık açılıyor ve +1 🐾 veriyor. 5. sandık +2 🐾 veriyor.
  - Can 9 iken ödül ⭐'a dönüyor ve bildirimi çıkıyor.
  - Eski oyuncu (ör. 900 ⭐) ilk açılışta bir yığın sandık görmüyor; ilk sandık taban + 10'da açılıyor.
  - Yarım gün silindiğinde harcanabilir ⭐ düşmüyor (K-7).
- **Albüm.**
  - 6 set, 63 öğe var. Her öğe çizimle görünüyor (emoji değil); eksikler gölge.
  - İlk 3★ pulu, poz, dost, hava ve hafta günü kazanımları tetikleniyor.
  - Set tamamlanınca süs açılıyor; süs zaten açıksa +2 🐾 veriliyor.
  - Defterdeki "📔 Albüm" düğmesi ve geri dönüş çalışıyor.
- **Rozetler.**
  - 25 rozet var, varsayılanlar kapalı. Her rozetin ilerleme çubuğu doğru.
  - Eski oyuncunun hak ettiği ilerleme ve seviye rozetleri ilk açılışta veriliyor.

## Aşama 2
- **Ay Rüyası.**
  - İki ayrı profilde (farklı port ya da `bellekDepo`) aynı gün aynı mekanik, yerleşim ve zorlukla açılıyor.
  - Pazartesi z .15, Cumartesi z .70.
  - İlk rüyadan önce gizli, sonra kâğıt ay görünüyor.
  - Sonuç kartında hamle, en az, ipucu ve süre var. Paylaşım metni panoya ya da paylaşım menüsüne gidiyor.
  - Kayda (`uykucu-v1`) bir şey yazılmıyor.
- **Seri.**
  - Art arda iki gün çözülünce 2 oluyor, bir gün atlanınca 0'a iniyor (çekirdek). En uzun seri korunuyor.
  - Gece 00.30'daki çözüm dünkü güne sayılıyor.
  - "Bozuldu" yerine "Yeni bir seri başlıyor" metni çıkıyor.
- **Bağlantı.**
  - `?bolum=342` başka bir profilde **aynı** rüyayı açıyor: `kanonik(342)` iki profilde aynı mekanik, tohum ve z (test).
  - Misafir kipte kayda yazılmıyor ve ilerleme atlamıyor.
  - Geçiş öncesi kayıtlı planlar bayt bayt aynı.
  - `?gun=` çekirdeğin günlük ekranını açıyor. Sorgu adresten siliniyor.
- **Süsler.**
  - 12 süs var. Fiyatlar doğru düşüyor (çekirdek).
  - Baş, yüz ve boyun süsleri 5 pozda (uyku, otur, ger, yürü, zıpla) ve `ters` / `siluet` durumunda doğru yerde.
  - Oda süsleri ilgili parçanın yerini alıyor. Maskot önizlemesi süsü gösteriyor.
  - Bulut, albüm ve renk seçicide süs çizilmiyor.
- **Mevsim.**
  - Tarih 9 Aralık → kış görünümü. 20 Aralık → kış ve yılbaşı (ışık zinciri, çam, kurdeleli sandık). 10 Ocak → yılbaşı süsleri yok.
  - Azaltılmış harekette ışıklar sabit.
  - Çekirdeğin `tarih` seçeneğiyle test ediliyor.
- **Paylaşım düzeltmesi.** wa.me yok, kendiliğinden indirme yok, kartın altında seri satırı var.

## Aşama 3
- **Bilgi kartları.**
  - 13 kart 16 dilde var. Oda ziyareti başına en çok bir kart çıkıyor; rüya ortasında hiç çıkmıyor.
  - Mini soru doğruysa beceri +3 ve çekirdeğin doğru tepkisi geliyor.
- **Beceriler.**
  - Yastık kulesini 3★ en az hamlede bitirmek planlama +8'e (tavan) yakın puan veriyor; misafir kip 0 veriyor.
  - Öğretmen ekranında çubuklar oynanışla artıyor.
- **Öğretmen ekranı.**
  - Çarpım kapısıyla açılıyor ve sıfırlama düğmesi yok.
  - Mola varsayılanı 20 dk; değiştirilebiliyor.
  - 20 dk sonra mola penceresi çıkıyor ve oyun duruyor.
- **Erişilebilirlik.**
  - Dört ayarın her biri hem DOM'da hem tuvalde görünür değişiklik yapıyor.
  - Renk körü dostu ayarında kanepe ✓/✗, yün ✕ ve sal bayrakları çiziliyor.
  - Bütün dokunma hedefleri ≥ 44 px (ölçüm betiği).
  - Klavyeyle yastık kulesi ve yumak şifresi baştan sona oynanabiliyor.
  - Yakınlaştırma serbest.

## Aşama 4
- **Kedi.**
  - Beş ifade beş tüy renginde okunuyor (görüntü kontağı).
  - Bekleme animasyonları süre aralıklarına uyuyor.
  - Kazanınca kedinin bulunduğu her rüyada `kutla`; yün yumağında köşeden bakan kedi.
  - Dağılınca üzgün → mutlu portre ve adlı metin.
- **Maskot.** Bütün çekirdek pencerelerinde (kart, kutlama, günlük, mola, süs) oyuncunun kedisi doğru renk ve süslerle çiziliyor; rüya halesi var.
- **Bulut, fareler, balık, kâğıt ay.** Tanımlanan tepkiler oynanışta görülüyor (kısa ekran kaydı ya da ardışık görüntüler).
- **Arayüz.**
  - En küçük yazı 13 px.
  - Balon dalış geçişi var; azaltılmış harekette solmaya iniyor.
  - Bütün yeni sesler ve titreşimler ilgili ayarla susuyor.
  - § 4.7'deki 14 sorunun her biri yeniden çekilen görüntülerde giderilmiş.
- **Başarım.**
  - 2019 düzeyi orta bir telefonda (ya da Edge'de 4× CPU yavaşlatmayla) odada 60 fps'ye yakın.
  - Bölge sahnesi 340×120 px'te ≤ 4 ms.
  - `kanonik(N)` < 1 ms.

---

# Ek A — Çekirdek önerileri (`cekirdekOnerileri`)

Kabul edilene kadar belgede yazan yedek kural geçerlidir.

1. **Albüm öğesi `rastgele: false`.** Öğe rastgele havuzdan çıkar, yalnız `albumVer` ile verilir. Ayrıca `albumVer(id, { sessiz: true })`: eski oyuncuya geriye dönük toplu kazanımda tek özet bildirim.
2. **Bölüm kipine göre sandık ve albüm yok.** Bugün sorun yok; kayıt için not.
3. **Maskot bağlamı.** `maskot.ciz` bağlamı bilsin: `d.baglam = "kart" | "kutla" | "gunluk" | "mola" | "susler"`. Mola penceresinde kedi gerinsin (`ger` pozu).
4. **Paylaşım satırları.** `paylasimSatirlari(k, sonuc) → [satır]` özelleştirmesi. Uykucu'nun § 2.1.4 biçimi için gerekli: mekanik satırı, `hamle/enAz`, ✅/▫️ takvim.
5. **Beceri verisi.** `bolumBitti` olayına verilen ek alanlar (`tur`, `enAz`, `deneme`) `beceriPuani`'ye olduğu gibi geçsin. Bugün çekirdek veriyi yeniden kurduğu için kayboluyor.
6. **Sandık ofseti.** `sandik.baslangic` (yıldız ofseti). Çekirdek sonradan eklendiğinde eski oyuncunun birikmiş yıldızı onlarca sandığı birden açmasın.
7. **Okul serisi.** "Hafta sonu seriyi bozmaz" seçeneği ve öğretmen ekranında anahtarı.
8. **Öğretmen eki.** `ogretmenEk: () => [{ baslik, satirlar: [{ simge, ad, deger }] }]`: oyuna özgü bölüm (Uykucu'da rüya türleri tablosu, "Sınıfta konuşun", ısrar göstergesi).
9. **Ödül dönüşü.** `odul(tur, miktar)` bir nesne döndürürse (`{ simge, metin }`) çekirdek kendi "+1 …" satırı yerine bunu göstersin. Can dolu olunca "+1 🐾" yanıltıcı oluyor.
10. **Harita satırı.** `bolgeSatir: 5`: bir bölgenin düğümleri 5'lik satırlarla dizilsin, satır başı etiketi (oyunun verdiği tarih) yazılabilsin. Uykucu'da 1 satır = 1 rüya günü.
11. **Mini soru sayacı.** Doğru yanıt sayısı (`sayac.kartDogru`) rozet koşullarına açılsın.
12. **Süresiz kip.** Öğretmenin açabileceği "süre yok" erişilebilirlik ayarı (`ayar("sureYok")`). Oyunlar zamanlayıcıyı buna göre durdurur; Uykucu'da yalnız mantık rüyalarında uygulanır.

---

# Ek B — Yeni metin aileleri (çeviri için)

Anahtar önerileri; Türkçe kaynak metinler belgenin ilgili bölümlerindedir.
- **`cek.*` (arayüz).**
  - `cek.can` ("can"), `cek.ayRuyasi` ("Ay Rüyası"), `cek.ayYeni` ("Yeni: Ay Rüyası! Bugün herkes aynı rüyayı görüyor 🌙")
  - `cek.ayTamam` ("Ay Rüyası tamam!"), `cek.hamleEnAz` ("{n} hamle (en az {m})"), `cek.deneme` ("{n} deneme")
  - `cek.seriYeni` ("Yeni bir seri başlıyor 🌱"), `cek.misafirUst` ("🤝 Arkadaşından gelen rüya · Bölüm {n}"), `cek.misafirNot` ("Bu rüya senin ilerlemeni değiştirmez.")
  - `cek.aniUst` ("🕰️ Anı rüyası · {tarih}"), `cek.aniNot` ("Defterdeki yıldızlar değişmez.")
  - `cek.bolgeTamamla` ("🎉 Bölgeyi tamamla"), `cek.yeniBolge` ("Yeni bölge!"), `cek.canDolu` ("Canların dolu!"), `cek.canYildiz` ("Yerine +{n} ⭐ kazandın")
  - `cek.tekrarHosgeldin` ("Tekrar hoş geldin! {ad} seni bekliyor."), `cek.olsun` ("Olsun {ad}! Bir daha deneyelim."), `cek.nefes` ("Bir nefes al. 💡 İpucu yardım eder; rüyayı yine bitirirsin.")
  - `cek.kolayGorunum` ("♿ Kolay görünüm ve mola"), `cek.ogretmen` ("🎓 Öğretmen / Veli"), `cek.resmiKaydet` ("💾 Resmi kaydet"), `cek.nasil` ("Nasıl oynanır?"), `cek.yilbasi` ("🎆 Yeni yılın ilk rüyası!")
- **`r.<tur>.kisa`:** 10 tek satırlık özet. Örnek: Yastık kulesi → "Kuleyi kedinin yatağına taşı; büyük yastık küçüğün üstüne konmaz."
- **Değişen metin:** `ui.album` / `ui.albumBaslik` → "Rüya Defteri", `ui.albumBos` → "Defter henüz boş…" (anahtarlar aynı). `ui.sebepDustu` → "{ad} rüyadan düştü."
- **Bölge adları:** `bolge.1` … `bolge.25`.
- **Albüm öğeleri:** `album.<id>` (pul adları şablonla: `album.pul` = "{ad} pulu"). Haftanın günleri `Intl` ile adlanır.
- **Set adları:** `set.pul`, `set.yer`, `set.poz`, `set.dost`, `set.pencere`, `set.hafta`.
- **Rozetler:** `rozet.<id>.ad`, `rozet.<id>.acik`. **Süsler:** `sus.<id>`.
- **Bilgi kartları:** `kart.<id>.baslik`, `.metin`, `.hayat`, `.soru`, `.s1`, `.s2`, `.s3`.
- **Karakter adı:** `kar.bulut` ("Bulut").
