# Gece Treni — Çekicilik, Eğitim ve Karakter Tasarımı

> Durum: yalnız tasarım (kod yok). Tarih: 9 Aralık 2026.
> Kapsam: Gece Treni'ne özgü içerik, yerleşim ve karakterler. Ortak mantık ve ortak ekranlar `cekicilik.js` / `cekicilik.css` çekirdeğindedir; bu belge çekirdeğe ne verileceğini (bölge, set, rozet, süs, kart, beceri, maskot) ve oyunun kendi ekranlarında neyin değişeceğini anlatır.
> Uygulama sırası: Aşama 1 harita, sandık, albüm, rozet → Aşama 2 günlük, seri, paylaşım, bağlantı, süs, mevsim → Aşama 3 eğitim ve erişilebilirlik → Aşama 4 karakterler ve arayüz cilası.
> Metinler Türkçe yazıldı; uygulayıcı 16 dile çevirir (tr en de fr it es pt nl pl ru zh ja ko ar hi id). Yer tutucular her dilde aynı kalır, Arapça sağdan sola akar.

---

## 0. Ortak çerçeve

### 0.1 Oyunun kimliği

**"Bin gecelik bir yolculuk: alacakaranlıktan gün doğumuna."**

1000 bölüm tek bir uzun gece seferi gibi kurgulanır. Haritanın altında alacakaranlık, en üstünde gün doğumu vardır. Çocuk ilerledikçe gökyüzü kararır, yıldızlanır, sonra pembeleşir ve aydınlanır. Gece Treni'nin sakin, sıcak ve biraz masalsı havası korunur:

- Gürültü yok, acele yok. Süre baskısı yok.
- Sessiz vagonun "sessizliği" bozulmaz. Sessiz vagonda karakterler de, maskot da doğruluk ipucu vermez.
- Her yolcu bir insandır. Çocuk koltuk değil, insan yerleştirir. Empati, mantığın yanında durur.

### 0.2 Bugünkü durum (koddan çıkarılan envanter)

| Konu | Bugün | Dosya / işlev |
|---|---|---|
| Bulmaca | 8 ya da 16 koltuk (sıra × 4 sütun, ortada koridor; iki sıra bir masa). 3–12 yolcu. 21 istek türü + isteğe bağlı ♥ hikâye çifti. | `game.js` `ISTEK`, `bolumUret`, `sessizUret`, `cozumSay`, `cozumSayHizli` |
| Zorluk | 1000 bölüm, testere dişi. Mekanikler: yön 11, sessiz vagon 21, çapraz/aynı taraf 41, koridor karşısı 61, önünde/arkasında 81, olumsuz 111. Zor (her dişin 10.) ve çok zor (her 50.) rozet balonu. | `zorluk.js`, `zorlukBilgi`, `zorRozet` |
| Sessiz vagon | 21. bölümden sonra hep. Yerleştirirken geri bildirim yok; herkes oturunca 🔔 Kalkış; yanlışta 1 hak gider, mutsuzlar 6 sn işaretlenir. | `kalkisKontrol`, `sessizOgret` |
| Para birimi | 🎫 hatalı oturtma hakkı: başlangıç 3, tavan 9. Seri +1, kusursuz +2, 3 sessiz vagon üst üste ilk kalkış +1. | `hak.js`, `hakYerlesti`, `kalkis` |
| Yıldız | Bugün yalnız **zorluk göstergesi** (★☆☆☆☆ … Uzman). Kazanılan yıldız yok. | `zorlukYildiz`, `zorlukMetni` |
| Karakterler | 12 yolcu, yüzleri **emoji** (`KARAKTERLER[id].yuz`). Ülkeye göre ad (`ISIMLER`), oyuncunun verdiği ad (Ayarlar). | `veri.js`, `dil/isimler.js`, `ayarlar.js` |
| Hikâye | 6 çift × 3 adım = 18 sahne; 48 yolcu sözü (yolcu başına 4). | `HIKAYELER`, `SOZLER`, `varisGoster` |
| Koleksiyon | Kondüktör Defteri: hikâyeler (♥♡♡) ve tanınan yolcular. | `defterAc` |
| Manzara | Pencere tuvali: gökyüzü, yıldız, ay/güneş, bulut, tepe, kasaba, direk, yağmur/kar, şimşek, sis; vagon sallantısı. | `manzara`, `bulutCiz`, `yuvarlakDortgen`, `HAVA_GOK` |
| Hava | Varış istasyonunun gerçek havası (Open-Meteo, yalnız istasyon adı gider); yoksa rastgele. | `hava.js` |
| Hatlar | Türkçe 30 istasyon; diğer dillerde 17–20 istasyonluk gerçek hatlar. | `ISTASYONLAR`, `HATLAR` |
| Öğretim | Örnek oynanış (parmak imleci + altyazı); ilk karşılaşmada sarı öğretici balon. | `egitim/ornek-oynanis.js`, `balonKuyruk` |
| Ses | Sentez sesler: yerleştirme, mutlu, hata, düdük, ray tıkırtısı; titreşim. | `ton`, `tak`, `ses*`, `titre` |

### 0.3 Kayıt kuralları

| Anahtar | Sahibi | Kural |
|---|---|---|
| `gece-treni-v1` | Oyun (eski kayıt) | **Yeni özellikler bu anahtara asla yazmaz.** Yalnız okunur: `seviye`, `hikaye`, `tanisilan`, `hak`, `ipucu`, `sessizSeri`, `ses`. Bugünkü oyun akışının kendi yazdıkları (kampanyada seviye, hak, hikâye, ipucu bayrakları) aynen sürer; bunun dışında hiçbir alan eklenmez, silinmez. |
| `gece-treni-dil`, `gece-treni-isim`, `gece-treni-ozel-isim`, `gece-treni-konum` | Oyun | Dokunulmaz. |
| `gece-treni-cekim-v1` | Çekirdek | Günlük, seri, albüm, rozet, sandık, süs, kart, beceri, süre, ayarlar. Çekirdek yüklerken yazmaz. |
| `gece-treni-ek-v1` (yeni) | Oyun | Çekirdeğin tutmadığı oyuna özgü yeni veri: **bölüm başına kazanılan yıldız** (`yildiz: { "5": 3, … }`, yalnız 0'dan büyükler), maskotun ilk selamı yapıldı mı, günlük ve misafir kipinin bir kez gösterilen açıklamaları. Yüklerken yazılmaz; ilk anlamlı olayda (bölüm bitişi) yazılır. Bozuk veride çökmez, bozuk ham metin bir kez `gece-treni-ek-v1-bozuk` anahtarına saklanır (çekirdekteki gibi). |

**Eski oyuncunun ilerlemesi (kullanıcının gerçek kaydı 4. bölümde):**
- `seviye`'den küçük bölümler, yıldız kaydı yoksa **"geçmiş sefer: 1 ⭐"** sayılır. `ilerleme()` bunu hesaplayarak verir; kayda yazılmaz. Haritadan tekrar oynanırsa daha çok yıldız kazanılabilir.
- `tanisilan`, `hikaye` ve tamamlanan hikâyeler albümde doğrudan **türetilir** (Yolcular, Hikâye Sayfaları, Hatıralar). Eski kayıttan okunur, yeni bir kopya tutulmaz.
- Hak (`kayit.hak`) aynen kalır. Yeni ödüller hakkı yalnız oyunun bugünkü tavanına (9) kadar artırır.

### 0.4 Oynama kipleri (bütün aşamaların temeli)

Harita, bağlantı ve günlük bulmaca, bugünkü tek kipi (kampanya) dörde ayırır. Kip değişkeni `bolumBaslat`'a verilir; `varisGoster`, `kalkis`, `hakYerlesti` buna göre davranır.

| Kip | Nereden | Seviye ilerler mi | Hikâye ilerler mi | 🎫 hak | Yıldız | Albüm/rozet |
|---|---|---|---|---|---|---|
| **Kampanya** | Sefere devam | Evet (bugünkü gibi) | Evet | Bugünkü kurallar | Bölüm yıldızı | Evet |
| **Tekrar** | Haritada geçilmiş bölüm | Hayır | Hayır (♥ çifti yine görünür, oturtulunca kısa bir söz çıkar) | Dokunulmaz | Daha iyiyse güncellenir | Yalnız yıldız kaynaklı |
| **Misafir** | `?bolum=N`, N > seviye | Hayır | Hayır | Dokunulmaz | Çekirdeğin misafir kaydına | Misafir sayacı |
| **Günlük** | 📅 Günün Seferi | Hayır | Hayır | Dokunulmaz; kalkış denemesi sınırsız | Günlük sonucu | Günlük kazanımları |

Tekrar, misafir ve günlük kiplerinde hak göstergesi gizlenir (örnek oynanıştaki gibi). Yerine kipin rozeti görünür: `↺ Tekrar`, `🤝 Arkadaş seferi`, `📅 Günün Seferi`.

### 0.5 Giriş noktaları, menü ve 375 px yerleşim

**Kural:** Her ekranda tek birincil (altın) düğme vardır. Diğer her şey ikincil (çerçeveli) ya da simge düğmedir. Bütün dokunma hedefleri en az 44 × 44 px olmalı. Bugün üst çubuk düğmeleri 375'te 32 × 36 px, alttaki İpucu/Baştan 39 px yüksekliğinde. Bu ölçüm başsız Edge'de alındı.

#### Giriş ekranı (bugün 5 eşit ağırlıklı düğme alt alta dizili: `01-giris-375.png`)

```
┌──────────────────── 375 ────────────────────┐
│ [🌐]                                  [⚙️]   │  köşe simgeleri 44×44
│                                              │
│        (tuval: lokomotif + rafta Pamuk)      │  ~120 px, mevsime göre süslü
│               GECE TRENİ                     │
│   Kondüktörsün. Yolcuları isteklerine        │
│   göre yerleştir.                            │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │  ▶  Sefere devam · Bölüm 4             │  │  TEK birincil (altın, 56 px)
│  │     Gar Işıkları · ⭐ 7                 │  │  küçük alt satır
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐     │  ikincil kareler (≥ 100×76)
│  │   📅  •  │ │   🗺️     │ │   📔  •  │     │  • = yeni / bekleyen nokta
│  │ Günün    │ │  Harita  │ │  Albüm   │     │
│  │ Seferi   │ │          │ │          │     │
│  └──────────┘ └──────────┘ └──────────┘     │
│                                              │
│          ❔ Nasıl oynanır?                   │  metin düğme (44 px yüksek)
└──────────────────────────────────────────────┘
```

- "Örnek oynanış" → **❔ Nasıl oynanır?** olur (aynı demo).
- "Defter" → **📔 Albüm** içine taşınır (Yolcular ve Hikâye Sayfaları setleri). Albümün ilk sekmesi bugünkü defterin karşılığıdır.
- Dil düğmesi sol üst köşede simge olarak kalır. 16 dil desteği önemli, ama ana düğme olmamalı.
- ⚙️ Ayarlar sağ üst köşede olur. İçinde yolcu adları, erişilebilirlik, ses ve 🧑‍🏫 Öğretmen/veli (kilitli) bulunur.
- İlk açılışta (kayıt yoksa) birincil düğme "▶ Sefere başla" olur, alt satır görünmez.
- 1280'de giriş kartı ortada kalır (en çok 520 px). Arka planda pencere manzarası tam genişlikte akar (bugün kenarlar boş ve koyu: `13-giris-1280.png`).

#### Oyun ekranı

```
┌──────────────────── 375 ────────────────────┐
│ [4] Sapanca → Arifiye         ⛅3°  🎫4  [☰]│  48 px; rota tam yazılır,
│     ★★☆ hedef · 🤫 Sessiz vagon             │  sığmazsa 2. satıra kayar
├──────────────────────────────────────────────┤
│  ┌─ pencere ─────────┐ ┌─ pencere ────────┐  │  tuval, en az 80 px
│  └───────────────────┘ └──────────────────┘  │
│  🐱 (rafta Pamuk, 44 px)     ▲ Gidiş yönü ▲  │  bugünkü boş şerit kullanılır
│  ┌────────── vagon ──────────────────────┐   │
│  │ [ ][ ]  [ ][ ]                        │   │
│  │ ═══════  ═══════  (masa)              │   │
│  │ [ ][ ]  [ ][ ]                        │   │
│  └───────────────────────────────────────┘   │
│  ┌ bilgi paneli: seçili yolcu + istekleri ┐  │
│  └────────────────────────────────────────┘  │
│  BEKLEYEN YOLCULAR                            │
│  [😀][😀][😀][😀][😀]                          │
│  [💡 İpucu]                    [⟲ Baştan]     │  44 px
└──────────────────────────────────────────────┘
```

- Üst çubukta bugün 5–6 öğe var (hava, hak, ses, defter, dil). Yeni düzende yalnız şunlar kalır: **hava**, **🎫 hak** ve **☰ menü**. Ses, dil ve defter menüye taşınır. Böylece rota adı kesilmez (bugün "Karaman …", "Elazığ → …": `09-sessiz-b25-375.png`, `10-b300-375.png`).
- Birincil düğme: sessiz vagonda herkes oturunca 🔔 Kalkış çıkar (bugünkü gibi). Geri bildirimli vagonda birincil düğme yoktur, tren kendiliğinden kalkar.
- **☰ menü** alttan açılan bir sayfadır (bottom sheet). Sırasıyla: 🗺️ Harita · 📔 Albüm · 📅 Günün Seferi · 🔊 Ses · 🌐 Dil · ⚙️ Ayarlar · ❔ Nasıl oynanır. Satırlar 52 px. Yeni öğe varsa satırda nokta görünür (`Cekicilik.dugme` ile hazır gelir). Menü açıkken bölüm durur; zaman sayacı oyun süresine yazılmaz.

#### Varış kartı

```
┌──────────────────── 375 ────────────────────┐
│              SONRAKİ DURAK                   │
│               Arifiye                        │
│            🌙 Açık, 1°C                      │
│            ⭐ ⭐ ☆   (sırayla dolar)         │  yeni: kazanılan yıldız
│  💞 Kayıp Şarkı · 1/3                        │
│  (portre) Ozan: Pardon, telefonunuzun…       │
│  (portre) Murat: 'Son Vagon' mu? …           │
│  ┌ + Albüme yeni: 🌙 Açık gece pulu ┐        │  kazanım şeridi (en çok 2 satır)
│  ┌────────────────────────────────────────┐  │
│  │            Yola devam                  │  │  TEK birincil
│  └────────────────────────────────────────┘  │
│         📤 Arkadaşına gönder                 │  ikincil metin düğme
└──────────────────────────────────────────────┘
```

- "Yola devam" düğmesi bugün hemen etkin. Çocuk hikâyeyi okumadan geçebiliyor. Yeni davranış: düğme ilk anda görünür ama son replik belirene kadar soluk durur (en çok 2,5 sn). Dokunulursa replikler hemen tamamlanır, ikinci dokunuşta kart geçilir. Böylece kimse beklemeye zorlanmaz ama hikâye kolayca atlanmaz.
- Yıldızlar, bölge sonu ve albüm kazanımları kartın içinde kısa bir şerit olarak gösterilir. Büyük kutlamalar (bölge sonu, set tamamlama) kart kapanınca çekirdeğin kutlama penceresiyle sırayla gelir. Varış kartının üstüne açılmazlar.

#### Merkez ekran (çekirdek)

🗺️ Harita ve 📔 Albüm, çekirdeğin sekmeli **merkez** ekranını açar. Sekmeler: Harita · Albüm · Rozetler · Süsler · Bilgi köşesi. 📅 Günün Seferi çekirdeğin günlük ekranını açar. 🧑‍🏫 Öğretmen ekranı Ayarlar içindedir ve kapı sorusuyla açılır.

| Giriş | Giriş ekranı | Oyun ekranı | Varış kartı | Aşama |
|---|---|---|---|---|
| Harita | 🗺️ kare | ☰ menü | — | 1 |
| Albüm / Rozet / Sandık | 📔 kare (sandık hazırsa nokta) | ☰ menü | kazanım şeridi | 1 |
| Günün Seferi | 📅 kare (bugün çözülmediyse nokta) | ☰ menü | — | 2 |
| Arkadaşına gönder | — | — | 📤 ikincil | 2 |
| Süsler | merkez → Süsler sekmesi | — | — | 2 |
| Bilgi kartları | merkez → Bilgi köşesi | mekanik ilk kez çıkınca | — | 3 |
| Öğretmen/veli | ⚙️ → 🧑‍🏫 | ☰ → Ayarlar → 🧑‍🏫 | — | 3 |

---

## AŞAMA 1 — Harita, sandık, albüm, rozetler

### 1.1 Kazanılan yıldızlar (Aşama 1'in temeli)

Bugünkü ★☆☆☆☆ göstergesi bir **zorluk etiketi**dir, kazanılan yıldız değildir. Ondan ayırmak için:
- Zorluk göstergesi **⚡ noktalarına** dönüşür: `●●○○○ zorluk`, uzman bölümde `●●●●● Uzman`.
- Yıldız (⭐) yalnız kazanılan ödül için kullanılır.

| Yıldız | Geri bildirimli vagon (1–20) | Sessiz vagon (21+) |
|---|---|---|
| ⭐ | Bölümü bitir | Bölümü bitir |
| ⭐⭐ | İpucu almadan bitir | İpucu almadan bitir |
| ⭐⭐⭐ | İpucusuz ve hiç yanlış koltuk yok (hiç hak gitmedi) | İpucusuz ve **ilk 🔔 Kalkış'ta** kalk |

- ♥ hikâye çifti yıldızı etkilemez. İsteğe bağlı kalır, ödülü hikâyenin kendisidir.
- Yıldız, bölüm numarasına bağlıdır: `gece-treni-ek-v1.yildiz[no]`. Tekrar oynanınca daha iyiyse güncellenir; hiçbir zaman düşmez.
- Başlıkta "★★☆ hedef" satırı o bölümde daha önce kazanılan yıldızı gösterir. İlk oynanışta görünmez.
- `ilerleme()` şunu verir: `{ seviye: kayit.seviye, yildizlar, toplamYildiz }`. `yildizlar`, ek anahtardaki değerlerdir; `seviye`'den küçük olup kaydı olmayan bölümler 1 sayılır.
- Bölüm bitince oyun önce kendi ek kaydını yazar, sonra `Cekicilik.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure })` çağırır. `hamle`, koltuğa bırakma sayısıdır.

**Ekonomi tahmini:** Ortalama çocuk bölüm başına yaklaşık 2,2 ⭐ alır. 100. bölümde 200–260, 500. bölümde 1000–1300, 1000. bölümde 2000–2600 ⭐ birikir. Üst sınır 3000'dir.

### 1.2 Bölge haritası

#### 1.2.1 Yapı

- 50 bölge × 20 bölüm. Bölgeler **10 tema × 5 gece saati (tur)** döngüsüyle kodda üretilir ve çekirdeğe 50 öğelik `bolgeler` dizisi olarak verilir. Tur numarası oyun tarafından adın sonuna eklenir (II–V). Çekirdek kendi Roma rakamını eklemez, çünkü dizi tam 50 öğedir.
- Bölge sınırları mekaniklerle kendiliğinden örtüşür: 2. bölge tam 21. bölümde, ilk sessiz vagonla başlar.

**Turlar (gece saatleri)**

| Tur | Bölgeler | Bölümler | Ad | Gökyüzü (üst → alt) | Vurgu |
|---|---|---|---|---|---|
| I | 1–10 | 1–200 | Alacakaranlık | `#2b2350` → `#e98a5c` (turuncu ufuk) | `#ffb26b` |
| II | 11–20 | 201–400 | Gece Yarısı | `#0b1430` → `#2a2350` (bugünkü açık gece) | `#cfd8ff` (ay) |
| III | 21–30 | 401–600 | Yıldızlı Gece | `#060a1f` → `#1d2b5c` | `#ffe08a` |
| IV | 31–40 | 601–800 | Şafak Öncesi | `#1d1840` → `#8a5a9e` → `#e7a0b8` | `#ffb3c4` |
| V | 41–50 | 801–1000 | Gün Doğumu | `#3a6fb0` → `#ffd27a` | `#ffcf70` |

**Temalar (10)**

| # | Tema | Simge | Görsel kimlik (siluet katmanları) | Canlı öğe (sahnede) | Kartpostal |
|---|---|---|---|---|---|
| 1 | Gar Işıkları | 🚉 | kemerli gar binası, saat kulesi, peron lambaları, kasaba ışıkları | saat yelkovanı döner, lambalar titrer | Gar saati |
| 2 | Buğday Ovası | 🌾 | dalgalı tarla bantları, yel değirmeni, tek ağaç | değirmen kanatları döner, ateş böcekleri | Değirmen |
| 3 | Ay Gölü | 🦢 | göl yüzeyi, sazlık, kıyı evleri | ayın yansıması titrer, kuğu süzülür | Göldeki ay |
| 4 | Çam Ormanı | 🌲 | üç kat çam üçgenleri, kütük kulübe | dalda baykuş göz kırpar, iki parlak tilki gözü | Baykuş |
| 5 | Tünel Dağları | ⛰️ | sivri dağlar, taş tünel ağzı, dağ köyü | tren tünele girince sahne kararır, tünel lambaları geçer | Tünel ağzı |
| 6 | Taş Köprüler | 🌉 | kemerli viyadük, nehir, su değirmeni | suda parıltılar akar | Kemerli köprü |
| 7 | Fener Kıyısı | 🌊 | deniz ufku, kayalık burun, deniz feneri | fener ışığı süpürür, dalga çizgileri (Fener Adası'na selam) | Fener |
| 8 | Meyve Bahçeleri | 🍎 | sıra sıra yuvarlak ağaçlar, çiftlik evi, arı kovanı | pencerede ışık yanar, meyveler sallanır | Elma bahçesi |
| 9 | Peri Bacaları | 🎈 | konik kayalar, kaya pencereleri | sıcak hava balonları yükselir (şafak turlarında daha çok) | Balonlar |
| 10 | Yıldız Gözlemevi | 🔭 | bozkır, kubbeli gözlemevi, yıldızlar | kubbe yarığı açılır, takımyıldız çizgileri birleşir (örüntü) | Takımyıldız |

#### 1.2.2 50 bölgenin listesi

| Bölge | Bölümler | Ad | Tur | Not |
|---|---|---|---|---|
| 1 | 1–20 | Gar Işıkları | Alacakaranlık | Öğrenme bölgesi: geri bildirimli vagon; 11'de yön istekleri |
| 2 | 21–40 | Buğday Ovası | Alacakaranlık | 21: 🤫 sessiz vagon başlar |
| 3 | 41–60 | Ay Gölü | Alacakaranlık | 41: ↘️ çapraz ve ↔️ aynı taraf |
| 4 | 61–80 | Çam Ormanı | Alacakaranlık | 61: 👋 koridorun karşısı |
| 5 | 81–100 | Tünel Dağları | Alacakaranlık | 81: 🔼🔽 önünde / arkasında |
| 6 | 101–120 | Taş Köprüler | Alacakaranlık | 111: ✋🙈 olumsuz istekler (son mekanik) |
| 7 | 121–140 | Fener Kıyısı | Alacakaranlık | |
| 8 | 141–160 | Meyve Bahçeleri | Alacakaranlık | |
| 9 | 161–180 | Peri Bacaları | Alacakaranlık | |
| 10 | 181–200 | Yıldız Gözlemevi | Alacakaranlık | Tur finali: güneş batar, ilk yıldızlar yanar |
| 11 | 201–220 | Gar Işıkları II | Gece Yarısı | |
| 12 | 221–240 | Buğday Ovası II | Gece Yarısı | |
| 13 | 241–260 | Ay Gölü II | Gece Yarısı | |
| 14 | 261–280 | Çam Ormanı II | Gece Yarısı | |
| 15 | 281–300 | Tünel Dağları II | Gece Yarısı | ~290: vagonda 11 yolcu |
| 16 | 301–320 | Taş Köprüler II | Gece Yarısı | |
| 17 | 321–340 | Fener Kıyısı II | Gece Yarısı | |
| 18 | 341–360 | Meyve Bahçeleri II | Gece Yarısı | |
| 19 | 361–380 | Peri Bacaları II | Gece Yarısı | |
| 20 | 381–400 | Yıldız Gözlemevi II | Gece Yarısı | Tur finali: gece yarısı, ay tepede |
| 21 | 401–420 | Gar Işıkları III | Yıldızlı Gece | |
| 22 | 421–440 | Buğday Ovası III | Yıldızlı Gece | |
| 23 | 441–460 | Ay Gölü III | Yıldızlı Gece | |
| 24 | 461–480 | Çam Ormanı III | Yıldızlı Gece | |
| 25 | 481–500 | Tünel Dağları III | Yıldızlı Gece | ~500: tam kadro, 12 yolcu |
| 26 | 501–520 | Taş Köprüler III | Yıldızlı Gece | |
| 27 | 521–540 | Fener Kıyısı III | Yıldızlı Gece | |
| 28 | 541–560 | Meyve Bahçeleri III | Yıldızlı Gece | |
| 29 | 561–580 | Peri Bacaları III | Yıldızlı Gece | |
| 30 | 581–600 | Yıldız Gözlemevi III | Yıldızlı Gece | Tur finali: kayan yıldız yağmuru |
| 31 | 601–620 | Gar Işıkları IV | Şafak Öncesi | |
| 32 | 621–640 | Buğday Ovası IV | Şafak Öncesi | |
| 33 | 641–660 | Ay Gölü IV | Şafak Öncesi | |
| 34 | 661–680 | Çam Ormanı IV | Şafak Öncesi | |
| 35 | 681–700 | Tünel Dağları IV | Şafak Öncesi | |
| 36 | 701–720 | Taş Köprüler IV | Şafak Öncesi | |
| 37 | 721–740 | Fener Kıyısı IV | Şafak Öncesi | |
| 38 | 741–760 | Meyve Bahçeleri IV | Şafak Öncesi | |
| 39 | 761–780 | Peri Bacaları IV | Şafak Öncesi | |
| 40 | 781–800 | Yıldız Gözlemevi IV | Şafak Öncesi | Tur finali: ufuk pembeleşir |
| 41 | 801–820 | Gar Işıkları V | Gün Doğumu | |
| 42 | 821–840 | Buğday Ovası V | Gün Doğumu | |
| 43 | 841–860 | Ay Gölü V | Gün Doğumu | |
| 44 | 861–880 | Çam Ormanı V | Gün Doğumu | |
| 45 | 881–900 | Tünel Dağları V | Gün Doğumu | |
| 46 | 901–920 | Taş Köprüler V | Gün Doğumu | |
| 47 | 921–940 | Fener Kıyısı V | Gün Doğumu | |
| 48 | 941–960 | Meyve Bahçeleri V | Gün Doğumu | |
| 49 | 961–980 | Peri Bacaları V | Gün Doğumu | |
| 50 | 981–1000 | Yıldız Gözlemevi V | Gün Doğumu | **Büyük final: Şafak Garı** |

1000'den sonrası (zorluk.js sonrasında da çalışıyor): bölge 51 ve sonrası Gün Doğumu turunda temaları tekrar eder, adlara "VI, VII…" eklenir.

#### 1.2.3 Bölge kartı (çekirdeğin harita listesinde)

- Çekirdeğe verilenler: `renk` (turun vurgu rengi), `zemin` (turun gökyüzü alt rengi), `simge` (tema simgesi) ve `sahne(c, w, h, t)`.
- `sahne`, `bolgeSahnesi(c, w, h, tema, tur, t)` işlevini kapatır: turun gökyüzü + temanın 2–3 siluet katmanı + temanın canlı öğesi + küçük tren silueti. Az hareket ayarında `t` sabit tutulur.
- Kartta yeni mekanik varsa küçük bir etiket görünür: "Bu bölgede yeni: 🤫 Sessiz vagon". Bu etiket bölge 1–6 için geçerlidir.
- Kilitli bölgeler gölge halinde görünür (silüet, %35 opaklık, 🔒). Sonraki bölgenin adı görünür ama sahnesi gölgede kalır; merak uyandırır.

#### 1.2.4 Harita çizim fikri

Harita **dikey bir hat** gibi okunur: alttan yukarı kıvrılarak çıkan bir demiryolu. Çekirdek listesi bölge kartlarını sırayla dizer. Gece Treni bunu şöyle temalandırır:

- Liste zemini, bulunulan bölgenin turuna göre degrade alır. Yukarı kaydırdıkça gökyüzü alacakaranlıktan gün doğumuna döner (`--ck-bolge-zemin`).
- Kartlar arasında kesikli travers çizgisi (raylar) bulunur. Bulunulan bölgede küçük bir lokomotif durur ve penceresinde Pamuk görünür. Lokomotif rengi bir süstür (Aşama 2).
- Bölge açılınca 20 durak, 5 × 4 bir ızgarada gösterilir. Her durak 56 px'lik bir tabeladır: bölüm numarası ve altında ⭐⭐☆. Bulunulan durakta "Buradasın" ve lokomotif simgesi görünür. Çok zor bölüm (her 50.) ⚡⚡, zor bölüm (dişin 10.'su) ⚡ ile işaretlenir.

#### 1.2.5 Bölge sonu sahnesi ve ödülü

- **Sahne (en çok 3,5 sn, dokunulunca geçilir):** tren temanın istasyonuna girer ve yavaşlar (manzara hızı 1 → 0). Pencereden tanınan yolcuların portreleri el sallar. Pamuk peronda kartpostalı tutar, kartpostala "DAMGA" vurulur (mürekkep halkası açılır) ve kartpostal albüme uçar. Az hareket ayarında tek sabit kare gösterilir ve damga belirir.
- **Ödül:** o bölgenin kartpostalı (albüm) + 🎫 +1 hak (çekirdeğin bölge ödülü `{ tur: "hak", miktar: 1 }`). Hak 9 ise oyunun `odul` geri çağrısı hakkı vermez; bunun yerine Eski Biletler setinden eksik bir parça verir ve "Bilet cebin dolu; Pamuk sana bir koleksiyon bileti ayırdı" der.
- **Tur finalleri (bölge 10, 20, 30, 40):** sahne iki kat uzundur (gökyüzünün bir sonraki tura dönüşü gösterilir). Ödüle Eski Biletler setinden bir parça eklenir.
- **Büyük final (bölge 50, Şafak Garı):** güneş doğar, 12 yolcunun hepsi peronda yan yana el sallar, Pamuk şapkasını çıkarır. Teşekkür kartı: "Bin gece boyunca herkesi düşündün. Bu tren senin sayende hep mutlu yolcu taşıdı." Ödül olarak Kartpostallar seti tamamlanır.

### 1.3 Yıldız sandığı

- Eşikler: **çekirdeğin varsayılanı** kullanılır: 10, 25, 45, 70, 100, 135, 175, 220, 270, 325, 385, 450 … (her adım 5 artar). 3000 ⭐'a kadar 33 sandık çıkar. Ortalama oyuncu 1000 bölümde yaklaşık 28 sandık açar: ilk 100 bölümde 7–8 sandık, sonra her 30–40 bölümde bir sandık.
- Sandık, **toplam kazanılan** yıldıza bakar. Süs için harcanan yıldız sandık ilerlemesini düşürmez. Bu kural çekirdekte zaten böyle.

| Sandık sırası (i, 0'dan) | Ödül (`sandik.odul(i)`) | Ek |
|---|---|---|
| Çift (0, 2, 4, …) | 🎫 +1 hak (tavan 9; tavandaysa Eski Bilet) | + çekirdeğin rastgele albüm parçası |
| Tek (1, 3, 5, …) | ödül yok, yalnız albüm parçası | + çekirdeğin rastgele albüm parçası |
| 4, 9, 14 … (her 5.) | bir **ödül süsü** (`{ sus: … }`, 2.6'daki tablo) | sırayla: Kalpli zımba yoksa o, sonra Altın düdük |

**Ekonominin bozulmaması için:**
- Oyunun tek "güç" birimi 🎫 haktır. Sandıklar 1000 bölümde en çok ~14 hak verir. Oyun ise kusursuz seferle kampanyada zaten sık sık +2 veriyor. Tavan (9) korunduğu sürece hak birikmez.
- Yıldız sandıktan **gelmez.** Yıldız yalnız bölüm ve günlük bulmaca ile kazanılır. Böylece süs fiyatları anlamlı kalır.
- Sandık ekranında üst bilgi şöyle görünür: "Sonraki sandığa 12 ⭐". Birincil düğme "Sandığı aç"tır. Bu ekran çekirdekte hazır.

### 1.4 Albüm

#### 1.4.1 Setler

| Set | Simge | Öğe | Nasıl kazanılır | Rastgele düşer mi | Set ödülü |
|---|---|---|---|---|---|
| Yolcular | 🧳 | 12 | Yolcu ilk kez vagona binip sefer bitince (bugünkü `tanisilan`) | Hayır | 🎫 +1 ve rozet "Tam Kadro" bilgisi |
| Hikâye Sayfaları | 💞 | 18 (6 hikâye × 3 adım) | ♥ çiftini yan yana oturtup hikâyeyi ilerletince (bugünkü `kayit.hikaye`) | Hayır | Süs: Kalpli bilet zımbası |
| Hatıralar | 🎁 | 6 | Bir hikâyenin 3. adımı bitince (aşağıdaki liste) | Hayır | Süs: Altın düdük |
| Yolcu Sözleri | 💬 | 48 (yolcu başına 4) | Varışta o söz çıkınca + çekirdeğin rastgele parçası | Evet | 🎫 +1 |
| Gökyüzü Pulları | 🌦️ | 12 (6 hava × gece/gündüz) | O havayla bir istasyona varınca (gerçek ya da çevrim dışı rastgele) | Evet | Süs: Şemsiye (Pamuk) yerine 🎫 +1 (fiyat listesini kısa tutmak için) |
| Kartpostallar | 🖼️ | 50 | Bölge sonu | Hayır | Büyük final kartı (bölge 50) |
| Eski Biletler | 🎫 | 12 | Yalnız rastgele: her 10. yeni bölüm, sandık, günlük, tur finali | Evet | 🎫 +1 |

Toplam **158 parça.** Rastgele düşebilen setler (Sözler, Pullar, Eski Biletler) 72 parçadır. Bölüm başına düşme aralığı `albumAraligi: 10` olmalı (varsayılan 5 çok sık; 72 parça 250. bölüm civarında biterdi). Uzun soluklu hedefi Kartpostallar ve Hatıralar taşır.

**Rastgele düşme sorunu:** Çekirdeğin `albumRastgele` işlevi, eksik parçayı **bütün setlerden** seçer. Bu yüzden çocuk tanımadığı bir yolcunun kartını ya da okumadığı bir hikâyenin hatırasını alabilir. Çözüm için çekirdekte sete `rastgele: false` bayrağı önerilir (Ek A). Bu bayrak gelene kadar geçici düzen şöyledir:
- Çekirdeğin albümüne yalnız rastgele-güvenli 3 set verilir: Sözler, Pullar, Eski Biletler.
- Yolcular, Hikâye Sayfaları, Hatıralar ve Kartpostallar oyunun kendi **Kondüktör Defteri** ekranında kalır. Bu ekran bugünkü `defterAc` ekranının yenilenmiş halidir. Veriyi eski kayıttan ve bölge tamamlanma durumundan türetir, ek kayıt tutmaz.
- Bayrak gelince bu dört set de çekirdeğin albümüne taşınır. Albüm tek yerde toplanır, Defter Albüm'ün ilk sekmesi olur.

#### 1.4.2 Hatıralar (hikâye sonlarından)

| Hikâye | Hatıra | Çizim |
|---|---|---|
| Eskiz Defteri (Selim & Defne) | Köprü eskizi | krem kâğıt, kalemle çizilmiş kemerli köprü, köşede Defne'nin imzası |
| Eski Komşular (Nermin & Rıza) | Cenova deniz kabuğu | pembe-krem spiral kabuk; yanında lacivert atkı ucu |
| Kayıp Şarkı (Murat & Ozan) | "Son Vagon" plağı | siyah plak, kırmızı etiket, nota simgesi |
| Gece Nöbeti (Zeynep & Ayşe) | Vişne reçeli kavanozu | cam kavanoz, kareli bez kapak, "Ela" etiketi |
| İlk Yolculuk (Elif & Leyla) | "Yıldız" kitabı | ay ve tren resimli kapak |
| Arka Sıra (Kemal & Hakan) | Sınıf kapısı tabelası | ahşap tabela; üstünde Hakan Bey'in adı (ülkeye göre ad yer tutucusu) |

#### 1.4.3 Eski Biletler (12, yalnız rastgele)

Ay Bileti · Güneş Bileti · Kuyruklu Yıldız · Kar Tanesi · Pusula (Rıza) · Gitar (Ozan) · Fırça (Defne) · Örgü Yumağı (Nermin) · Stetoskop (Zeynep) · Baret (Kemal) · Dolma Kalem (Leyla) · Kâğıt Gemi (Elif). Her biri aynı bilet kalıbında çizilir; ortadaki motif ve renk değişir.

#### 1.4.4 Öğelerin çizimi

**Bugün var olan ve yeniden kullanılacak işlevler:**
- `yolcuEl(y)`: yolcu jetonu (DOM). Bugün emoji `KARAKTERLER[y].yuz` basıyor; Aşama 4'te portre görseline geçer.
- `defterAc()`: Defter. Geçici dönemde dört deterministik set burada çizilir.
- `varisGoster()`: söz ve hikâye replikleri. Kazanım şeridi buraya eklenir.
- `bulutCiz(c, x, y, s, renk)`, `yuvarlakDortgen(c, x, y, w, h, r)`, `HAVA_GOK`, `HAVA_IKON`, `havaMetni()`: pul ve kartpostal gökyüzü.
- `manzara(dt)`: içindeki yağış, sis ve şimşek parçaları ayrı işlevlere çıkarılır (`yagisCiz`, `sisCiz`). Böylece pul ve kartpostal da aynı çizimi kullanır.

**Yeni çizim işlevleri** (hepsi `(c, w, h, …)` biçiminde ve çekirdeğin `ciz(c, w, h, oge, acik)` imzasına uyar):

| İşlev | Çizer | Kapalıyken (gölge) |
|---|---|---|
| `portreCiz(c, w, h, id, ifade, t)` | yolcu portresi (Aşama 4'teki çizim sistemi; o gelene kadar emojiyi tuvale basar) | siluet: tek renk `--ck-golge`, %30 |
| `hikayeSayfasiCiz(c, w, h, hikayeId, adim)` | iki portre karşılıklı, aralarında adım kalbi (♥ 1/3); kâğıt dokulu zemin | kalpler ♡, portreler siluet |
| `hatiraCiz(c, w, h, id)` | 1.4.2'deki eşya | siluet |
| `sozKartiCiz(c, w, h, yolcuId, i)` | küçük portre + tırnak işareti + sözün ilk 6 kelimesi (tam metin dokununca açılır) | "❔" ve yolcu siluet |
| `pulCiz(c, w, h, tur, gunduz)` | tırtıklı pul kenarı; içinde `HAVA_GOK` degradesi, ay/güneş, `bulutCiz`, yağış | gri pul, tür simgesi soluk |
| `kartpostalCiz(c, w, h, bolge)` | `bolgeSahnesi(t = 0)` + beyaz kenar + köşede bölge numaralı damga | yalnız turun gökyüzü + 🔒 |
| `biletCiz(c, w, h, desen)` | krem bilet, zımba delikleri, kesik kenar, ortada motif | soluk bilet, motif yok |

Bütün öğeler tuvalde çizilir, emoji yalnız yedek olarak kullanılır. Böylece Windows, Android ve iOS'ta aynı görünür. Bugün bazı emojiler bölünüyor ya da kutu (tofu) olarak çıkıyor; bkz. 4.10.

### 1.5 Rozetler (25)

Çekirdeğin 18 varsayılan rozeti kapatılır (`varsayilanRozetler: false`). Yerlerine oyuna özgü 25 rozet gelir; böylece aynı rozet iki kez görünmez. Sayaçlar çekirdekte vardır (`bolum`, `ipucusuz`, `ucYildiz`, `gunluk`, `seri`, `sandik`, `misafir`, `bolge`, `yildiz`). Oyuna özgü sayaçlar `Cekicilik.olay(ad)` ile artırılır.

| # | Tür | Rozet | Koşul | Kaynak |
|---|---|---|---|---|
| 1 | İlerleme | 🎫 İlk Bilet | 1. bölümü bitir | `bolum` ≥ 1 |
| 2 | İlerleme | 🚉 Gar Şefi | 1. bölgeyi bitir | `bolge` ≥ 1 |
| 3 | İlerleme | 🤫 Sessiz Kondüktör | ilk sessiz vagonu (21. bölüm) bitir | `bolum` ≥ 21 |
| 4 | İlerleme | 🛤️ Uzun Yol | 100 bölüm | `bolum` ≥ 100 |
| 5 | İlerleme | 🌅 Şafak Yolcusu | 500 bölüm | `bolum` ≥ 500 |
| 6 | Ustalık | ⭐ Üç Yıldız Ustası | 25 bölümü ⭐⭐⭐ ile bitir | `ucYildiz` ≥ 25 |
| 7 | Ustalık | 🔔 Tek Seferde | sessiz vagonda 10 kez ilk Kalkış'ta kalk | oyun sayacı `ilkKalkis` |
| 8 | Ustalık | ⚡ Zor Hat | 10 zor ya da çok zor bölüm bitir | oyun sayacı `zorBolum` |
| 9 | İpucusuz | 🧠 Kendi Başıma | 10 bölümü ipucusuz bitir | `ipucusuz` ≥ 10 |
| 10 | İpucusuz | 💎 Pırlanta Kondüktör | 100 bölümü ipucusuz bitir | `ipucusuz` ≥ 100 |
| 11 | İpucusuz | 🦉 Gece Kuşu | 12 yolculu bir vagonu ipucusuz ve ilk Kalkış'ta bitir | oyun sayacı `tamKadroKusursuz` |
| 12 | Seri | 🔥 Üç Gece | 3 günlük seri | `seri` ≥ 3 |
| 13 | Seri | 🚂 Bir Hafta Seferde | 7 günlük seri | `seri` ≥ 7 |
| 14 | Seri | 🌙 Ay Boyu | 30 günlük seri | `seri` ≥ 30 |
| 15 | Günlük | 📅 Günün Seferi | ilk günlük bulmaca | `gunluk` ≥ 1 |
| 16 | Günlük | 🗓️ Günlük Yolcu | 30 günlük bulmaca (seri şart değil) | `gunluk` ≥ 30 |
| 17 | Günlük | 🏆 Cumartesi Kahramanı | bir Cumartesi bulmacasını ⭐⭐⭐ bitir | oyun sayacı `cumartesiUc` |
| 18 | Beceri / Eğitim | 💡 Meraklı Kondüktör | 5 bilgi kartının sorusunu doğru cevapla | `kosul`: `Cekicilik.durum().kart` içinde `d: true` sayısı ≥ 5 |
| 19 | Beceri / Eğitim | 🧭 Yön Bulucu | uzamsal beceri 150 puana ulaşsın | `kosul`: `d.beceri.uzamsal` ≥ 150 |
| 20 | Beceri / Eğitim | ✋ "Değil" Dedektifi | olumsuz istekli 10 vagonu bitir | oyun sayacı `olumsuzVagon` |
| 21 | Beceri / Eğitim | 💞 Hikâye Dinleyicisi | bir hikâyeyi sonuna kadar götür | oyun sayacı `hikayeTamam` ≥ 1 (eski kayıttan da hesaplanır) |
| 22 | Beceri / Eğitim | 📚 Bütün Hikâyeler | 6 hikâyenin hepsini bitir | `hikayeTamam` ≥ 6 |
| 23 | Keşif | 🌦️ Hava Gözlemcisi | 6 hava türünün hepsini gör | `kosul`: Pullar setinde 6 farklı tür |
| 24 | Keşif | 🤝 Arkadaş Seferi | arkadaşının gönderdiği bir bölümü bitir | `misafir` ≥ 1 |
| 25 | Keşif | 🎁 Sandık Avcısı | 5 sandık aç | `sandik` ≥ 5 |

Rozetlerin adı ve açıklaması kısa olmalı (ad ≤ 22 karakter, açıklama ≤ 60 karakter). Kazanılmamış rozetler gri gölge halinde görünür ve ilerleme çubuğu taşır (ör. "🔔 4/10").

**Eski oyuncu:** Sayaçlar çekirdeğe sonradan eklendiği için bölüm, bölge ve hikâye rozetleri eski kayıttan hesaplanır (çekirdek bölüm ve bölgeyi zaten hesaplıyor; `hikayeTamam` oyun tarafından eski kayıttan okunarak `kosul` ile değerlendirilir). Kullanıcının gerçek kaydında ilk açılışta yalnız 🎫 İlk Bilet gelir. Rozetler tek bir toplu bildirimle gösterilir, üst üste yağmaz.

### 1.6 Aşama 1 kabul ölçütleri

- [ ] **Yıldız:** 3 kural doğru uygulanır (geri bildirimli: hatasız + ipucusuz = 3; sessiz: ilk Kalkış + ipucusuz = 3). Tekrarda yıldız düşmez. `gece-treni-v1` bayt bayt aynı kalır (oynamadan önce ve sonra karşılaştırılır).
- [ ] **Eski kayıt:** seviye 4 olan kayıtla açılınca 1–3. bölümler "1 ⭐ geçmiş sefer" görünür. Açılışta hiçbir anahtara yazılmaz (localStorage, açılıştan önce ve sonra eşit).
- [ ] **Harita:** 50 bölge doğru ad ve turla listelenir. Bölge 2'nin kartında "Bu bölgede yeni: 🤫 Sessiz vagon" yazar. Bulunulan bölgede lokomotif görünür. Geçilmiş bir bölüme dokununca tekrar kipi açılır; seviye, hikâye ve hak değişmez.
- [ ] **Bölge sonu:** 20. bölüm bitince sahne en çok 3,5 sn sürer ve dokununca geçilir. Kartpostal albüme/deftere girer, hak +1 olur. Hak 9 iken Eski Bilet verilir. Az hareket ayarında tek kare gösterilir.
- [ ] **Sandık:** 10 ⭐'da ilk sandık hazır olur. Ödüller tabloya uyar. Hak hiçbir koşulda 9'u geçmez.
- [ ] **Albüm:** Rastgele düşme yalnız güvenli setlerden olur. Tanınmayan yolcu ve okunmamış hikâye hiçbir yoldan açılmaz (test: yeni profil, 40 bölüm, açılan her parça kaynağıyla günlüğe yazılır).
- [ ] **Rozet:** 25 rozet listelenir, varsayılan "ck-" rozetleri görünmez. Her rozet bir kez kazanılır, ilerleme çubuğu doğru sayar.
- [ ] **Gerçek tarayıcı:** giriş, harita, bölge ızgarası, albüm, defter, rozet ve sandık ekranları 375 × 812 ve 1280 × 800'de ekran görüntüsüyle kanıtlanır. Taşma, binme ya da kesik metin olmaz. Dokunma hedefleri en az 44 px (ölçüm betiğiyle). Arapçada sağdan sola düzen bozulmaz.

---

## AŞAMA 2 — Günlük, seri, paylaşım, bağlantı, süsler, mevsim

### 2.1 Sabit bölüm üretimi (bağlantı ve günlüğün temeli)

**Sorun:** Bugün `bolumUret(no)`, tohuma **oyuncunun hikâye ilerlemesini** katıyor (`no * 9973 + 31 + toplamHikayeAdimi * 7`). Hikâye çiftini de oyuncunun kaydına göre seçiyor (`siradakiHikaye`). Bu yüzden iki çocuk "342. bölüm" dediğinde farklı vagonlar görüyor; `?bolum=342` aynı bölümü açamaz.

**Karar:**
- Tohum yalnız numaradan gelir: `no * 9973 + 31`. Günlükte tohum `bilgi.tohum` olur.
- Hikâye çifti numaradan seçilir. Hangi bölümlerde çift olacağı bugünkü kurala göre belirlenir (`no ≥ 2` ve (`no` çift ya da `no > 8`)). Hangi çiftin geleceği tohumdan çekilir.
- Bulmaca artık oyuncunun ilerlemesine bağlı değildir. Hikâye ilerlemesi yalnız varışta okunur: çift yan yana oturtulduysa o çiftin **sıradaki** adımı oynanır. Hikâye bitmişse çift yine görünür, oturtulunca o yolcuların sözlerinden biri çıkar.
- Hikâyeler bugün "en az ilerlemiş olan önce gelsin" diye seçiliyor. Yeni kuralda her çift yaklaşık her 6–12 bölümde bir görünür; dengeli ilerleme korunur.
- Bulmacalar kayda yazılmadığı için hiçbir kayıt bozulmaz. Yalnız bulunulan bölümün (kullanıcıda 4) vagon dizilimi değişir.
- Ad ve dil farklı olsa da kimlikler (`selim`, `defne`…) aynıdır. İki çocuk aynı vagonu kendi dillerinde ve kendi ülkelerinin adlarıyla görür.

### 2.2 Günün Seferi

#### 2.2.1 Nasıl üretilir

- Çekirdek `gunlukBaslat(bilgi)` çağırır; `bilgi`: `anahtar` (YYYY-AA-GG, yerel gün), `no` (o haftanın gününe karşılık gelen bölüm numarası), `z`, `tohum`, `r()`, `gecmis`.
- Gece Treni seviye numarası **değil, özel tohum** kullanır. Mekanik ve zorluk tabanı `zorlukBilgi(bilgi.no)`'dan gelir (açık mekanikler o numaranınkiler). Vagon dizilimi `bilgi.tohum` ile, 2.1'deki sabit üretimle kurulur. `tur` "normal" sayılır; zor rozet balonu çıkmaz.
- Çekirdeğin varsayılan bandı (`gunlukBant` verilmez) Gece Treni'nin mekanik sırasına çok iyi oturur:

| Gün | Eşdeğer bölüm | z | Yolcu | Vagon | Yeni karşılaşılan mekanik | Zorluk noktası |
|---|---|---|---|---|---|---|
| Pazartesi | 8 | 0,13 | 5 | 8 koltuk, geri bildirimli | yalnız temel istekler | ●○○○○ |
| Salı | 20 | 0,20 | 6 | 8 koltuk, geri bildirimli | + sağ/sol, gidiş yönü | ●●○○○ |
| Çarşamba | 40 | 0,26 | 7 | 16 koltuk, sessiz | + 🤫 sessiz vagon | ●●●○○ |
| Perşembe | 70 | 0,33 | 8 | 16, sessiz | + çapraz, aynı taraf, koridor karşısı | ●●●○○ |
| Cuma | 110 | 0,41 | 9 | 16, sessiz | + önünde/arkasında | ●●●●○ |
| Cumartesi | 160 | 0,49 | 10 | 16, sessiz | + olumsuz istekler | ●●●●● |
| Pazar | 50 | 0,34 | 8 | 16, sessiz | çapraz ağırlıklı | ●●●○○ |

- **Henüz o mekanikle tanışmamış çocuk** (ör. 4. bölümdeki kullanıcı Çarşamba bulmacasında): Bulmaca açılmadan Pamuk "Bu seferde 1 yeni şey var" der ve ilgili bilgi kartlarını sırayla gösterir (`olay("mekanik")`; kart bir kez gösterilir). Kampanyadaki öğretici balon bayrakları (`kayit.ipucu`) günlük kipte **yazılmaz**.
- İstasyon adı `hat()` içinden tohumla seçilir: "Günün Seferi · Eskişehir → Alpu". Hava gerçek havadır; çevrim dışıysa tohumlu rastgele olur (bu sayede herkes aynı göğü görür).
- Günlük kipte hak kullanılmaz. Kalkış denemesi sınırsızdır ama yıldızı etkiler. Hikâye ilerlemez; varışta "günün yolcusu" sözü çıkar (söz albüme girer).

#### 2.2.2 Günlük sonucu

- ⭐⭐⭐: ipucusuz ve ilk Kalkış (geri bildirimli günlerde: hiç yanlış koltuk yok). ⭐⭐: ipucusuz. ⭐: ipucuyla.
- 👣 hamle: koltuğa bırakma sayısı (en az yolcu sayısı kadar). 💡 ipucu sayısı. ⏱ süre. Bunlar çekirdeğe `bolumBitti { gunluk: anahtar }` ile bildirilir. Aynı gün yeniden oynanırsa çekirdek en iyi sonucu saklar.
- Varış kartının günlük biçiminde birincil düğme **"Sonucu gör"**dür. Bu düğme çekirdeğin günlük ekranını açar; orada birincil düğme 📤 Paylaş olur.
- Günlük ekranının üstünde Pamuk, alt satırda "Yarınki sefer: Perşembe ●●●○○" yazar. Merak uyandırır ama geri sayım ya da baskı yoktur.

### 2.3 Sonuç ve paylaşım metni

Çekirdeğin biçimi kullanılır (kişisel veri yok, ad yok, çözüm sırrı yok):

```
🚂 Gece Treni · Günün bulmacası
9 Aralık 2026 · ●●●○○
⭐⭐⭐  💡0  👣9  ⏱3:42
🔥 Seri: 5
⬜🟩🟩🟩🟩🟩🟩
https://…/gece-treni/?gun=2026-12-09
```

- Son satırda oyunun kendi adresi bulunur (yalnız http/https'te; dosyadan açılınca adres eklenmez). `?gun=` bağlantısı aynı günün bulmacasını açar; o gün geçtiyse "geçmiş sefer" olarak açılır ve seriyi etkilemez.
- **Oyuna özgü ek satır (çekirdek önerisi `paylasimEk`):** kalkış denemeleri her yolcu için bir yüzle gösterilir. Wordle satırlarına benzer ama renge değil şekle dayanır; renk körü dostudur ve kimin nereye oturduğunu söylemez.

```
🔔 😊😊😊😟😊😊😊
🔔 😊😊😊😊😊😊😊
```

  Geri bildirimli günlerde (Pzt, Sal) bu satır "🧳 5 yolcu · ✕ 0 yanlış koltuk" olur.
- Paylaş: `navigator.share` varsa o kullanılır; yoksa metin panoya kopyalanır ve "Kopyalandı" bildirimi çıkar. Bu davranış çekirdekte hazır.

### 2.4 Seri kuralları

- Seri, **bugünün** günlük bulmacasını çözünce artar. Kaç deneme ya da kaç ipucu kullanıldığı fark etmez; çözmek yeter.
- Bir gün kaçırılırsa seri 0'dan başlar. Gece yarısından sonraki ilk saat içinde biten bulmaca önceki güne sayılır. Bu kurallar çekirdektedir.
- Geçmiş günler (`?gun=` ya da arşiv) seriyi artırmaz, yalnız "geçmiş günlük" sayacını artırır.
- Aynı gün yeniden oynamak seriyi değiştirmez; en iyi sonuç saklanır.
- **Seri bozulduğunda dil nazik olur:** "Yeni bir seri başladı. En uzun serin 7 gece, harika!" Kırmızı ya da üzgün görsel kullanılmaz.
- **Okul ve tatil önerisi (Ek A):** Her 7 günlük seri bir "yedek bilet" kazandırsın (en çok 2). Kaçırılan tek bir gün yedek biletle kapatılsın. Bu özellik çekirdeğe önerilir; çekirdek desteklemezse uygulanmaz.

### 2.5 Arkadaşa bölüm gönderme (`?bolum=342`)

- **Bağlantı üretimi:** varış kartındaki 📤 Arkadaşına gönder (ikincil) ve haritadaki durak ayrıntısı. Metin çekirdekten gelir: "🚂 Gece Treni · Bölüm 342. Bu bölümü sen de dener misin?" + adres.
- **Açılınca** çekirdek `bolumAc(342, { misafir, kaynak: "baglanti", tekrar })` çağırır:

| Durum | Gece Treni ne yapar |
|---|---|
| 342 = seviye | Kampanya bölümü, normal oynanır. |
| 342 < seviye | Tekrar kipi: yıldız iyileşebilir; seviye, hikâye ve hak değişmez. |
| 342 > seviye | **Misafir kipi:** aynı vagon açılır (2.1 sabit üretim). Seviye atlamaz, hikâye ilerlemez, hak kullanılmaz. Yıldız çekirdeğin misafir kaydına yazılır. |

- Misafir kipinde, giriş ekranı yerine kısa bir kart açılır: "Arkadaşının gönderdiği sefer · Bölüm 342. Kendi yolculuğun değişmez." Tek birincil düğme "▶ Bu seferi dene"dir. Tanışılmamış mekanikler varsa bilgi kartları sırayla gelir (en çok 3; fazlası "Bilgi köşesi"ne düşer).
- Misafir seferinin sonunda birincil düğme **"Kendi seferime dön · Bölüm 4"** olur.
- Geçersiz numara (harf, 0, 100000 üstü) yok sayılır, oyun normal açılır. Sorgu adres çubuğundan temizlenir, yenileyince yeniden açılmaz. Bunlar çekirdekte hazır.

### 2.6 Süsler (12)

Süsler yıldızla açılır, para yoktur. Çekirdeğin süs ekranı kullanılır. Süsler hem **rehber maskot Pamuk'un** üstünde hem de **oyunun içinde** görünür. Oyun `susDegisti(takililar)` geri çağrısıyla kendi görünümünü günceller.

| # | Süs | Yuva (konum) | ⭐ | Oyunda nerede görünür | Nasıl çizilir |
|---|---|---|---|---|---|
| 1 | 🎀 Kırmızı fiyonk | boyun | 15 | Pamuk (raf, kartlar, harita lokomotifi) | iki yuvarlak üçgen + düğüm, tuval |
| 2 | 🧣 Lacivert örgü atkı | boyun | 40 | Pamuk; kışın ucu rüzgârda dalgalanır | dalgalı bant + örgü çizgileri (Nermin'in ördüğü atkı) |
| 3 | 🎩 Altın şeritli şapka | bas | 60 | Pamuk'un kondüktör şapkası | şapkaya çift altın şerit + yıldız arması |
| 4 | 🏮 El feneri | el | 80 | Pamuk tutar; sessiz vagonda uyuyan Pamuk'un feneri hafifçe parlar; haritada lokomotif feneri | kafes + sarı radyal parıltı |
| 5 | ✨ Yıldız lambalar | lamba (arka) | 100 | vagon tavanı boyunca yıldız ampul dizisi | vagonun üst kenarında CSS radyal degrade noktaları; az harekette sabit |
| 6 | 🪟 Kadife perde | perde (arka) | 120 | pencere tuvalinin iki yanında bağlı bordo perdeler | `manzara()`'nın çerçeve katmanına iki kıvrımlı yol |
| 7 | 💺 Yıldızlı koltuk kılıfı | koltuk (arka) | 150 | bütün koltuklar | `--koltuk`/`--koltuk2` lacivert + küçük yıldız noktaları |
| 8 | 🚂 Zümrüt lokomotif | lokomotif (arka) | 180 | haritadaki lokomotif, giriş tuvali, bölge sahneleri | lokomotif çiziminin gövde rengi değişkeni |
| 9 | 🌙 Ay rozeti | boyun | 220 | Pamuk'un yakası; pencere ayı büyür ve hale kazanır | hilal + `manzara()` ay yarıçapı 16 → 20 |
| 10 | 🌌 Gece mavisi vagon | duvar (arka) | 260 | vagon duvarı ve kenar boşlukları | `--duvar`/`--duvar2` gece mavisi + soluk takımyıldız deseni |
| 11 | 💞 Kalpli bilet zımbası | el | ödül (Hikâye Sayfaları seti, sandık) | Pamuk'un zımbası; koltuğa bırakınca 3 minik kalp konfeti (az harekette yok) | zımba + kalp delik |
| 12 | 🎺 Altın düdük | boyun | ödül (Hatıralar seti, sandık) | Kalkış düdüğüne üçüncü nota eklenir, lokomotiften altın buhar çıkar | altın düdük + buhar halkaları |

- Satın alınabilen 10 süsün toplamı **1225 ⭐**. İlki ~7. bölümde, beşincisi ~130. bölümde, hepsi ~500–600. bölümde açılır. Uzun soluklu bir hedeftir ama erken ödül de vardır.
- Ödül süsleri (11, 12) çekirdekte fiyatsız olamaz (fiyat 0 herkese açık oluyor). Önerilen çekirdek bayrağı: `satilik: false` (Ek A). Bayrak gelene kadar bu iki süs 600 ⭐ fiyatla da listelenir.
- Pamuk varsayılan olarak lacivert kondüktör şapkasıyla çizilir (süs değildir). Süs yuvası boşsa o bölge boş kalır.
- Oyunda görünen süsler (5–8, 10) **ayar değildir, süstür**. Takılı değilse bugünkü görünüm aynen kalır.

### 2.7 Mevsim

Tarih çekirdekten gelir: `ck-mevsim-kis` (Aralık–Şubat), `ck-yilbasi` (15 Aralık–7 Ocak). Bugün 9 Aralık: **kış** etkin, **yılbaşı 15 Aralık'ta** başlar. İkisi birlikte tasarlanır.

**Kış (Aralık–Şubat)**
- **Pencere manzarası:** tepeler, ev çatıları ve direk başları karlıdır (`manzara()` içindeki `karli` dalları mevsimde her havada çalışır). **Yağan kar gerçek havaya bağlıdır**: hava açıksa kar yağmaz, yerde kar durur. Böylece gerçek hava özelliği yalanlanmaz.
- **Vagon:** pencere köşelerinde buğu/kırağı (beyaz radyal degrade, %20). Cam kenarı koltuk göstergesi (mavi çizgi) buz mavisine döner.
- **Pamuk:** atkı süsü takılı değilse kendiliğinden küçük bir kış beresi takar (`mevsim` parametresi `maskot.ciz`'e gelir).
- **Giriş ekranı:** logonun çevresinde çekirdeğin kar parçacığı yağar (az harekette yok).
- **Harita:** bölge kartlarının siluetlerinde kar örtüsü bulunur.

**Yılbaşı (15 Aralık–7 Ocak)**
- **Vagon tavanında renkli ampul dizisi** vardır: sıcak sarı, kırmızı, yeşil ve mavi, yavaş ve loş yanıp söner. Az harekette sabit durur. Yıldız lambalar süsü takılıysa onunla birleşir.
- Pencere dışındaki ev pencerelerinde renkli ışıklar ve direklerde küçük çelenkler görünür. Çam Ormanı sahnesinde bir çam ışıklıdır.
- Varış kartının üstünde ince bir şerit yer alır: "Yeni yıl seferi ✨". Dini motif kullanılmaz; ışık, kar tanesi ve hediye paketi yeterlidir.
- **31 Aralık ve 1 Ocak:** varışta yolcunun sözü yerine yeni yıl sözü çıkar (isteğe bağlı 12 yeni metin). Örnek: Elif "Yeni yılda da ayı takip edeceğim!", Rıza "Yeni yıl, yeni ufuk. Pusula hazır.", Nermin "Bu yıl herkese birer atkı öreceğim."
- **Ses:** Kalkış düdüğünden sonra çok hafif bir çıngırak (yüksek, kısa sinüs). Ses kapalıysa çalmaz.

**Diğer mevsimler (kısaca)**
- **İlkbahar (Mart–Mayıs):** ağaçlarda pembe çiçek noktaları, istasyonda uçuşan yapraklar (çekirdeğin `cicek` parçacığı), alacakaranlık daha açık renk. Pamuk'a çiçek tacı.
- **Yaz (Haziran–Ağustos):** gece manzarasında ateş böcekleri, pencereler açık (perde hafif dalgalanır), uzun gün batımı. Pamuk'a hasır şapka (yalnız mevsim görünümü).
- **Sonbahar (Eylül–Kasım):** turuncu-kahve tepeler, istasyonlarda düşen yapraklar (`yaprak`), sis daha sık görünür. Pamuk'a atkı.

### 2.8 Aşama 2 kabul ölçütleri

- [ ] **Sabit üretim:** iki ayrı tarayıcı profilinde (biri seviye 4, hikâyeler farklı ilerlemiş; öteki yeni) `?bolum=342` aynı yolcuları, aynı istekleri ve aynı çözümü üretir. Karşılaştırma yolcu kimlikleri ve istek listesiyle yapılır. 1, 21, 111 ve 500. bölümler de aynı sınamadan geçer.
- [ ] **Misafir:** seviye 4 iken `?bolum=342` oynanıp bitirilir; sonra `gece-treni-v1` bayt bayt aynıdır (seviye 4, hikâye ve hak değişmemiş). Sorgu adres çubuğundan temizlenir.
- [ ] **Günlük:** haftanın 7 günü için `tarih()` sahte saatle sınanır. Pazartesi geri bildirimli 8 koltuk ve 5 yolcu, Cumartesi sessiz vagon ve 10 yolcu olur. Aynı tarih iki profilde aynı vagonu verir. Hak göstergesi gizlidir ve hak değişmez.
- [ ] **Paylaşım:** metin örnekteki biçimdedir; ad, konum ya da çözüm içermez. 16 dilde tarih yerel biçimde, rakamlar Latin. Pano yedeği çalışır.
- [ ] **Seri:** 3 gün üst üste → 3; bir gün atlanınca → 0, en uzun seri korunur; aynı gün iki kez oynamak seriyi değiştirmez (sahte saatle).
- [ ] **Süs:** 12 süs listelenir. 15 ⭐ ile fiyonk açılır, harcanabilir yıldız düşer, sandık ilerlemesi düşmez. Her süs hem Pamuk'ta hem oyundaki yerinde ekran görüntüsüyle kanıtlanır (375 ve 1280).
- [ ] **Mevsim:** sahte tarihle 9 Aralık (kış), 20 Aralık (kış + yılbaşı), 15 Nisan, 15 Temmuz ve 15 Ekim ekran görüntüleri alınır. Kışta hava "açık" iken kar yağmaz ama tepeler karlıdır. Az harekette ampuller ve kar durur.
- [ ] Bütün yeni metinler 16 dilde var, yer tutucular eşleşir (otomatik anahtar karşılaştırması).

---

## AŞAMA 3 — Eğitim ve erişilebilirlik

### 3.1 Bilgi kartları (14)

- Kartları **Pamuk sunar** (çekirdeğin kart penceresi; maskot `maskot.ciz` ile çizilir). Kartta başlık, en çok 3 kısa cümlelik metin, bir "Hayatta" satırı ve 3 seçenekli mini soru bulunur.
- **Ne zaman çıkar:**
  - Temel mekanikler (1–10. bölümler) için kart, mekaniğin ilk geçtiği bölüm **bitince** varışta açılır. Böylece çocuk oyuna başlarken yorulmaz.
  - Yeni mekaniklerin tanıtım bölümlerinde (11, 21, 41, 61, 81, 111) kart bölüm **başlarken** açılır. Bu bölümler zaten dişin en kolay bölümleridir.
- Bugünkü sarı öğretici balonlar kalır ama Pamuk'un konuşma balonu olarak gösterilir ve kart kapandıktan sonra gelir. `kayit.ipucu` bayrakları bugünkü gibi yazılır; bu, kampanyanın var olan davranışıdır.
- Yolcu adları, kişinin ülkesine göre yer tutucuyla gelir (`{riza}`, `{hakan}`…). Türkçe ek sorununu önlemek için cümleler adın arkasına ek gerektirmeyecek biçimde yazılmıştır.
- Doğru cevap çekirdekte `kartDogru` olur ve kartın becerisine +3 puan verir. Yanlış cevapta Pamuk önce şaşırır, sonra doğruyu gösterir. Ceza yoktur.

| # | Mekanik (çekirdek `mekanik`) | Ne zaman | Başlık | Metin | Hayatta | Mini soru | Seçenekler (✔ doğru) | Beceri |
|---|---|---|---|---|---|---|---|---|
| 1 | `temel` | 1. bölüm bitince | Kondüktör ne yapar? | Her yolcunun bir isteği var. Yolcuya dokun, isteğini oku, ona uygun koltuğu bul. Herkes mutlu olunca tren kalkar. | Sınıfta oturma planı yapan öğretmen de herkesi düşünür. | Bir yolcunun isteklerini nasıl görürsün? | ✔ Ona dokunarak · Bekleyerek · Treni durdurarak | mantik |
| 2 | `konum` | ilk cam/koridor isteği olan bölüm bitince | Cam kenarı, koridor | Bir sırada dört koltuk var. İki uçtaki koltuk cam kenarıdır. Ortadaki iki koltuk koridora bakar. | Otobüste ve sinemada koltuklar da böyle dizilir. | Dört koltuklu bir sırada kaç cam kenarı vardır? | 1 · ✔ 2 · 4 | uzamsal |
| 3 | `masa` | ilk "karşısında" ya da "aynı masa" isteği | Yanında, karşısında, aynı masada | Yanındaki koltuk omzunun dibindedir. Karşındaki koltuk yüzünün baktığı yerdedir. Bir masada dört kişi oturur. | Yemek masasında karşındaki kişiyle göz göze gelirsin. | Aynı masadaki iki kişi nasıl oturabilir? | Yalnız yan yana · ✔ Yan yana, karşı karşıya ya da çapraz · Yalnız karşı karşıya | uzamsal |
| 4 | `uzak` | ilk "uzak masa" isteği | Başkasını düşünmek | Bazı yolcular horlar, bazılarının bebeği uyur, birinin telefonu susmaz. "Uzak masa" isteyen yolcu, o kişiyle aynı masada olmak istemez. | Kütüphanede sessiz olmamız da başkalarını düşündüğümüz içindir. | {hakan}, horlayan {riza} ile aynı masada olmak istemiyor. Hangisi olur? | Aynı masada karşılıklı · ✔ Başka bir masada · Yan yana | empati |
| 5 | `yalniz` | ilk "yanı boş olsun" isteği | Boş koltuk da bir ipucu | "Yanı boş olsun" isteyen yolcunun yanındaki koltuğa kimse oturamaz. O boş koltuk da kullanılmış sayılır! | Sinemada çantanı yanındaki koltuğa koyarsan o koltuk dolar. | 8 koltuk var, 1 yolcu "yanım boş olsun" diyor. Diğer yolcular için en çok kaç koltuk kalır? | 7 · ✔ 6 · 8 | planlama |
| 6 | `kalp` | ilk ♥ çiftli bölüm (2. bölüm) bitince | ♥ Hikâye çifti | Kalpli iki yolcunun ortak bir hikâyesi var. Onları yan yana oturtursan hikâye bir adım ilerler. Bu istek zorunlu değil. | Yeni gelen bir arkadaşı birinin yanına oturtmak, tanışmalarına yardım eder. | Kalpli yolcuları yan yana oturtunca ne olur? | Tren durur · ✔ Hikâyeleri ilerler · Bir hak gider | empati |
| 7 | `sagSolIleriGeri` | 11. bölüm başında | Sağ, sol ve gidiş yönü | Vagonun üstündeki ▲ ok trenin gittiği yönü gösterir. Koridorun sağı ve solu bu oka göre söylenir. Yüzü gidiş yönüne bakan yolcu manzarayı yaklaşırken görür. | Arabada ters oturan biri yolu geriye akarken görür. | Sırtı gidiş yönüne dönük oturan yolcu manzarayı nasıl görür? | Yaklaşırken · ✔ Uzaklaşırken · Hiç görmez | uzamsal |
| 8 | `sessiz` | 21. bölüm başında | Sessiz vagon: önce düşün | Bu vagonda kimse "doğru" ya da "yanlış" demez. Herkesi oturt, sonra her yolcunun isteğini kendin kontrol et. Emin olunca 🔔 Kalkış'a bas. | Sınav kâğıdını vermeden önce cevaplarını bir kez daha okumak gibi. | Kalkış'a basmadan önce ne yapmalısın? | Hemen basmalıyım · ✔ Her yolcuyu tek tek kontrol etmeliyim · Gözlerimi kapatmalıyım | sabir |
| 9 | `eleme` | 22. bölüm başında | Eleme yöntemi | Bir yolcu için önce oturamayacağı koltukları ele. "Cam kenarı" isteyen yolcu koridor koltuğuna oturamaz. Kalan koltuklar arasından seç. | Dedektifler de şüphelileri tek tek eleyerek suçluyu bulur. | 16 koltuğun 8'i cam kenarı. "Cam kenarı" isteği kaç koltuğu eler? | 4 · ✔ 8 · 16 | mantik |
| 10 | `caprazAyniTaraf` | 41. bölüm başında | Çapraz ve aynı taraf | Masada senin çaprazın, karşındaki kişinin yanında oturandır. "Aynı taraf" koridorun aynı yakası demektir: ikiniz de sağda ya da ikiniz de solda. | Satrançta fil hep çapraz gider. | Masada senin çaprazın kim? | Yanındaki · Karşındaki · ✔ Karşındakinin yanındaki | uzamsal |
| 11 | `koridorKarsi` | 61. bölüm başında | Koridorun karşısı | Aynı sıradaki iki koltuğun arasında koridor varsa, bu iki yolcu koridorun karşısında oturur. Yan yana değillerdir ama aynı hizadadırlar. | Uçakta koridorun öbür yanındaki yolcuyla aynı sıradasın. | Koridorun karşısındaki yolcu… | aynı masadadır · ✔ aynı sıradadır · en arkadadır | uzamsal |
| 12 | `onundeArkasinda` | 81. bölüm başında | Önünde, arkasında | Gidiş yönüne göre öndeki sıra kapıya daha yakındır. "Daha önde" demek tam önü demek değildir; daha öndeki herhangi bir sıra olabilir. | Okul kuyruğunda senden önce gelen herkes önündedir. | Kuyrukta kedi köpeğin önünde, köpek de tavşanın önünde. En önde kim? | ✔ Kedi · Köpek · Tavşan | oruntu |
| 13 | `olumsuz` | 111. bölüm başında | "Değil" de bir ipucudur | "Yanında olmasın" isteği bir yeri yasaklar. Yasaklanan her yer seçenekleri azaltır. Olumsuz ipucu da işe yarar! | "Kırmızı değil" diyen arkadaşın, tahmin edeceğin renkleri azaltır. | 4 koltuk var. {defne} 1. ve 2. koltuğu istemiyor. Kaç seçeneği kaldı? | 1 · ✔ 2 · 4 | mantik |
| 14 | `tablo` | ilk 10+ yolculu vagonda ya da bir bölümde 2. başarısız Kalkış'tan sonra (Pamuk önerir) | Kafanda bir tablo kur | Yolcuları bir yana, koltukları öbür yana yaz. Olmayan yerlere ✕, kesin yerlere ✓ koy. Bir satırda tek boş kutu kalırsa o yolcunun yeri bulunmuştur. | Haftalık ders programı da satır ve sütunlardan oluşan bir tablodur. | Bir yolcunun satırında tek boş kutu kaldıysa ne anlarsın? | Yolcu inecek · ✔ O yolcunun yeri kesinleşti · Baştan başlamalıyım | planlama |

**Kart görselleri:** Her kartın üstünde küçük bir vagon şeması çizilir (`vagonSemasiCiz(c, w, h, vurgu)`). Kartın anlattığı ilişki vurgulanır: cam koltuklar parlar, karşı koltuklar bir okla bağlanır, çapraz çizgi gösterilir. Vurgu yalnız renkle değil, ok, çerçeve ve ✓/✕ ile de yapılır.

### 3.2 Beceri eşlemesi

Becerilerin altısı şunlardır: çekirdeğin beşi (🧩 mantık, 🗺️ planlama, 🧊 uzamsal, 🔷 örüntü, 🐢 sabır) ve oyuna özgü **💞 empati** (`{ id: "empati", ad, simge: "💞" }`). Puanlar oyunun `beceriPuani(olay, veri)` geri çağrısıyla verilir. Bu geri çağrı verildiğinde çekirdeğin varsayılan hesabı devre dışı kalır, bu yüzden aşağıdaki tablo eksiksizdir.

| Eylem (olay) | 🧩 Mantık | 🗺️ Planlama | 🧊 Uzamsal | 🔷 Örüntü | 🐢 Sabır | 💞 Empati |
|---|---|---|---|---|---|---|
| Bölüm bitti (her kip) | 1 + yıldız | — | — | — | — | — |
| Sessiz vagon bitti | — | +2 | — | — | — | — |
| İlk Kalkış'ta kalktı | +1 | +1 | — | — | — | — |
| İpucusuz bitti | — | +1 | — | — | +2 | — |
| Süre ≥ 90 sn ve bitirdi | — | — | — | — | +1 | — |
| Başarısız Kalkış'tan sonra vazgeçmeden bitirdi (`tekrar`) | — | — | — | — | +1 | — |
| Vagondaki uzamsal istek türleri (sağ/sol, ileri/geri, karşısında, çapraz, aynı taraf, koridor karşısı, önünde/arkasında) | — | — | +1 her tür (en çok 3) | — | — | — |
| Aynı vagonda ≥ 2 önünde/arkasında isteği (sıralama zinciri) | — | — | — | +2 | — | — |
| Çapraz / aynı taraf isteği sağlandı | — | — | — | +1 | — | — |
| Olumsuz istekli vagon bitti | +1 | — | — | — | — | — |
| "Yanı boş olsun" istekli vagon bitti | — | +1 | — | — | — | — |
| "Uzak masa" (horlayan / bebek / telefon) isteği sağlandı | — | — | — | — | — | +1 her biri (en çok 2) |
| ♥ çifti yan yana oturtuldu | — | — | — | — | — | +2 |
| Hikâyenin bütün replikleri görünene kadar varış kartında kaldı | — | — | — | — | — | +1 |
| Bilgi kartı sorusu doğru | kartın becerisi +3 (çekirdek) |||||

Günlük ve misafir kipleri de puan verir (öğrenme her yerde öğrenmedir). Tekrar kipinde aynı bölüm için günde bir kez puan verilir; ezberle puan şişirilemez.

### 3.3 Öğretmen / veli ekranı

- **Açılış:** ⚙️ Ayarlar → 🧑‍🏫 Öğretmen/veli. Kapı sorusu çekirdekten gelir: 3–9 arası iki sayının çarpımı. Arapça ve Hint rakamları da kabul edilir.
- **Çekirdeğin hazır gösterdikleri:** ilerleme (bölüm), biten bölüm sayısı, toplam ⭐, **ipucusuz oran**, seri / en uzun seri, günlük sayısı, rozetler, **oynama süresi** (bugün, bu hafta, son 7 gün sütunları), **beceriler** (6 çubuk), erişilebilirlik ayarları ve **mola hatırlatıcı** (kapalı, 15, 20, 30, 45, 60 dk).
- **Gece Treni'nin eklemek istedikleri** (çekirdeğe `ogretmenEk(kap)` kancası önerilir; Ek A):
  - **Öğrenilen kavramlar:** 14 bilgi kartının listesi. Görüldüyse 👁, sorusu doğru cevaplandıysa ✓. Her satırda kavramın tek cümlelik açıklaması bulunur (ör. "Eleme yöntemi: olmayanı silerek doğruya ulaşmak").
  - **Sessiz vagonda ilk denemede kalkış oranı.** Tümdengelimin en iyi göstergesidir: "Kontrol etmeden basmıyor" anlamına gelir.
  - **Hikâyeler:** 6 hikâyeden kaçı tamam (empati katmanı).
  - **Gerçek hava durumu** anahtarı (aşağıda 3.5).
  - **Yolcu adları:** "Adları çocuklar seçsin" (bugünkü Ayarlar → Ben seçeyim) bağlantısı. Sınıfta çocuk kendi arkadaşlarının adını verebilir.
- **Gizlilik notu ekranda yazar:** "Bu bilgiler yalnız bu cihazda durur. Hiçbir yere gönderilmez."

### 3.4 Erişilebilirlik

Çekirdek ayarları `<html>` öğesine sınıf olarak uygular. Gece Treni bu sınıflara `style.css` ve tuval çizimiyle karşılık verir.

| Ayar | Sınıf | Gece Treni'nde ne değişir |
|---|---|---|
| 🔠 Büyük yazı | `ck-buyuk-yazi` | Bilgi paneli 13 → 16 px, istek etiketleri 12,5 → 15 px, yolcu adı en az 12 → 14 px, rota 15 → 17 px. `olcekle()` bilgi panelinin yüksekliğini yeniden ölçer; panel 3 satıra izin verir, vagon küçülür. Varış replikleri 14,5 → 17 px. |
| 🌓 Yüksek karşıtlık | `ck-yuksek-karsitlik` | Duvar `#120e1c` düzine yaklaşır; koltuklara 2 px krem kenar; metin `#ffffff`; istek etiketleri dolgu yerine 2 px kenarlı; altın `#ffd36b`. Pencere tuvali %30 karartılır, böylece üstteki metin okunur. |
| 🎨 Renk körü dostu | `ck-renk-koru` | Renk hiçbir yerde tek başına bilgi taşımaz: ✓/✕/· işaretleri zaten var ve korunur. **İlişkili koltuk** (bugün yalnız altın parıltı) kesikli çerçeve + köşe oku alır. **Cam kenarı** (bugün yalnız mavi çizgi) minik pencere simgesi alır. **Hak azaldı** (bugün yalnız kırmızı) "!" ile gösterilir. Mutsuz yolcu kırmızı + 😟 olarak kalır, kenara desen (çapraz çizgi) eklenir. İyi/kötü renkleri mavi `#5aa9ff` / turuncu `#ff9f1c` olur (kırmızı-yeşil karışmaz). |
| 🐢 Azaltılmış hareket | `ck-az-hareket` ve `prefers-reduced-motion` | Vagon sallantısı durur (`manzara()` her karede `translateY` yazıyor; az harekette yazmaz). Manzara durur: tek bir kare çizilir, hava değişince yeniden çizilir. Yağmur ve kar 1/4'e düşer ve yavaşlar. Seçili yolcunun zıplaması, Kalkış nabzı, logo sallanması ve replik kayması kapanır, yalnız solma kalır. Bölge sonu sahnesi tek karedir. Şimşek parlaması kapanır (ışığa duyarlılık). |

**Bugünkü açıklar** (erişilebilirlik ayarlarından bağımsız düzeltilmeli):
- Oyun `prefers-reduced-motion` ayarını hiç okumuyor.
- Seçilebilir öğeler (`.yolcu`, `.koltuk`) klavyeyle seçilemiyor ve ekran okuyucu etiketi yok. Yolcu jetonu ve koltuk `role="button"`, `aria-label` almalı: "Elif, 2 istek, oturmadı" / "Koltuk: ön masa, sol, cam kenarı, boş". Sürükle-bırak yanında **dokun-dokun** yerleştirme sunulmalı: önce yolcuya, sonra koltuğa dokunulur. Bu, ince motor becerisi zayıf çocuklar için de önemli.
- En küçük yazılar 9–11 px (bkz. 4.10). Bütün metin en az 12 px olmalı.

### 3.5 Gerçek hava durumu ve okul kullanımı

Gerçek hava, oyunun sevilen bir özelliğidir ama tek dış bağlantıdır (Open-Meteo'ya yalnız istasyon adı ve ülke kodu gider; kişisel veri gitmez). Okul kuralı "dış bağlantı yok" dediği için:
- Öğretmen ekranına **"İnternetten gerçek hava durumu al"** anahtarı eklenir. Varsayılan açıktır, bugünkü davranış korunur.
- Anahtar kapalıyken `havaAyarla` ağa hiç çıkmaz; tohumlu rastgele hava kullanılır (istasyon adı + gün). Gökyüzü pulları yine toplanır.
- Bu ayar oyunun ek anahtarına yazılır, eski kayda yazılmaz.

### 3.6 Aşama 3 kabul ölçütleri

- [ ] 14 kartın her biri tetikleyicisinde **bir kez** çıkar (yeni profil; 1–25, 41, 61, 81 ve 111. bölümler sırayla). Kart kapanınca öğretici balon gelir, ikisi üst üste binmez.
- [ ] Doğru cevap ilgili beceriye +3 verir, yanlış cevapta puan düşmez. Kartlar sonradan Bilgi köşesinden yeniden açılabilir.
- [ ] Beceri tablosu birim testle doğrulanır: örnek bölüm verisinden beklenen puanlar çıkar. Tekrar kipinde aynı bölüm aynı gün ikinci kez puan vermez.
- [ ] Öğretmen ekranı kapı sorusuyla açılır; yanlış cevapta sarsılır ve açılmaz. İpucusuz oran, süre ve beceriler doğru gösterilir. Mola hatırlatıcı 15 dk seçildiğinde 15 dk oynadıktan sonra çıkar (sahte saatle).
- [ ] Erişilebilirlik ayarlarının dördü ayrı ayrı açılıp 375 ve 1280'de ekran görüntüsü alınır. Büyük yazıda bilgi paneli taşmaz. Azaltılmış harekette 5 sn boyunca vagonun `transform` değeri değişmez. Renk körü ayarında ilişkili koltuk ve cam kenarı renksiz de ayırt edilir (gri tonlamalı ekran görüntüsüyle kanıt).
- [ ] Dokun-dokun yerleştirme çalışır. Klavyeyle (Tab, Enter) bir bölüm baştan sona bitirilebilir.
- [ ] Gerçek hava kapalıyken ağ isteği çıkmaz (ağ günlüğünde `open-meteo` yok).

---

## AŞAMA 4 — Karakterler ve arayüz cilası

### 4.1 Çizim yaklaşımı

**Bugün:** yüzler emoji. Emojiler cihaza göre bambaşka görünüyor ve ifadesi yok. Birleşik emojiler (ZWJ dizileri) Windows'ta ikiye bölünüyor: 🧑‍🎤 Ozan → 🧑 + 🎤, 👩‍🍼 Ayşe → 👩 + 🍼. Bölünen emoji jetondan taşıyor (`02-oyun-b4-375.png`, `10-b300-375.png`, `05-varis-375.png`).

**Yeni:** her yolcu, ortak bir yüz iskeletinin üstüne kişiye özgü saç, ten, giysi ve aksesuar katmanlarıyla **tuvalde çizilir**.
- **Sprite önbelleği:** `yolcuSprite(id, ifade, kare)`, açılışta değil ilk gerektiğinde, 96 px × dpr boyutunda ekran dışı bir tuvale çizer ve `ImageBitmap`/dataURL olarak saklar. 12 yolcu × 5 ifade × 2 kare = en çok 120 küçük görsel (~1–2 MB bellek). DOM'da jeton `<img class="portre">` kullanır.
- **Canlılık:** kare değiştirerek (göz kırpma her 3–6 sn rastgele, bekleme hareketi her ~2,5 sn) ve CSS dönüşümleriyle (nefes: %2 ölçek) sağlanır. 28 ayrı tuval her karede yeniden çizilmez; pil ve telefon için hafiftir.
- **Yedek:** çizim başarısız olursa emoji (bugünkü) gösterilir.
- **Ortak yüz iskeleti:** yuvarlak-oval baş, büyük göz (beyaz + iris + parıltı), kaş, ağız, yanak allığı. İfadeler bu parçaların biçimidir:

| İfade | Göz | Kaş | Ağız | Ek |
|---|---|---|---|---|
| `normal` | açık, parıltılı | düz | hafif gülümseme | — |
| `mutlu` | kapalı yay (^ ^) | yukarı | geniş gülüş | yanak allığı belirginleşir |
| `saskin` | iri, yuvarlak | çok yukarı | küçük "o" | küçük "!" (az harekette sabit) |
| `uzgun` | aşağı eğik | iç uçlar yukarı | ters yay | — |
| `uykulu` | yarı kapalı | gevşek | düz | "z" balonu (Rıza, Zeynep) |

Bu tablo karakterlerin yanı sıra çekirdek maskot ifadeleriyle de eşlenir: `bekle` = normal, `kutla` = mutlu + zıplama.

### 4.2 Karakterler (12) — görsel ve animasyon

Her karakterin silueti, uzaktan ve 40 px'te bile tanınacak bir **imza aksesuarı** taşır. Renkler birbirinden ayrıdır, renk körlüğünde de silüet farklıdır.

| Yolcu | Görünüm (palet, imza) | Bekleme (idle) | Mutlu | Şaşkın | Üzgün | Kazanınca (Kalkış) |
|---|---|---|---|---|---|---|
| **Nermin Teyze** | gri topuz, yuvarlak gözlük, lila hırka; elinde örgü şişleri ve yeşil yumak | şişler tık-tık (2 kare); arada gözlüğünü düzeltir | gözleri kapanır, yumak zıplar | gözlük burnundan kayar | şişler durur, kaşlar düşer | örgüsünü havaya kaldırır, atkı bir ilmek uzar |
| **Kaptan Rıza** | lacivert kaptan kasketi, kalın beyaz bıyık, balıkçı yaka; boynunda pusula | uyuklar, "z" balonları (horlar); arada uyanıp bıyığını burar | asker selamı | kasket havaya kalkar | bıyık sarkar | pusulayı kaldırır: "Demir alalım!" |
| **Selim** | kıvırcık kahve saç, yuvarlak gözlük, yeşil kazak; koltuk altında rulo kâğıt | notlarına bakar, kafa sallar, esner | rulo kâğıdı havaya kaldırır | kâğıtlar dağılır | başını masaya yaslar | kalemi kulağının arkasına koyar, göz kırpar |
| **Defne** | bordo bere, siyah kâkül, boya lekeli önlük; eskiz defteri ve kalem | havaya eskiz çizer, gözünü kısıp ölçü alır | defterinde kalp çizer | bere kayar | kalemi ısırır | eskizini gösterir (minik vagon resmi) |
| **Ayşe** (+ bebek Ela) | at kuyruğu, hardal hırka; kucağında battaniyeli bebek (bebeğin kendi ifadesi var) | bebeği sallar; bebek uyur (minik "z") | bebek de güler | bebek gözlerini açar | **bebek ağlar** (gözyaşı damlası; ses yok) | bebeğin minik elini sallatır |
| **Murat** | kısa siyah saç, gri takım, kırmızı kravat; elinde telefon | telefon ara sıra titrer (📳 halkaları), kulağına götürür | telefonu cebine koyar | telefon elinden kayar | alnını tutar | havada davul çalar (hikâyesindeki davulcu) |
| **Zeynep** | mavi hemşire forması, beyaz bone (kırmızı haç **yok**, küçük kalp var), stetoskop, göz altı gölgesi | esner, gözleri kapanıp açılır | gözleri parlar | stetoskop zıplar | gözleri yarı kapalı | başparmak |
| **Ozan** | dağınık saç, çizgili tişört, boynunda kulaklık; omzunda gitar sapı | ayağıyla ritim tutar, ♪ notası süzülür | gitara vurur, ♪♫ | kulaklık düşer | nota kırılır | 3 notalık mini ezgi (ses açıksa) |
| **Kemal Usta** | sarı baret, turuncu yelek, üç günlük sakal; cebinde metre | saatine bakar, gerinir | baretine dokunup selam verir | baret yana kayar | kollarını kavuşturur | tuğla koyar gibi el hareketi, başparmak |
| **Elif** | iki örgü, kırmızı tokalar, sırt çantası, iri meraklı gözler | ayaklarını sallar, cama bakar, parmaklarıyla inek sayar | zıplar | ağzı "o" olur | dudak büzer | iki eliyle el sallar ("Babaanne!") |
| **Hakan Bey** | kır sakal, kalın çerçeveli gözlük, kahve yelek; gazete | gazete sayfasını çevirir, gazetenin üstünden bakar | gazeteyi indirip gülümser | gözlük alnına çıkar | gazetenin arkasına saklanır | öğretmen gibi "aferin" diye başını sallar |
| **Leyla** | kızıl dalgalı saç, yeşil şal; defter ve dolma kalem | kalemi çenesine vurur, sonra yazar | defterine yıldız çizer | kalem düşer | sayfayı karalar | defterini göğsüne bastırır |

**Bağlama göre ifade kuralları:**
- **Peronda bekleyen:** normal + kendi bekleme hareketi.
- **Seçili yolcu:** gözleri oyuncuya bakar, hafif zıplar (bugünkü `zipla`).
- **Sürüklenen:** şaşkın; hafifçe sallanır, gölgesi altta kalır.
- **Geri bildirimli vagonda (1–20) bırakınca:** bütün istekleri tutuyorsa 1,2 sn mutlu olur, sonra normal + ✓. Hiçbiri tutmuyorsa üzgün; bir kısmı tutuyorsa şaşkın.
- **Neden-sonuç tepkileri** (yalnız geri bildirimli vagonda): Murat ya da Rıza, Ayşe'nin masasına oturunca **bebek ağlar**; Rıza, Hakan'ın masasına oturunca Hakan'ın gazetesi titrer. Bu tepkiler istek denetiminden gelir, yeni kural eklemez. Çocuk "başkasını rahatsız etmek" ile "istek" arasındaki bağı görür.
- **Sessiz vagonda (21+): doğruluk sızdırılmaz.** Yerleştirme sırasında herkes yalnız bekleme hareketini yapar; mutlu/üzgün tepki, bebek ağlaması ya da gazete titremesi olmaz. 🔔 Kalkış başarılıysa yolcular soldan sağa 60 ms arayla mutlu → kazanınca tepkisine geçer (dalga). Başarısızsa yalnız mutsuz işaretlenenler (bugünkü kırmızı + 😟) üzgün olur, diğerleri normal kalır.
- **♥ çifti yan yana:** aralarında 2–3 minik kalp süzülür. Kalp durumu sessiz vagonda da zaten görünür (♥/♡), bu bir sızıntı değildir.
- **Varış diyalogları:** konuşan yolcunun portresi büyür (56 px), ağzı iki kareyle konuşur. Hikâye repliklerine isteğe bağlı ifade eklenebilir (`[kim, söz, ifade]`; yoksa normal). Hikâye bitince iki yolcu mutlu olur.

### 4.3 Rehber maskot: Pamuk

- **Kim:** Trenin kedisi **Pamuk**, adını Nermin Teyze'nin kırk yıl önce Kaptan Rıza'nın gemisine "kaçan" kedisinden alır. Hikâyede zaten geçen bu ad, her dilde hikâye çevirisindeki karşılığıyla kullanılır (en/de/ja "Pamuk", ar "قطنة"…). Yeni bir özel ad çevirmeye gerek kalmaz. Nermin–Rıza hikâyesi bitince Pamuk'un kartına bir satır eklenir: "Adımı nereden aldığımı artık biliyorsun!"
- **Görünüm:** tombul beyaz kedi; bir kulağının üstünde açık gri leke; iri kehribar gözler; pembe burun; kıvrık uçlu kuyruk. Lacivert kondüktör şapkası (varsayılan) taşır, kurdeleyle boynunda pirinç bilet zımbası asılıdır. Çizgisi yuvarlak ve kalın konturludur; karakterlerle aynı çizim dilini kullanır. `maskot.ciz(c, w, h, { ifade, t, susler, mevsim })` ile çekirdeğe verilir.
- **İfadeler:** `bekle` (kuyruk sallanır, göz kırpar, kulak oynar) · `mutlu` (gözler ^^, kuyruk dik) · `kutla` (zıplar, bilet konfetisi atar) · `saskin` (kulaklar dik, gözler iri, "!") · `uzgun` (kulaklar yana, küçülür; kısa sürer ve hemen cesaretlendirir).
- **Oyun ekranında yeri:** pencere ile vagon arasındaki boş şeritte, bagaj rafının üstünde oturur (44 px). Bugün 8 koltuklu vagonda bu şerit boş duruyor (`02-oyun-b4-375.png`). Sessiz vagonda rafta **kıvrılıp uyur**; yanında küçük bir "🤫" tabelası vardır. Böylece sessizliği bozmaz, sessizliği simgeler.
- **Ne zaman konuşur** (konuşma balonu Pamuk'tan çıkar, bugünkü sarı balonun yerini alır):
  1. İlk açılışta bir kez: "Merhaba! Ben Pamuk, bu trenin kedisiyim. Yolcuları birlikte yerleştirelim mi?"
  2. Bilgi kartlarında (her zaman Pamuk sunar).
  3. Öğretici balonlarda (bugünkü `b.*` metinleri).
  4. Bir bölümde **2. başarısız Kalkış'tan sonra** (sessiz vagonda tek istisna, yalnız istenirse): "Bir mola verelim mi? Yolculara tek tek dokunup isteklerine bakalım." Ardından 14. kartı (tablo) önerir.
  5. Varışta yeni albüm parçası çıkınca: "Bunu albümüne koydum!"
  6. Bölge sonu sahnesinde kartpostalı damgalar.
  7. Günlük sonuç ekranında ve mola hatırlatıcısında (çekirdek).
- **Ne zaman susar:** sessiz vagonda düşünme sırasında hiç konuşmaz. Pamuk'a dokunulursa yalnız mırlar (kısa, yumuşak bir ses) ve kuyruğunu sallar; ipucu vermez.
- **Az hareket:** Pamuk tek karede durur, ifadeler kesme geçişle değişir.

### 4.4 Renk paleti

Bugünkü gece paleti korunur ve sistemleştirilir. Çekirdek değişkenleri bu paletten beslenir.

| Belirteç | Değer | Kullanım |
|---|---|---|
| `--gece` | `#120e1c` | sayfa zemini, tema rengi |
| `--duvar` / `--duvar2` | `#3b2a3f` / `#2a1d30` | vagon duvarı degradesi |
| `--koltuk` / `--koltuk2` | `#7a2e3a` / `#9a3d4a` | koltuk degradesi |
| `--altin` | `#f3c96b` | birincil düğme, vurgu, istasyon adı |
| `--krem` | `#f7ecd6` | metin (duvar üstünde ~11:1 karşıtlık) |
| `--iyi` | `#6fd08c` | ✓ mutlu (renk körü ayarında `#5aa9ff`) |
| `--kotu` | `#ff7a6b` | ✕ mutsuz (renk körü ayarında `#ff9f1c`) |
| `--kalp` | `#ffb3c4` | hikâye, ♥ |
| `--cam` | `#a0c8ff` | cam kenarı göstergesi |
| `--murekkep` | `#1a1220` | açık zemin üstünde metin |

Çekirdek eşlemesi (`style.css` içinde):
- `--ckx-vurgu: var(--altin)`
- `--ckx-vurgu2: var(--kalp)`
- `--ckx-yildiz: #ffd36b`
- `--ckx-iyi: var(--iyi)`
- `--ckx-maskot: #f4efe6`
- `--ck-bolge` / `--ck-bolge-zemin`: turun renkleri (1.2.1)

Çekirdek ekranları koyu zemini algılar ve gölge parçaları buna göre çizer.

### 4.5 Yazı ölçeği

Sistem yazı ailesi korunur (16 dil için Noto yedekleri bugün tanımlı). Ölçek:

| Basamak | px | Nerede |
|---|---|---|
| xs | 12 (en küçük) | yolcu adı, peron başlığı, zorluk noktaları, "Gidiş yönü" |
| s | 14 | istek etiketleri, bilgi paneli |
| m | 16 | gövde, varış replikleri |
| l | 19 | düğmeler |
| xl | 24 | kart başlıkları |
| 2xl | 32 | istasyon adı (varış) |
| 3xl | 44 | logo |

Bugün 12 px altında kalan metinler var: zorluk 11 px, "Gidiş yönü" 11 px, peron başlığı 11 px, yolcu adı 9–10,5 px. Bunlar en az 12 px'e çıkar. Yolcu adı 16 koltukta sığmazsa yalnız ilk 8 harf + "…" gösterilir; tam ad bilgi panelindedir.

### 4.6 Geçişler

- **Katman açılışı** (varış, defter, menü): 180 ms solma + 0,98 → 1 ölçek, `ease-out`. Kapanış 140 ms.
- **Alt sayfa (☰ menü):** 220 ms aşağıdan kayma.
- **Yerleştirme:** jeton bırakılınca 120 ms içinde koltuğa "oturur" (hafif aşağı-yukarı yay). Bırakılan koltuk 160 ms altın kenarla parlar.
- **Kalkış:** bugünkü hızlanma (`hizHedef = 2.4`) korunur. Vagonun sallantısı 1,6 sn boyunca artar, sonra varış kartı gelir.
- **Varış replikleri:** bugünkü `belir` (0,4 sn) korunur; aralık 0,9 → 0,7 sn olur.
- **Az hareket:** yalnız solma kullanılır (≤ 120 ms); kayma, ölçek, sallantı ve parallaks yoktur.

### 4.7 Sesler

Bütün sesler sentezle üretilir (dosya yok, çevrim dışı). Ses düzeyi ≤ 0,06'dır. Tonlar **pentatonik** dizidedir (Do-Re-Mi-Sol-La: 523 / 587 / 659 / 784 / 880 Hz), bu sayede seslerin hepsi birbiriyle uyumlu çıkar.

| Olay | Bugün | Yeni |
|---|---|---|
| Koltuğa bırakma | üçgen dalga 520 Hz | **bilet zımbası "çıt"ı**: 40 ms gürültü patlaması + 1,2 kHz tık |
| Yolcu mutlu oldu (geri bildirimli) | 660 + 880 Hz | mutlu yolcu sayısına göre pentatonikte bir basamak yukarı; vagon doldukça bir ezgi kurulur |
| Yanlış koltuk | kare dalga 180 Hz (sert) | yumuşak iki notalı "hı-hı" (sinüs 330 → 262 Hz, 120 ms) |
| Kalkış | düdük (bugünkü) | korunur; Altın düdük süsünde 3. nota eklenir |
| Başarısız Kalkış | sert kare dalga | alçalan iki nota (sinüs), azarlamayan ton |
| Hikâye adımı | 523 + 659 akoru | korunur |
| Albüm parçası | — | parıltı: 1568 + 2093 Hz, kısa |
| Sandık açılışı | — | yükselen arpej (523-659-784-1047) |
| Günlük bitti | — | 4 notalık kısa ezgi |
| Pamuk'a dokunma | — | mırlama: 60 Hz alçak geçişli gürültü, 300 ms, çok hafif |
| Ray tıkırtısı | bugünkü `tak` | korunur; az harekette ve menü açıkken susar |

Ses ayarı tektir: oyunun `kayit.ses` değeri ile çekirdeğin ses ayarı `sesAyari` köprüsüyle eşlenir. Çekirdeğin `sesCal(tur)` çağrısı oyunun sesleriyle karşılanır (`dokun` → zımba, `kazan` → arpej, `hata` → hı-hı, `sandik` → arpej, `ac` → parıltı, `tik` → hafif tık).

### 4.8 Dokunma geri bildirimi

Her dokunuş hem görsel hem sesli yanıt alır:
- Düğmelerde 0,97 ölçek (bugün var).
- Jeton tutulunca 1,15 büyür ve gölge düşer (bugün var); yeni olarak hafif titreşim (`titre(6)`) eklenir.
- Koltuk hedef olunca altın kenar (bugün var); renk körü ayarında kesikli kenar.
- Bırakınca zımba sesi + `titre(8)` (bugün var).
- Yanlış koltukta `titre([20])` ve jeton kısa sallanır.
- Kalkışta `[30, 60, 30]`, başarısızlıkta `[40, 40, 40]` (bugün var).
- Sandık açılışında `[15, 30, 15]`.
- Ses kapalıyken görsel yanıt tek başına yeterlidir; titreşim yalnız destekleyen cihazlarda çalışır.

### 4.9 1280 px (masaüstü, akıllı tahta)

Bugün oyun 520 px'lik bir sütun; iki yan boş ve koyu (`03-oyun-b4-1280.png`). Sınıfta akıllı tahtada oynanacağı için:
- Pencere tuvali **tam genişlikte** arka plana uzanır (vagon duvarı ortada kalır). Yanlarda manzara akar; vagon, trenin içinden bakılan bir pencere gibi görünür.
- 900 px'ten genişte bilgi paneli ve peron vagonun **sağına** geçer (iki sütun). Vagon daha büyük görünür, kaydırma gerekmez. Arapçada sütunlar yer değiştirir; vagon geometrisi bugünkü gibi soldan sağa kalır.
- Bölge sahneleri ve kartpostallar 1280'de daha büyük çizilir (çekirdeğin kartları genişler).

### 4.10 Bugünkü ekranlarda görülen somut sorunlar

Ekran görüntüleri: başsız Edge, kendi portunda (8782), ayrı profil, Türkçe, kullanıcının gerçek kaydına benzer seviye 4 kaydıyla alındı. Bütün yollar `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/gt-cekim-ekran/` altında.

| # | Sorun | Kanıt | Çözüm (aşama) |
|---|---|---|---|
| 1 | Birleşik emojiler bölünüyor: Ozan 🧑 + 🎤, Ayşe 👩 + 🍼. Jetondan taşıyor, varışta yüz ve mikrofon ayrı duruyor. | `02-oyun-b4-375.png`, `10-b300-375.png`, `05-varis-375.png`, `04-varis-1280.png` | Çizilmiş portreler (4.1) |
| 2 | İstek simgeleri kutu (tofu) çıkıyor: 🪟 "Cam kenarı" ▯; ⬅️ / ↔️ mavi kare. | `09-sessiz-b25-375.png`, `08-sessiz-b25-1280.png`, `10-b300-375.png` | 21 istek için tuval/SVG simge seti (çizgi, 16 px, krem): pencere, yürüyen adam, ok, göz, masa… (4) |
| 3 | Üst çubuk düğmeleri 32 × 36 px (375) ve 40 × 36 px (1280); İpucu/Baştan 39 px yüksek. 44 px altında. | ölçüm: 375 ve 1280'de `b-ses`, `b-defter`, `b-dil-oyun`, `b-ipucu`, `b-bastan` | Üst çubukta yalnız 3 öğe + ☰ (0.5); bütün düğmeler 44 px |
| 4 | Rota adı kesiliyor: "Karaman …", "Elazığ → …". | `09-sessiz-b25-375.png`, `10-b300-375.png` | Üst çubuğu sadeleştirmek; gerekirse rota 2. satıra (0.5) |
| 5 | 8 koltuklu vagonda pencere ile vagon arasında ~150 px, vagon ile bilgi paneli arasında ~130 px boşluk var; ekran dengesiz. | `02-oyun-b4-375.png`, `03-oyun-b4-1280.png` | Pamuk'un rafı ve "Gidiş yönü" bu şeride; pencere tuvali 80 px'e kadar büyür (4.3, 0.5) |
| 6 | Öğretici balon (`top: 172px`) vagonun ilk sırasını 4–8 sn örtüyor; sessiz vagonda koltuklar görünmüyor. | `10-b300-375.png`, `11-kalkis-hata-375.png`, `08-sessiz-b25-1280.png` | Balon Pamuk'tan çıkar, vagonun **üstündeki** şeride yerleşir, koltukları örtmez; dokununca kapanır (4.3) |
| 7 | Giriş ekranı 5 eşit ağırlıklı düğme gösteriyor; ilerleme (bölüm, yıldız) görünmüyor; logo emoji. | `01-giris-375.png`, `13-giris-1280.png` | Tek birincil "Sefere devam · Bölüm 4" + 3 ikincil kare (0.5) |
| 8 | 1280'de oyun 520 px'lik sütun; pencere tuvali yalnız 64 px yüksek; yanlar boş. | `03-oyun-b4-1280.png`, `08-sessiz-b25-1280.png`, `13-giris-1280.png` | Tam genişlik manzara, iki sütun (4.9) |
| 9 | Varışta "Yola devam" hemen etkin; replikler 0,9 sn arayla geliyor, çocuk hikâyeyi atlayabiliyor. 1280'de kartın yarısı boş bekliyor. | `04-varis-1280.png`, `05-varis-375.png`, `12-varis-sessiz-375.png` | Önce tamamla, sonra geç (0.5); replik aralığı 0,7 sn |
| 10 | Defter tek uzun liste; Kapat düğmesi ekranın altında kalıyor; tanınmayan yolcular %40 opaklıkla okunmuyor. | `06-defter-375.png`, `07-defter-1280.png` | Albüm sekmeleri, gölge kartlar (1.4) |
| 11 | Bilgi panelinde yolcu açıklaması üç noktayla kesiliyor ("babaannesine gidi…"). | `02-oyun-b4-375.png`, `09-sessiz-b25-375.png` | Açıklama ikinci satıra iner ya da dokununca açılır; büyük yazıda 3 satır (3.4) |
| 12 | Sessiz vagon yalnız başlıktaki küçük 🤫 ile belli; vagonun kendisinde bir fark yok. | `09-sessiz-b25-375.png` | Vagon kenarına "🤫 Sessiz vagon" plakası, rafta uyuyan Pamuk, ışıklar bir ton loş (4.3) |
| 13 | Zorluk göstergesi (★☆☆☆☆) ile kazanılan yıldız karışacak; 11 px'te okunmuyor. | `02-oyun-b4-375.png` | Zorluk noktalara (●○○○○), yıldız yalnız ödül (1.1) |
| 14 | Hareket azaltma desteği yok: vagon her karede sallanıyor, logo ve Kalkış düğmesi sürekli hareket ediyor. | `game.js` `manzara()` sonu; `style.css` `.logo`, `#b-kalkis` | 3.4 |
| 15 | Hava çipi ilk karede yok, gelince üst çubuğun düzeni kayıyor. | `02-oyun-b4-375.png` ile `09-sessiz-b25-375.png` | Çip için baştan yer ayrılır (iskelet "–°") |
| 16 | Renk tek başına bilgi taşıyor: ilişkili koltuk (altın parıltı), cam kenarı (mavi çizgi), hak azaldı (kırmızı). | `02-oyun-b4-375.png`, `11-kalkis-hata-375.png` | 3.4 renk körü satırı |
| 17 | 12 yolcuda peron 3 satır kaplıyor, koltuklar ~60 px'e iniyor; adlar 10 px. | `10-b300-375.png` | Peron jetonları 52 px, iki satır; yerleşen jeton peron sırasından çıkınca peron daralır; yazı en az 12 px |

### 4.11 Aşama 4 kabul ölçütleri

- [ ] 12 yolcunun 5 ifadesi ve 2 bekleme karesi çizilir. 375 ve 1280'de, açık ve koyu zeminde portre tablosu ekran görüntüsüyle kanıtlanır. Hiçbir yüz emoji değildir (yedek dışında). 40 px'te her yolcu tanınır (gri tonlamalı görüntüde de silüet farkı).
- [ ] Geri bildirimli vagonda bırakılan yolcu doğru ifadeyi alır. Bebek ağlama ve gazete titreme tepkileri istek denetimiyle tutarlıdır.
- [ ] **Sessiz vagonda sızıntı yok:** otomatik test, yerleştirme boyunca hiçbir yolcunun `mutlu`/`uzgun` ifadesine geçmediğini doğrular. Kalkış başarısında dalga, başarısızlıkta yalnız mutsuzlar üzgün.
- [ ] Pamuk: ilk selam bir kez gelir (ek anahtar). Kartlarda, öğretici balonlarda, varışta ve bölge sonunda konuşur. Sessiz vagonda rafta uyur. Süsler Pamuk'ta doğru yuvada çizilir.
- [ ] 21 istek simgesi tuval/SVG olarak çizilir. Windows, Android (yalnız cihaz varsa) ve başsız Edge'de aynı görünür; tofu kalmaz.
- [ ] 4.10'daki 17 sorunun her biri için önce/sonra ekran görüntüsü alınır (375 × 812 ve 1280 × 800).
- [ ] Bütün metinler en az 12 px; bütün dokunma hedefleri en az 44 px (ölçüm betiğiyle). Taşma, binme ya da kesik metin olmaz (16 dilde örnek: tr, de, ru, ja, ar, hi).
- [ ] Ses: pentatonik ezgi doğru sırayla çalar. Ses kapalıyken hiçbir ses çıkmaz. Az harekette tıkırtı ve parıltı susar, temel sesler kalır.
- [ ] Performans: orta düzey bir telefonda (ya da 4× CPU yavaşlatmalı başsız Edge'de) 16 koltuk ve 12 yolcuyla oyun 50 fps üstünde kalır. Sprite önbelleği ilk bölümde 300 ms'den kısa sürede dolar.

---

## Ek A — Çekirdek önerileri (`cekicilik.js` için)

Ortak dosyalar oyunda değiştirilmez. Aşağıdakiler çekirdeğin sahibine öneridir; her birinin yanında, öneri gelene kadarki geçici çözüm yazılıdır.

1. **Sete `rastgele: false` bayrağı:** `albumRastgele` bu setleri atlasın. *Geçici:* deterministik setler oyunun Defter ekranında kalır (1.4.1).
2. **Süse `satilik: false` bayrağı:** yalnız ödülle (`{ sus }`) açılan süsler süs ekranında "Sandık ödülü / Set ödülü" diye görünsün. *Geçici:* 600 ⭐ fiyatla listelenir.
3. **`paylasimEk(anahtar)` geri çağrısı:** günlük paylaşım metnine oyuna özgü 1–2 satır eklensin (Kalkış yüz satırları, 2.3). *Geçici:* yok; çekirdeğin biçimi yeterli.
4. **`ogretmenEk(kap)` kancası:** öğretmen ekranına oyuna özgü bölüm (öğrenilen kavramlar, sessiz vagon ilk deneme oranı, hikâyeler, gerçek hava anahtarı) eklenebilsin. *Geçici:* bu bilgiler oyunun Ayarlar ekranında "Öğretmen için" başlığıyla, kapı sorusu olmadan yalnız okunur gösterilir; gerçek hava anahtarı da orada olur.
5. **`rozetDurumu` içine `kartDogru` sayısı:** "doğru cevaplanan kart" rozeti `Cekicilik.durum()` kopyalamadan yazılabilsin. *Geçici:* `kosul` içinde `Cekicilik.durum().kart` sayılır.
6. **Oyuna özgü küçük veri alanı** (ör. `Cekicilik.oyunVeri(ad, deger)`): bölüm yıldızları çekirdeğin anahtarında tutulabilsin, üçüncü bir anahtar gerekmesin. *Geçici:* `gece-treni-ek-v1`.
7. **Seri koruma** (isteğe bağlı): her 7 günlük seri bir "yedek bilet" versin (en çok 2), kaçırılan tek gün kapansın. Okul tatilleri ve hafta sonları için. *Geçici:* yok.
8. **Bölge tanımına `etiket` alanı:** "Bu bölgede yeni: 🤫 Sessiz vagon" gibi bir alt satır çekirdeğin bölge kartında gösterilsin. *Geçici:* etiket bölge adının ikinci satırı olarak `ad` işlevinden döndürülür.

## Ek B — 16 dil notları

- **Yeni metin anahtarları (yaklaşık):** 25 rozet × (ad + açıklama) = 50 · 14 kart × (başlık, metin, hayatta, soru, 3 seçenek) = 98 · 10 tema + 5 tur adı = 15 · 7 set adı · 6 hatıra · 12 eski bilet · 12 süs · menü ve kip metinleri ~25 · Pamuk repliği ~15 · isteğe bağlı 12 yeni yıl sözü. Toplam **~270 anahtar × 16 dil.**
- Gökyüzü pullarının adları var olan `HAVA_METIN` + "gece"/"gündüz" ekiyle kurulur; yeni çeviri gerekmez. Yolcu ve hikâye adları var olan çevirilerden gelir; kartpostal adları bölge adlarından.
- Yolcu adı geçen her yeni metin yer tutucu kullanır (`{riza}`, `{hakan}`, `{defne}`) ve ülkeye göre ad (`isimAl`) ile doldurulur. Cümleler Türkçede ek almayacak biçimde kuruldu; çevirmen de ad + ek kalıbından kaçınmalı.
- Maskotun adı her dilde hikâye çevirisindeki kedi adıdır (`h.nermin-riza.0.2`).
- Arapça: kart, harita ve albüm metinleri sağdan sola akar. Vagon şeması ve "sağ/sol" kavramı vagon geometrisiyle aynı yönde kalır (bugünkü `direction: ltr` kuralı). Kart 7'deki ▲ ok ve şema da çevrilmez.
- Tarih, yüzde ve sayı biçimleri çekirdekte `Intl` ile, Latin rakamla gelir (`-u-nu-latn`).
- Hint, Japonca ve Korece metinler Türkçeden %30'a kadar uzun ya da kısa olabilir. Kart metin kutusu kaydırılabilir ve en çok 6 satır olmalıdır. Her dil için 375'te ekran görüntüsü alınır.

## Ek C — Ekran görüntüleri (bu tasarım için alınanlar)

Klasör: `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/gt-cekim-ekran/`

| Dosya | Ne |
|---|---|
| `01-giris-375.png` | Giriş ekranı, 375 |
| `02-oyun-b4-375.png` | Bölüm 4 (geri bildirimli, 8 koltuk), Elif seçili, 375 |
| `03-oyun-b4-1280.png` | Aynı bölüm, 1280 |
| `04-varis-1280.png` | Varış + hikâye (Kayıp Şarkı 1/3), 1280 |
| `05-varis-375.png` | Aynı varış, 375 |
| `06-defter-375.png` | Kondüktör Defteri, 375 |
| `07-defter-1280.png` | Defter, 1280 |
| `08-sessiz-b25-1280.png` | Bölüm 25 sessiz vagon + öğretici balon, 1280 |
| `09-sessiz-b25-375.png` | Bölüm 25 sessiz vagon, Hakan seçili, 375 |
| `10-b300-375.png` | Bölüm 300, 12 yolcu, öğretici balon, 375 |
| `11-kalkis-hata-375.png` | Başarısız 🔔 Kalkış: mutsuz işaretleri, 375 |
| `12-varis-sessiz-375.png` | Sessiz vagon sonrası varış (Arka Sıra 1/3), 375 |
| `13-giris-1280.png` | Giriş, 1280 |
| `14-giris-tekrar-375.png` | Giriş (oyun sonrası), 375 |
