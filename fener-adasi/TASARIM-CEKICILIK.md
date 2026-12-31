# Fener Adası — Çekicilik, Eğitim ve Karakter Tasarımı

Sürüm 1 · 9 Aralık 2026 · Yalnız tasarım belgesidir; kod içermez.
Uygulama 4 aşamada yapılır: **(1)** harita, sandık, albüm, rozetler · **(2)** günlük, seri, paylaşım, bağlantı, süsler, mevsim · **(3)** eğitim ve erişilebilirlik · **(4)** karakterler ve arayüz cilası. Belge bu sırayla bölümlenmiştir. Metinlerin yalnız Türkçesi yazıldı; uygulayıcı 16 dile (tr en de fr it es pt nl pl ru zh ja ko ar hi id) çevirir, yer tutucular (`{n}`, `{ad}` …) her dilde aynı kalır, Arapça sağdan sola.

Ekran görüntüleri (bu belge için 8781 portunda, başsız Edge, 375×812 ve 1280×800):
`C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/fener-cekim-ekran/` — `giris-*.png`, `oyun1-*.png`, `kutlama-*.png`, `kazanma-*.png`, `album-*.png`, `album-alt-*.png`, `mektup-*.png`, `oyun61-karanlik-*.png`, `oyun61-yak-*.png`, `oyun150-*.png` (`*` = 375 ya da 1280).

---

## 0. Okumadan önce

### 0.1 Hedef

Kurucunun üç isteği bu oyunda şöyle karşılanır:

1. **Çok güzel:** Her bölgenin kendi renk ve süs kimliği olan, mevsime göre değişen, yaşayan bir takımada. Ada sahnesi zaten oyunun en güçlü yanı (gerçek saate göre gece/gündüz); onu büyütüyoruz.
2. **Karakterler ve deneyim:** Rehber kedi **Fitil**, uyuyan (uyandırılmaması gereken) sevimli korsanlar, ışık alınca sevinen gemiler, ışığıyla duygusunu gösteren fener.
3. **Okulda öğretici:** Işığın doğrusal yayılması, yansıma yasası, gölge, prizma ve renkler, sis, deniz fenerleri ve denizcilik, Mors ile ışıkla haberleşme; zihinde canlandırma ve plan yapma ("karanlıkta kur, sonra yak" zaten bunun için kusursuz bir mekanik).

### 0.2 Bu oyuna özgü değişmez kurallar

- **Bölüm üretimi değişmez.** Bölge teması, mevsim, süsler ve karakterler yalnız ÇİZİMİ etkiler. `parametre(no)`, `bolumOlustur(no)` (günlük bulmaca için yalnız isteğe bağlı parametre eklenir, § 2.A.2), `yerlesimUret`, `hediyeSec(no, i)`, `MEKTUP_BOLUM` ve `zorluk.js` aynı kalır; aynı numara hep aynı bölümdür.
- **Kayıt:** `fener-adasi-v1` (`KAYIT`) okunur; oyunun bugün yazdığı alanlar (seviye, yildiz, ada, mektup, yag, seri, ses, ipucu, adaAd, gemi) bugünkü gibi kalır. **Bütün yeni veriler çekirdeğin oyuna ayırdığı yeni anahtara yazılır** (§ 8). Dikkat: `kayitDuzelt()` bilinmeyen hediye türlerini (`HEDIYE`'de olmayan) ve 8'den büyük mektup numaralarını **siler**. Bu yüzden anıtlar, seyir defteri sayfaları ve yeni koleksiyon öğeleri eski kayda asla yazılmaz.
- **Ad çakışması:** `kayit.seri` bugün "3 bölüm üst üste hedefte" yağ serisidir. Günlük bulmaca serisi çekirdekte, ayrı adla tutulur; arayüzde ikisi asla aynı sözcükle gösterilmez (yağ serisi: "üst üste hedefte", günlük seri: "fener nöbeti").
- **Determinizm (önemli):** `bolumOlustur` içinde `performance.now() - basla > 450` süre sınırı var. Yavaş okul tabletinde (ya da yüklü bir bilgisayarda) bu sınıra varılırsa aynı numara **farklı bölüm** üretir. Günün bulmacası ("herkes aynı bulmaca") ve `?bolum=342` bağlantısı için bu kabul edilemez. Öneri: süre sınırı kaldırılır, yalnız deneme sayısı (zaten en çok 160) sınır olur; üretim uzun sürerse "Fener hazırlanıyor…" göstergesi (Fitil fitili yakıyor) gösterilir. Masaüstünde hiçbir bölüm sınıra varmadığı için (PROJE-PLANI) bu değişiklik bugünkü bölümleri değiştirmez. Ölçüm: § 4.D-12.
- **Dış bağlantı yok:** `adaPaylas()` paylaşma menüsü yoksa `window.open("https://wa.me/…")` açıyor. Bu, okul ve çevrim dışı kuralına aykırı; aşama 2'de kaldırılır (§ 2.C).
- **Reklam, satın alma, izleme yok;** süsler yalnız yıldızla; süreli (kaçırılırsa bir daha gelmeyen) satın alınabilir öğe yok. Mevsim süsleri bedavadır ve kendiliğinden gelir.
- **Ekran başına tek birincil düğme** (altın, `.birincil`). Oyun ekranında karanlık bölümde birincil 🔥 Yak'tır; aydınlık bölümde birincil düğme yoktur (eylem ızgaranın kendisidir).

### 0.3 Yeniden kullanılacak mevcut parçalar

| Dosya | İşlevler / veriler | Yeni kullanım |
|---|---|---|
| `ada.js` | `HEDIYE[t].ciz(c,x,y,s,z,ip,v,ozel)`, `HEDIYE_SIRA`, `hediyeSec`, `cesit`, `hediyeIkon(tur,boy)` | Albüm A seti, silüetler, kedi çeşitleri |
| `ada.js` | `adaCiz(c,X,Y,W,H,o)`, `adaGeo`, `adaYuvasi`, `adaIskele`, `adaYuzey`, `FENER_U`, `palet()`, `gunDurumu()`, `RENK`, `YILDIZ` | Ana ekran ada sahnesi, bölge ufku, mevsim, süsler, bölge sonu sahnesi |
| `ada.js` | `gemiYan(c,x,y,s,a,z)`, `paylasimKarti(d)`, `sigdirYaz`, `daire`, `cizgi` | Gemi türleri (yan), paylaşım resmi |
| `game.js` | `haritaCiz`, `kayaCiz`, `aynaCiz`, `prizmaCiz`, `camCiz`, `fenerCiz`, `gemiUstCiz`, `korsanCiz`, `sisCiz`, `isinCiz`, `zincirCiz`, `zincirHalka`, `golgeCiz` (son yakışın izi) | Bilgi kartı çizimleri, tema çerçevesi, karakter ifadeleri, renk körü işaretleri |
| `game.js` | `kazandi()`, `kartCiz()`, `albumCiz()`, `mektupAc(n)`, `balon(m,sure,rozet)`, `ogretici()`, `ses*` (`sesCevir`, `sesGemi`, `sesDuduk`, `sesHediye`, `sesIpucu`, `sesGeri`, `sesYak`), `titre(d)`, `parcacikEkle` | Olay kancaları, yeni sesler, Fitil konuşmaları |
| `yag.js` | `yagEkle(n)`, `yagHarca()`, `yagOdulHesapla(d)`, `YAG_UST = 9` | Sandık ve bölge ödülü (üst sınıra saygılı) |
| `egitim/ornek-oynanis.js` | el imleci + altyazı motoru | "Nasıl oynanır?" (ayarlar menüsünden) |

Ad çakışmasına dikkat: yeni silüet yardımcısının adı `golgeCiz` OLAMAZ (var); `siluetIkon` kullanılır.

### 0.4 Oyunun çekirdeğe bildireceği olaylar

Çekirdek (`cekicilik.js`) beceri, rozet, seri, oynama süresi ve öğretmen ekranını kendi tutar; oyun yalnız olay bildirir:

| Olay | Ne zaman | Veri |
|---|---|---|
| `bolumBitti` | `kazandi()` sonunda | `{ no, yildiz, ipucu: ipucuAlindi, yakma, hamle, par, karanlik, mekanik: [...], korsanUyandi: bool, tekrar: bool, misafir: bool, gunluk: bool, sureSn }` |
| `yakis` | her yakışta ışık sonuna varınca (`isinIlerle`, `yakmaBildirildi`) | `{ a: ışık alan gemi, b: gemi sayısı, korsan: uyanan korsan sayısı }` |
| `ipucu` | `ipucu()` yağ harcayınca | `{ no }` |
| `bilgiKarti` | kart açıldı / soru cevaplandı | `{ id, dogru: bool, ilkDeneme: bool }` |
| `bolgeBitti` | bölge sonu sahnesi açılınca | `{ bolge, yildiz, ucYildizHepsi: bool }` |
| `kesif` | Mors işareti, Fitil'i sevme, ada adı verme | `{ tur }` |
| `uygunAn` | bölüm sonu kartı kapanıp yeni bölüm başlamadan | (mola hatırlatıcısı yalnız burada çıkar) |

---

## 1. Giriş noktaları ve ekran yapısı

### 1.1 İlkeler

- Bugünkü giriş ekranında 1 birincil + 3 ikincil düğme var (`giris-375.png`); yeni özellikler düğme olarak eklenirse ekran boğulur. Bunun yerine **alt sekme çubuğu** (yalnız menü ekranlarında, oyun sırasında yok) ve **ayarlar menüsü** gelir.
- Oyun ekranının üst çubuğundaki 4 küçük düğme (🕯️, 🔊, 🏝️, 🌐; 38×34 px, 44 px kuralının altında) sadeleşir: ses ve dil ⏸ menüsüne taşınır; ada için ada şeridine dokunmak zaten yeter.
- Her ekranda en çok bir altın birincil düğme. Geri dönüş her zaman sol üstte ◀ (44×44), Arapçada sağ üstte ▶.

### 1.2 Ekran akışı

```
Açılış ──► Ana ekran (🏠 Fener) ──[birincil: Devam et · Bölüm N]──► Oyun
   │          ├─ Günün bulmacası kartı ───────────────────────────► Günlük ekranı ─► Oyun (günlük)
   │          ├─ Sandık şeridi ───────────────────────────────────► Sandık açılışı
   │          └─ ⚙️ Ayarlar: Dil · Ses · Titreşim · Erişilebilirlik · Nasıl oynanır? · Öğretmen/veli köşesi
   ├─ 🗺️ Harita  : 50 bölge, bölüme dokun → Oyun (tekrar) · sandık
   ├─ 📖 Albüm   : Ada · Koleksiyon · Hikâye · Rozetler
   └─ 🎨 Süsler  : önizleme + yıldızla alma
Oyun ──► Kazanma kartı ──► (bölge sonuysa) Bölge sonu sahnesi ──► sonraki bölüm
  ◀ (Harita) · ⏸ (Menü: Devam · Ses · Dil · Ayarlar · Ana ekran)
?bolum=342 ──► Arkadaş bölümü kartı ──► Oyun (misafir) ──► kendi bölümüne dön
```

### 1.3 Alt sekme çubuğu

Dört sekme, her biri simge + kısa yazı, yükseklik 64 px (güvenli alan payı eklenir), etkin sekme altın çizgi + kalın yazı (renk tek başına bilgi taşımaz):

`🏠 Fener` · `🗺️ Harita` · `📖 Albüm` · `🎨 Süsler`

Günlük bulmaca sekme değildir; Fener ekranında ve Harita'nın üstünde kart olarak durur (her gün bir kez oynanan şey için sekme fazla). Rozetler Albüm'ün dördüncü bölümüdür. Öğretmen ekranı ayarların içindedir (kapı sorusuyla).

Yeni bir şey olduğunda (açılmayı bekleyen sandık, yeni rozet, alınabilecek süs) sekmenin simgesinde küçük nokta + sayı çıkar; nokta tek başına değil, sayı da yazılır.

### 1.4 375 px yerleşim taslakları

Ölçüler CSS pikseli; 375×812 hedef, 375×667'de de sığmalı (dikey kaydırma yalnız Harita, Albüm, Süsler ve öğretmen ekranında).

**Ana ekran (🏠 Fener)**

```
┌──────────────────────────── 375 ─────────────────────────────┐
│ "Martı Burnu" (ada adı, 17 px, dokun → Albüm/Ada)    [⚙️]44  │ 56
├──────────────────────────────────────────────────────────────┤
│  ╭──────────── canlı ada sahnesi (adaCiz) 343×190 ────────╮  │
│  │  fener · anıtlar · son hediyeler · Fitil (dokun: miyav)│  │ 190
│  ╰─────────────────────────────────────────────────────────╯  │
│                     Fener Adası  (34 px)                      │
│        Bölge 3 · Pirinç Liman · ★ 41/60   (15 px)             │
│  ┌──────────────────────────────────────────────────────┐    │
│  │            Devam et · Bölüm 45      (BİRİNCİL)       │    │ 56
│  └──────────────────────────────────────────────────────┘    │
│  ┌ 🗓️ Günün bulmacası · Çarşamba (orta) · 🕯️ 5 gün   › ┐    │ 64
│  └──────────────────────────────────────────────────────┘    │
│  ┌ 🎁 Sandık  ★ 34 / 45  ▓▓▓▓▓▓▓░░░                   › ┐    │ 48
│  └──────────────────────────────────────────────────────┘    │
│  ▶ Nasıl oynanır?  (yalnız ilk 3 bölümde görünen metin düğme) │ 44
├──────────────────────────────────────────────────────────────┤
│  🏠 Fener  │  🗺️ Harita  │  📖 Albüm  │  🎨 Süsler           │ 64
└──────────────────────────────────────────────────────────────┘
```

İlk açılışta (kayıt yok): birincil "Feneri yak", Fitil ada sahnesinde el sallar ve tek balonla kendini tanıtır; günlük kartı "11. bölümden sonra açılır 🔒" yazar (gri değil, kilit simgeli).

**Oyun ekranı**

```
┌──────────────────────────────────────────────────────────────┐
│ [◀]  ⚡ 45  Bölüm 45                        [🕯️ 5]  [⏸]      │ 52  (◀ ⏸ 44×44)
│            Hamle 2 · Hedef 4 · 🔥 1   (15 px)                 │
├──────────────────────────────────────────────────────────────┤
│ ada şeridi 84–170 px: fener, anıtlar, Fitil; Fitil balonu     │
│ BURADA açılır, ızgarayı örtmez                                │
├──────────────────────────────────────────────────────────────┤
│        ızgara 7×9 (375 px'te hücre ≈ 50 px)                   │
├──────────────────────────────────────────────────────────────┤
│ aydınlık bölüm: [↶ Geri al] [⟲ Baştan] [💡 İpucu · 🕯️1]       │ 56
│ karanlık bölüm: [↶] [⟲] [💡 🕯️1]  [🔥 Yak ─────── BİRİNCİL]   │ 56
└──────────────────────────────────────────────────────────────┘
```

Karanlık bölümde Geri al ve Baştan yalnız simgeli (48×48, `aria-label` ile), böylece Yak geniş ve tek birincil olur; bugünkü dört eşit düğmede "İpucu 🕯️1" iki satıra kırılıyor (`oyun61-karanlik-375.png`).

**Kazanma kartı (alt yarı)**

```
┌──────────────── kart (343 genişlik) ────────────────┐
│        ★        ★        ☆      (44 px)              │
│    gemiler   ilk yakış  hedef   (13 px, bugün 11,5)  │
│                 Harika!          (26 px)             │
│          🔥 2 yakış · 7 hamle    (15 px)             │
│          [ +1 🕯️  İlk yakışta! ]                     │
│   Gemilerin bıraktıkları:  [🌼 Çiçekler] [🐈 Kedi]   │
│   [❓ Fitil'in sorusu]   (yalnız yeni bilgi kartı varsa)│
│   [📤 Paylaş]            (ikincil, küçük)            │
│   [        Sonraki bölüm        ]  (BİRİNCİL)         │
└──────────────────────────────────────────────────────┘
```

📤 Paylaş tek düğmedir; dokununca iki seçenekli küçük sayfa açar: "Adanın resmi" · "Bu bölümü arkadaşına gönder". Bölge sonu bölümünde birincil "Bölge ödülünü aç" olur.

**Duraklat menüsü (⏸)** — ortada kart: `Devam et` (birincil) · `🔊 Ses: Açık` · `🌐 Dil: Türkçe` · `⚙️ Ayarlar` · `🏠 Ana ekran`. Her satır 52 px.

**1280 px:** Bugün `#uygulama` 560 px'lik bir sütun; iki yanda 360'ar px düz koyu boşluk kalıyor (`giris-1280.png`, `oyun1-1280.png`). Öneri: (a) menü ekranlarında iki sütun (sol: harita/albüm listesi, sağ: ayrıntı ve ada sahnesi), (b) oyun ekranı ortada kalır ama iki yandaki boşluğa bölge temasının geniş ufku çizilir (ayrı arka plan tuvali, saniyede en çok 30 kare, azaltılmış harekette sabit). Alt sekme çubuğu 1280'de sol dikey menüye dönüşür.

### 1.5 Aşamalara göre giriş noktaları

| Aşama | Eklenen giriş noktası |
|---|---|
| 1 | Alt sekme çubuğu (Fener, Harita, Albüm; Süsler sekmesi aşama 2'de açılır), Ana ekran, sandık şeridi, oyun üst çubuğunda ◀ |
| 2 | Günlük kartı, 🎨 Süsler sekmesi, 📤 Paylaş sayfası, `?bolum=` açılış kartı, mevsim görünümü |
| 3 | ⚙️ Ayarlar → Erişilebilirlik, Öğretmen/veli köşesi; kazanma kartında ❓ Fitil'in sorusu; bilgi kartları |
| 4 | Fitil her ekranda; ⏸ menüsü; 1280 iki sütun ve geniş ufuk |


---

# AŞAMA 1 — Harita, sandık, albüm, rozetler

## 1.A Bölge haritası

1000 bölüm = **50 bölge × 20 bölüm**. Bölge k: bölüm `20k−19 … 20k`. Bölgenin son bölümü her zaman `20k`'dır; `zorluk.js`'te bu, dişin 10. bölümüdür, yani hep **⚡ zor**; her 5. bölgenin sonu (100, 200, … 1000) **⚡⚡ çok zor**. Bölge sonu feneri bu yüzden haritada her zaman ⚡ işaretli büyük düğümdür; 5, 10, 15 … 50. bölgeler "büyük final" bölgeleridir.

### 1.A.1 Temalar (13)

Tema yalnız görünüştür; bölümü değiştirmez. Renkler oyunun gece/gündüz paletine (`RENK.su1/su2`) en çok %25 karıştırılır ve su açıklığı sınırlanır (L* ≤ 35): ışın renkleri (beyaz, sarı, kırmızı, yeşil) her temada öne çıkmalı (kabul: ışın/su karşıtlığı ≥ 3:1, gündüz ve gece).

| Kimlik | Tema adı | Su tonu (üst → alt) · vurgu | Izgara çerçevesi (`haritaCiz`) | Köşe süsü (4 köşe) | Ada ufku (`adaCiz` arka planı) | Bölge anıtı |
|---|---|---|---|---|---|---|
| `sis` | Sis Koyu | #2c4a63 → #132638 · #cfd8e3 | eski ahşap (bugünkü #7a5230) | halat düğümü | uzak kaya silüetleri, yatay sis tülü | Sis çanı şamandırası |
| `kristal` | Kristal Mağara | #3a2f6b → #16173a · #b79cff | kristal kenar (açık mor çizgi, kısa parıltı) | kristal kümesi | mağara ağzı, sarkıtlar | Kristal kule (içinden küçük gökkuşağı) |
| `liman` | Pirinç Liman | #23465a → #0f2433 · #e8ac42 | perçinli pirinç | dişli + çapa | vinç, dalgakıran | Liman feneri (iskele ucunda kırmızı kule) |
| `korsan` | Korsan Boğazı | #1f2c4d → #0c1226 · #c8312c | koyu tahta + ip | hazine sandığı | kayalık boğaz, uzakta uyuyan kara yelken | Uykucu korsan gemisi (demirli, "zzz") |
| `kehribar` | Kehribar Sisi | #4a4a3a → #1e2216 · #ffbe40 | bal rengi cam | sis düdüğü | sis bankı, şamandıralar | Sis düdüğü evi |
| `gokkusagi` | Gökkuşağı Lagünü | #1e5a6e → #0c2a3a · çok renkli | vitray (renkli cam parçaları) | renkli deniz camları | gökkuşağı yayı, küçük şelale | Vitray gözlem köşkü |
| `marti` | Martı Kayalıkları | #2f5d7a → #12304a · #f4f1ea | taş | martı yuvası | beyaz yalıyar, uçan martılar | Martı yuvası kayası |
| `mercan` | Mercan Resifi | #1f6f7a → #0d3a48 · #ff8fa3 | dizili deniz kabukları | denizyıldızı | sığ su, mercanlar, kaplumbağa | Gelgit havuzu (denizyıldızlı) |
| `koy` | Balıkçı Köyü | #3a4f6e → #1a2338 · #ff9a4d | ağ örgüsü | balık sepeti | renkli köy evleri, kayıklar | Balıkçı kulübesi ve ağ askısı |
| `buzul` | Buzul Denizi | #3d6d8c → #16304a · #dff4ff | buz (yarı saydam, kırağı) | fok | buzdağları, kuzey ışığı | Kardan fener |
| `yildiz` | Yıldızlı Takımada | #1a2550 → #070b22 · #ffe08a | takımyıldız çizgileri | pusula gülü | takımyıldızlar, Kutup Yıldızı | Küçük gözlemevi (teleskoplu kubbe) |
| `firtina` | Fırtına Burnu | #2e4a4a → #101e20 · #9fd6c8 | ıslak ahşap, damlalar | şimşekli bulut | büyük dalgalar, uzak şimşek (azaltılmış harekette yok) | Rüzgâr ölçer kulesi |
| `yesil` | Yeşil Işık Kayası (final) | #1e4a3a → #0a2018 · #78ff96 | yeşil camlı pirinç | yeşil lamba | haritada olmayan kaya, Yusuf'un kulübesi | Yeşil fener + Meltem ile Yusuf'un teknesi |

Anıtın **katı** (1–5) temanın kaçıncı kez tamamlandığıdır: kat arttıkça anıta bayrak, ışık, ikinci kat, renk eklenir (aynı çizim işlevi `anitCiz(c, tema, kat, x, y, s, z, ip)`, `kat` parametresiyle). `yesil` temasında yeşil ışık mekaniğiyle karışmaması için su tonu en koyu sınırda tutulur ve renk işaretleri (§ 3.D) zorunludur.

### 1.A.2 50 bölge

Tema sütunundaki sayı, temanın kaçıncı tekrarı olduğudur (ör. "liman 3"). İlk 8 bölge mekanik tanıtımlarıyla hizalıdır.

| Bölge | Bölümler | Ad | Tema | Not |
|---|---|---|---|---|
| 1 | 1–20 | Sisli Koy | sis 1 | 1–10 temel oyun · 11 karanlıkta kur, sonra yak |
| 2 | 21–40 | Kristal Mağara | kristal 1 | 21 prizma |
| 3 | 41–60 | Pirinç Liman | liman 1 | 41 zincirli aynalar |
| 4 | 61–80 | Korsan Boğazı | korsan 1 | 61 korsan gemisi |
| 5 | 81–100 | Kehribar Sisi | kehribar 1 | 81 sis + sarı cam · 100 ⚡⚡ |
| 6 | 101–120 | Gökkuşağı Lagünü | gokkusagi 1 | 111 renkli ışık |
| 7 | 121–140 | Martı Kayalıkları | marti 1 | |
| 8 | 141–160 | Büyük Liman | liman 2 | 141 üçlü zincir |
| 9 | 161–180 | Mercan Resifi | mercan 1 | |
| 10 | 181–200 | Balıkçı Köyü | koy 1 | 200 ⚡⚡ |
| 11 | 201–220 | Buzul Denizi | buzul 1 | |
| 12 | 221–240 | Yıldızlı Takımada | yildiz 1 | |
| 13 | 241–260 | Fırtına Burnu | firtina 1 | |
| 14 | 261–280 | Sessiz Sis Körfezi | sis 2 | |
| 15 | 281–300 | Ametist Mağarası | kristal 2 | 300 ⚡⚡ |
| 16 | 301–320 | Kayıp Hazine Koyu | korsan 2 | |
| 17 | 321–340 | Bal Rengi Kıyı | kehribar 2 | |
| 18 | 341–360 | Deniz Camı Plajı | gokkusagi 2 | |
| 19 | 361–380 | Kuzey Işıkları Körfezi | buzul 2 | |
| 20 | 381–400 | Kaplumbağa Lagünü | mercan 2 | 400 ⚡⚡ |
| 21 | 401–420 | Dalgakıran Feneri | liman 3 | |
| 22 | 421–440 | Kırlangıç Yalıyarı | marti 2 | |
| 23 | 441–460 | Kayıkçılar Köyü | koy 2 | |
| 24 | 461–480 | Pusula Adaları | yildiz 2 | |
| 25 | 481–500 | Şimşek Kayası | firtina 2 | 500 ⚡⚡ |
| 26 | 501–520 | Gümüş Sis Koyu | sis 3 | |
| 27 | 521–540 | Kuvars Tüneli | kristal 3 | |
| 28 | 541–560 | Kara Yelken Geçidi | korsan 3 | |
| 29 | 561–580 | Kehribar Şamandıraları | kehribar 3 | |
| 30 | 581–600 | Prizma Şelalesi | gokkusagi 3 | 600 ⚡⚡ |
| 31 | 601–620 | Buz Sarayı Kıyısı | buzul 3 | |
| 32 | 621–640 | Yunus Resifi | mercan 3 | |
| 33 | 641–660 | Eski Tersane | liman 4 | |
| 34 | 661–680 | Albatros Tepesi | marti 3 | |
| 35 | 681–700 | Fenerciler Köyü | koy 3 | 700 ⚡⚡ |
| 36 | 701–720 | Kutup Yıldızı Burnu | yildiz 3 | |
| 37 | 721–740 | Dev Dalga Boğazı | firtina 3 | |
| 38 | 741–760 | Sis Çanı Adası | sis 4 | |
| 39 | 761–780 | Yakut Mağarası | kristal 4 | |
| 40 | 781–800 | Papağan Koyu | korsan 4 | 800 ⚡⚡ |
| 41 | 801–820 | Altın Pus Kıyısı | kehribar 4 | |
| 42 | 821–840 | Renk Cümbüşü Adaları | gokkusagi 4 | |
| 43 | 841–860 | Buzdağı Geçidi | buzul 4 | |
| 44 | 861–880 | İnci Bahçesi | mercan 4 | |
| 45 | 881–900 | Işıklı Rıhtım | liman 5 | 900 ⚡⚡ |
| 46 | 901–920 | Postacı Martı Kayalığı | marti 4 | |
| 47 | 921–940 | Ufuk Köyü | koy 4 | |
| 48 | 941–960 | Samanyolu Takımadası | yildiz 4 | |
| 49 | 961–980 | Büyük Fırtına | firtina 4 | |
| 50 | 981–1000 | Yeşil Işık Kayası | yesil 1 | 1000 ⚡⚡ · hikâyenin sonu |

Metin anahtarları: `bolge.1` … `bolge.50` (ad), `tema.sis` … `tema.yesil` (tema adı). 1000'den sonraki bölümler (motor çalışır) "Açık Deniz" adlı sonsuz bölge olarak, temaları sırayla döndürerek gösterilir; anıt ve kartpostal vermez.

### 1.A.3 Görsel kimliğin uygulanışı

Oyun ekranında, oynanan bölümün bölgesinin teması şuralarda görünür (hepsi çizim katmanı):

1. **Izgara suyu:** `haritaCiz` içindeki `su` gradyanı, `palet()` rengine tema tonu karıştırılarak.
2. **Çerçeve:** `haritaCiz`'deki ahşap çerçeve (`#7a5230`, 5 px) temaya göre değişen yeni bir `cerceveCiz(c, tema, x, y, w, h)` işlevine taşınır; köşelere 28 px köşe süsü. Çerçeve ızgaranın DIŞINDA kalır, hücreleri örtmez.
3. **Ada ufku:** `adaCiz`'e `o.tema` eklenir; gökyüzü ile deniz arasındaki ufuk çizgisine temanın silüet katmanı çizilir (uzak adalar, buzdağı, köy, vinç). Mevcut gece/gündüz karışımı silüete de uygulanır.
4. **Zemin rengi** (`#uygulama` arka planı) temanın vurgusuyla çok hafif (`--tema-vurgu`, `cekicilik.css` değişkenleriyle aynı yol).

Kural: tema hiçbir zaman ışın, gemi bayrağı, cam ya da zincir renklerini değiştirmez (bunlar oyun bilgisidir).

### 1.A.4 Bölge sonu sahnesi ve ödülü

`20k`. bölüm kazanılınca kazanma kartında birincil "Bölge ödülünü aç" olur. Sahne 5–7 sn sürer, dokununca geçilir:

1. **0–1 sn:** Ada şeridi yumuşakça tam ekrana büyür (tuvalde `adaH → ch`).
2. **1–3 sn:** Temaya özgü konuk gemi ufuktan gelir (`gemiYan` + tema süsü): sis'te çanlı şamandıra botu, korsan'da el sallayan uyanık korsanlar bir sandık bırakır (kötü değiller, yalnız uykucular), buzul'da buz kıran, yıldız'da yıldız haritalı yelkenli, yesil'de Meltem ile Yusuf'un teknesi.
3. **3–5 sn:** Anıt adanın arka sırasında alttan yukarı "büyüyerek" belirir (maske + pırıltı), Fitil yanına zıplar, fener **üç kısa, bir uzun** yanıp söner (Meltem'in işareti).
4. **5–7 sn:** Ödül kartı: "Bölge 3 · Pirinç Liman aydınlandı!" · ödüller · ★ 52/60 · birincil "Yeni bölgeye yelken aç".

Azaltılmış harekette: tek kare (anıt yerinde, gemi iskelede) + ödül kartı, 1 sn'lik solma. Ses: yeni `sesBolgeSonu()` (pentatonik yükselen arpej + `sesDuduk` + yumuşak çan).

**Ödül (bölge başına):**

| Ödül | Koşul | Not |
|---|---|---|
| Tema anıtı (kat 1–5) | her bölge | Ana adanın arka sırasına kalıcı yerleşir (§ 1.A.6) |
| +2 🕯️ yağ | her bölge | `yagEkle(2)`; kandil doluysa "Kandil zaten dolu" yazılır, kayıp vurgulanmaz |
| Fener Kartı (Albüm G) | temanın ilk tamamlanışı | 13 kart |
| Seyir defteri sayfası (Albüm F) | 5, 10, 15 … 50. bölge | 10 sayfa |
| "Tam ışık" altın çerçeve | bölgenin 20 bölümü ★★★ | Harita kartında; rozet ilerlemesi (bölge sonradan tekrar oynanarak da kazanılır) |

Bölge sonu ödülü yalnız bir kez verilir; tekrar oynamada verilmez.

### 1.A.5 Harita ekranı çizimi

Fikir: **eski deniz haritası**, oyunun lacivert gece paletinde. Dikey kaydırılan 50 bölge kartı; yalnız seçili (varsayılan: şu anki) bölge açık.

```
┌──────────────────────────────────────────────────────────────┐
│ [◀]  Deniz Haritası                      🎁 ★ 34 / 45  [44]  │
├──────────────────────────────────────────────────────────────┤
│ ┌ 2 · Kristal Mağara        ✓  ★ 52/60  (kapalı kart 64 px) ┐│
│ ┌ 3 · Pirinç Liman             ★ 41/60 ────────────────────┐ │
│ │  🧭                                         (köşe süsü)   │ │
│ │  (41)━ ━(42)━ ━(43)                                       │ │
│ │                  ┃                                        │ │
│ │  (46)━ ━(45)⛵━ ━(44)        ⛵ = Fitil'in teknesi         │ │
│ │   ┃                                                       │ │
│ │  (47)━ ━(48) …                       🗼(60)⚡ bölge sonu   │ │
│ └──────────────────────────────────────────────────────────┘ │
│ ┌ 4 · Korsan Boğazı  🔒  (üstünde sis örtüsü)               ┐ │
├──────────────────────────────────────────────────────────────┤
│        [        Bölüm 45'i oyna        ]   (BİRİNCİL)         │
└──────────────────────────────────────────────────────────────┘
```

- **Rota:** 20 düğüm üç sütunlu yılan biçiminde (x = %22 / %50 / %78), satır aralığı 76 px → bölge tuvali ≈ 600 px. Düğümler kesikli rota çizgisiyle bağlı (`setLineDash`, tema vurgusunda).
- **Düğüm = şamandıra (48 px düğme):** bitmiş → tepesinde yanan küçük lamba, altında yıldızlar (dolu ★ / boş ☆ — biçim farkı, yalnız renk değil); şu anki → yanında Fitil'in teknesi sallanır, düğüm çevresinde nabız halkası; kilitli → sönük şamandıra, üstünde sis. Her 10. bölüm (⚡) baklava biçimli şamandıra, ⚡⚡ kırmızı-beyaz şeritli büyük şamandıra, 20. düğüm küçük fener.
- **Kilitli bölge kartı:** temanın renklerinde ama üstünde yavaşça kayan sis (`sisCiz` mantığı; azaltılmış harekette sabit). Bölge açılınca sis "kalkar" (0,8 sn).
- **Kapalı bölge kartı:** küçük tema çizimi (anıt silüeti), ad, ★ x/60, ✓ ya da 🔒, "Tam ışık" ise altın kenar.
- **Başarım:** yalnız görünen bölge tuvalleri çizilir (`IntersectionObserver`); düğümler tuvalin üstünde mutlak konumlu `<button>`'lar (erişilebilirlik ve 44 px için; `aria-label="Bölüm 45, 2 yıldız"`). Aynı anda en çok 3 açık bölge (≤ 60 düğme). Harita tuvali hareketsizken yeniden çizilmez (yalnız Fitil'in teknesi ve nabız halkası; saniyede en çok 30 kare).
- **Sandık:** sağ üstte sandık simgesi + ilerleme halkası; eşik geçilince sandık hafifçe sallanır ve parlar (§ 1.B).

### 1.A.6 Ada büyümesi sorunu ve çözümü

Bugün `ADA_GORUNUR = 60`: adada yalnız İLK 60 hediye çizilir. Bölüm başına en çok 2 hediye düştüğü için 30–40. bölümden sonra ada artık büyümez; dahası kutlamada yeni hediyeler `adaYuvasi(geo, k ≥ 60)` yuvasına uçar, indikten sonra çizilmez ve kaybolur (`album-375.png`: 88 hediye, adada 60). 1000 bölümlük oyunda bu ciddi bir hayal kırıklığıdır.

Çözüm (kayıt değişmeden; hediyenin bölgesi `Math.ceil(o.no / 20)` ile türetilir):

- **Ana ada** (oyun şeridi, ana ekran, paylaşım resmi): arka sırada anıtlar (bölge başına bir, en yenileri önde) + ön sıralarda **son 40 hediye**. Yeni hediye her zaman görünür bir yuvaya iner.
- **Takımada** (Albüm → Ada): her tamamlanmış bölge küçük bir adacık; o bölgede kazanılan hediyeler o adacıkta durur. 50 adacık deniz haritası düzeninde; dokununca adacık büyür.
- Bölge sonu sahnesinde tamamlanan adacık ufka, takımadaya "yelken açar" (kayıp değil, büyüme olarak anlatılır: "Adacığın takımadana katıldı!").

### 1.A.7 Tekrar oynama kuralları (ekonomi korunur)

- Haritada bitmiş bir bölüme dokunmak aynı bölümü açar. `kayit.seviye` değişmez.
- Yıldız artarsa `kayit.yildiz[no]` güncellenir (mevcut davranış: `Math.max`), artış kadar yıldız toplam ve harcanabilir yıldıza eklenir.
- Tekrar oynamada **hediye, mektup, yağ ve `kayit.gemi` artışı yok**; `yagOdulHesapla` hiç çağrılmaz (o işlev `kayit.seri`yi de değiştirir). Çözümü bilinen kolay bölümü tekrar tekrar oynayıp yağ toplamak böylece engellenir.
- Kazanma kartı tekrar oynamada "Yıldızın arttı! ★★ → ★★★" ya da "En iyi sonucun ★★★" yazar; birincil "Haritaya dön".

## 1.B Yıldız sandığı

**Para birimleri:** yıldız (bölüm başına en çok 3, kalıcı toplam) ve 🕯️ yağ (başlangıç 3, üst sınır 9; ipucu 1 yağ yakar; hedefte bitir +1, kusursuz +2, 3 üst üste +1). Sandık **yıldız vermez** (süs ekonomisi bozulmasın) ve yağı yalnız damla damla verir.

**Eşikler (toplam kazanılan yıldıza göre; süse harcanan yıldız düşülmez):**

| Sandık | 1 | 2 | 3 | 4 | 5 | 6 | 7 | … | k (k > 5) |
|---|---|---|---|---|---|---|---|---|---|
| Toplam ★ | 10 | 25 | 45 | 70 | 100 | 140 | 180 | … | 100 + 40·(k−5) |

Ortalama 2,4 ★/bölümle ilk sandık ≈ 4. bölümde, ikincisi ≈ 10., beşincisi ≈ 42.; sonra ≈ 17 bölümde bir. 1000 bölümün tamamında ≈ 77 sandık (günlük yıldızlar sandığı biraz hızlandırır).

**İçerik:**

| Sandık no | İçerik |
|---|---|
| Her sandık | 1 yeni **Deniz Hazinesi** (Albüm D; sabit sırayla, böylece öğretmen ve aile aynı ilerlemeyi görür) + **+1 🕯️** (kandil doluysa verilmez, "Kandil zaten dolu ✨" yazılır) |
| 6, 12, 18, 24 | Hazine olarak **Harita parçası** I–IV (dördü birleşince Yeşil Işık Kayası'nın yerini gösteren eski harita; hikâyeye bağlanır) |
| 5, 15, 30 | Ek olarak bir **nadir parıltı**: o sandıktaki hazine altın çerçeveli gelir ve albümde parlar (yeni öğe değil, görsel ayrım) |
| 25 ve sonrası (24 hazine bitince) | +2 🕯️ ve 1 **altın kabuk** (sayaç; 10 ve 25 altın kabukta "Hazine Avcısı" rozetinin kademeleri) |

**Denge:** Hedefte bitiren oyuncu zaten bölüm başına 1–2 yağ kazanıyor ve 9'da tavana değiyor; sandığın ≈ 17 bölümde bir verdiği 1 yağ onun için fark yaratmaz. İpucuya sık başvuran çocuk için küçük bir güvenlik ağıdır. Yıldız verilmediği için süs fiyatları anlamını korur. Sandık süresiz bekler; birden fazla sandık birikirse "2 sandık seni bekliyor" yazar; 3 ve üstünde ikincil "Hepsini aç" düğmesi tek tek tören yerine kısa bir sıra gösterir (eski oyuncularda çok sandık birikmiş olabilir, § 8).

**Arayüz ve çizim:** Sandık ekranında tek birincil: "Aç". `sandikCiz(c, x, y, s, acik, parilti)` — `HEDIYE.sandik.ciz` çiziminin büyütülmüşü + açılan kapak. Akış: 3 hafif sallanma (0,6 sn) → kapak açılır, altın ışık huzmesi → öğe yükselir ve döner → adı ve "Albüme eklendi" → Fitil zıplar. Ses `sesSandik()` (iki tahta "tok" + pentatonik pırıltı), titreşim `titre([20, 40, 20])`. Azaltılmış harekette: kapak açık hâline solma, öğe yerinde.

## 1.C Albüm

Albüm dört bölümdür (sekme düğmeleri 44 px): **Ada** · **Koleksiyon** · **Hikâye** · **Rozetler**. Her set bir başlık kartıyla başlar: ad, `9/12`, ilerleme çubuğu (yanında sayı da yazılı), set ödülü (kazanıldıysa ✓). Öğe kutuları 3 sütun (375'te ≈ 104 px, çizim 56 px — bugün 34 px; "Sokak feneri" ve "Bank" simgeleri neredeyse görünmüyor, `album-375.png`).

**Eksik öğe = silüet:** Öğenin kendi çizim işlevi bir ara tuvale çizilir, sonra `globalCompositeOperation = "source-in"` ile koyu lacivert (`rgba(10,20,35,.6)`) doldurulur; altına "?" değil, **nasıl kazanılacağı** kısa yazılır (ör. "6. sandıkta"). Yardımcı: `siluetIkon(cizIslev, boy)`.

**Bugünkü albüm sorunları:** tek uzun kaydırma (`album-alt-375.png`); birincil düğme "Kapat" (kapatmak birincil eylem değil; ◀ yeter); bilinmeyen hediyeler yalnız "???"; ada adı kutusunun başlığında kalem simgesi dışında düzenlenebilir olduğu anlaşılmıyor.

### 1.C.1 Setler ve öğeler

| Set | Bölüm | Öğeler | Nasıl kazanılır | Çizim | Set ödülü |
|---|---|---|---|---|---|
| **A. Adanın Hediyeleri** (12) | Ada | Sandık, Kedi, Çiçekler, Ağaç, Palmiye, Sokak feneri, Bayrak, Bank, Kulübe, Yel değirmeni, Kuyu, Sandal (`HEDIYE_SIRA`) | Mevcut: bölüm sonu gemi hediyesi (`hediyeSec`) | `HEDIYE[t].ciz` / `hediyeIkon(t, 56)` | **Altın sokak feneri**: adaya özel hediye (`lamba` çizimi altın tonda) |
| **B. Adanın Kedileri** (5) | Ada | Fitil (turuncu tekir, rehber), Zerdali (turuncu), Duman (gri), Kömür (kara), Pamuk (krem) | Fitil 1. bölümde gelir; öbür dördü `kedi` hediyesinin renk çeşididir: `Math.floor(cesit(o.no, k) * 4)` → 0 turuncu, 1 gri, 2 kara, 3 krem (k = `kayit.ada` içindeki sıra; kayıttan türetilir, yeni veri gerekmez) | `HEDIYE.kedi.ciz` (v ile), Fitil için `fitilCiz` | **Benekli yavru** Fitil'in yanında dolaşmaya başlar (mektup 7'deki "Kedim yavruladı mı?" sorusunun cevabı) |
| **C. Kurtarılan Gemiler** (8) | Koleksiyon | Yelkenli, Balıkçı teknesi, Kayık, Vapur, Römorkör, Araştırma gemisi, Posta gemisi, Kalyon | Bölüm bitince her geminin türü sayılır. Tür kuralı (deterministik): `no % 50 === 0` ve ilk gemi → Kalyon; mektup bölümü (`MEKTUP_BOLUM`) ve ilk gemi → Posta gemisi; öbürleri `(no, i)` karmasıyla ağırlıklı: yelkenli 30, balıkçı 22, kayık 15, vapur 13, römorkör 10, araştırma 10. Eski oyuncular için bir kerelik doldurma: biten her bölüm için `parametre(no).gemi` kadar gemi (bölüm üretmeden, ucuz) | `gemiTurCiz(c, tur, x, y, s, gorunum, durum)` — üstten (ızgara) ve yandan (`gemiYan`'ın türlere genişlemesi) | **İşaret flamaları**: iskelede gerçek denizcilik işaret flamaları dizisi |
| **D. Deniz Hazineleri** (24) | Koleksiyon | Tarak kabuğu, Salyangoz kabuğu, Denizyıldızı, Denizkestanesi kabuğu, Mercan dalı, İnci, Yeşil deniz camı, Mavi deniz camı, Kehribar deniz camı, Pusula, Dürbün, Sekstant, Kum saati, Gemi çanı, Denizci düğümü, Mors anahtarı, Dalgıç kaskı, Fener minyatürü, Şişede gemi, Çapa, Harita parçası I, II, III, IV | Yıldız sandığı (§ 1.B) | `hazineCiz(c, id, x, y, s)` (her biri 6–15 çizim komutu, `daire`/`cizgi`/yol) | **Hazine haritası sahnesi** (4 parça birleşir, Yeşil Işık Kayası görünür) + Harita ekranına altın pusula gülü |
| **E. Haftanın Kabukları** (7) | Koleksiyon | Pzt Midye · Sal Tarak · Çar Salyangoz · Per Deniz kulağı · Cum Denizyıldızı · Cmt İnci istiridyesi (en zor gün) · Paz Deniz kestanesi | O günün günlük bulmacasını çöz (aynı hafta içindeki geçmiş günler de tamamlanabilir, § 2.A.6) | `kabukCiz(c, gun, x, y, s)` | Her tamamlanan hafta 1 **inci** (sayaç); 4 inci → Fitil'e inci tasma |
| **F. Mektuplar ve Seyir Defteri** (8 + 10) | Hikâye | Meltem'in 8 mektubu (mevcut, `m.1`…`m.8`) + Yusuf'un seyir defterinden 10 sayfa | Mektuplar bugünkü gibi (2, 5, 9, 13, 17, 21, 25, 30. bölüm). Sayfalar 5, 10 … 50. bölge sonunda | mevcut `.kagit` ekranı; sayfalarda kenarda küçük `kartpostalCiz` resmi | **Final sahnesi**: Meltem ve Yusuf adaya taşınır (yeşil çatılı kulübe zaten var: `ev` + `oz`), yesil anıtı 2. kat |
| **G. Fener Kartları** (13) | Hikâye | Her temanın ilk tamamlanışında bir kart (gerçek fenerler ve fener bilimi, § 1.C.3) | Bölge sonu | `kartpostalCiz(c, tema, x, y, w, h)` — `adaCiz`'i tema ufkuyla küçük ölçekte çağırır + başlık şeridi | Albüme altın kapak + "Koleksiyoncu" rozetine sayılır |
| *(bilgi kartları)* | Hikâye | 14 bilgi kartı (§ 3.A) | Mekaniğin ilk çıkışı | kart tuvali | (rozetlerde sayılır) |

Toplam: 12 + 5 + 8 + 24 + 7 + 18 + 13 = **87 öğe** (+ 14 bilgi kartı).

**Ada bölümü** ayrıca şunları içerir: ada adı (bugünkü gibi dokunup yazılır, en çok 24 harf), canlı ada tuvali, istatistik satırı, **Takımada** görünümü (§ 1.A.6).

### 1.C.2 Seyir defteri sayfaları (konu taslağı)

Mektuplar 30. bölümde bitiyor; 1000 bölümlük yolculukta hikâye sürmeli. Meltem ile Yusuf eve döndükten sonra Yusuf'un kırk yıl kayada tuttuğu seyir defterinden sayfalar gelir. Her sayfa 3–4 kısa cümle ve bir deniz bilgisi içerir; hep sıcak ve umutlu:

1. (Bölge 5) Sis gecesi: Yusuf'un sisli gecelerde zamanı dalga sayarak tutması.
2. (10) Balıkçılar: köyden gelen kayıkçıların Yusuf'a ip ve ekmek bırakması.
3. (15) Kristal mağara: güneş ışığının mağara duvarında gökkuşağı yapması.
4. (20) Kaplumbağalar: Yusuf'un kumsaldaki yavrular için lambasını kısması.
5. (25) Fırtına: dalgaları saymak, feneri beklemek; fırtınadan sonra gelen sakinlik.
6. (30) Renkli camlar: Yusuf'un yeşil camı nasıl bulduğu.
7. (35) Fenerciler köyü: eski fenercilerin bir araya geldiği gece.
8. (40) Uykucu korsanlar: korsanların aslında yalnız denizciler olduğu; Yusuf'la balık paylaşmaları.
9. (45) Işıklı rıhtım: limanın kırmızı ve yeşil ışıkları.
10. (50) Yeşil Işık Kayası: kayaya ikinci bir fener kurulur; oyuncu "Baş Fenerci" olur.

Metin anahtarları: `sd.1.baslik`, `sd.1` … `sd.10`.

### 1.C.3 Fener Kartları (13)

Gerçek bilgiler; yayından önce bir öğretmen tarafından doğrulanmalı (yıllar ve sayılar özellikle).

| Tema | Kart başlığı | Metin (çocuk dili) |
|---|---|---|
| sis | Işığın karakteri | Her fener kendine özgü biçimde yanıp söner. Gemici, ışığın düzeninden hangi fenere baktığını anlar. |
| kristal | Fresnel merceği | 1822'de Fransız bilim insanı Augustin-Jean Fresnel halka halka camdan bir mercek yaptı. Bu mercek küçük bir lambanın ışığını toplar ve çok uzağa yollar. |
| liman | Limanın renkleri | Liman girişinde bir yanda kırmızı, öbür yanda yeşil ışık olur. Gemi ikisinin arasından geçer. |
| korsan | İskenderiye Feneri | Eski çağların "yedi harikası"ndan biriydi. Yüzyıllar boyunca gemilere yol gösterdi. |
| kehribar | Sis düdüğü | Sisli havada ışık uzağa gidemez. Fenerler o zaman güçlü bir düdük çalar; gemiler sesi duyar. |
| gokkusagi | Gökkuşağı | Yağmur damlaları güneş ışığını renklerine ayırır. Güneş arkandayken yağmura bakarsan gökkuşağını görebilirsin. |
| marti | Herkül Kulesi | İspanya'daki bu fener Romalılar zamanında yapıldı. Bugün hâlâ çalışan en eski fener olarak bilinir. |
| mercan | Mercanlar | Mercanlar bitki değil, minicik hayvanlardır. İçlerinde güneş ışığını seven küçücük yosunlar yaşar; bu yüzden mercanlar ışıklı, sığ ve temiz suda büyür. |
| koy | Ahırkapı Feneri | İstanbul'da, Marmara kıyısındaki bu fener 1857'den beri gemilere yol gösteriyor. |
| buzul | Fenerler neden yüksek? | Dünya yuvarlaktır. Fener ne kadar yüksekse ışığı o kadar uzaktan görünür. |
| yildiz | Kutup Yıldızı | Eski denizciler geceleri Kutup Yıldızı'na bakarak kuzeyi bulurdu. |
| firtina | Eddystone Feneri | İngiltere açıklarında tek bir kayanın üstündedir. Dalgalara dayansın diye taşları yapboz gibi birbirine kenetlendi. |
| yesil | Fenerin bugünü | Bugün fenerlerin çoğu güneş paneli ve küçük, güçlü lambalarla kendiliğinden yanar. Gemiler uydulardan da yol bulur; ama fener her zaman orada, yedek bir dost gibi yanar. |

Metin anahtarları: `fk.<tema>.baslik`, `fk.<tema>`.

## 1.D Rozetler

24 rozet. Rozet görseli tuvalde çizilen madalyondur: **türe göre biçim** (renk körü dostu: biçim + renk) — ilerleme: daire, ustalık: altıgen, ipucusuz: kalkan, seri: alev damlası, günlük: takvim karesi, eğitim: açık kitap, keşif: yıldız. Ortada simge. Kilitliyken silüet + koşul her zaman okunur ("nasıl açılır" gizli değil; çocuk hedefini bilmeli). Kazanınca madalyon döner ve parlar (0,6 sn), `sesRozet()` (zil), Fitil alkışlar; azaltılmış harekette yalnız parlama.

| Kimlik | Ad | Tür | Koşul | Veri |
|---|---|---|---|---|
| `ilkIsik` | İlk Işık | ilerleme | 1. bölümü bitir | `bolumBitti` |
| `geceNobet` | Gece Nöbetçisi | ilerleme | İlk karanlık bölümü (11) bitir | `bolumBitti.karanlik` |
| `bolgeKasif` | Bölge Kâşifi | ilerleme | İlk bölgeyi bitir | `bolgeBitti` |
| `takimada` | Takımada | ilerleme | 10 bölge bitir | `bolgeBitti` |
| `yuzlerceGemi` | Yüzlerce Gemi | ilerleme | 500 gemi kurtar | `kayit.gemi` |
| `binIsik` | Bin Işık | ilerleme | 1000. bölümü bitir | `bolumBitti` |
| `ilkYakista` | İlk Yakışta | ustalık | 10 karanlık bölümü ilk yakışta çöz | `yakma === 1` |
| `tamIsik` | Tam Işık | ustalık | Bir bölgenin 20 bölümünün hepsi ★★★ | `bolgeBitti.ucYildizHepsi` / tekrar |
| `firtinaUstasi` | Fırtına Ustası | ustalık | 5 "⚡⚡ çok zor" bölüm bitir | `ZORLUK.bilgi(no).tur` |
| `kendiIsigim` | Kendi Işığım | ipucusuz | Bir bölgenin tamamını ipucusuz bitir | `ipucu === false` |
| `sabirliFenerci` | Sabırlı Fenerci | ipucusuz | 100 bölümü ipucusuz bitir | sayaç |
| `ucGun` | Üç Gün | seri | Günlük seri 3 | çekirdek seri |
| `birHafta` | Bir Hafta | seri | Günlük seri 7 | çekirdek seri |
| `birAy` | Bir Ay Nöbet | seri | Günlük seri 30 | çekirdek seri |
| `haftaninIncisi` | Haftanın İncisi | günlük | Bir haftanın 7 günlük bulmacasını çöz | Albüm E |
| `cumartesiKaptani` | Cumartesi Kaptanı | günlük | Bir Cumartesi bulmacasını ilk yakışta çöz | günlük sonuç |
| `isikBilgini` | Işık Bilgini | eğitim | 5 bilgi kartı sorusunu ilk denemede doğru cevapla | `bilgiKarti` |
| `merakliFenerci` | Meraklı Fenerci | eğitim | 14 bilgi kartının hepsini aç | `bilgiKarti` |
| `zihindeFener` | Zihinde Fener | eğitim | 3 karanlık bölümü üst üste ilk yakışta ve ipucusuz çöz | `bolumBitti` |
| `morsSelami` | Işıkla Selam | keşif | Ada şeridindeki fenere Mors'ta V yaz: üç kısa, bir uzun dokunuş (mektup 2'nin işareti; bilgi kartı K6 ipucu verir) | `kesif` |
| `adiVar` | Adı Var | keşif | Adana isim ver | `kayit.adaAd` |
| `kediDostu` | Kedi Dostu | keşif | Fitil'i 10 kez sev (dokun) | `kesif` |
| `mektupAvcisi` | Mektup Avcısı | keşif | 8 mektubun hepsini bul | `kayit.mektup` |
| `koleksiyoncu` | Koleksiyoncu | keşif | Albümde bir seti tamamla (kademeler: 1, 3, 7 set) | albüm |

"Hazine Avcısı" altın kabuk kademeleri (10, 25) `koleksiyoncu` rozetinin üstüne ek yıldız olarak işlenir; ayrı rozet sayılmaz (toplam 24 kalır).

Eski oyuncular: ilk açılışta mevcut kayıttan türetilebilenler (`ilkIsik`, `geceNobet`, `bolgeKasif`, `takimada`, `yuzlerceGemi`, `adiVar`, `mektupAvcisi`, A seti) sessizce verilir ve tek bir "Geçmiş başarıların: 5 rozet" kartıyla gösterilir (her biri için ayrı tören değil).

---

# AŞAMA 2 — Günlük, seri, paylaşım, bağlantı, süsler, mevsim

## 2.A Günün bulmacası

Gazete bulmacası gibi: herkes aynı gün aynı bulmacayı oynar; Pazartesi kolay, Cumartesi en zor, Pazar rahat bir "aile" bulmacası.

### 2.A.1 Ne zaman açılır

11. bölüm (ilk karanlık bölüm) bitince açılır; çünkü günlük bulmaca hep "karanlıkta kur, sonra yak" kuralıyla oynanır ve sonuç **yakış sayısıdır** (Wordle'daki tahmin sayısı gibi). Daha önce Ana ekrandaki kart "11. bölümden sonra açılır 🔒" yazar.

### 2.A.2 Nasıl üretilir: seviye numarası değil, özel tohum

Seviye numarası kullanılmaz: (a) zorluk hafta gününe bağlı olmalı, bölüm sırasına değil; (b) oyuncu o bölüme ilerlemede zaten rastlar, (c) bağlantıyla paylaşılan bölümlerle karışır. Bunun yerine:

- **Tohum:** çekirdeğin günlük tohumu (cihazın yerel tarihi `YYYY-MM-DD` → 32 bit). Herkes aynı tarihte aynı tohumu alır.
- **Üretici:** `gunlukOlustur(tarih)`. Bugünkü `bolumOlustur(no)` ile aynı yerleşim ve çözücü kodu (`yerlesimUret`, `cozumleriBul`, `zincirSec`, `hamleleriKur`, `uzaklikHesapla`) kullanılır; yalnız parametreler `parametre(no)` yerine hafta gününe göre tablodan gelir ve rastgele kaynağı `rastgele(tohum * 7919 + deneme * 104729 + 13)` olur. Bu, `bolumOlustur(no, P, tohum)` biçiminde küçük bir genişletmeyle yapılır; numaralı bölümler değişmez.
- **Süre sınırı YOK:** yalnız deneme sayısı (160). En iyi aday deterministik seçilir; böylece yavaş tablet ile hızlı bilgisayar aynı bulmacayı üretir (§ 0.2).
- Bölüm nesnesinde `gunluk: true`, `no: 0`, `karanlik: true`, `tarih`, `numara` (#N = başlangıç gününden bu yana gün sayısı + 1; başlangıç `2026-12-01` önerilir, çekirdek belirler).
- Uygulama açılınca boşta (`setTimeout 0` / `requestIdleCallback`) bugünün bulmacası önceden üretilir ve bellekte tutulur; oyuncu Günlük'e girdiğinde bekleme olmaz.

**Hafta günü tablosu** (her gün karanlık; alanlar `parametre()` ile aynı adlar):

| Gün | Ad | Yaklaşık z | Izgara (w×h) | Gemi | Çözüm aynası (`ayna`) | Hedef hamle (`minPar`) | Mekanikler | Korsan | Zincir |
|---|---|---|---|---|---|---|---|---|---|
| Pazartesi | kolay | .22 | 6×7 | 2 | 5 | 3 | ayna, kaya | 0 | 0 |
| Salı | kolay+ | .30 | 6×8 | 3 | 6 | 4 | + sabit ayna, yem ayna | 0 | 0 |
| Çarşamba | orta | .38 | 7×8 | 3 | 8 | 5 | + prizma (1) | 0 | 0 |
| Perşembe | orta+ | .45 | 7×8 | 4 | 9 | 6 | + zincir (1 grup, 2'li) | 0 | 1 |
| Cuma | zor | .52 | 7×9 | 4 | 10 | 7 | + korsan | 2 | 0 |
| Cumartesi | en zor | .62 | 7×9 | 5 | 12 | 8 | korsan + zincir + (sis ya da renk) | 3 | 2 |
| Pazar | aile | .42 | 7×9 | 5 | 9 | 5 | prizma + renk (çok gemi, rahat hedef) | 0 | 0 |

`kaya`, `yem`, `sabit` sayıları aynı z ile `parametre()`'deki eğrilerden okunur (`egri(z, …)` tabloları yeniden kullanılır).

**Henüz tanışmadığı parça:** Oyuncu bir mekaniğin tanıtım bölümüne (21 prizma, 41 zincir, 61 korsan, 81 sis, 111 renk) daha varmadıysa ve o gün bulmacada o parça varsa, bulmaca başlamadan önce o mekaniğin bilgi kartı (§ 3.A) açılır ve kartta "Bugünün bulmacasında yeni bir parça var" yazar. Bulmaca herkes için aynı kalır.

### 2.A.3 Oynanış ve ödül

- Hamle, geri al, baştan serbest. İpucu serbesttir (1 yağ yakar) ama sonuçta 💡 sayısı görünür.
- Yıldız: karanlık bölüm kuralı (`kazandi()` ile aynı): ilk yakış ve ipucusuz ★★★, ikinci yakış ★★, sonrası ★.
- **İlk çözüşte** ödül: yıldızlar (toplam ve harcanabilir), o günün **kabuğu** (Albüm E), +1 🕯️ (kandil doluysa yok). Hediye, mektup ve `kayit.gemi` artışı yok (ilerleme değil).
- Sonuç ilk çözüşte kilitlenir; aynı gün yeniden oynanabilir ama paylaşılan sonuç ilk çözüştür ("Bugünün sonucu: 🔥 2").
- Kazanma kutlaması normal bölümdeki gibidir; gemiler limana süzülür ama adaya hediye uçmaz, onun yerine kabuk iskeleye vurur ve albüme uçar.

### 2.A.4 Günlük ekranı (375 px)

```
┌──────────────────────────────────────────────────────────────┐
│ [◀]  Günün Bulmacası  #9                                      │
├──────────────────────────────────────────────────────────────┤
│  Pzt   Sal   Çar   Per   Cum   Cmt   Paz     (bu hafta)       │
│  🐚✓  🐚✓  [ ● ]   ·     ·     ·     ·    kabuk ✓ / bugün ● / │
│                                             gelecek ·         │
│  Bugün: Çarşamba · orta   🕯️🕯️🕯️○○  (zorluk 5 mumla)          │
│  🕯️ Fener nöbeti: 5 gün · En uzun: 12 gün                     │
│  Fitil: "Bugün prizmalı bir bulmaca var. Acele yok!"          │
│  ┌──────────────────────────────────────────────────────┐    │
│  │        Bugünün bulmacasını oyna    (BİRİNCİL)         │    │
│  └──────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

Çözüldükten sonra aynı ekranda sonuç satırları (paylaşım metninin görsel hâli) ve birincil "📤 Sonucu paylaş"; ikincil "Yeniden oyna (sonuç değişmez)".

### 2.A.5 Sonuç ve paylaşım metni biçimi

Her yakış bir satırdır. Satırda gemi sayısı kadar simge: ışık alan gemi ⛵, almayan 🌑; o yakışta korsan uyandıysa sonda 👀. Son satır ✅ ile biter; korsanlı bulmacada korsan hiç uyanmadıysa 😴 eklenir. Işık alan gemiler önce yazılır (hangi geminin aldığı söylenmez, çözüm sızmaz). Renk tek başına bilgi taşımaz: ⛵/🌑 biçimce de farklı.

Örnek (Çarşamba, 4 gemi, 2 yakışta, ipucusuz):

```
🏝️ Fener Adası · Günün Bulmacası #9
📅 9.12.2026 · Çarşamba (orta)
🔥1 ⛵⛵🌑🌑 👀
🔥2 ⛵⛵⛵⛵ ✅
⭐⭐☆ · 💡0 · 🕯️ 5 gün nöbet
```

- Tarih `Intl.DateTimeFormat(DIL, { dateStyle: "short" })`, gün adı `{ weekday: "long" }` ile; ikisi de çevrim dışı çalışır, 16 dilde doğru biçim verir.
- Metin anahtarları: `gun.paylasBaslik` ("🏝️ {oyun} · Günün Bulmacası #{n}"), `gun.zorluk.1`…`gun.zorluk.7` (kolay, kolay+, orta, orta+, zor, en zor, aile), `gun.nobet` ("🕯️ {n} gün nöbet").
- 7'den çok yakış varsa ilk 5 satır + "…" + son satır (metin kısa kalsın).
- Arapçada emoji satırlarının başına U+200E (soldan sağa işareti) konur ki "🔥1" sırası bozulmasın.
- **Bağlantı yok, ad yok, kişisel bilgi yok.** Metin yalnız sonuçtur.

### 2.A.6 Geçmiş günler

Haftalık şeritte, aynı takvim haftasının (Pzt–Paz) bugünden önceki çözülmemiş günleri oynanabilir ("kaçırdığın gün"): kabuk ve yıldız verir, seriyi uzatmaz. Daha eski haftalar oynanmaz (gazete duygusu korunur, biriktirip toplu oynama olmaz). Hafta değişince eski kabuklar albümde ×n olarak kalır.

## 2.B Seri ("fener nöbeti")

- **Tanım:** Arka arkaya günlerde günün bulmacasını o gün çözmek. Çözmek yeter (yakış ve ipucu sayısı önemsiz).
- **Gün sınırı:** cihazın yerel gece yarısı.
- **Dinlenme günü:** Bir takvim haftasında (Pzt–Paz) bir gün kaçırılırsa seri bozulmaz, o gün şeritte 💤 ile gösterilir (hafta sonu ve okul gezileri için çocuk dostu kural; çekirdek önerisi § 6). Aynı hafta ikinci kaçırılan gün seriyi sıfırlar.
- **Sıfırlanınca:** kınama yok. "Yeni nöbet başlıyor! En uzun nöbetin: 12 gün." En uzun seri asla silinmez.
- **Saat oyunları:** Tarih geriye alınırsa seri bozulmaz, aynı gün iki kez sayılmaz.
- **Kilometre taşları:** 3, 7, 14, 30, 50, 100 gün → Fitil kutlar (fitili parlar); 3, 7, 30 rozet (§ 1.D).
- **Gösterim:** "🕯️ 5 gün" (nöbet mumu). Yağ serisi ("3 bölüm üst üste hedefte", `kayit.seri`) ile asla aynı sözcük ve simgeyle gösterilmez: yağ serisi kazanma kartında "🔁 üst üste hedefte" diye yazar.
- Bildirim, hatırlatma, "serini kaybedeceksin" uyarısı **yok**.

## 2.C Paylaşım

Üç tür paylaşım, hepsi 📤 tek giriş noktasından:

| Tür | Nereden | İçerik |
|---|---|---|
| Günlük sonuç | Günlük sonuç ekranı | § 2.A.5 metni |
| Adanın resmi | Kazanma kartı → 📤 → "Adanın resmi"; Albüm → Ada | Mevcut `paylasimKarti()` 1080×1350 (anıtlar ve son 40 hediyeyle, § 1.A.6) |
| Bölüm bağlantısı | Kazanma kartı → 📤 → "Bu bölümü arkadaşına gönder" | § 2.D metni |

**Mekanizma:** `navigator.share` (metin ya da dosya) → yoksa metin için `navigator.clipboard.writeText` + "Panoya kopyalandı" toast'u → o da yoksa metni seçilebilir bir kutuda gösterip "Kopyala" düğmesi. Resim için paylaşım menüsü yoksa indirme (`<a download>`) + toast. **`wa.me` açılışı kaldırılır** (dış bağlantı; bugün `adaPaylas()` içinde).

**Gizlilik:** Ada adı çocuğun kendi adı olabilir. Resimde ada adı varsayılan olarak yazılır ama öğretmen/veli ekranından kapatılabilir; ada adı kutusunun yer tutucusu "Adanın adı (kendi adını değil)" olur.

## 2.D Arkadaşa bölüm gönderme (`?bolum=342`)

**Bağlantı metni** (kazanma kartından):

```
🏝️ Fener Adası · 342. bölüm
Ben 2 yakışta çözdüm ⭐⭐. Sen kaç yakışta çözersin?
<oyunun kendi adresi>?bolum=342
```

Adres `location.origin + location.pathname` ile kurulur (oyunun kendi adresi, dış bağlantı değil); sayfa `file://` ile açılmışsa adres satırı yazılmaz, yerine "Oyunda 342. bölümü aç" yazılır. Karanlık olmayan bölümde "🔥 yakış" yerine "{n} hamlede (hedef {p})".

**Açılış kuralları:**

- `?bolum=` 1–1000 arası tam sayı değilse yok sayılır, "Bu bölüm numarası geçersiz" toast'u.
- Açılış kartı (Fitil ile): "Arkadaşından bir bölüm: 342 · Kristal Mağara 2" — "Bu bölüm ilerlemeni değiştirmez; istediğin kadar dene!" — birincil "Oyna".
- Bölüm `bolumUret(342)` ile aynen üretilir (aynı numara → aynı bölüm; süre sınırı kaldırıldığı için her cihazda aynı, § 0.2).
- **İlerlemeyi atlatmaz:** `kayit.seviye` değişmez; hediye, mektup, yağ, `kayit.gemi`, bölge ödülü yok.
- 342 oyuncunun zaten bitirdiği bir bölümse **tekrar oynama** kuralları geçerlidir (yıldız artabilir, § 1.A.7). Henüz varmadığı bir bölümse sonuç "misafir" olarak çekirdek anahtarında saklanır (`misafir: { "342": 2 }`); haritada o düğümün yanında küçük 🔗 işareti çıkar, ama bölüm sırası gelince yine oynanması gerekir.
- Oyuncunun tanışmadığı mekanikler varsa (ör. seviye 15, bölüm 342'de zincir ve korsan var) önce o mekaniklerin bilgi kartları kısa sırayla açılır.
- Kazanma kartında birincil "Kendi bölümüne dön (Bölüm 15)". Bağlantı parametresi `history.replaceState` ile adresten silinir (yenilemede tekrar açılmasın).
- Hizmet çalışanı (`sw.js`) `ignoreSearch: true` kullandığı için `?bolum=` çevrim dışı da açılır (mevcut, korunmalı).
- Öğretmen kullanımı: öğretmen ekranında "Sınıfa bölüm ver" alanı aynı bağlantıyı üretir (§ 3.C).

## 2.E Süsler (yıldızla, para yok)

**Fiyat modeli:** Süs **harcanabilir yıldızla** alınır. Harcanabilir = toplam kazanılan − süslere harcanan. Toplam yıldız (sandık eşikleri, rozetler, harita) asla düşmez. Süsler ekranının üstünde ikisi de yazılır: "Harcayabileceğin ⭐ 34 · Toplam ⭐ 134". Süs bir kez alınır, istenildiği an takılıp çıkarılır; aynı yuvadaki süsler (ör. iki fener rengi) birbirinin yerini alır.

Kural: süs **oyun bilgisi taşıyan hiçbir rengi değiştirmez** (ışın rengi, gemi bayrağı, cam, zincir, sabit aynanın gri + cıvatalı görünüşü, korsan).

| Kimlik | Süs | ⭐ | Nerede görünür | Nasıl çizilir |
|---|---|---|---|---|
| `kubbeYesil` | Yeşil fener kubbesi (Meltem'in rengi) | 20 | Ada şeridi feneri, ana ekran, paylaşım resmi (ızgaradaki fener değişmez: yeşil ışıkla karışmasın) | `adaCiz` fener tepesi üçgeni (`#d1403a`) → `#3d8b5a` |
| `seritMavi` | Mavi şeritli fener | 30 | Ada şeridi feneri | `adaCiz` şerit döngüsündeki `#d1403a` → `#2a6fdb` |
| `aynaOyma` | Oymalı ayna çerçevesi | 45 | Izgaradaki DÖNEN aynalar | `aynaCiz` dış dairesinde 8 küçük oyma çentiği + iç halkada ip deseni; renk bugünkü kahverengide kalır (pirinç rengi 1. zincir grubuyla, gri sabit aynayla karışacağı için seçilmedi); sabit aynalar değişmez |
| `cerceveHalat` | Halat harita çerçevesi | 60 | Izgara çerçevesi (tema çerçevesinin yerine) | iki tonlu kesik çizgiyle burgulu halat (`setLineDash` + `lineDashOffset` kaydırma), köşelerde düğüm |
| `fular` | Fitil'in denizci fuları | 80 | Fitil her yerde | `fitilCiz` boyun bölgesine kırmızı-beyaz üçgen fular |
| `kaptanSapka` | Fitil'in kaptan şapkası | 100 | Fitil her yerde | `fitilCiz` başına lacivert şapka + altın çapa |
| `zerreYildiz` | Yıldız biçimli ışık zerreleri | 120 | Beyaz ışının akan zerreleri | `isinCiz` içindeki zerre `daire` → 4 köşeli küçük yıldız; yalnız beyaz ışında (renkli ışınlarda renk işareti biçimleri kullanılır, § 3.D) |
| `iskeleFener` | İskele fener dizisi | 150 | Ada şeridi iskelesi | `adaIskele` boyunca 5 küçük kandil (`ip()` ile gece ışığı) |
| `marti` | Martı arkadaş | 180 | Ada şeridi | fener galerisine konan, arada süzülen martı (3 yol + kanat çırpma); azaltılmış harekette konmuş hâlde |
| `kayanYildiz` | Kayan yıldızlar | 220 | Gece gökyüzü (ada şeridi, `g.gece > .5`) | 20–40 sn'de bir kısa ışık çizgisi; azaltılmış harekette yok |
| `kuzeyIsigi` | Kuzey ışıkları | 260 | Gece gökyüzü | yavaş dalgalanan yeşil-mor yarı saydam şerit (2 Bezier); azaltılmış harekette sabit |
| `cicekYol` | Çiçekli ada yolu | 300 | Ada üstü | fener kapısından iskeleye kıvrılan patika, iki yanında `HEDIYE.cicek` küçük kopyaları |

Toplam 1565 ⭐. Ortalama 2,4 ★/bölümle ilk süs ≈ 9. bölümde, hepsi ≈ 650. bölümde (günlük yıldızlarla daha erken) alınabilir; bütün yolculuğa yayılır.

**Süsler ekranı (375 px):** üstte canlı önizleme tuvali (ada şeridi + ızgaranın bir köşesi; seçili süs takılı görünür), altında 2 sütun süs kartı (simge 56 px, ad, ⭐ fiyat, durum rozeti: "Al" / "Tak" / "Takılı ✓"). Tek birincil, seçili karta göre: "⭐ 30 ile al" ya da "Tak". Yetmiyorsa birincil yerine bilgi: "12 ⭐ daha topla".

## 2.F Mevsim

Mevsimi çekirdek tarihten belirler; oyun yalnız çizer. Mevsim bölüm üretimini ve hediye seçimini **değiştirmez**.

### 2.F.1 Kış (Aralık–Şubat) — şu an etkin

- **Ada şeridi (`adaCiz`):** çimen gradyanının üstüne düzensiz kenarlı kar örtüsü (`yol(rx, ry*.95, -3)` beyaz, alt kenarı tırtıklı); ağaç tepesi dairelerine kar şapkası; palmiye yaprak uçları beyaz; fener kubbesinde ve iskele tahtalarında ince kar çizgisi, iskele kenarında buz sarkıtları; deniz rengine %12 gri-mavi karışımı.
- **Kar yağışı:** ada şeridinde 40 parçacık (yavaş, hafif salınımlı; azaltılmış harekette 25 sabit nokta). **Izgaranın üstüne kar yağmaz** (okunurluk).
- **Izgara:** çerçeve köşelerinde kırağı (beyaz ince kristal çizgiler); su tonuna çok hafif buz mavisi (ışın karşıtlığı korunur).
- **Fitil:** kalın kış tüyü (gövde dairesi biraz büyük), ağzından soğukta küçük buhar bulutu (azaltılmış harekette yok). Takılı süs varsa süs önceliklidir.
- **Ses:** dalga ambiyansına (`dalgaBaslat`) hafif rüzgâr (ikinci süzgeçli gürültü, düşük düzey).

### 2.F.2 Yılbaşı (çekirdeğin yılbaşı aralığı; bugün, 9 Aralık'ta etkin)

- Fener galerisine renkli küçük ampul dizisi (sırayla yanıp söner; azaltılmış harekette sabit yanar). Ampuller ada şeridindedir, ızgarada değil (ızgaradaki renkler oyun bilgisidir).
- Adada bir **yılbaşı çamı** (üç üçgen + tepesinde yıldız; dini simge yok), iskelede kandil.
- Limana gelen gemilerin (`gemiYan`) direklerinde küçük fener dizisi.
- Kazanma kartında yıldızların yanında kar tanesi pırıltısı; `sesHediye` yerine yumuşak çan tınısı.
- 31 Aralık 18:00 – 1 Ocak gece yarısı: ada şeridinin gece gökyüzünde sessiz, yumuşak havai fişek (azaltılmış harekette yok). 1 Ocak'ta ilk açılışta Fitil bir kez: "Mutlu yıllar, fenerci!"

### 2.F.3 Öbür mevsimler (kısaca)

- **İlkbahar (Mart–Mayıs):** açık yeşil çimen, ağaçlarda pembe çiçek benekleri, kırlangıçlar; yağmur sonrası ufukta gökkuşağı (prizma bilgi kartına gönderme). 21 Mart'ta Fitil: "Bahar geldi!"
- **Yaz (Haziran–Ağustos):** kumsal şeridi geniş, şemsiye, ara sıra zıplayan yunus (azaltılmış harekette yok), sıcak gün batımı daha uzun.
- **Sonbahar (Eylül–Kasım):** ağaçlar turuncu-kızıl (`agac` yeşil tonları yerine), uçuşan yaprak, göçmen kuş sürüsü V biçiminde; Eylül'ün ilk haftası Fitil: "Okula hoş geldin!"
- **Güney yarımküre:** mevsimler ters; çekirdek bir yarımküre ayarı sunarsa oyun ona uyar (§ 6).

---

# AŞAMA 3 — Eğitim ve erişilebilirlik

## 3.A Bilgi kartları (14)

**İlke:** Her yeni parça ya da kavram ilk çıktığında Fitil kısa bir kart gösterir: önce bir canlandırma, 2–3 kısa cümle, bir "Gerçek hayatta" satırı. Kartın sorusu bölümü bitirdikten sonra sorulur (oyunu bölmesin). Bilgi kartlarının metinleri oyunun kurallarıyla gerçek bilimi ayırır: oyunun uydurduğu bir kural varsa kart bunu açıkça söyler ("Bu oyunun kuralıdır").

**Ne zaman açılır:** Tetik, bugünkü `ogretici()` işlevindeki koşulların aynısıdır (bölümün içeriğine bakar, yalnız numarasına değil): kaya (`h.some(c => c.t === "kaya")`), `bolum.karanlik`, `bolum.gruplar`, `bolum.korsanlar`, sis, renkli gemi, prizma, sabit ayna, yağ (`no >= 3`). Kart, o bölümün balonunun **yerine** açılır; kart kapanınca balonun kısa hâli 3 sn görünür (oyuncu ne yapacağını hatırlasın). Bir bölümde en çok bir kart; günlük bulmaca ya da arkadaş bağlantısında tanışılmamış birden çok parça varsa en çok 3 kart arka arkaya. Kartın görüldüğü çekirdek anahtarına yazılır; `kayit.ipucu` bayraklarını `ogretici()` bugün nasıl yazıyorsa öyle yazmaya devam eder (yeni yazım yok).

**Eski oyuncular:** Balonlarını zaten görmüş oyuncuya (`kayit.ipucu.karanlik === true` vb.) kartlar kendiliğinden açılmaz; güncellemeden sonra tek bir toast: "Fitil'in bilgi kartları geldi! Albümde 6 kart seni bekliyor." Kartlar Albüm → Hikâye'de okunmamış noktasıyla durur.

**Kart ekranı (375 px):**

```
┌─────────────────────────────────────────────┐
│  (Fitil 72 px)  "Yeni bir şey öğrenelim!"    │
│ ┌─────────────────────────────────────────┐ │
│ │   canlandırma tuvali 335×160            │ │
│ │   (3 sn döngü; azaltılmış harekette     │ │
│ │    tek kare + oklar)                    │ │
│ └─────────────────────────────────────────┘ │
│  Ayna ışığı yansıtır            (20 px, kalın)│
│  Işık aynaya çarpınca seker, duvara atılan   │
│  top gibi. …                       (17 px)   │
│  🌍 Gerçek hayatta: Dişçi ağzının içini      │
│  küçük bir aynayla görür.          (15 px)   │
│  [            Anladım            ] BİRİNCİL  │
└─────────────────────────────────────────────┘
```

**Soru:** Bölüm kazanılınca kazanma kartında ikincil bir çip çıkar: "❓ Fitil'in sorusu" (birincil düğme yine "Sonraki bölüm"). Çipe dokunulmazsa soru Albüm → Hikâye'de bekler (nokta işaretiyle). Soru ekranında 3 tam genişlik cevap düğmesi (en az 56 px yükseklik), her birinin başında biçim işareti ● ▲ ■ (renk değil, biçim; öğretmen sınıfta "üçgenli cevap" diyebilir). Doğru cevabın yeri karta göre sabittir ve her zaman ilk sırada değildir.
- Doğru: düğmede ✓, "Doğru!" + bir cümlelik açıklama, Fitil mutlu, kartın becerisine +1 (yalnız ilk denemede doğruysa `isikBilgini` rozetine sayılır).
- Yanlış: kınama yok, kırmızı çarpı yok. "Bir daha düşün" + canlandırma bir kez daha oynar; ikinci deneme serbest. Ses yumuşak iki inen nota (`sesYanlis`).
- "Sonra cevapla" her zaman var.

| # | Konu | Ne zaman | Canlandırma | Kart metni (tr) | Gerçek hayatta | Soru · şıklar (doğru: *) | Beceri |
|---|---|---|---|---|---|---|---|
| K1 | Işık dümdüz gider | 1. bölüm **kazanıldıktan sonra** (çocuk önce dokunsun) | Fener, uzun düz ışın; önünden geçen Fitil'in gölgesi | Işık dümdüz gider. Önüne bir şey çıkmazsa yolunu hiç değiştirmez. | Bu yüzden duvarın arkasını göremeyiz. | Önünde engel olmayan ışık nasıl gider? ● Dümdüz* ▲ Zikzak ■ Daire çizerek | uzamsal |
| K2 | Ayna ışığı yansıtır | 2. bölüm başı (bugünkü `b.hedef` balonu) | "/" ayna; soldan gelen ışın yukarı döner; iki eşit açı yayı | Işık aynaya çarpınca seker, duvara atılan top gibi. Aynaya hangi eğimle gelirse, o eğimle geri döner. | Dişçi ağzının içini küçük bir aynayla görür. | Soldan gelen ışık "/" aynasına çarparsa nereye gider? ● Aşağı ▲ Yukarı* ■ Geldiği yere | uzamsal |
| K3 | Kandil ve fitil | 3. bölüm başı (bugünkü `yag.tanit` balonu) | Kandilde yağ seviyesi iner, fitil alevlenir; fenerci fitili düzeltir | Eski fenerlerde lamba yağla yanardı. Fenerci her akşam yağı doldurur, fitili düzeltir, camı silerdi. Bu oyunda yağın ipucu yakar. | Mumda da fitil eriyen mumu emer, alevi besler. | Fitil kısalıp is yaparsa fenerci ne yapar? ● Fitili düzeltir* ▲ Lambayı söndürüp gider ■ Camı boyar | sabır |
| K4 | Engel ve gölge | Kayanın ilk göründüğü bölüm (4) | Işın kayada durur, kayanın arkasında gölge; yanda camdan geçen ışın | Işık kayanın içinden geçemez; kayanın arkasında gölge olur. Cam gibi saydam şeyler ise ışığı geçirir. | Güneşli bir günde gölgen hep güneşin öbür yanına düşer. | Hangisi ışığı geçirir? ● Taş ▲ Tahta kapı ■ Pencere camı* | mantık |
| K5 | Işıkla yazı: Mors | 5. bölümde 2. mektup kapandıktan sonra | Fener üç kısa, bir uzun yanıp söner; altta · · · – belirir | Mors alfabesinde her harf kısa ve uzun işaretlerden oluşur. Işıkla, sesle, el fenerinle yazılabilir. Meltem'in işareti üç kısa, bir uzun: V harfi! | Gemiler yardım istemek için SOS yollar: üç kısa, üç uzun, üç kısa. | SOS hangisi? ● · · · – – – · · ·* ▲ – – – – ■ · – · – | örüntü |
| K6 | İki ayna: periskop | Sabit aynanın ilk göründüğü bölüm (6) | Periskop kesiti: ışık üst aynada aşağı, alt aynada göze döner | İki aynayla ışığı iki kez döndürebilirsin. Denizaltının periskobu böyle çalışır. Gri, cıvatalı aynalar ise yerinden oynamaz. | Bir büyüğünle bir kutu ve iki küçük aynadan periskop yapabilirsin. | Basit bir periskopta kaç ayna vardır? ● 1 ▲ 2* ■ 5 | uzamsal |
| K7 | Karanlıkta plan | 11. bölüm başı (bugünkü `b.karanlik` balonu) | Karanlık ızgara; parmak ışığın yolunu izler; sonra "Yak" ve ışık aynı yoldan gider | Bu bölümde ışık ancak sen "Yak" deyince yanar. Önce aynaları çevir, ışığın yolunu kafanda canlandır, sonra yak. | Satranççılar, mimarlar ve pilotlar da önce kafalarında planlar, sonra yapar. | Yakmadan önce en iyisi nedir? ● Hemen yakmak ▲ Işığın yolunu parmakla izlemek* ■ Rastgele dokunmak | planlama |
| K8 | Prizma | Prizmanın ilk çıktığı bölüm (21) | Solda gerçek prizma beyazı gökkuşağına ayırır; sağda oyundaki prizma ışını ikiye böler | Gerçek bir prizma beyaz ışığı gökkuşağı renklerine ayırır. Oyundaki prizma ise ışığı ikiye böler: bir kolu dümdüz geçer, bir kolu döner. Bu oyunun kuralıdır. | Güneşli günde bir bardak suyun kenarından duvara küçük bir gökkuşağı düşebilir. | Gerçek bir prizma beyaz ışığa ne yapar? ● Renklerine ayırır* ▲ Söndürür ■ Siyaha boyar | örüntü |
| K9 | Zincirli aynalar | Zincirin ilk çıktığı bölüm (41) | Bisiklet zinciri dişlileri döndürür; yanında aynı işaretli iki ayna birlikte döner | Aynı işaretli zincirdeki aynalar birlikte döner. Bisiklette pedalı çevirince zincir arka tekerleği de döndürür. | Saatin içindeki dişliler de birbirini döndürür. | Üç aynalı bir zincirde bir aynayı çevirirsen kaç ayna döner? ● 1 ▲ 2 ■ 3* | mantık |
| K10 | Uykucu korsanlar ve ışık kirliliği | Korsanın ilk çıktığı bölüm (61) | Uyuyan korsan "zzz"; ışık değince uyanır; altta kumsalda yavru kaplumbağalar denize yürür | Korsanlar uyuyor! Işık onlara değerse uyanırlar. Işığı yalnız gereken yere yolla. | Gereksiz ışığa ışık kirliliği denir. Yavru deniz kaplumbağaları denizin parıltısına yürür; kıyıdaki parlak lambalar onları şaşırtır. Türkiye'de Dalyan İztuzu gibi kumsallarda geceleri ışıklar bu yüzden kısılır. | Yavru kaplumbağalara nasıl yardım ederiz? ● Geceleri kıyı ışıklarını kısarak* ▲ Daha çok lamba yakarak ■ Kumsalda müzik çalarak | planlama |
| K11 | Sis | Sisin ilk çıktığı bölüm (81) | Sis bulutu yakından: minik damlalar ışığı her yöne saçar; sarı ışın sisi geçer | Sis, havada asılı milyonlarca minik su damlasıdır. Damlalar ışığı her yöne saçar; bu yüzden sisli havada uzağı göremeyiz. Oyunda sisi yalnız sarı ışık geçer; bu oyunun kuralıdır. | Sisli havada arabalar uzun farı yakmaz; ışık sisten geri yansıyıp gözü kamaştırır. | Sis neden görmeyi zorlaştırır? ● Damlalar ışığı her yöne saçar* ▲ Sis ışığı yer ■ Sis hep gece olur | örüntü |
| K12 | Renkli cam | Renkli geminin ilk çıktığı bölüm (111) | Beyaz ışın kırmızı camdan geçip kırmızı olur; gemi bayrağıyla eşleşir | Renkli cam beyaz ışıktan yalnız kendi rengini geçirir. Beyaz ışık kırmızı camdan geçince kırmızı olur. Oyunda cam her ışığı kendi rengine boyar; gerçekte kırmızı ışık yeşil camdan geçemez. | Camilerin ve kiliselerin renkli pencereleri (vitray) güneş ışığını boyar. | Beyaz ışık yeşil camdan geçince ne renk olur? ● Kırmızı ▲ Yeşil* ■ Sarı | mantık |
| K13 | Neden görürüz? | 16. bölüm başı | Güneş → top → göz okları; sonra Güneş → Ay → Dünya | Bir şeyi görürüz, çünkü ışık ona çarpar ve sekip gözümüze gelir. Hiç ışık yoksa hiçbir şey göremeyiz. | Ay kendi ışığını yapmaz; Güneş'in ışığını yansıtır. | Ay geceleri neden parlar? ● İçinde lamba var ▲ Güneş'in ışığını yansıtır* ■ Yıldızlar onu boyar | mantık |
| K14 | Işık çok hızlıdır | 31. bölüm başı (mektuplar bittikten hemen sonra) | Işık Dünya'nın çevresinde döner; şimşek önce, "gürüm" sonra | Işık evrendeki en hızlı şeydir. Bir saniyede Dünya'nın çevresini yaklaşık yedi buçuk kez dolaşır. Güneş'in ışığı bize yaklaşık 8 dakikada gelir. | Fırtınada şimşeği önce görür, gök gürültüsünü sonra duyarız. | Fırtınada önce hangisi gelir? ● Gök gürültüsü ▲ İkisi aynı anda ■ Şimşeğin ışığı* | mantık |

Bilgi kartları ile Fener Kartları (§ 1.C.3) aynı bilgiyi iki kez anlatmaz (Fresnel merceği ve fenerlerin yüksekliği Fener Kartlarında; kaplumbağalar K10'da).

Metin anahtarları: `k.N.baslik`, `k.N.metin`, `k.N.gercek`, `k.N.soru`, `k.N.c1`, `k.N.c2`, `k.N.c3`, `k.N.aciklama` (N = 1…14) + ortak `k.anladim`, `k.soruCip`, `k.dogru`, `k.tekrar`, `k.sonra`. Yayından önce bütün kart metinleri bir fen öğretmenine okutulur (kabul ölçütü § 5).

## 3.B Beceri puanları

Beş beceri: **mantık, planlama, uzamsal düşünme, örüntü, sabır**. Oyun olayları çekirdeğe `beceri(ad, puan)` olarak bildirilir. Puan yalnız bir bölümün **ilk bitişinde** ya da **yıldız arttığında** verilir (aynı bölümü tekrar oynayarak puan toplanmaz). Günlük bulmaca ve misafir bölüm bir kez sayılır.

| Olay | Mantık | Planlama | Uzamsal | Örüntü | Sabır |
|---|---|---|---|---|---|
| Bölümü bitir | | | +1 | | |
| Hedef hamlede ya da altında bitir (`hamle <= bolum.par`) | +1 | | | | |
| Karanlık bölüm, **ilk yakışta** | | +2 | +1 | | |
| Karanlık bölüm, ikinci yakışta | | +1 | | | |
| İpucusuz bitir | | | | | +1 |
| Prizmalı bölüm | | | +1 | | |
| Zincirli bölümü hedefte bitir | +1 | | | +1 | |
| Korsanlı bölümü korsan hiç uyanmadan bitir | +1 | +1 | | | |
| Sisli ya da renkli bölüm | | | | +1 | |
| ⚡ zor / ⚡⚡ çok zor bölüm | | | | | +1 / +2 |
| Geri al kullandı ama yine hedefte bitirdi (yanlışını düzeltti) | | | | | +1 |
| 3 başarısız yakıştan sonra vazgeçmeden bitirdi | | | | | +1 |
| Bilgi kartı sorusunu doğru cevapladı | kartın becerisi +1 (§ 3.A) | | | | |

**Kademeler** (her beceri için ayrı, oyunun temasıyla): Kıvılcım (10) · Mum (40) · Kandil (100) · Fener (250) · Yıldız (600). Kademe atlanınca Fitil kısa bir kutlama yapar ("Planlaman Kandil oldu!"). Eşikler, 1000 bölüm boyunca ortalama bir oyuncunun beş becerinin hepsinde en az "Fener"e ulaşacağı biçimde seçildi (bölüm başına ortalama ≈ 3–4 puan dağılır).

Beceri ekranı (Albüm → Rozetler'in üstünde): beş satır; her satırda simge + ad + kademe adı + çubuk + sayı ("Planlama · Kandil · 132/250"). Çubuklar renkli ama sayı ve kademe adı her zaman yazılı.

## 3.C Öğretmen ve veli ekranı

Çekirdeğin ekranıdır (basit kapı sorusunun arkasında, ör. "7 × 8 = ?", sayı tuş takımıyla). Fener Adası çekirdeğin genel bölümlerine veri sağlar ve kendine özgü bir **kavram tablosu** ekler. Hiçbir veri cihazdan çıkmaz; ağ yok.

**İçerik:**

1. **İlerleme:** şu anki bölüm ve bölge ("Bölüm 87 · Kehribar Sisi"), biten bölge sayısı, toplam yıldız, ★★★ oranı.
2. **Bağımsızlık:** ipucusuz bitirme oranı, ilk yakışta çözme oranı (karanlık bölümler), bölüm başına ortalama yakış. Son 20 bölüm ile genel ortalama yan yana (gelişme görünür).
3. **Süre:** bugün ve bu hafta oynanan süre (yalnız sekme görünürken; çekirdek sayar), son 7 günün küçük çubuk grafiği (sayılarla).
4. **Beceriler:** beş beceri, kademe ve puan.
5. **Kavram tablosu (oyuna özgü):**

   | Kavram | Durum | Oynanan bölüm | ★★★ ipucusuz |
   |---|---|---|---|
   | Düz ışık ve ayna | ● Ustalaştı | 86 | %71 |
   | Engel (kaya) | ● Ustalaştı | 83 | %70 |
   | Karanlıkta plan | ◐ Öğreniyor | 76 | %48 |
   | Prizma | ◐ Öğreniyor | 31 | %55 |
   | Zincir | ○ Tanıştı | 4 | %25 |
   | Korsan · Sis · Renkli cam | — Henüz yok | 0 | — |

   Durum: ○ Tanıştı (≥ 1 bölüm) · ◐ Öğreniyor (≥ 5) · ● Ustalaştı (≥ 15 bölüm ve ≥ %60'ı ★★★ ipucusuz). Biçim + yazı; renk tek başına bilgi taşımaz. Bir bölümün hangi kavramları içerdiği `parametre(no)` alanlarından ucuzca bulunur (`kaya`, `karanlik`, `prizma`, `zincir`, `korsan`, `sis`, `renk`; bölüm üretmeden). Bölüm başına ipucu ve ilk yakış bilgisi çekirdek anahtarında saklanır (§ 8).
6. **Bilgi kartları:** okunan / 14, ilk denemede doğru / cevaplanan; kart listesine dokununca kart açılır (öğretmen sınıfta yansıtabilir).
7. **Günlük:** nöbet (seri), en uzun nöbet, bu haftanın kabukları.
8. **Ayarlar:**
   - Mola hatırlatıcı: kapalı / 15 / 20 / 30 / 45 dk. Hatırlatma yalnız "uygun an"da çıkar (kazanma kartı kapandığında, haritada, ana ekranda; bölüm ortasında asla). Metin: "Biraz mola! Uzağa bak, 20'ye kadar say. Fitil de gerindi." Birincil "Tamam". Seçenek: "Mola ekranı 1 dakika açık kalsın".
   - İpucu düğmesini gizle (sınav/yarışma etkinliği için).
   - Fitil'in konuşmalarını kapat (yalnız bilgi kartları kalır).
   - Ada adını paylaşım resminde gösterme (§ 2.C).
   - **Sınıfa bölüm ver:** bölüm numarası gir → bağlantı metni (`?bolum=N`) + "Kopyala"; sınıf aynı bölümü oynayıp kaç yakışta çözdüğünü karşılaştırır.
   - Erişilebilirlik anahtarları (§ 3.D) burada da görünür.
   - "Özeti yazdır" (`window.print()` + yazdırma CSS'i; çevrim dışı çalışır).

## 3.D Erişilebilirlik

### 3.D.1 Renk tek başına bilgi taşımaz (bugün taşıyor)

Bugün şu bilgiler yalnız renk ya da parlaklıkla ayrılıyor (`oyun61-*.png`, `oyun150-*.png`):

- Korsan gemisi ile normal gemi aynı gövde çizimini kullanıyor (`korsanCiz` ve `gemiUstCiz` aynı yol); fark yalnız koyu renk ve kırmızı bayrak.
- Renkli cam (`camCiz`) yalnız içi renkli bir daire; geminin istediği renk yalnız bayrak rengi (bayrak `hs * .16` boyutunda, çok küçük).
- Işın renkleri: beyaz, sarı, kırmızı, yeşil. Kırmızı ile yeşil, en yaygın renk körlüğü türünde birbirine karışır.
- Zincir grupları yalnız halka rengiyle ayrılıyor; 2. grubun rengi (`ZINCIR_RENK[1]` = 226,98,92) kırmızı ışığa (`ISIN_RENK[2]` = 255,96,84) çok yakın.
- Işık alan ve bekleyen gemi: yalnız parlama ve beyaz yelken.

**Çözüm (varsayılan olarak AÇIK; ayardan kapatılabilir):**

| Bilgi | Biçim işareti |
|---|---|
| Sarı ışık / sarı cam / sarı isteyen gemi | ● daire |
| Kırmızı | ▲ üçgen |
| Yeşil | ■ kare |
| Beyaz | işaret yok |
| Renkli cam | camın ortasına beyaz çizgili biçim (`camCiz` sonuna) |
| Gemi | kıç tarafında 0,22·hs rozet: istediği rengin biçimi; ışık alınca rozet ✓ olur |
| Renkli ışın | akan zerreler daire yerine o rengin biçimi; üçgenler gidiş yönünü de gösterir (`isinCiz` zerre döngüsü) |
| Zincir grubu | halkada 1, 2, 3 nokta (•, ••, •••) + zincir çizgisinde düz / uzun kesik / noktalı desen (`zincirCiz`, `zincirHalka`) |
| Korsan | ayrı silüet (§ 4.A): kare kıç, yamalı yelken, balık kılçıklı kara bayrak, "zzz"; uyanınca "!" rozeti |

Öneri: zincirin 2. grup rengi kırmızıdan **mora** (#a77bdb) çekilir (ışın kırmızısıyla karışmasın). Bu bir renk değişikliğidir; bölüm üretimini etkilemez.

### 3.D.2 Diğer ayarlar (çekirdeğin erişilebilirlik bölümü + oyunun karşılıkları)

- **Büyük yazı (×1,2):** bütün DOM metinleri `rem` ile ölçeklenir; tuvaldeki yazılar (harita düğüm numaraları, kutlama yıldızları, sandık sayıları) da aynı çarpanla. Izgara hücresi büyümez (ekrana sığma), ama ızgara içinde yazı yoktur. Büyük yazıda 375 px'te taşma olmamalı (kabul ölçütü).
- **Yüksek karşıtlık:** ızgara çizgileri 2 px ve daha açık; ışının çevresine 2 px koyu kontur; gemiler ve aynalar beyaz kenarlı; DOM metin karşıtlığı ≥ 7:1; yarı saydam kart zeminleri opak olur.
- **Azaltılmış hareket** (`prefers-reduced-motion: reduce` YA DA oyunun kendi ayarı; bugün oyunda hiçbiri yok): akan ışın zerreleri durur (kesik çizgi kalır), gemi ve korsan sallanması durur, kutlamada hediyeler uçmak yerine solarak belirir, kar ve havai fişek kapanır, kristal/prizma gradyan kayması durur, harita nabız halkası ve sandık sallanması kapanır, bölge sonu sahnesi tek kare olur, Fitil yalnız göz kırpar, ekran geçişleri yalnız saydamlıkla (≤ 150 ms). Sallanma (`salla`) yerine kısa bir kenar parlaması.
- **Ekran okuyucu:** tuvalin `role="application"` ve `aria-label`'ı ("Fener Adası, bölüm 87, 4 gemi"); her yakıştan sonra `aria-live` özet: "4 gemiden 3'ü ışık aldı. Bir korsan uyandı." Klavye odağındaki hücre okunur: "Satır 3, sütun 4: dönen ayna, sola yatık."
- **Klavye** (dilden bağımsız tuşlar; yardım ekranı oyuncunun dilinde): oklar hücre seçer (3 px altın odak çerçevesi + kesikli iç çizgi), Boşluk çevirir, Enter yakar (karanlıkta), Z geri alır, R baştan, H ipucu, Esc duraklat.
- **Dokunma hedefleri:** 320 px genişlikte 7 sütunlu ızgarada hücre ≈ 42 px'e iner. Önlem: dönebilen olmayan bir hücreye dokunulursa en yakın dönebilen parça (yarım hücre içinde) seçilir; yine de 320 px kabul ölçütüne "en küçük hücre ≥ 40 px" yazılır, 360 px ve üstünde ≥ 44 px.
- **Ses olmadan oynanabilir:** her ses olayının görsel karşılığı vardır (gemi ✓, korsan "!", sandık parıltısı).

---

# AŞAMA 4 — Karakterler ve arayüz cilası

Bütün karakterler tuvalde, kodla çizilir (resim dosyası yok, çevrim dışı, her ekran yoğunluğunda keskin). Her karakterin bir **boşta** hâli, **mutlu / şaşkın / üzgün** yüzleri ve bir **kazanma tepkisi** vardır. Üzgün hâl en çok 1,2 sn sürer ve hep cesaretlendirici bir hâle döner. Azaltılmış harekette yalnız yüz ifadesi değişir; zıplama, dönme, koşma yok.

## 4.A Karakterler

### 4.A.1 Fitil — adanın kedisi, rehber (yeni)

**Kim:** Meltem'in kedisi. Mektup 7'de Meltem "Kedim yavruladı mı?" diye soruyor; Fitil o kedi, adada fenerciyi bekliyor. Adı fenerin fitilinden gelir.

**Görünüş** (`fitilCiz(c, x, y, s, durum, z, sus)`; s = boy):
- Tombul, büyük başlı "çibi" oranı (baş ≈ gövde). Turuncu tekir (#f0a04b), alnında üç koyu çizgi (#c46a22), beyaz göğüs ve ağız çevresi.
- Kocaman yeşil gözler (#5fcf7a), her gözde iki beyaz parıltı noktası; pembe burun, küçük "ω" ağız.
- **Kuyruğun ucu alev biçiminde** (sarı-turuncu gradyan, çok hafif titrer): fener fitili. Gece adada yanan tek "kedi ışığı".
- Mavi denizci fuları (varsayılan); süslerle kırmızı-beyaz fular ya da kaptan şapkası (§ 2.E), kışın bere (§ 2.F).
- Boyutlar: ada şeridinde 40–56 px, kartlarda ve konuşma balonunda 72–96 px, ana ekranda 140 px.

**Durumlar:**

| Durum | Görünüş | Ne zaman |
|---|---|---|
| `bos` (boşta) | 2,4 sn'de bir nefes (gövde ölçeği 1 → 1,02); 3–6 sn'de bir göz kırpma; kuyruk yavaşça salınır; 8 sn'de bir kulak seğirmesi; 20 sn dokunulmazsa esner | her zaman |
| `mutlu` | gözler ^ ^, ağız açık, kuyruk dik, 6 px zıplama | gemi ışık aldı, doğru cevap, ödül |
| `saskin` | gözler yuvarlak ve büyük, kulaklar dik, başının üstünde "?" ya da "!" | korsan uyandı, yeni parça, sandık açılırken |
| `uzgun` | kulaklar yana yatık, gözler yarı kapalı, kuyruk aşağı; 1,2 sn sonra `bos` ve "Bir daha deneyelim!" | başarısız yakış (her seferinde değil; 3'te bir) |
| `uyku` | adacıkta kıvrılmış, "z" kabarcıkları | gece (`gunDurumu().gece > .7`) ve 30 sn dokunulmazsa; dokununca uyanır |
| `kosu` | 4 karelik koşu (bacaklar iki daire arasında gidip gelir) | kazanınca iskeleye koşar, inen hediyeyi koklar |
| `alkis` | ön patiler birleşir, yıldız pırıltısı | rozet, bölge sonu |

**Kazanma tepkisi:** Ada şeridinde Fitil iskeleye koşar, gelen gemiye pati sallar; ★★★'te havada bir takla atar; hediye inince yanına gidip koklar. Azaltılmış harekette: `mutlu` yüz, yerinde.

**Sevmek:** Ada şeridinde Fitil'e dokunmak → mırlama (`sesMiyav`: alçak üçgen dalga + titreşimli genlik) + iki küçük kalp + `mutlu`. 2 sn'de en çok bir kez sayılır (`kediDostu` rozeti). Fitil'in dokunma alanı (en az 44×44 px) şeridin geri kalanından ayrıdır; şeridin geri kalanına dokunmak bugünkü gibi (`tuval` `pointerdown`, `y < adaH`) Albüm → Ada'yı açar.

### 4.A.2 Fener — ışıkla konuşan karakter

Fenerin yüzü yoktur; duygusunu **ışıkla** anlatır (çocuklara "fener konuşuyor" duygusu, gerçek fener karakterleriyle de bağlantılı, Fener Kartı "Işığın karakteri").

- **Izgaradaki fener** (`fenerCiz`, üstten): sönükken bugünkü "bana dokun" halkası iyi, korunur. Yanarken bugün sabit bir parıltı var → yavaş "nefes alan" parıltı (2,5 sn, ±%12). "Yak"a basınca lamba 250 ms'de 1,4 kat büyüyüp yerine oturur.
- **Ada şeridindeki fener** (`adaCiz`): gece kulenin iki küçük penceresi sıcak sarı yanar (gözler gibi, arada bir "kırpar": 4–8 sn'de bir 120 ms söner).
- **Gemi ışık alınca:** ada şeridinde fenerin tepesi kısa bir parlama yapar.
- **Kazanınca:** üç kısa, bir uzun yanıp söner (V: Meltem'in işareti) — hikâyeyle bağ; çocuk sonra fenere aynısını dokunup `morsSelami` rozetini bulabilir.
- **Başarısız yakışta:** ışın iki kez titreyip söner (üzgün), sert ses yok: `sesYanlis` (iki yumuşak inen nota).

### 4.A.3 Gemiler — kurtardığımız dostlar

Bugün (`gemiUstCiz`): kahverengi gövde, gri yelken, beklerken beyaz kesikli halka, ışık alınca parlama + beyaz yelken + küçük lamba. Lacivert suda bekleyen gemi düşük karşıtlıklı (`oyun61-karanlik-375.png`: iki gemi zor seçiliyor).

İyileştirmeler:
- **Karşıtlık:** gövdeye 1,5 px açık krem kontur (#e9dcc6, %70); bekleyen gemide küçük, sönük bir pruva feneri.
- **Bekleme hâli:** gövdede minik bir tayfa (iki daire: baş + gövde) sağa sola bakar; 6–10 sn'de bir dürbün kaldırır.
- **Işık alınca:** yelken 200 ms'de %20 şişer (eğri kontrol noktası dışa), tayfa el sallar (kol çizgisi salınır), kıç tarafında ✓ rozeti belirir (renk işareti rozeti ✓'ye döner, § 3.D), `sesGemi` (mevcut).
- **8 tür** (`gemiTurCiz`, Albüm C): yelkenli (bugünkü), balıkçı (kıçta ağ, küçük kabin), kayık (yelkensiz, iki kürek), vapur (baca + duman kabarcığı), römorkör (geniş gövde, lastik tamponlar), araştırma gemisi (anten çanağı), posta gemisi (zarf desenli bayrak), kalyon (üç direk; nadir). Tür yalnız süstür: oyun bilgisi (istediği renk, ışık aldı mı) her türde aynı rozetle gösterilir. Üstten görünüşte türler gövde boyu/eni ve direk sayısıyla ayrılır (hs ≈ 50 px'te okunur).
- **Yandan görünüş** (`gemiYan`, ada şeridi): kutlamada iskeleye yanaşan gemide tayfa el sallar; `sesDuduk` (mevcut) çalar; yılbaşında direkte ampul dizisi.

### 4.A.4 Korsanlar — uykucu ve sevimli

Bugün (`korsanCiz`): normal gemiyle aynı gövde çizimi, koyu renk, kırmızı bayrak, kırmızı kesikli halka; ışık değince kırmızı alarm parıltısı ve "!". Karakter değil, yalnız renkli bir tehlike.

Yeni yorum: **korsanlar kötü değil, uykucudur.** Işık değerse uyanır, "Aha! Buradaymışsın!" der, bölüm başarısız olur. Hikâyede (seyir defteri 8) Yusuf'la balık paylaşırlar.
- **Ayrı silüet:** kare kıç (kale), daha geniş gövde, yelkende iki açık renkli yama karesi, tepede yuvarlak gözcü sepeti, kara bayrakta **beyaz balık kılçığı** (kafatası yok, silah yok, top yok).
- **Uyurken:** gövdenin üstünden yavaşça yükselen "z z" harfleri (azaltılmış harekette sabit "zz"); ses açıksa ve bölümde 15 sn dokunulmazsa çok hafif bir horlama (`sesHorlama`).
- **Uyanınca:** gözcü sepetinden bir korsan başı çıkar (yuvarlak baş + bandana), dürbünü fenere çevirir; sarı "!" konuşma rozeti + ▲ uyarı rozeti (renk körü dostu); ses `sesAha` (iki yükselen kısa nota, kare dalga, düşük düzey) — alarm sireni değil. Bugünkü kırmızı parıltı korunur ama yumuşatılır.
- **Kazanınca:** hiç uyanmayan korsanlar daha yüksek sesle "ZZZ" yapar, Fitil kıkırdar; günlük sonuçta 😴.

## 4.B Rehber maskot: Fitil ne zaman konuşur?

Fitil'in konuşma balonu **ada şeridinde**, Fitil'in yanında, kuyruğu ona dönük durur; **ızgaranın üstüne asla binmez**. En çok 2 satır, 17 px, en çok %72 genişlik; 4–6 sn sonra ya da dokununca kapanır. Bugünkü `#ipucu-balon` ada şeridini ortadan kapatıyor (`oyun61-karanlik-375.png`: fener ve adanın yarısı balonun altında); yeni balon Fitil'e bağlı ve daha dar olur. Her bölümde kendiliğinden en çok bir konuşma; öğretmen ekranından kapatılabilir.

| An | Örnek metin (tr) | Anahtar |
|---|---|---|
| İlk açılış | "Merhaba! Ben Fitil. Bu fenerin ışığıyla gemilere yol gösterelim mi?" | `f.merhaba` |
| Yeni parça (bilgi kartını sunar) | "Yeni bir şey öğrenelim!" | `f.yeniParca` |
| Takıldı (3 başarısız yakış ya da 90 sn dokunmama; bölümde bir kez) | "Işığın yolunu parmağınla izleyelim mi? Fenerden başla, her aynada dön." | `f.takildi` |
| Korsan uyandı (ilk kez) | "Şşş! Korsanlar uyandı. Işığı başka yoldan yollayalım." | `f.korsan` |
| Başarısız yakış (3'te bir) | "Olsun! Işık nereye gitti, bakalım." | `f.olsun` |
| ★★★ | "Bir yakışta! Harika plan!" | `f.harika` |
| Bölge sonu | "{bolge} aydınlandı! Takımadamız büyüyor." | `f.bolgeSonu` |
| Günlük giriş | "Bugün {gun}: {zorluk} bir bulmaca. Acele yok!" | `f.gunluk` |
| Mola (uygun anda) | "Biraz mola! Uzağa bak, 20'ye kadar say." | `f.mola` |
| Gece (ilk açılış, saat 21–06) | "Fener yandı, ben biraz kestireyim…" | `f.gece` |
| Mevsim | "Mutlu yıllar, fenerci!" · "Bahar geldi!" · "Okula hoş geldin!" | `f.yilbasi`, `f.bahar`, `f.okul` |

Kural: Fitil hiçbir zaman çözümü söylemez ve yağ harcatmaz; "takıldı" anında ipucu düğmesini yalnız parlatır. Fitil'in adı çevrilir (`fitil.ad`): öneriler en Wick, de Docht, fr Mèche, it Stoppino, es Mecha, pt Pavio, nl Lontje, pl Knotek, ru Фитилёк, zh 小灯芯, ja ともしび, ko 심지, ar فتيل, hi बाती, id Sumbu (son karar çevirmende).

## 4.C Arayüz cilası

### 4.C.1 Renk paleti (mevcut değişkenlere bağlı)

| Belirteç | Değer | Kullanım |
|---|---|---|
| `--gece` | #0f2238 (mevcut) | ana zemin |
| `--gece2` | #0a1828 (mevcut) | derin zemin, kenar bantları |
| `--kart1` / `--kart2` | #1d3a5a / #12263d (mevcut) | kart gradyanı |
| `--altin` | #ffd36e (mevcut) | birincil düğme, vurgu, odak çerçevesi |
| `--krem` | #fff4de (mevcut) | metin |
| `--murekkep` | #13202e (mevcut) | altın üstündeki metin |
| `--iyi` / `--kotu` | #7fe0a0 / #ff8a78 (mevcut) | doğru / dikkat (her zaman simgeyle birlikte) |
| `--kagit` / `--kagit-yazi` | #f6ecd2 / #3b2a1a (bugün `.a-mektup` içinde sabit) | mektup, seyir defteri, bilgi kartı sorusu |
| `--tema-vurgu` | bölge temasından (§ 1.A.1) | çerçeve, harita rotası, zemin tonu |

Birincil düğme her ekranda tek: altın zemin, mürekkep yazı, 52 px yükseklik, 14 px köşe. İkincil: saydam zemin, 1 px açık kenar, 48 px. Simge düğmeleri 44×44 px.

### 4.C.2 Yazı ölçeği

Yazı ailesi bugünkü sistem yazıları yığını kalır (çevrim dışı; Çince, Japonca, Korece, Arapça, Devanagari karakterlerini sistem yazıları karşılar; web yazısı indirilmez). Mektup ve seyir defteri Georgia (Latin olmayan dillerde sistem yazısına düşer).

| Basamak | px | Kullanım |
|---|---|---|
| xs | 13 | en küçük: yıldız etiketleri, düğüm numarası (bugün 11–12,5 px olanlar buraya çıkar) |
| s | 15 | ikincil bilgi, hamle satırı |
| m | 17 | gövde metni, düğmeler |
| l | 20 | kart alt başlığı, soru |
| xl | 26 | kart başlığı ("Kusursuz!") |
| 2xl | 34 | ekran başlığı |
| 3xl | 42 | logo (mevcut) |

Büyük yazıda hepsi ×1,2. Satır yüksekliği gövdede 1,45. Sayılar `tabular-nums` (mevcut).

### 4.C.3 Geçişler

Hepsi `cubic-bezier(.2, .8, .2, 1)`: dokunma basıncı 150 ms (ölçek .96), panel ve kaplama açılışı 250 ms (saydamlık + 12 px kayma), kart girişi 400 ms (mevcut `kartGel`), sandık 900 ms, bölge sonu sahnesi 5–7 sn. Ekranlar arası geçişte ada şeridi sabit kalır (oyuncu yerini kaybetmesin). `@media (prefers-reduced-motion: reduce)` ve oyunun azaltılmış hareket sınıfı: yalnız saydamlık, ≤ 150 ms.

### 4.C.4 Sesler (Web Audio; dosya yok)

Mevcutlar korunur: `sesCevir`, `sesGemi`, `sesYak`, `sesDuduk`, `sesHediye`, `sesIpucu`, `sesGeri`, `salla` tonu, `dalgaBaslat` ambiyansı. Yeniler, aynı `ton()` ve `PENTA` dizisiyle:

| Ses | Tarif | Olay |
|---|---|---|
| `sesSandik` | iki alçak "tok" (üçgen 160 Hz) + pentatonik yükselen pırıltı | sandık açılışı |
| `sesRozet` | iki notalı zil (PENTA[4], PENTA[7]) + kısa yankı | rozet |
| `sesMiyav` | kısa mırlama (alçak üçgen, genlik titreşimi) + tiz "mrr" | Fitil sevilince |
| `sesHorlama` | çok alçak testere dişi, yavaş kabarma, düşük düzey | uyuyan korsan |
| `sesAha` | iki kısa yükselen kare dalga notası | korsan uyandı |
| `sesSayfa` | kısa süzülmüş gürültü "hışırtı" | mektup, albüm sayfası |
| `sesHaritaDokun` | şamandıra çanı (sinüs, uzun sönüm) | harita düğümü |
| `sesBolgeSonu` | yükselen arpej + `sesDuduk` + çan | bölge sonu sahnesi |
| `sesYanlis` | iki yumuşak inen nota (sinüs) | başarısız yakış, yanlış cevap |
| `sesKis` | ince zil tınısı (yılbaşında `sesHediye`'nin yerine) | kış/yılbaşı |

Ayrı anahtarlar (çekirdek ayarları): ses efektleri, dalga sesi, titreşim. Bugün tek anahtar var (`kayit.ses`, 🔊/🔈); geriye uyum için `kayit.ses` "ses efektleri" anahtarının başlangıç değeri olarak okunur, eski kayda yazılmaz.

### 4.C.5 Dokunma geri bildirimi

Her dokunulabilir öğe 50 ms içinde **görsel** (basınç ölçeği .96 + parlaklık), **ses** ve (açıksa) **titreşim** verir:
- Izgara hücresi: dokunulan hücrede 150 ms'lik halka dalgası; dönen parça bugünkü gibi yumuşakça döner (`aci → aciHedef`), `sesCevir` + `titre(8)`; dönmeyen parçada bugünkü `salla` (sallanma + alçak ton + `titre(15)`).
- Titreşim desenleri: çevirme 8, yakış 12, kazanma [30, 60, 30] (mevcutlar); sandık [20, 40, 20], rozet [15, 30, 15, 30, 40], korsan uyandı [40, 30, 40], yanlış cevap 25 (yeni). Bugünkü `navigator.userActivation` koruması kalır.
- Klavye odağı: 3 px altın çerçeve + 2 px koyu boşluk; yalnız klavyeyle gezinirken görünür (`:focus-visible`).

## 4.D Bugünkü somut sorunlar (ekran görüntüleriyle)

Görüntüler: `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/fener-cekim-ekran/`.

| # | Sorun | Görüntü | Öneri |
|---|---|---|---|
| 1 | Üst çubuk düğmeleri 38×34 px (`#ust-dugmeler button`); kısa ekranlarda (`max-height: 700px`) 35×31 px. 44 px kuralının altında. | `oyun1-375.png` | 44×44 px; ses ve dil düğmeleri ⏸ menüsüne taşınır (§ 1.4), üst çubukta yalnız bölüm adı, 🕯️ ve ⏸ kalır |
| 2 | Yazılar çok küçük: yıldız etiketleri 11,5 px, hamle satırı 12 px, "İpucu" altındaki küçük yazı 11 px, albüm kart başlıkları ve hediye adları 12,5 px, mektup numarası 12 px. | `kazanma-375.png`, `album-375.png` | En küçük 13 px (§ 4.C.2) |
| 3 | Karanlık bölümde alt çubukta 4 düğme var; 375 px'te "İpucu 🕯️1" iki satıra kırılıyor. Kısa ekranlarda alt düğmeler 40 px. | `oyun61-karanlik-375.png` | Karanlıkta Geri al ve Baştan yalnız simge (48 px), Yak geniş birincil; ipucu simge + yağ sayısı (§ 1.4) |
| 4 | Giriş ekranında 1 birincil + 3 ikincil düğme; yeni özellikler (harita, günlük, albüm, süsler) eklenince kalabalıklaşır. | `giris-375.png` | Tek birincil "Bölüm N'i oyna" + alt sekme çubuğu (🏠 Fener · 🗺️ Harita · 📖 Albüm · 🎨 Süsler) + günlük kartı (§ 1.3, § 1.4) |
| 5 | Kazanma kartında "Kusursuz!" hem başlıkta hem yağ etiketinde ("Kusursuz! +2 🕯️") tekrarlanıyor. | `kazanma-375.png` | Etiket yalnız "+2 🕯️ yağ"; başlık sonucu söyler |
| 6 | Albüm tek uzun kaydırma; birincil düğmesi "Kapat"; "Sokak feneri", "Bank" simgeleri 34 px'te neredeyse görünmüyor; bilinmeyen hediye yalnız "?". | `album-375.png`, `album-alt-375.png` | 4 sekmeli albüm, 56 px simge, silüet + "nasıl kazanılır" (§ 1.C) |
| 7 | `ADA_GORUNUR = 60` (`ada.js:193`): 60 hediyeden sonra ada büyümüyor; kutlamada uçan yeni hediye inince çizilmiyor, kayboluyor. Örnek kayıtta 88 hediye var, adada 60 görünüyor. | `album-375.png`, `kutlama-375.png` | Ana adada anıtlar + son 40 hediye; eskiler Takımada'da (§ 1.A.6) |
| 8 | Hikâye 30. bölümde (8. mektup) bitiyor; 1000 bölümün kalan 970'inde anlatı yok. | `mektup-375.png` | Seyir defteri (10 sayfa), Fener Kartları (13), bölge sahneleri, final (§ 1.C) |
| 9 | 1280 px'te oyun 560 px'lik bir sütun (`#uygulama { max-width: 560px }`), iki yan düz lacivert boşluk. | `giris-1280.png`, `oyun1-1280.png` | Menü ekranlarında iki sütun; oyun ekranında yan bantlara bölge temasının geniş ufku; oyun alanı genişlemez (§ 1.4) |
| 10 | Bilgi yalnız renkle taşınıyor: korsan ile gemi aynı gövde (fark renk), renkli cam yalnız renkli daire, gemi bayrağı minik ve yalnız renk, zincir grupları yalnız halka rengi, ışık alan gemi yalnız parlaklık. | `oyun61-karanlik-375.png`, `oyun61-yak-375.png`, `oyun150-375.png` | Biçim işaretleri varsayılan açık (§ 3.D.1) |
| 11 | Öğretici balon ada şeridini ortadan kapatıyor (fener ve adanın yarısı görünmüyor); 1280'de balon metninde "★★★" tek başına üçüncü satıra düşüyor. | `oyun61-karanlik-375.png`, `oyun61-karanlik-1280.png` | Bilgi kartı + Fitil'e bağlı dar balon; yıldızlar metinle bölünmez (`white-space: nowrap` olan bir `<span>`) (§ 3.A, § 4.B) |
| 12 | Bölüm üreticide 450 ms süre sınırı (`game.js:321`): sınır aşılırsa o ana kadarki en iyi aday seçilir ve bölüm cihazın hızına bağlı olur. Ölçüm (bu oturumda, işlemci %100 doluyken, 8781 portunda, bölüm başına iki üretim, imzalar karşılaştırıldı): 95: 8/8 ms · 150: 10/10 · 199: 7/13 · 250: 11/8 · 300: 17/12 · 350: 40/26 · 450: 15/8 · 500: 33/14 · 600: 8/7 · 700: 6/6 · 800: 14/14 · 900: 6/6 · 950: 67/32 · 1000: 20/22 ms; 14 bölümün hepsinde iki üretim aynı (sınıra varılmadı). Yine de eski bir okul tabletinde 6–8 kat yavaşlık 450 ms'yi aşabilir; günlük bulmaca ve `?bolum=` bağlantısı "herkes aynı bölümü oynar" sözüne dayandığı için risk kabul edilemez. | (ölçüm günlüğü `olc-log.txt`) | Süre sınırı kaldırılır, yalnız deneme sayısı (160) kalır; uzun üretim için boşta önceden üretim (§ 2.A.2). Öneri çekirdeğe de yazıldı (§ 6) |
| 13 | `adaPaylas()` paylaşım menüsü yoksa `window.open("https://wa.me/…")` açıyor (`game.js:833`): dış bağlantı. Paylaşım resmine ada adı yazılıyor (çocuk kendi adını vermiş olabilir). | `kazanma-375.png` ("Adanı paylaş") | Pano / indirme yedeği; ada adı öğretmen ekranından kapatılabilir (§ 2.C) |
| 14 | Hiç hareket azaltma yok: `style.css`'te `prefers-reduced-motion` yok, tuval animasyonları (zerreler, sallanma, prizma gradyanı, sis, kutlama uçuşu) her zaman çalışıyor. | tüm ekranlar | § 3.D.2 listesi |
| 15 | Zincir 2. grup rengi (226,98,92) kırmızı ışığa (255,96,84) çok yakın; renkli bölümlerde zincir halkası ile kırmızı ışık karışır. | `oyun150-375.png` | 2. grup mor + nokta işaretleri (§ 3.D.1) |
| 16 | Bekleyen gemiler lacivert suda düşük karşıtlıklı (kahverengi gövde, gri yelken). | `oyun61-karanlik-375.png` | Krem kontur, pruva feneri (§ 4.A.3) |

---

## 5. Kabul ölçütleri

### 5.0 Her aşama için ortak

| # | Ölçüt | Nasıl denetlenir |
|---|---|---|
| G1 | Yeni ya da değişen her ekran 375×812 ve 1280×800'de, gündüz ve gece (`SAAT_ZORLA`), ekran görüntüsüyle kanıtlanır ve görüntülere bakılır. Taşma, binme, kesik metin yok. | Başsız Edge (oyunun kendi portu), görüntü klasörü rapora yazılır |
| G2 | Bütün dokunma hedefleri ≥ 44×44 px (harita düğümü 48, cevap düğmesi 56, birincil 52). Izgara hücresi 360 px ve üstünde ≥ 44 px, 320 px'te ≥ 40 px. | Sayfada görünür bütün `button`, `[role=button]` için `getBoundingClientRect` taraması |
| G3 | Her ekranda görünür tek birincil düğme. | Görünür `.birincil` sayısı = 1 (oyun ekranında aydınlık bölümde 0) |
| G4 | En küçük yazı 13 px (büyük yazıda ×1,2). | Görünür metin düğümlerinin hesaplanmış `font-size` taraması |
| G5 | 16 dil: her yeni anahtar 16 dilde var; yer tutucular eşleşir; Almanca ve Rusça 375 px'te taşmaz; Arapça sağdan sola (ana ekran, harita, albüm, kart, paylaşım metni görüntüsü). | Anahtar karşılaştırma betiği + görüntüler |
| G6 | `fener-adasi-v1` korunur: yeni sürüm yalnız açılınca eski kayda **hiç yazmaz** (bayt bayt aynı); bölüm oynandıktan sonra yalnız eski kodun bugün yazdığı alanlar değişir; `kayitDuzelt()` hiçbir şey silmez (çünkü eski kayda yeni tür yazılmaz). | Yedekteki örnek kayıtla açılış öncesi/sonrası karşılaştırma |
| G7 | `zorluk.js`, `cekicilik.js`, `cekicilik.css` oyun klasöründe Games kökündeki asılla aynı. | `cmp` |
| G8 | Çevrim dışı: ilk açılıştan sonra ağ kapalıyken bütün ekranlar ve `?bolum=` çalışır; kendi kökeni dışında hiçbir istek yok; `wa.me` ve başka dış adres yok. | Ağ günlüğü + `grep http` |
| G9 | Bölüm üretimi değişmez: 1–1000 arasında her 7. bölümün imzası değişiklik öncesi referans listeyle aynı; süre sınırı kaldırıldıktan sonra işlemci 6 kat yavaşlatılmışken (CDP `Emulation.setCPUThrottlingRate`) de aynı. | İmza betiği |
| G10 | Azaltılmış hareket (`Emulation.setEmulatedMedia` ile `prefers-reduced-motion: reduce` ve oyun ayarı): menü ekranlarında 1 sn arayla alınan iki tuval karesi aynı; geçişler yalnız saydamlık. | Kare karşılaştırma |
| G11 | Ekonomi: tekrar oynama ve misafir bölüm yağ, hediye, mektup, `kayit.gemi` vermez; yağ hiçbir yoldan 9'u geçmez; süs alınca toplam yıldız düşmez. | Olay benzetimiyle birim denetimi |
| G12 | Konsolda hata ve uyarı yok (16 dilde ana ekran + bir bölüm). | `Runtime.consoleAPICalled` günlüğü |

### 5.1 Aşama 1

- **Harita:** 50 bölge doğru adla (16 dil); şu anki bölge açık, Fitil'in teknesi şu anki düğümde; biten düğüme dokununca o bölüm açılır (aynı imza); kilitli düğüm "Önce Bölüm N" toast'u verir; en çok 3 bölge tuvali aynı anda çizilir; ⚡ ve ⚡⚡ düğümleri biçimce farklı.
- **Bölge sonu:** 20k. bölümde bir kez oynar, dokununca geçilir, azaltılmış harekette tek kare; ödüller (anıt, +2 yağ üst sınıra saygılı, Fener Kartı, seyir sayfası) bir kez verilir; tekrar oynamada verilmez; anıt ana adada görünür.
- **Ada:** her yeni hediye görünür bir yuvaya iner ve kaybolmaz (60'tan fazla hediyeli kayıtla kutlama görüntüsü); Takımada'da her bölgenin hediyeleri kendi adacığında.
- **Tekrar oynama:** `kayit.seviye` değişmez (bugün de `Math.max` ile korunuyor); yıldız yalnız artar; `yagOdulHesapla` çağrılmaz, `kayit.seri` değişmez.
- **Sandık:** eşikler 10, 25, 45, 70, 100, 140, 180 …; hazineler sabit sırayla; 6/12/18/24 harita parçası; 24'ten sonra +2 yağ ve altın kabuk; biriken sandıklar süresiz bekler; "Hepsini aç" ile toplu açılır.
- **Albüm:** 4 sekme, 87 öğe; eksikler silüet + nasıl kazanılır; set ödülleri bir kez; kedi renkleri `kayit.ada`'dan türetilenle aynı; gemi türü doldurmasının toplamı, biten bölümlerin `parametre(no).gemi` toplamına eşit.
- **Rozetler:** 24 rozet, türe göre biçim; her koşul olay benzetimiyle denetlenir; eski oyuncuya tek "Geçmiş başarıların" kartı.

### 5.2 Aşama 2

- **Günlük:** iki ayrı Edge profilinde aynı tarih → aynı bulmaca imzası; hafta günü parametreleri tablodaki gibi; 11. bölümden önce kilitli; sonuç ilk çözüşte kilitlenir; aynı hafta içindeki geçmiş gün kabuk verir, seriyi uzatmaz; paylaşım metni § 2.A.5 biçiminde, adres içermez; Arapçada satır başı LRM.
- **Seri:** haftada bir kaçırılan gün seriyi bozmaz, ikincisi sıfırlar; saat geri alınınca aynı gün iki kez sayılmaz; en uzun seri korunur; bildirim yok.
- **Paylaşım:** `navigator.share` yokken pano, o da yoksa seçilebilir metin kutusu; `window.open` yok; ada adı ayarı resme uyar.
- **Bağlantı:** `?bolum=342` normal 342 ile aynı imza; `kayit.seviye`, hediye, yağ, mektup değişmez; misafir yıldızı yeni anahtara; geçersiz numara toast; parametre adresten silinir; çevrim dışı açılır.
- **Süsler:** 12 süs, fiyatlar tablodaki gibi; harcanabilir ve toplam ayrı; süs takılıyken ışın, bayrak, cam, zincir piksel renkleri süssüz hâlle aynı (piksel karşılaştırma).
- **Mevsim:** tarih 15 Aralık, 31 Aralık 23:00, 1 Ocak, 15 Nisan, 15 Temmuz, 15 Ekim'e ayarlanınca doğru görünüş; ızgaraya kar yağmaz; azaltılmış harekette kar ve havai fişek yok.

### 5.3 Aşama 3

- **Bilgi kartları:** 14 kart doğru tetikte; bölümde en çok bir kart; soru kazanmadan sonra; cevap düğmeleri ≥ 56 px ve biçim işaretli; metinler bir fen öğretmeninin onayından geçmiş (onay listesi rapora eklenir); eski oyuncuya tek toast.
- **Beceriler:** puan yalnız ilk bitişte ya da yıldız artınca; tablo olay benzetimiyle denetlenir.
- **Öğretmen ekranı:** kapı sorusu; 8 bölümün hepsi; kavram tablosu sayıları yeniden hesaplamayla aynı; ayarlar etkili (ipucu gizlenir, Fitil susar, mola yalnız uygun anda); bağlantı üreticisi doğru metni verir; yazdırma çevrim dışı çalışır.
- **Erişilebilirlik:** CDP `Emulation.setEmulatedVisionDeficiency` (deuteranopia, protanopia, achromatopsia) ile 61, 111, 150. bölüm görüntülerinde her bilgi ayırt edilir; büyük yazıda 375 px taşma yok; yüksek karşıtlık; 1. ve 11. bölüm yalnız klavyeyle bitirilir; `aria-live` özeti yazılır.

### 5.4 Aşama 4

- **Fitil:** bütün durumlar görüntülerde; konuşma balonu ızgarayla hiç kesişmez (sınır kutusu denetimi); bölümde kendiliğinden en çok bir konuşma; ayarla susar; uzun dillerde (de, ru) 2 satırı aşmaz.
- **Korsan:** gri tonlamalı görüntüde gemiden silüetle ayrılır; silah ve kafatası yok; uyuyor/uyandı hâlleri biçimce farklı.
- **Gemi:** gövde ile su arasında karşıtlık ≥ 3:1 (gece ve gündüz); ✓ rozeti ışık alınca.
- **Arayüz:** palet belirteçleri; yazı ölçeği; üç ayrı ses anahtarı; titreşim anahtarı; her dokunuşta 50 ms içinde görsel geri bildirim; § 4.D'deki 16 sorunun her biri için önce/sonra görüntüsü.

---

## 6. Çekirdek önerileri

Ortak dosyalar değiştirilmez; aşağıdakiler çekirdeği yazan ajana öneridir. Çekirdek bunları sağlamazsa oyun kendi tarafında geçici çözüm yapar (parantez içinde).

1. **Harcanabilir ve toplam yıldız ayrımı:** süsler harcanabilirden düşer; sandık eşikleri, rozetler ve harita toplamdan okunur. (Yoksa: oyun `susHarcanan` sayacını kendi bölümünde tutar.)
2. **Seri için haftada bir dinlenme günü** (çocuk dostu); en uzun seri asla silinmez; saat geri alınırsa koruma.
3. **Günlük yardımcıları:** yerel tarih anahtarı (`YYYY-MM-DD`), 32 bit gün tohumu, bulmaca numarası (başlangıç gününden), Pazartesi başlangıçlı hafta günü (1–7) ve ISO hafta anahtarı.
4. **Paylaşım:** `navigator.share` → pano → seçilebilir metin kutusu; resim için indirme yedeği; **asla dış bağlantı**; Arapça için LRM yardımcısı.
5. **Bilgi kartı ekranı:** oyunun çizeceği tuval yuvası (canlandırma), "Sonra cevapla", sorunun sonradan (kazanma kartından ya da albümden) açılabilmesi, şıklarda biçim işareti (● ▲ ■).
6. **Öğretmen ekranında oyuna özgü genişletme yuvası** (Fener'in kavram tablosu), ortak "Sınıfa bölüm ver" bağlantı üreticisi ve yazdırma CSS'i.
7. **Mola hatırlatıcısı yalnız oyunun bildirdiği `uygunAn`'da** çıksın; bölüm ortasında asla.
8. **Toast kuyruğu** oyunun kendi balonuyla (`balon()`, `#ipucu-balon`) çakışmasın: konum seçeneği (alt), oyunun "meşgul" bildirimi, aynı anda tek toast.
9. **Silüet yardımcısı** (`siluetIkon(cizIslev, boy)`): beş oyunun albümünde aynı ihtiyaç.
10. **Kural:** deterministik üretimde süreye bağlı sınır yasak (Fener'de `game.js:321`, 450 ms). Günlük ve bağlantı özelliği kullanan her oyun için belgelenmeli.
11. **Harita kayıt defterine "tekrar" ve "misafir" bayrakları;** `bolumBitti` olayında bu alanlar, ödül dağıtımı bunlara göre.
12. **Renk işaretleri (biçimler) erişilebilirlik ayarında varsayılan AÇIK;** oyuna özgü ayar yuvaları ("İpucu düğmesini gizle", "Rehber konuşmaları", "Ada adını paylaşımda göster").
13. **Ses ayarlarının üçe bölünmesi** (efekt, ortam, titreşim); oyunun eski tek anahtarı (`kayit.ses`) yalnız başlangıç değeri olarak okunur.
14. **Mevsim:** yarımküre ayarı, yılbaşı aralığı ve "mevsim yalnız görseldir" sözleşmesi.
15. **Tek bir `azHareket()` sorgusu** (`prefers-reduced-motion` VEYA ayar) ve `<html>` üzerinde sınıf; tuval çizimleri de okuyabilsin.
16. **Büyük yazı çarpanı** bir CSS değişkeni (`--yazi-carpan`) ve JS'ten okunabilir değer olsun (tuval yazıları için).

---

## 7. Yeni metin anahtarları (yaklaşık)

| Grup | Önek | Sayı |
|---|---|---|
| Sekmeler, ekran başlıkları, duraklat menüsü | `sek.*`, `ekr.*`, `men.*` | ~20 |
| Bölge adları, tema adları, harita | `bolge.1`…`bolge.50`, `tema.*`, `har.*` | 50 + 13 + ~15 |
| Bölge sonu ve ödüller | `bs.*` | ~12 |
| Sandık ve hazineler | `snd.*`, `hz.1`…`hz.24` | ~10 + 24 |
| Albüm (setler, ödüller, nasıl kazanılır), gemi türleri, kediler, kabuklar | `alb.*`, `gt.*`, `kedi.*`, `kbk.*` | ~25 + 8 + 5 + 7 |
| Seyir defteri | `sd.N.baslik`, `sd.N` | 20 |
| Fener Kartları | `fk.<tema>.baslik`, `fk.<tema>` | 26 |
| Rozetler (ad + koşul) ve türler | `rz.<id>.ad`, `rz.<id>.kosul`, `rzt.*` | 48 + 7 |
| Günlük ve seri | `gun.*` | ~25 |
| Paylaşım ve bağlantı | `pay.*`, `bag.*` | ~15 |
| Süsler | `sus.<id>`, `sus.*` | 12 + ~8 |
| Mevsim | `mev.*` | ~6 |
| Bilgi kartları | `k.N.*` (8 alan × 14) + ortak | 112 + 5 |
| Beceriler ve kademeler | `bec.*`, `kad.*` | ~15 |
| Öğretmen ekranı (oyuna özgü) | `ogr.*` (kavramlar, durumlar, ayarlar) | ~20 |
| Erişilebilirlik, klavye, ekran okuyucu özetleri | `eri.*`, `ar.*` | ~23 |
| Fitil | `fitil.ad`, `f.*` | ~16 |
| **Toplam** | | **≈ 550 anahtar × 16 dil ≈ 8 800 metin** |

Kurallar:
- Dosya düzeni: bugünkü `dil/<kod>.js` + `dil/ek.js` yapısı korunur; yeni metinler dil başına ayrı dosyada (`dil/cekim-<kod>.js`), yalnız etkin dil yüklenir; `sw.js` önbellek listesine 16 dosyanın hepsi eklenir (çevrim dışı dil değiştirme), önbellek adı yükseltilir (`fener-adasi-v5`).
- Metin birleştirme yok, yalnız yer tutucu (`{n}`, `{bolge}`, `{gun}`, `{zorluk}`, `{ad}`); çoğul ekinden kaçınılır ("Yıldız: {n}" biçimi).
- Uzunluk: düğme ≤ 18 karakter (tr), kart metni ≤ 220 karakter; çevirilerde %40 pay.
- Arapçada sayı ve emoji satırları için LRM; Hintçe, Çince, Japonca, Korece sistem yazısıyla görüntüde denetlenir.
- Bölge ve süs adları çevrilir, uydurma yer adı gibi okunmalı ("Sisli Koy" → en "Misty Cove").

---

## 8. Kayıt şeması (çekirdek anahtarındaki oyun bölümü)

Anahtar adını çekirdek belirler; oyun yalnız kendi bölümüne yazar. Ana ilke: **eski kayıttan türetilebilen hiçbir şey saklanmaz.**

```
{
  "surum": 1,
  "bolgeOdul": "111110000…",      // 50 karakter; ödülü verilmiş bölgeler (çift ödül olmasın)
  "sandik": 7,                     // açılan sandık sayısı (hazineler, harita parçaları, altın kabuk bundan türetilir)
  "susHarcanan": 95,               // yalnız çekirdek harcanabilir yıldızı tutmuyorsa
  "sus": { "sahip": ["kubbeYesil", "fular"], "takili": { "kubbe": "kubbeYesil", "fitil": "fular" } },
  "gemiTur": [41, 30, 20, 18, 12, 13, 8, 2],   // 8 tür sayacı
  "gemiDoldu": true,               // eski oyuncu için bir kerelik doldurma yapıldı
  "gunSonuc": { "2026-12-09": { "y": 2, "yak": 2, "ip": 0, "s": "1100,1111", "z": 0 } },  // yalnız bu hafta
  "gunYildiz": 34,                 // günlükten kazanılan toplam yıldız
  "kabuk": [3, 2, 2, 1, 1, 1, 2],  // hafta günü kabuk sayıları (Pzt…Paz)
  "inci": 1,
  "misafir": { "342": 2 },         // bağlantıyla oynanan, henüz varılmamış bölümler (en çok 200 kayıt)
  "bilgiKart": "33321100000000",   // 14 kart: 0 görülmedi · 1 görüldü · 2 cevaplandı · 3 ilk denemede doğru
  "ipsiz": "<base64 bit dizisi>",  // ipucusuz biten bölümler (1000 bit ≈ 168 karakter)
  "ilkYak": "<base64 bit dizisi>", // ilk yakışta çözülen karanlık bölümler
  "kediSev": 12,
  "mors": true,
  "ayar": { "renkIsaret": true, "fitilSus": false, "ipucuGizle": false, "adaAdPaylas": true },
  "eskiRozet": true,               // eski kayıttan rozet türetmesi yapıldı (bir kez)
  "kartToast": true                // eski oyuncuya bilgi kartı toast'u gösterildi (bir kez)
}
```

**Türetilenler (saklanmaz):** bölge bitti mi (`kayit.seviye > 20k`), bölge yıldızları (`kayit.yildiz`), anıt katı (temanın `bolgeOdul` içindeki sayısı), seyir sayfaları ve Fener Kartları (`bolgeOdul`), hazineler ve altın kabuk (`sandik`; altın kabuk = `max(0, sandik − 24)`), kediler ve A seti (`kayit.ada`), mektuplar (`kayit.mektup`), kavram tablosu (`parametre(no)` + `kayit.yildiz` + `ipsiz`), toplam yıldız (`Σ kayit.yildiz + gunYildiz`; misafir yıldızları sayılmaz, bölüme sırası gelince sayılır).

**Yazma kuralları:**
- Açılışta hiçbir anahtara yazılmaz; yalnız bir olaydan sonra yazılır.
- Oyun bölümü yoksa ya da bozuksa varsayılanlarla başlanır; eski anahtar (`fener-adasi-v1`) hiçbir durumda değiştirilmez, silinmez, ezilmez.
- Bilinmeyen alanlar yazarken korunur (ileri sürümün verisi geri sürümde kaybolmasın).
- Boyut: tipik < 2 KB, en çok ≈ 6 KB.

**Eski oyuncuya geçiş (bir kez, ilk olayda):** Biten bölgeler için anıtlar sessizce yerleşir, Fener Kartları ve seyir sayfaları albümde okunmamış noktasıyla açılır; yağ toplu verilmez (en çok üst sınıra kadar tek seferlik +2); toplam yıldıza göre biriken sandıklar "N sandık seni bekliyor" diye gösterilir ("Hepsini aç" ikincil düğmesiyle); gemi türleri doldurulur; rozetler tek kartla. Hepsi tek bir "Adana yenilikler geldi!" ekranında, Fitil'in sunumuyla.
