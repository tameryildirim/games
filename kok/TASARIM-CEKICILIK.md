# Kök — Çekicilik, Eğitim ve Karakter Tasarımı

> Tasarım belgesi (kod yok). Tarih: 9 Aralık 2026. Hedef: okullarda 7–14 yaş, öğretmenler ve aileler.
> Uygulama dört aşamada yapılacak; belge bu sırayla bölümlendi: **1** harita, sandık, albüm, rozetler · **2** günlük, seri, paylaşım, bağlantı, süsler, mevsim · **3** eğitim ve erişilebilirlik · **4** karakterler ve arayüz cilası. En sonda her özellik için kabul ölçütleri var.
> Metinlerin yalnız Türkçesi yazıldı; uygulayıcı 16 dile (tr en de fr it es pt nl pl ru zh ja ko ar hi id) çevirir, yer tutucular (`{n}`) her dilde aynı kalır, ar sağdan sola.

---

## 0. Başlamadan önce: oyunun bugünkü hâli ve değişmez kurallar

### 0.1 Oyunun özü (koddan okunan)
- Tek parmakla tohumdan aşağı kök çizilir; bütün su ceplerine ulaşınca kökün aynası olan bir ağaç büyür ve **Ormanım**'a eklenir (görev metnindeki "Bahçem" bu ekrandır; adı oyunda "Ormanım" kalır, `btnOrmanim`).
- Dünya 400×720 mantıksal birim (`W`, `H`), yüzey `YUZEY = 170`, tohum `TOHUM = (200, 176)`.
- Kurallar: kök yukarı büyümez, taşa çarpınca durur, kendini kesemez, toplam uzunluk **kök bütçesi** ile sınırlı, süre **ilk dokunuşta** başlar.
- Mekanikler ve tanıtım bölümleri (`bulmaca.js`, `ZORLUK.ACILIS`): **11** sıralı su · **21** tek çizgi (dal hakkı 1) · **41** iki dal · **61** bir saklı su · **81** sıralı + iki dal · **111** iki saklı su. Solucan (+kök bütçesi), gübre (+4 sn), kil (bütçeyi 3 kat harcar) zorlukla girer. Saklı suda 5×4 bölge ve kenarda nem rakamları var; zor bölümlerde bazı rakamlar "?".
- Yıldız: ★ su (her zaman) · ★ bütün mineraller · ★ hız (sürenin en az %35'i kalırken bitirmek). Bölüm başına en çok 3.
- Para birimi gibi çalışan tek şey **yağmur hakkı** (🌧️, üst sınır 9): 2★ = +1, 3★ = +2; süre biterken bölümde bir kez +8 sn verir. Pratikte çabuk 9'a dolar (testte 7 bölümde 9 oldu) — bu yüzden yeni ödüller yağmur üzerine kurulmaz.
- 1000 bölüm numaradan üretilir; aynı numara hep aynı bölümdür (`bolumUret(no)` → `rastgele(no * 7919 + deneme * 104729 + 17)`). Her bölümün doğrulanmış bir çözüm rotası var (`bolum.cozum`) — ipucu ve günlük bulmaca bunu kullanır.

### 0.2 Kayıt kuralları (kesin)
- Eski kayıt: `localStorage["kok-kayit-v1"]` = `{ seviye, orman: [{ oz, no, ad? }], yagmur, yildiz: { no: n }, ogretici: { sirali, dal, gizli }, ipucuGoruldu, yagmurTanit, ormanAd }`. Dil: `"kok-dil"`.
- **Eski kayıt silinmez, ezilmez, yükleme sırasında yazılmaz.** Oyunun bugünkü yazdıkları (seviye, orman, yagmur, yildiz, ogretici, ad, ormanAd) bugünkü gibi yazılmaya devam eder; **yeni özelliklerin bütün verisi** çekirdeğin ayrı anahtarına yazılır (bu belgede "yeni kayıt" denir: `localStorage["kok-cekim-v1"]`, çekirdeğin anahtarı; yazma yolları § 0.5).
- Yeni kayıtta tutulacaklar (aşamalara göre büyür): harita/bölge ödülleri, sandık durumu, albüm, rozetler, süsler (sahip olunan + takılı), harcanan yıldız, günlük sonuçları, seri, bilgi kartları, beceri puanları, ipucu kayıtları, istatistik (deneme/kuruma sayısı, toplam mineral), ayarlar, bekleyen renkli tohum, ağaç ekleri (`agacEk[ormanSirasi]`).
- Geriye dönük hesap **yalnız okuyarak** yapılır (ayrıntı § 1.6).
- **Önemli düzeltme (harita gelince zorunlu):** bugün `buyumeBitti()` ve `#b-sonraki` `kayit.seviye = bolum.no + 1` yazıyor. Haritadan eski bir bölüm tekrar oynanınca bu ilerlemeyi **geri alır**. Kural: bölüm modu `normal | tekrar | misafir | gunluk | ornek` olur; `seviye` yalnız `normal` modda ve `Math.max(kayit.seviye, bolum.no + 1)` ile yazılır. `tekrar` ve `misafir` modda ormana ağaç eklenmez (ayrıntı § 1.2.6, § 2.4).

### 0.3 Çekirdekle iş bölümü
- Çekirdek (`cekicilik.js` / `cekicilik.css`) ortak mantığı ve ortak arayüz parçalarını verir: günlük tohum ve seri, paylaşım, bağlantı; harita/sandık/albüm/rozet/süs kayıt defterleri; mevsim, ayarlar, oynama süresi, beceri puanları; öğretmen ekranı, bilgi kartı ekranı, toast.
- Çekirdeğin gerçek API'siyle ayrıntılı eşleme ve çelişkilerde geçerli kural: **§ 0.5**.
- Bu belge Kök'e özgü **içeriği** (adlar, eşikler, koşullar, metinler), **yerleşimi** ve **çizimleri** tanımlar. Çekirdek parçaları CSS değişkenleriyle Kök paletine boyanır (§ 4.3).
- Çekirdek dosyaları oyun klasöründe Games kökündeki asılla bayt bayt aynı kalır. Eksik görülen şeyler belge sonundaki **Çekirdek önerileri** listesindedir.

### 0.4 Bu belge için alınan ekran görüntüleri
Hepsi başsız Edge'de, 8783 portunda, ayrı profille alındı (Türkçe arayüz):

| Ekran | 375×812 | 1280×800 |
|---|---|---|
| Giriş | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/giris-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/giris-1280.png` |
| Oyun (bölüm 1 / bölüm 354 saklı su) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/oyun1-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/oyun-1280.png` |
| Oyun (bölüm 81 sıralı + iki dal) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/oyun-sirali-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/oyun-sirali-1280.png` |
| Oyun (bölüm 354, "?" rakamlı) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/oyun-zor-375.png` | (yukarıdaki oyun-1280) |
| Öğretici balon (bölüm 61) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/ogretici-gizli-375.png` | — |
| Kazanma | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/kazandi-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/kazandi-1280.png` |
| Koleksiyon (Ormanım) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/orman-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/orman-1280.png` |
| Dil listesi | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/kok-cekim-ekran/dil-375.png` | — |

Görülen somut sorunların listesi § 4.8'de.

### 0.5 Çekirdeğin gerçek API'siyle eşleme (bağlayıcı)
Bu belge yazılırken `Games/cekicilik.js` ve `cekicilik.css` (SURUM 1) Games kökünde hazır oldu. Uygulayıcı Kök'ü **bu API'ye** bağlar. Aşağıdaki bölümlerle çelişen bir yer olursa **bu bölüm geçerlidir**. Çekirdeğin bugün yapamadığı şeyler "Ek A" önerisi olarak kalır; öneri kabul edilene kadar burada yazan **yedek kural** uygulanır.

**Kayıt.** Yeni kayıt `localStorage["kok-cekim-v1"]`. Çekirdek bu anahtarı yükleme sırasında yazmaz; eski anahtarları (`KORUNAN` listesi) hiç yazmaz. Kök yeni veriyi **yalnız çekirdek API'siyle** yazar:
- sayaçlar: `Cekicilik.olay(ad, { miktar })`;
- açmalar: `albumVer`, `susAc`, ödüldeki `{ sus }`;
- ayarlar: `ayarla`.

Çekirdekte karşılığı olmayan Kök'e özgü alanlar (`agacEk`, `bekleyenTohum`, `ipucu[no]`, süre ayarı, mekanik bazında istatistik) için çekirdeğin bir "oyun verisi" alanı yok (Ek A 10). O alan gelene kadar bunlar **kayda yazılmaz**. Aşağıda her biri için bir yedek kural var. `kok-kayit-v1`'e Kök yalnız bugün yazdığı alanları yazar.

**Kurulum** (`Cekicilik.kur`, kayıt yüklendikten sonra; dil dosyaları ve `zorluk.js`'ten sonra `cekicilik.js` yüklenir, `cekicilik.css` `style.css`'ten önce bağlanır):

| Alan | Kök değeri |
|---|---|
| `oyun`, `ad`, `simge` | `"kok"`, `"Kök"`, `"🌳"` |
| `dil`, `t` | `() => DIL`, `(k, v) => t(k, v)` |
| `ilerleme` | `() => ({ seviye: kayit.seviye, yildizlar: kayit.yildiz, toplamYildiz: T })`. `T` § 1.6'daki geriye dönük kuralla hesaplanır (bitmiş her bölüm en az 1★). Sonuç bellekte tutulur, yalnız kayıt değişince yeniden hesaplanır. Günlük yıldızlar `T`'ye **girmez** (çekirdek günlük sonucu ayrı tutar). |
| `odul` / `odulTurleri` | `odul(tur, miktar)`: yalnız `yagmur` türü var. `kayit.yagmur = min(9, yagmur + miktar)` (bugünkü alan). Gösterim: `{ yagmur: { simge: "🌧️", ad: ... } }`. |
| `bolumAc(no, { misafir, tekrar, kaynak })` | Kip sırası: `tekrar` → **tekrar** kipi; yoksa `misafir` → **misafir** kipi; ikisi de yoksa **normal** kip (§ 1.2.6, § 2.4). |
| `gunlukBaslat(bilgi)` | Günlük kip. Kalıp `bilgi.no` çevresindeki banttan `bilgi.r()` ile seçilir, yerleşim `bolumUret(kalip, bilgi.tohum)` ile kurulur (§ 2.1.1). |
| `gunlukBant` | Pazar'dan Cumartesi'ye `[150, 40, 90, 135, 190, 260, 410]` (§ 2.1.1 bantlarının ortası). Çekirdeğin zorluk noktaları buna uyar: Pzt 1 · Salı 2 · Çar 3 · Per 3 · Cum 4 · Cmt 5 · Paz 3. |
| `toplamBolum` | `1000` |
| `albumAraligi` | `1000`. Çekirdek varsayılanı (her 5 yeni bölümde bir rastgele parça), 53 parçalık albümü bölüm 265'e varmadan bitirir. |
| `sandikAlbum` | `true`: her sandık bir eksik parça verir (§ 1.3.2'deki yeniden yazım aşağıda). |
| `bolgeler` | **10 kayıt**, her tema için bir tane. Alanları: `ad` (devre numarası olmadan, "Bahçe Toprağı"), `simge` (hatıra emojisi), `renk`, `zemin` (§ 1.2.2), `sahne`, `odul: i => ...`. Çekirdek 2.–5. devreye kendisi romen rakamı ekler ("Bahçe Toprağı II"), 1000'den sonraki bölgeler VI, VII … diye kendiliğinden sürer. Bu durumda § 1.2.1'deki "Batı rakamı" önerisi geçersizdir; beş oyun aynı görünür. `odul(i)`, 50 bölgelik tablodaki (§ 1.2.3) satırı çevirir:<br>• 💧 → `{ tur: "yagmur", miktar: 1 }` (yağmur doluysa `null`)<br>• 🌰 → sıradaki açılmamış tohum süsü `{ sus }` (hepsi açıksa yağmur)<br>• hatıra, dost, konuk ve manzara albüm parçasıdır (aşağıda). |
| `sandik` | `esikler`: § 1.3.2'deki 38 eşik (sonrasını çekirdek son aralıkla, +100, sürdürür). `odul: i => ...`: aşağıda. |
| `album.setler` | § 1.4'teki 7 set. Her öğede `id`, `ad`, `emoji` (yedek), `ciz(c, w, h, oge, acik)` (§ 1.4.2'deki işlevlere bağlanır). Set `odul`'ü `{ sus: id }` ya da `null` olur. Görünüm ödülleri (mevsim düğmesi, orman sesleri vb.) set tamamlanınca `Cekicilik.album().setler[i].tamam` okunarak açılır. |
| `rozetler` + `varsayilanRozetler: false` | § 1.5'teki 24 rozet. Çekirdeğin 18 varsayılan rozeti kapatılır, çünkü yarısı Kök'ünkilerle çakışır. Eşleme aşağıda. |
| `yuvalar` / `susler` | § 2.5 (yeniden yazım aşağıda). |
| `bilgiKartlari` | § 3.1'deki 14 kart: `{ id, mekanik, simge, baslik, metin, hayat, soru: { metin, secenekler: [3], dogru }, beceri }`. `mekanik` tetik adıdır, her kartta tektir: `ilk-kazanma`, `asagi`, `tas`, `butce`, `solucan`, `gubre`, `kil`, `mineral`, `sirali`, `tekCizgi`, `ikiDal`, `sakli1`, `kis`, `ayna`. |
| `beceriler` / `beceriPuani` | Çekirdeğin beş becerisi: `mantik`, `planlama`, `uzamsal`, `oruntu`, `sabir`. Ağırlık tablosu yerine `beceriPuani(olay, veri)` işlevi § 3.2'yi uygular: Kök, az önce biten bölümün olgularını (mineral, tasarruf, kil oranı, mekanik) bellekte tutar. Beceri başına bölümde en çok 5 puan; `veri.misafir` ise `{}`. `kartDogru` olayında `{ [veri.beceri]: 1 }` döner. |
| `maskot` | `{ ad: t("maskotAd"), ciz: (c, w, h, { ifade, t, susler, mevsim }) => kivrimCiz(...) }`. Kıvrım'ın ifadeleri çekirdeğin beş ifadesine eşlenir: `bekle` (sakin, kuyruk sallar), `mutlu`, `saskin`, `uzgun` (§ 4.2'deki "düşünceli" hâli), `kutla` (zıplar, kuyrukla yıldız çizer). Başa takılan süsler (`konum: "bas"`) Kıvrım'da da çizilir. |
| `sesCal(tur)` | § 4.6'daki Kök sesleri: `dokun`, `ac`, `kazan`, `hata`, `sandik`, `tik`. Kök'ün oyun içi sesleri de `Cekicilik.ayar("ses")` açıksa çalar. Kök'ün eski bir ses alanı yok, bu yüzden `sesAyari` verilmez. |

**Olaylar ve sıra (normal kip, kazanınca).**
1. Kök kendi kaydını yazar (`seviye = max(...)`, `yildiz`, `orman`).
2. Kök `Cekicilik.bekle(true)`'yu bölüm başlarken çağırır ve bölüm boyunca tutar. Böylece mola hatırlatıcısı ve çekirdek pencereleri kök çizilirken hiç çıkmaz (çekirdek bunları pencere sırasına koyar). Kuruma ve Baştan ekranında da `bekle(false)` olur.
3. `Cekicilik.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure })`.
4. Kök'e özgü sayaç olayları (aşağıda).
5. Varsa bölge sonunda `albumVer(hatira)` ve `albumVer(dost/konuk/manzara)`.
6. Kazanma alt sayfası açılıp büyüme animasyonu bitince `Cekicilik.bekle(false)`. Çekirdeğin bildirimleri ve pencereleri alt sayfanın üstünde sırayla çıkar. Bölge ve set pencereleri büyük kutlamadır.

Kipler şöyle bildirir:
- **Günlük kip:** `gunluk: bilgi.anahtar`.
- **Misafir kip:** `misafir: true`.
- **Tekrar kip:** `bolumBitti` **gönderilmez**. Yalnız `olay("haritaTekrar")` gönderilir. Böylece bölüm, ipucusuz ve misafir sayaçları şişmez; yıldız artışı `ilerleme()`'den okunur.
- **Yeniden deneme:** Baştan'a basmak ve kurumadan sonra yeniden başlamak `olay("tekrar")` (sabır) gönderir.
- **İpucu:** ipucu kullanımı `olay("ipucu")` gönderir.

**Kök'e özgü sayaçlar** (rozet koşulları için, `olay(ad)` ile; hepsi yalnız normal ve günlük kipte):
- `mineralTum` (bütün mineraller)
- `cokZor` (her 50. bölüm)
- `tutumlu` (`tasarruf ≥ 0,5`)
- `dedektif` ("?" rakamlı saklı su, ipucusuz)
- `cumartesi` (günlükte `bilgi.haftaGunu === 6`)
- `tamHafta` (günlük çözülünce Kök, `Cekicilik.gunlukSonuc(k)` ile bu haftanın Pzt–Cmt günlerine bakar)
- `isim` (ağaç ve orman adı verilince; § 1.6 geriye dönük için ilk açılışta bir kez)
- `buyutec`

**Rozet eşlemesi (§ 1.5).**

Hazır sayaçla (`{ sayac, hedef }`):

| Rozet | Sayaç | Hedef |
|---|---|---|
| 1 | `bolum` | 1 |
| 2 | `bolum` | 50 |
| 3 | `seviye` | 200 |
| 4 | `seviye` | 500 |
| 5 | `seviye` | 1000 |
| 6 | `ucYildiz` | 10 |
| 12 | `seri` | 3 |
| 13 | `seri` | 7 |
| 14 | `seri` | 30 |
| 15 | `gunluk` | 1 |
| 18 | `kart` | 5 |
| 21 | `set` | 1 |
| 24 | `misafir` | 1 |

Kök sayacıyla:

| Rozet | Sayaç | Hedef |
|---|---|---|
| 7 | `mineralTum` | 25 |
| 8 | `tutumlu` | 1 |
| 9 | `cokZor` | 5 |
| 11 | `dedektif` | 1 |
| 16 | `cumartesi` | 1 |
| 17 | `tamHafta` | 1 |
| 22 | `isim` | 1 |
| 23 | `buyutec` | 1 |

Koşulla (`kosul`):
- 19: `() => kartların hepsinde Cekicilik.durum().kart[id].d`
- 20: `d => d.beceri.planlama >= 100`

**Rozet 10 değişti:** "üst üste 10 ipucusuz" seri tutmayı gerektirir ve bunun yeri yok. Yeni hâli: **"Kendi Yolum 🧭: 25 bölümü ipucusuz bitir"** (`ipucusuz`, 25).

**Harita (§ 1.2.5'in yerine).** Haritayı **çekirdek çizer**: dikey kaydırılan bölge kutuları, her birinde 5 sütun × 4 satır yılan yolu, SVG çizgi, 50 px düğümler (şimdiki 56 px, bölge sonu 58 px). Bölge sonu düğümünde 🎁 ya da hatıra simgesi görünür. Görünür olmayan bölgeler çizilmez. Kök'ün yaptıkları:
- `bolgeler`'deki `renk` ve `zemin`, `--ck-bolge` ve `--ck-bolge-zemin` olarak kutuya iner;
- `sahne(c, 300, 150, t)` bölge sonu kutlamasının resmidir: tema minyatürü, hatıra ve kademe çerçevesi. Kademe, az önce biten bölgeden (`Cekicilik.ilerleme().seviye`) bulunur.

§ 1.2.5'teki bazı fikirler çekirdekte yok ve Ek A 12'ye taşındı: düğümde ⚡/mekanik işareti, kök biçimli yol, yatay kaydırma. § 1.2.4'teki sahne iki parçaya bölünür:
- Kök kendi tuvalinde 2–4. adımları oynatır (kamera ormana çıkar, dost yerine yerleşir; en çok 3 sn, "Geç ›").
- Ödül kartı (6. adım) çekirdeğin "Bölge tamamlandı" penceresidir.

**Gezinme (§ 1.1'e not).** Çekirdeğin sayfası tek bir alt sayfadır, içinde kendi sekmeleri vardır: Harita · Albüm · Rozetler · Süsler · Bilgi köşesi. Bu sayfa `Cekicilik.ac("harita" | "album" | ...)` ile açılır. Kök'ün Ana sekme çubuğu buna uyar:
- 🏠 Ana (Kök)
- 🗺️ Harita → `ac("harita")`
- 📔 Albüm → `ac("album")`; Rozetler, Süsler ve Bilgi köşesi bu sayfanın sekmeleridir
- 🌳 Ormanım (Kök)

Ana'daki diğer girişler:
- Günün bulmacası kartı → `ac("gunluk")`. Çekirdek ekranında takvim, seri ve "▶ Oyna" vardır; oyun `gunlukBaslat` ile başlar.
- Sandık şeridi → `ac("harita")`. Haritanın üstünde çekirdeğin sandık şeridi durur.
- ⚙️ → `ac("ayarlar")`.
- Öğretmen girişi Ayarlar'ın altında → `ac("ogretmen")`, kapı sorusu çekirdekten gelir.

Yeni öğe noktası için `Cekicilik.dugme(ekran)` kullanılabilir. Kök kendi düğmesini çizerse `Cekicilik.yeniSayisi(ekran)` ile noktayı kendisi gösterir.

**Sandık (§ 1.3.2'nin yeniden yazımı).**
- Her sandık çekirdekten **bir eksik albüm parçası** alır (`sandikAlbum`).
- `odul(i)` buna ek olarak şunları döndürür:
  - Sandık 1, 2, 5, 6, 12 ve 13: o sandığın renkli tohum süsü, `{ sus: "tohum-altin" }` gibi.
  - Diğer sandıklar: yağmur doluysa `null`, değilse `{ tur: "yagmur", miktar: 1 }`. Tablodaki "🌧️ +2" satırları için `miktar: 2`.
- **Çiy damlası yok:** çekirdeğin serisinde koruyucu yok (Ek A 2). Tablodaki 💧 satırları yağmur olur.
- **"🌰 ×2" yok:** tohum bir kez açılan bir görünümdür, yığılmaz. Bu satırlar yağmur ve parça olur.

**Renkli tohum (§ 1.3.2'nin yerine).** Altı tohum (Altın, Kiraz, Kar, Gökkuşağı, Gece, Ateş) "Tohum rengi" yuvasının süsleridir:
- sandıktan bedava açılır, ya da Süsler'de 60★'a alınır;
- takılı tohum **Ormanım'daki bütün ağaçların** ve kazanma ağacının yaprak ve çiçek tonunu değiştirir;
- ağaca kalıcı yazılmaz (`agacEk` gerekmez). Ağaç başına tohum isteği Ek A 10 gelince yeniden açılır.

**Albüm (§ 1.4'e not).**
- Çekirdek dört yerde **rastgele bir eksik parça** verir: her sandık, her bölge sonu, her günlük ilk çözüm, ve `albumAraligi` (1000). § 1.4.2'deki koşullar her parçanın **kesin yoludur**: Kök koşul gerçekleşince `albumVer(id)` çağırır, parça zaten varsa bir şey olmaz.
- Rastgele hediye bir parçayı erken getirebilir. Ör. Tundra hatırası bölüm 30'da gelebilir. Bunu önlemek için Ek A 13 önerilir (`rastgele: false` öğeler havuza girmez). O gelene kadar bu kabul edilir; albüm ipucu metni "Bölge 50'yi bitir **ya da** sandıktan çıkabilir" olur.
- Set F'nin "beş kademe"si çekirdekte yok: bir öğe ya vardır ya yoktur. Kademe yalnız çizimdir ve `ciz` içinde `Cekicilik.ilerleme().seviye`'den hesaplanır (kaç devre bitmiş).

**Süsler (§ 2.5'e not).**
- Çekirdekte bir yuvada bir süs takılı olur. "Orman (birden çok)" yuvası üçe bölünür: `orman-zemin` (Çit ve patika), `orman-ev` (Kuş evi), `orman-gok` (Gece ormanı). Üçü birlikte takılabilir.
- Yuvalar ve konumları:
  - `tohum-sapka` → `bas`
  - `kok-renk` → `arka`
  - `kok-uc` → `arka`
  - `su` → `arka`
  - `gokyuzu` → `arka`
  - `orman-zemin` → `arka`
  - `orman-ev` → `arka`
  - `orman-gok` → `arka`
  - `tohum-rengi` → `el`
- Kök, takılı süsleri `susDegisti(takililar)` ve `susTakililar()` ile okuyup kendi çizimlerine uygular.
- Çekirdek dükkânı her süsü listeler ve fiyatını gösterir, gizli ya da mevsimlik süs yoktur (Ek A 14). Bu yüzden:
  - Kâşif şapkası: set F ödülü `{ sus: "kasif" }`, ya da 400★.
  - Kış atkısı: `fiyat: 0`, her zaman takılabilir; kışın Kıvrım onu kendiliğinden takar.
- Çekirdek 0★ süsü açık sayar, yani 0★ süs bedavadır.
- Toplam: 10 + 6 tohum + 2 = 18 süs.

**Günlük ve paylaşım (§ 2.1, § 2.2, § 2.3'e not).**
- Çekirdeğin paylaşım metni **beş oyunda ortaktır** ve gün numarası yerine tarih yazar:
  ```
  🌳 Kök · Günün bulmacası
  9 Aralık 2026 · ●●●○○
  ⭐⭐☆  💡0  👣14  ⏱1:12
  🔥 Seri: 5
  🟩🟩⬜🟩🟩🟩🟩
  ```
  Altına oyunun kendi adresi `?gun=2026-12-09` eklenir (dış bağlantı değil). Kök'ün su, mineral ve dal satırı (§ 2.1.3) Ek A 11 gelince eklenir. O zamana kadar günlük kazanma alt sayfasındaki "📤 Sonucu paylaş" düğmesi `Cekicilik.gunlukPaylas()`'ı çağırır.
- Seri kuralı çekirdeğindir: bir gün kaçarsa seri sıfırlanır, en uzun seri saklanır.
  - Hafta sonu esnekliği ve çiy damlası Ek A 2'de bekler.
  - `?gun=` ile açılan geçmiş gün oynanabilir ama seriye sayılmaz (`gecmisGunluk`).
- Paylaşım `Cekicilik.paylas` ile olur: `navigator.share`, yoksa pano. wa.me kaldırılır.
- `?bolum=` bağlantısını çekirdek okur ve adres çubuğunu temizler. `sw.js`'de `caches.match(e.request, { ignoreSearch: true })` yine gerekir. Önbellek listesine `cekicilik.js` ve `cekicilik.css` eklenir, `CACHE` sürümü artırılır.

**Bilgi kartı zamanlaması (§ 3.1'e not).**
- `olay("mekanik", { id })` kartı çekirdeğin pencere sırasına koyar. Kök bunu **yalnız kazanma alt sayfası açıldıktan sonra** çağırır: tetik o bölümde gerçekleşmiş olmalı, kart görülmemiş olmalı (`Cekicilik.durum().kart[id]` yok), ve bir kazanmada en çok bir kart açılır. Böylece kart oyunu hiç bölmez.
- Bekleyen tetik kaydedilmez. Kart açılmadan oyun kapanırsa, tetik bir sonraki gerçekleşişinde yeniden denenir (taş, kil, solucan zaten sık görülür).
- "📖 Yeni kart" çipi yerine çekirdeğin penceresi doğrudan açılır.
- Kartı yeniden okumak için Albüm sayfası › 💡 Bilgi köşesi kullanılır.
- Kart resmi (§ 3.1 son paragraf) Ek A 5'te bekler. O zamana kadar resim yok, Kıvrım ve balon var.

**Öğretmen ekranı (§ 3.4'e not).** Çekirdeğin ekranında şunlar var:
- ilerleme: bölüm, biten, yıldız, ipucusuz %, seri, günlük, rozetler;
- oynama süresi: bugün, bu hafta, 7 günlük sütunlar;
- beceriler;
- kazanılan rozetler;
- ayarlar ve mola: `[0, 15, 20, 30, 45, 60]` dk, varsayılan Kapalı.

Kök'e özgü bölümler Ek A 15'te (`ogretmenEk(g)`) bekler: mekanik bazında başarı, kuruma oranı, kart listesi, süre ayarı (Normal/Rahat/Süresiz) ve hafta sonu esnekliği. Süre ayarı erişilebilirlik için önemli, ama yeri yok (Ek A 10). Gelene kadar bu bölümler yapılmaz.

**Mevsim (§ 2.6'ya not).**
- Çekirdek `<html>`'e `ck-mevsim-kis|ilkbahar|yaz|sonbahar` ve `ck-yilbasi` sınıflarını koyar.
- Yılbaşı **15 Aralık – 7 Ocak**'tır (belgenin ilk taslağındaki 20 Aralık – 6 Ocak yerine; § 2.6.2 düzeltildi).
- Kök mevsimi `Cekicilik.mevsim()`'den okur: `{ ad, yilbasi }`.

**CSS (§ 4.3'e not).** Çekirdek yalnız kendi `--ck-*` değişkenlerini okur. Kök'ün kendi renkleri `--kok-*` önekini alır: `--kok-su`, `--kok-mineral`, `--kok-gok-ust`, `--kok-cim` … Böylece `--ck-` öneki çekirdeğe ayrılmış kalır. Kök'ün `:root` değerleri:

| Çekirdek değişkeni | Kök değeri |
|---|---|
| `--ck-yuzey` | `#22170d` |
| `--ck-yuzey2` | `#2e2014` |
| `--ck-yazi` | `#f6ead8` |
| `--ck-soluk` | `rgba(246,234,216,.72)` |
| `--ck-vurgu` | `#f2d394` |
| `--ck-vurgu-yazi` | `#2a1c10` |
| `--ck-vurgu2` | `#8fd06a` |
| `--ck-cizgi` | `rgba(246,234,216,.25)` |
| `--ck-iyi` | `#8fd06a` |
| `--ck-uyari` | `#ff9a80` |
| `--ck-yildiz` | `#ffd45e` |
| `--ck-perde` | `rgba(10,6,3,.62)` |
| `--ck-golge` | `0 8px 24px rgba(0,0,0,.35)` |
| `--ck-yaricap` | `22px` |
| `--ck-sandik` | `#8a5a32` |
| `--ck-sandik-metal` | `#d9b26a` |
| `--ck-maskot` | `#e3a08a` |
| `--ck-giris-zemin` | `rgba(20,14,9,.62)` |
| `--ck-giris-cizgi` | `rgba(246,234,216,.25)` |

- `--ck-maskot` yalnız yedek olarak durur, Kıvrım Kök'ün kendi çizimidir.
- `--ck-yazi-tipi` ve `--ck-olcek` verilmez: çekirdek oyunun yazısını miras alır, büyük yazıyı `ck-buyuk-yazi` sınıfı açar.
- Yüksek karşıtlık için `html.ck-yuksek-karsitlik` altında ikinci takım yazılır. Renk körü modunda Kök, mineral ve su renkleri için `--ck-rk-*` paletini kullanır.

**Ayarlar (§ 3.5, § 3.6'ya not).** Çekirdeğin ayarları şunlardır:
- büyük yazı, yüksek karşıtlık, renk koruma, az hareket, ses (aç/kapa) ve mola;
- `ayarla` bilinmeyen adı reddeder;
- az hareket için `Cekicilik.azHareket()` işletim sistemi tercihini de okur.

Ses düzeyi ve titreşim Ek A 8'de bekler.

---

# AŞAMA 1 — Harita, sandık, albüm, rozetler

## 1.1 Giriş noktaları ve ekran yapısı

### 1.1.1 İlke
- **Ekran başına tek birincil düğme** (krem-altın `.birincil`). Geri kalan her şey ikincil (koyu yarı saydam) ya da simge sekmesi.
- Yeni özelliklere oyun ekranından girilmez; oyun ekranı sade kalır. Yeni özellikler **Ana ekran** ve **alt sekme çubuğu** üzerinden açılır.
- Oyun sırasında sekme çubuğu yoktur. Oyundan çıkış tek bir **☰** düğmesiyle olur (bugünkü 🌐 düğmesinin yeri).

### 1.1.2 Gezinme haritası
```
Ana ─┬─ ▶ Devam (birincil) ─────────────► Oyun ──► Kazanma ──► (Bölge sonu) ──► Oyun …
     ├─ Günün bulmacası kartı (aşama 2) ─► Oyun (günlük mod) ──► Sonuç + Paylaş
     ├─ 🌐 dil  ·  ⚙️ Ayarlar ──► Ses, titreşim, erişilebilirlik (aşama 3), Nasıl oynanır?, Öğretmen/veli (aşama 3)
     └─ Alt sekme çubuğu:  🏠 Ana · 🗺️ Harita · 📖 Albüm · 🌳 Ormanım
            Harita ──► Bölge görünümü (20 düğüm) ⇄ Tüm bölgeler listesi ; 🎁 Yıldız sandığı
            Albüm  ──► sekmeler: Koleksiyon · Rozetler · Süsler (aşama 2) · Kartlar (aşama 3)
            Ormanım ─► ağaçlar, konuklar, manzaralar; ağaca dokun → Kök büyüteci (set ödülü)
Oyun içi ☰ ──► Devam (birincil) · Haritaya dön · Ormanım · Ayarlar · Nasıl oynanır?  (menü açıkken süre durur)
```

### 1.1.3 Ana ekran — 375 px taslağı (bugünkü `#giris` katmanının yerine)
```
┌─────────────────────────────────────┐  safe-area üst
│ [🌐]                          [⚙️]  │  44×44 simge düğmeler (ikincil)
│        gökyüzü (mevsim: kar)        │
│              K ö k                  │  logo: clamp(56px, 18vw, 84px)
│      Filiz 🌱 (tohum, göz kırpar)   │  yüzey çizgisinde; logo filize binmez
├══════════════ çim / kar ════════════┤
│  ┌───────────────────────────────┐  │  Günün bulmacası kartı (aşama 2)
│  │ 📅 Çarşamba · Orta 🌱🌱🌱      │  │  ikincil; dokununca günlük mod
│  │ 🔥 5 gün          [ Oyna › ]  │  │  çözüldüyse: "✓ Bugün çözüldü · Paylaş"
│  └───────────────────────────────┘  │
│  ⭐ 134 ─────────────●───── 🎁 150   │  sandık şeridi (dokununca Harita)
│                                     │
│    ┌─────────────────────────────┐  │
│    │   ▶  Devam · Bölüm 23       │  │  TEK BİRİNCİL (ilk açılışta "Başla")
│    └─────────────────────────────┘  │
│     Bahçe Toprağı · 3/20            │  küçük alt yazı: bölge ve bölge içi sıra
├─────────────────────────────────────┤
│  🏠 Ana   🗺️ Harita   📖 Albüm   🌳 Ormanım │  sekme çubuğu 64 px, her sekme ≥ 48 px
└─────────────────────────────────────┘  safe-area alt
```
- Arka planda bugün olduğu gibi bir bölüm çizilmez (giris-1280.png'de su cebi ve kilitler düğmelerle yarışıyor). Onun yerine sakin bir **kesit**: yüzeyde Filiz, toprakta bölge temasının dokusu, birkaç süs (solucan tüneli, mineral parıltısı), bulanık değil ama %40 karartılmış.
- İlk açılışta (orman boş, seviye 1): birincil "▶ Başla", altında ikincil metin düğmesi "Nasıl oynanır? (örnek oynanış)". Kıvrım (maskot, § 4.2) bir kez "Merhaba! Ben Kıvrım. Kökünü birlikte çizelim mi?" der.
- 1280 px: içerik ortada 420 px sütun; yanlarda tema kesiti devam eder (bugünkü sert sütun sınırı yerine yumuşak geçiş, § 4.8 madde 9).

### 1.1.4 Oyun ekranı — 375 px taslağı (bugünkü yerleşimin sadeleşmiş hâli)
```
┌─────────────────────────────────────┐
│[☰] 23 ▕██████████░░░▏ 💧25 ◆1/3    │  üst çubuk: ☰ 44 px · bölüm no · bütçe çubuğu (en az 96 px)
│                               🌧️2  │  · süre · mineral; yağmur sayısı süre çipinin köşe rozeti
│      ( şerit çipleri: ⚡ / ⏳ / 💧1 / 🌱×2 / 🔍1 — tek satır hedefi ) │
│                                     │
│  ~~~~~~~ çim ~~~~~~~  🌱 Filiz      │
│        oyun alanı (değişmez)        │
│                                     │
│ (Kıvrım yalnız konuşurken sol altta)│
├─────────────────────────────────────┤
│  [↶ Geri al]  [⟲ Baştan]  [💡 İpucu]│  alt çubuk; her düğme ≥ 48 px yüksek
└─────────────────────────────────────┘
```
- **🌳 Orman** düğmesi alt çubuktan ☰ menüsüne taşınır; yerine aşama 3'te **💡 İpucu** gelir (aşama 1–2'de alt çubuk iki düğmeli kalabilir).
- 🌐 dil düğmesi oyun içinden kalkar (☰ → Ayarlar → Dil); dil değişimi ☰ menüsünde süreyi zaten durdurur.
- "Bölüm 23" yazısı 360 px altında yalnız "23" olur (önünde küçük yaprak simgesi); erişilebilir ad "Bölüm 23" kalır.

### 1.1.5 Kazanma ekranı — 375 px taslağı (bugünkü `#kazandi` yerine alt sayfa)
```
┌─────────────────────────────────────┐
│                                     │
│      ağaç büyür (üst %55, değişmez) │  ağaç, panelin üstünde kalacak şekilde ölçeklenir
│                                     │
├════════════════ çim ════════════════┤
│ ╭─────────────────────────────────╮ │  alt sayfa: opak koyu panel, üst köşeler 24 px yuvarlak
│ │   ★       ★       ☆             │ │  dolu yıldız ★ / boş yıldız ☆ (şekil farkı)
│ │   su   mineral   hız            │ │
│ │       Kusursuz!                 │ │  başlık 28 px
│ │ İlkbahar · 2 dal · ◆ 2/3 · %18  │ │  özet 16 px, panel üstünde (okunur)
│ │ [+1 🌧️] [📖 Yeni kart] [🎁 Hazır]│ │  ödül çipleri sırayla belirir
│ │ ┌─────────────────────────────┐ │ │
│ │ │      Sonraki bölüm  ›       │ │ │  TEK BİRİNCİL (bölge sonuysa: "🎉 Bölge tamam")
│ │ └─────────────────────────────┘ │ │
│ │   [✏️ Ad ver] [📤 Paylaş] [👫 Gönder]│ │  üç ikincil simge-düğme (aşama 2'de Gönder)
│ ╰─────────────────────────────────╯ │
└─────────────────────────────────────┘
```
- Ad kutusu (`#agac-ad`) her zaman açık durmaz; "✏️ Ad ver"e dokununca panelin içinde açılır.
- "↕ Kaydır · kökünü gör" davranışı korunur: ağacı aşağı kaydırınca alt sayfa küçülür (bugünkü `kok-bak` silikleşmesi yerine aşağı kayar).

### 1.1.6 Harita, Albüm, Ormanım — 375 px taslakları
Harita (bölge görünümü):
```
┌─────────────────────────────────────┐
│ [‹]  Bölge 4 · Kireç Mağarası 1  [▤]│  ‹ Ana'ya · ▤ Tüm bölgeler
│ 🎁 ⭐ 134 / 150  ▕████████░░▏  [Aç] │  sandık şeridi; hazırsa "Aç" parlar
│ ┌─────────────────────────────────┐ │
│ │ 🌱 tohum                        │ │
│ │ ①─②─③─④                        │ │  20 düğüm, 4 sütun × 5 satır yılan yol
│ │             │                   │ │  düğüm 48 px, altında ★★☆
│ │ ⑧─⑦─⑥─⑤                        │ │  yol = krem kök çizgisi
│ │ │                               │ │
│ │ ⑨─⑩⚡─⑪─⑫                       │ │  ⚡ zor, ⚡⚡ çok zor, 🔍 yeni mekanik
│ │             │                   │ │
│ │ ⑯─⑮─⑭─⑬                        │ │
│ │ │                               │ │
│ │ ⑰─⑱─⑲─⑳ ─► 🏅 Bölge sonu        │ │  madalyon: hatıra + konuk (silüet)
│ └─────────────────────────────────┘ │
│   ┌───────────────────────────────┐ │
│   │       ▶  Bölüm 63             │ │  TEK BİRİNCİL
│   └───────────────────────────────┘ │
│  🏠    🗺️    📖    🌳                │
└─────────────────────────────────────┘
```
Albüm:
```
┌─────────────────────────────────────┐
│ Albüm                     ⭐ 134    │
│ [Koleksiyon][Rozetler][Süsler][Kartlar]│ segment sekmeler (her biri ≥ 44 px)
│ ┌ Mevsim Ağaçları ───────── 6/8 ──┐ │
│ │ [🌸][☀️][🍂][❄️]                │ │  76 px kareler; kazanılmamışlar gölge
│ │ [✨][✨][  ][  ]                │ │
│ │ Ödül: Mevsim düğmesi 🔒         │ │
│ └─────────────────────────────────┘ │
│ ┌ Kök Biçimleri ─────────── 3/8 ──┐ │
│ │ …                               │ │
│  (birincil düğme yok: bu ekran bir vitrin; dokunulan öğe ayrıntı sayfasında açılır)
│  🏠    🗺️    📖    🌳                │
└─────────────────────────────────────┘
```
Ormanım: bugünkü sahne korunur; üstte başlık (adı düzenlenebilir), altta "Oyuna dön" yerine sekme çubuğu (Ana'dan gelindiyse) ya da tek birincil "Oyuna dön" (oyundan gelindiyse). Sağ altta küçük ikincil "⟶ En yeni ağaç" düğmesi.

## 1.2 Bölge haritası

### 1.2.1 Hesap
- Bölge `r = ceil(no / 20)` (1–50), bölge içi sıra `(no - 1) % 20 + 1`, tema `t = (r - 1) % 10`, devre `d = ceil(r / 10)` (1–5). 1000'den sonraki bölümler "Bölge 51+" olarak son temanın devamıdır (ödülsüz, sonsuz mod).
- Bölge adı: `t("bolgeAd", { tema: TEMA_AD[t], n: d })` → "Bahçe Toprağı 2". Rakam her dilde Batı rakamıyla yazılır (romen rakamı çeviriyi zorlaştırır).
- Devreler (her biri 200 bölüm, zorluk eğrisindeki kırılmalarla örtüşür): **1 Filiz** (1–200, eski tavana kadar) · **2 Fidan** (201–400) · **3 Genç Ağaç** (401–600) · **4 Ulu Ağaç** (601–800) · **5 Kadim Orman** (801–1000).
- Güzel bir rastlantı: mekaniklerin çoğu bölge başında açılıyor (21, 41, 61, 81 = bölge 2–5'in ilk bölümü). Bölgenin teması o mekaniği anlatır (mağara → saklı su gibi).

### 1.2.2 On tema ve görsel kimlik
Toprak renkleri yalnız arka plandır; oyun nesnelerinin renkleri (su mavi, mineral camgöbeği, kil kırmızı-kahve, kök krem) **hiç değişmez**. Açık toprakta krem kök kaybolmasın diye her temanın alt tonu en az 4.5:1 karşıtlık verecek kadar koyudur.

| # | Tema (ad anahtarı) | Toprak üst → alt | Yüzey ve gökyüzü | Toprak içi süs | Bölge hatırası (albüm) | Tema ile mekanik bağı |
|---|---|---|---|---|---|---|
| 0 | Bahçe Toprağı | #6b4a2e → #24170e (bugünkü) | kısa çim, havuç yaprakları | solucan tünelleri, ince kılcal kökler | 🥕 Havuç ("havuç bir köktür") | temel oyun |
| 1 | Çayır | #6e5232 → #2a1d10 | uzun çim, papatyalar | beyaz saçak kök lifleri | 🌼 Papatya | tek çizgi (21) |
| 2 | Orman Tabanı | #4f3a26 → #1d140c | yaprak çürüntüsü, mantar başları | mantar iplikleri (ince beyaz ağ) | 🌰 Meşe palamudu | iki dal (41) |
| 3 | Kireç Mağarası | #5d5348 → #1f1b17 | kaya ve yosun | kenarlarda sarkıt/dikit silüeti, damlalar | 💎 Sarkıt kristali | saklı su (61) |
| 4 | Dere Kenarı | #5e4a36 → #22190f | kamış, kumlu kıyı, ince dere | yuvarlak çakıl bantları | 🪨 Dere çakılı | sıralı + iki dal (81) |
| 5 | Kum Tepeleri | #9a6b3a → #4a2f17 (koyu okr) | kum dalgası, küçük kaktüs, sıcak gökyüzü | çizgili kum katmanları | 🌵 Kaktüs çiçeği | iki saklı su (111); çöl kökleri derin |
| 6 | Bozkır | #7a5a35 → #2e2012 | sarı ot, gelincik | kuruma çatlakları (yalnız görsel) | 🌾 Buğday başağı | karışık |
| 7 | Dağ Yamacı | #5a4b3e → #1e1915 | taşlı yamaç, çam iğneleri | çatlak kaya katmanları | 🌲 Çam kozalağı | taş bol |
| 8 | Yağmur Ormanı | #4a3624 → #170f08 | eğrelti otu, nemli yeşil gökyüzü | dev kök kesitleri, damlacıklar | 🌺 Orkide | bol su cebi |
| 9 | Tundra | #5b5a5e → #22232a | kar lekeli yosun, soluk gökyüzü | üst 40 birim donmuş toprak (buz kristali) | 🌸 Kutup gelinciği | devre sonu, çok zor |

Çizim: `toprakDokusu()` tema parametresi alır ve tema başına bir kez önbelleğe çizilir (bugün tek `topDoku`). `cimCiz()` ve `gokCiz()` temanın yüzey türüne göre dallanır (çim / kum / kar / yaprak / kaya). Süsler `toprakDokusu` önbelleğine gömülür; her karede ek maliyet yoktur.

### 1.2.3 Elli bölge
Hatıra her bölge sonunda verilir; aynı temanın sonraki devresi hatırayı bir kademe yükseltir (çerçeve: 1 tahta · 2 bronz · 3 gümüş · 4 altın · 5 kristal). "Dost" = Toprak Dostları setinden, "Konuk" = Orman Konukları setinden, "Manzara" = Orman Manzaraları setinden öğe; 🌰 renkli tohum, 💧 çiy damlası (aşama 2'ye kadar çiy yerine 🌰 verilir).

| Bölge | Bölümler | Ad | Not | Bölge sonu ödülü |
|---|---|---|---|---|
| 1 | 1–20 | Bahçe Toprağı 1 | 11: sıralı su tanıtımı | Havuç (tahta) + Dost: Karınca |
| 2 | 21–40 | Çayır 1 | 21: tek çizgi | Papatya + Konuk: Serçe |
| 3 | 41–60 | Orman Tabanı 1 | 41: iki dal · 50 ⚡⚡ | Meşe palamudu + Dost: Salyangoz |
| 4 | 61–80 | Kireç Mağarası 1 | 61: saklı su | Sarkıt kristali + Konuk: Kelebek |
| 5 | 81–100 | Dere Kenarı 1 | 81: sıralı + iki dal · 100 ⚡⚡ | Dere çakılı + Dost: Köstebek |
| 6 | 101–120 | Kum Tepeleri 1 | 111: iki saklı su | Kaktüs çiçeği + Konuk: Sincap |
| 7 | 121–140 | Bozkır 1 | karışık mekanik | Buğday başağı + Dost: Ağustos böceği yavrusu |
| 8 | 141–160 | Dağ Yamacı 1 | 150 ⚡⚡ | Çam kozalağı + Konuk: Arı |
| 9 | 161–180 | Yağmur Ormanı 1 | | Orkide + 🌰 |
| 10 | 181–200 | Tundra 1 | 200 ⚡⚡ · Filiz devresi biter | Kutup gelinciği + Konuk: Kirpi + Manzara: Gölet |
| 11 | 201–220 | Bahçe Toprağı 2 | Fidan devresi | Havuç (bronz) + 🌰 |
| 12 | 221–240 | Çayır 2 | | Papatya (bronz) + Konuk: Tavşan |
| 13 | 241–260 | Orman Tabanı 2 | 250 ⚡⚡ | Meşe palamudu (bronz) + 🌰 |
| 14 | 261–280 | Kireç Mağarası 2 | | Sarkıt (bronz) + Konuk: Baykuş |
| 15 | 281–300 | Dere Kenarı 2 | 300 ⚡⚡ | Dere çakılı (bronz) + 🌰 |
| 16 | 301–320 | Kum Tepeleri 2 | | Kaktüs çiçeği (bronz) + Konuk: Geyik |
| 17 | 321–340 | Bozkır 2 | | Buğday (bronz) + 🌰 |
| 18 | 341–360 | Dağ Yamacı 2 | 350 ⚡⚡ | Çam kozalağı (bronz) + 💧 |
| 19 | 361–380 | Yağmur Ormanı 2 | | Orkide (bronz) + 🌰 |
| 20 | 381–400 | Tundra 2 | 400 ⚡⚡ · Fidan devresi biter | Kutup gelinciği (bronz) + Manzara: Şelale + 💧 |
| 21 | 401–420 | Bahçe Toprağı 3 | Genç Ağaç devresi | Havuç (gümüş) + 🌰 |
| 22 | 421–440 | Çayır 3 | | Papatya (gümüş) + 💧 |
| 23 | 441–460 | Orman Tabanı 3 | 450 ⚡⚡ | Meşe palamudu (gümüş) + 🌰 |
| 24 | 461–480 | Kireç Mağarası 3 | | Sarkıt (gümüş) + 💧 |
| 25 | 481–500 | Dere Kenarı 3 | 500 ⚡⚡ | Dere çakılı (gümüş) + 🌰 |
| 26 | 501–520 | Kum Tepeleri 3 | | Kaktüs çiçeği (gümüş) + 💧 |
| 27 | 521–540 | Bozkır 3 | | Buğday (gümüş) + 🌰 |
| 28 | 541–560 | Dağ Yamacı 3 | 550 ⚡⚡ | Çam kozalağı (gümüş) + 💧 |
| 29 | 561–580 | Yağmur Ormanı 3 | | Orkide (gümüş) + 🌰 |
| 30 | 581–600 | Tundra 3 | 600 ⚡⚡ · Genç Ağaç devresi biter | Kutup gelinciği (gümüş) + Manzara: Gökkuşağı + 💧 |
| 31 | 601–620 | Bahçe Toprağı 4 | Ulu Ağaç devresi | Havuç (altın) + 🌰 |
| 32 | 621–640 | Çayır 4 | | Papatya (altın) + 💧 |
| 33 | 641–660 | Orman Tabanı 4 | 650 ⚡⚡ | Meşe palamudu (altın) + 🌰 |
| 34 | 661–680 | Kireç Mağarası 4 | | Sarkıt (altın) + 💧 |
| 35 | 681–700 | Dere Kenarı 4 | 700 ⚡⚡ | Dere çakılı (altın) + 🌰 |
| 36 | 701–720 | Kum Tepeleri 4 | | Kaktüs çiçeği (altın) + 💧 |
| 37 | 721–740 | Bozkır 4 | | Buğday (altın) + 🌰 |
| 38 | 741–760 | Dağ Yamacı 4 | 750 ⚡⚡ | Çam kozalağı (altın) + 💧 |
| 39 | 761–780 | Yağmur Ormanı 4 | | Orkide (altın) + 🌰 |
| 40 | 781–800 | Tundra 4 | 800 ⚡⚡ · Ulu Ağaç devresi biter | Kutup gelinciği (altın) + Manzara: Kuzey ışıkları + 💧 |
| 41 | 801–820 | Bahçe Toprağı 5 | Kadim Orman devresi | Havuç (kristal) + 🌰 |
| 42 | 821–840 | Çayır 5 | | Papatya (kristal) + 💧 |
| 43 | 841–860 | Orman Tabanı 5 | 850 ⚡⚡ | Meşe palamudu (kristal) + 🌰 |
| 44 | 861–880 | Kireç Mağarası 5 | | Sarkıt (kristal) + 💧 |
| 45 | 881–900 | Dere Kenarı 5 | 900 ⚡⚡ | Dere çakılı (kristal) + 🌰 |
| 46 | 901–920 | Kum Tepeleri 5 | | Kaktüs çiçeği (kristal) + 💧 |
| 47 | 921–940 | Bozkır 5 | | Buğday (kristal) + 🌰 |
| 48 | 941–960 | Dağ Yamacı 5 | 950 ⚡⚡ | Çam kozalağı (kristal) + 💧 |
| 49 | 961–980 | Yağmur Ormanı 5 | | Orkide (kristal) + 🌰 |
| 50 | 981–1000 | Tundra 5 | 1000 ⚡⚡ · oyunun sonu | Kutup gelinciği (kristal) + Manzara: Kadim Ağaç + unvan "Kadim Orman" |

### 1.2.4 Bölge sonu sahnesi (her 20. bölüm kazanılınca)
Süre 4–6 sn, her an "Geç ›" ile atlanır; azaltılmış harekette tek durağan kart.
1. Kazanma alt sayfasında birincil düğme "🎉 Bölge tamam" olur.
2. Kamera topraktan yukarı, Ormanım manzarasına çıkar (mevcut `ormanCiz` arka planı, o anki mevsimle).
3. Bölgenin hatırası gökten süzülür, ışık halkasıyla albüm simgesine girer (yumuşak çan sesi).
4. Varsa dost ya da konuk sahneye yürür/uçar ve ormanda yerini alır (serçe bir ağaca konar, karınca toprağın üstünde yuva kurar).
5. Kıvrım tek cümle söyler: "Kireç Mağarası'nı bitirdin! Kelebek ormanına geldi."
6. Ödül kartı: hatıra (kademe çerçevesiyle), dost/konuk/manzara, 🌰/💧; birincil "Sonraki bölge ›".
Devre sonlarında (10, 20, 30, 40, 50) sahne biraz daha uzun: manzara açılır (gölet dolar, şelale akar, gökkuşağı çıkar, kuzey ışıkları dalgalanır, kadim ağaç büyür).

### 1.2.5 Harita çizim fikri (haritayı çekirdek çizer; bu bölümün yerine § 0.5 "Harita" geçerli, burada kalanlar Ek A 12 önerisidir)
- **Bölge görünümü tek ekrana sığar** (375×812'de kaydırmasız): 20 düğüm 4 sütun × 5 satır yılan yolu; yol bir **kök**tür (bugünkü `kokCiz` ile aynı krem dolgu + gölge). Tamamlanan parçalar kalın ve parlak, gelecek parçalar ince ve kesikli ("henüz büyümedi").
- Arka plan: temanın `toprakDokusu` önbelleği + tema süsleri. Üstte tohum (Filiz'in küçük hâli), altta bölge sonu madalyonu.
- Düğümler gerçek `<button>` (48×48), canvas'ın üstüne mutlak konumlu: içinde bölüm numarası, altında üç mini yıldız (★ dolu / ☆ boş — şekil farkı). İşaretler: ⚡ zor (dişin 10. bölümü), ⚡⚡ çok zor (her 50.), yeni mekanik bölümünde mekanik simgesi (🔢 sıralı, ✏️ tek çizgi, 🌱 iki dal, 🔍 saklı su). Şimdiki bölümün düğümünde Filiz'in yüzü hafifçe zıplar.
- Kilitli düğüm sönük; dokununca hafif sallanır ve toast: "Önce Bölüm 63'ü bitir 🌱".
- Erişilebilir ad: "Bölüm 63, 2 yıldız" / "Bölüm 64, kilitli".
- Bölgeler arasında yatay kaydırma (parmakla sağa-sola) ve üstteki ‹ › okları. "▤ Tüm bölgeler" listesi: 50 kart, devre başlıklarıyla, her kart 88 px (tema minyatürü 80×64 canvas, ad, "⭐ 41/60", hatıra simgesi ya da gölgesi). Minyatürler yalnız görünür olunca çizilir (IntersectionObserver), bir kez önbelleğe alınır.
- Harita açılışı: şimdiki bölgede açılır. Ana'dan "▶ Devam" doğrudan oyuna gider; harita yalnız sekmeden açılır.

### 1.2.6 Haritadan tekrar oynama
- Tamamlanmış düğüme dokununca bölüm **tekrar** modunda açılır. Yıldız kaydı bugünkü gibi en yükseği tutar (`kayit.yildiz[no] = max`).
- Tekrar modunda: `seviye` değişmez, ormana yeni ağaç eklenmez (ağaç yalnız gösterilir). Alt sayfa sade: başlık + yıldızlar + tek birincil "Haritaya dön"; yıldız artmışsa "⭐ +1" çipi.
- Bölge sonu ödülü yalnız bir kez verilir (yeni kayıtta `bolgeOdul[r] = true`).

## 1.3 Yıldız sandığı

### 1.3.1 Ekonomi
- **Toplam yıldız** `T` = bölüm yıldızları (en çok 3 × 1000 = 3000) + günlük bulmaca yıldızları (aşama 2; günde en çok 3, ilk çözümde bir kez). `T` hiç azalmaz.
- **Kese** = `T − harcanan` (yalnız süs alımında harcanır, aşama 2). Sandık eşikleri `T`'ye bakar; süs almak sandığı geciktirmez.
- Ortalama oyuncu bölüm başına ≈ 2,2 yıldız alır (su her zaman, hız çoğunlukla, mineral bazen): bölüm 100'de ≈ 220, bölüm 500'de ≈ 1100, bölüm 1000'de ≈ 2200.
- Sandık **yıldız vermez** (değeri bozulmasın) ve yağmuru yalnız üst sınırın altındaysa verir (yağmur zaten bol). Sandığın ana ödülleri: albüm öğesi, 🌰 renkli tohum (kozmetik), 💧 çiy damlası (seri koruyucu, aşama 2).

### 1.3.2 Eşikler ve ödüller (38 sandık; ödül sütunu § 0.5 "Sandık" ile yeniden yazıldı: çiy damlası ve 🌰 ×2 yok, her sandık bir albüm parçası verir)
| Sandık | `T` eşiği | Ödül |
|---|---|---|
| 1 | 10 | 🌰 Altın tohum |
| 2 | 25 | 🌰 Kiraz tohumu + 🌧️ +1 (doluysa yok) |
| 3 | 50 | Dost: 🐞 Uğur böceği |
| 4 | 75 | 💧 Çiy damlası |
| 5 | 100 | Dost: 🐛 Tırtıl + 🌰 Kar tohumu |
| 6 | 150 | 🌰 Gökkuşağı tohumu |
| 7 | 200 | 💧 Çiy damlası |
| 8 | 250 | 🌰 ×2 (tür sabit döngüyle: Altın → Kiraz → Kar → Gökkuşağı → Gece → Ateş) |
| 9 | 300 | 🌰 + 🌧️ +2 (doluysa yok) |
| 10 | 350 | 💧 Çiy damlası |
| 11 | 400 | 🌰 ×2 |
| 12 | 450 | 🌰 Gece tohumu |
| 13 | 500 | 💧 + 🌰 Ateş tohumu |
| 14–38 | 600, 700 … 3000 (her 100) | üçlü döngü: [🌰 ×2] → [💧 + 🌧️ +1] → [🌰 özel tür (Gece/Ateş/Gökkuşağı sırayla)] |

- Ortalama oyuncu bölüm 1000'e kadar ≈ 30 sandık açar; üç yıldızcı 38'in hepsini.
- Çiy damlası en çok 2 tutulur; fazlası 🌰'ye dönüşür. 🌰 sınırı yok ama ağaç başına bir tohum kullanılır.
- **Renkli tohum**: bir sonraki kazanılan (normal ya da günlük mod) ağacın yaprak/çiçek tonunu değiştirir: Altın, Kiraz (pembe), Kar (beyaz-gümüş), Gökkuşağı (çiçekler sırayla renk), Gece (mor-mavi parıltı), Ateş (turuncu-kırmızı). Ağaç `kok-kayit-v1.orman`'a bugünkü gibi eklenir; tohum bilgisi yeni kayıtta `agacEk[ormanSirasi] = { tohum: "altin" }`. Çizimde `agacCiz` bir renk geçersiz kılma parametresi alır. Kullanılacak tohum sırası: en eski önce; Ayarlar'da "Renkli tohumları sakla" anahtarı yok (sade).

### 1.3.3 Sandık görünümü ve açılış
- Görünüm: köklerle sarılmış küçük tahta sandık, kapağında yaprak. Hazırken hafifçe sallanır, kenarında ışık.
- Yerleri: Ana'daki sandık şeridi, Harita'nın üst şeridi, kazanma alt sayfasında "🎁 Hazır" çipi.
- Açılış (1,5 sn): kapak açılır, ödül simgesi yukarı süzülür, kısa arpej. Azaltılmış harekette yalnız soluklaşarak ödül kartı. Birden çok sandık birikmişse "Hepsini aç (3)" tek düğmesi sırayla gösterir.
- Sandık yalnız oyuncu dokununca açılır (ödüller kaçmaz, birikir).

## 1.4 Albüm

### 1.4.1 Genel (çekirdeğin rastgele hediyeleriyle birlikte işleyişi § 0.5 "Albüm")
- 7 set, 53 öğe. Kazanılmamış öğe **gölge** (aynı çizimin tek renk koyu silüeti, %35 opaklık) ve altında "?" yerine nasıl kazanılacağının kısa ipucu ("Bölge 6'yı bitir").
- Öğeye dokununca ayrıntı sayfası: büyük çizim (160 px), ad, nasıl kazanıldı, bir cümlelik **bilgi** (eğitim katmanıyla bağ).
- Çizimler canvas işlevleriyle küçük bir ekran dışı tuvale bir kez çizilir ve önbelleğe alınır (76 px kare ve 160 px ayrıntı, `devicePixelRatio` ile). Görüntü dosyası yok (çevrim dışı, hafif).
- Set tamamlanınca: kutlama toast'ı + set ödülü + (ilk setse) "Koleksiyoncu" rozeti.

### 1.4.2 Setler, öğeler, kazanım ve çizim
**Set A — Mevsim Ağaçları (8)** · mevcut koleksiyon (Ormanım) buraya bağlanır.
| Öğe | Nasıl kazanılır | Çizim |
|---|---|---|
| İlkbahar ağacı | mevsimi ilkbahar olan bir bölümü bitir (`((no-1)%4)==0`) | o ilk ağacın kaydı: `agacYapisi(oz)` → `agacCiz(c, x, y, yapi, 99, olc)` |
| Yaz ağacı | mevsim 1 | aynı |
| Sonbahar ağacı | mevsim 2 | aynı |
| Kış ağacı | mevsim 3 | aynı |
| Nadir ilkbahar … Nadir kış (4) | o mevsimde bütün mineralleri toplayarak bitir (`yapi.nadir`) | aynı (mor çiçekli) |
Ödül: **Mevsim düğmesi** — Ormanım manzarasını dört mevsimden birine çevirme (gökyüzü, zemin, düşen yaprak/kar).

**Set B — Kök Biçimleri (8)** · kazanınca `kokOzellikleri()` ile denetlenir.
| Öğe | Koşul | Bilgi cümlesi |
|---|---|---|
| Kazık kök | `derinlik ≥ 0,85` ve `dalSayi ≤ 2` | Havuç ve meşe gibi tek, kalın, derine inen kök. |
| Saçak kök | `dalSayi ≥ 5` | Çim ve buğday gibi çok sayıda ince kök. |
| Yayılan kök | `yayilim ≥ 0,75` | Kökler bazen ağacın tacından daha genişe yayılır. |
| Kıvrım kök | `kivrim ≥ 0,6` | Kök engellerin etrafından kıvrılarak dolaşır. |
| Tek hamle | dal hakkı 1 olan bölümü bitir | Bir çizgide bütün sular. |
| Çatal kök | dal hakkı 2 olan bölümü bitir | İki kol, iki yön. |
| Tutumlu kök | `tasarruf ≥ 0,35` | Kısa yol, az enerji. |
| Dedektif kök | saklı su bölümünü en çok 6 bölge açarak bitir (`bolum.nem.acik` sayısı) | İpuçlarını kullanıp az kazdın. |
Çizim: o öğeyi ilk kazandıran kökün kaydı (`oz.kok`, `kokKaydi()` biçimi) küçük bir kesitte çizilir — `paylasimKarti()` içindeki kök çizimi `kokMiniCiz(c, kok, x, y, olc)` adlı ayrı işleve çıkarılır. Geriye dönük: eski ağaçların `oz` alanlarından hesaplanır (`oz.kok` yoksa çizim yerine örnek bir kök).
Ödül: **Kök büyüteci** — Ormanım'da bir ağaca dokununca kamera toprağın altına iner ve o ağacın kökünü gösterir.

**Set C — Mineraller (6)** · toplam toplanan mineral (◆) sayısıyla.
| Öğe | Eşik (toplam ◆) | Renk (yalnız albüm) | Bilgi cümlesi |
|---|---|---|---|
| Potasyum | 3 | mor #b48cff | Meyveleri tatlandırır, bitkiyi kuraklığa dayanıklı yapar. |
| Fosfor | 15 | turuncu #ffb35c | Kökleri ve çiçekleri güçlendirir. |
| Azot | 40 | yeşil #7fd36b | Yaprakları yeşil ve büyük yapar. |
| Kalsiyum | 80 | beyaz #f2efe6 | Hücre duvarlarını sağlamlaştırır (bizde kemikleri). |
| Magnezyum | 150 | camgöbeği #5fd6d0 | Yaprağın yeşil rengi için gerekir. |
| Demir | 250 | pas kırmızısı #d0704a | Yaprağın sararmamasına yardım eder. |
Çizim: bugünkü `mineralCiz(c, m)` elmas şekli; renk parametresi eklenmiş `mineralCiz(c, m, renk)` (oyundaki mineral bugünkü camgöbeği kalır). Geriye dönük sayım: `Σ orman[i].oz.mineral` (yalnız okunur) + bundan sonra yeni kayıttaki sayaç.
Ödül: **Kristal çiçekler** — nadir ağaçların çiçekleri Ormanım'da yavaşça parıldar.

**Set D — Toprak Dostları (8)**
| Öğe | Nasıl | Çizim |
|---|---|---|
| Solucan | ilk kez bir solucana kökle dokun | `solucanCiz(c, g)` (aşama 4'te yüzlü hâli) |
| Mantar | ilk kez gübre topla ("çürüyeni besine çeviren dost") | yeni `mantarCiz(c, x, y, olc)` (şapka + beyaz iplikler) |
| Karınca | Bölge 1 sonu | yeni `karincaCiz(c, x, y, olc, faz)` (3 boğum, 6 bacak çizgisi) |
| Uğur böceği | Sandık 3 (50★) | yeni `ugurBocegiCiz(...)` (kırmızı yarım daire, siyah benekler, beneklerin şekli renk körü için yeter) |
| Salyangoz | Bölge 3 sonu | yeni `salyangozCiz(...)` (sarmal kabuk, iki boynuz) |
| Tırtıl | Sandık 5 (100★) | yeni `tirtilCiz(...)` (5 yeşil daire, dalga hareketi) |
| Köstebek | Bölge 5 sonu | yeni `kostebekCiz(...)` (gri kadife gövde, pembe burun, kürek eller) |
| Ağustos böceği yavrusu | Bölge 7 sonu ("yıllarca toprak altında yaşar") | yeni `agustosYavrusuCiz(...)` |
Ödül: **Canlı toprak** — oyun sırasında arka plan toprağında kazanılmış dostlar arada bir küçük ve soluk hâlde geçer (oyun nesnesi değildir, dokunulmaz; azaltılmış harekette kapalı).

**Set E — Orman Konukları (8)** · bölge sonlarında gelir, Ormanım'da yaşar.
| Öğe | Nasıl | Ormanım'da davranış | Çizim |
|---|---|---|---|
| Serçe | Bölge 2 | dallara konar, zıplar | `serceCiz(c, x, y, olc, faz)` (diğerleri aynı imzayla) |
| Kelebek | Bölge 4 | çiçekler arasında uçar | `kelebekCiz` |
| Sincap | Bölge 6 | gövdeye tırmanır, kuyruk sallar | `sincapCiz` |
| Arı | Bölge 8 | çiçeklerin etrafında vızıldar | `ariCiz` |
| Kirpi | Bölge 10 | zeminde yavaş yürür, koklar | `kirpiCiz` |
| Tavşan | Bölge 12 | kulak oynatır, sıçrar | `tavsanCiz` |
| Baykuş | Bölge 14 | dalda göz kırpar (gece süsüyle uyanık) | `baykusCiz` |
| Geyik | Bölge 16 | ağaçlar arasında otlar | `geyikCiz` |
Ödül: **Orman sesleri** — Ormanım açıkken hafif kuş/yaprak sesi (ses ayarına bağlı) ve konuklar ağaçlar arasında dolaşır (yalnız tamamlanınca dolaşırlar; önce yerlerinde dururlar).

**Set F — Bölge Hatıraları (10, beş kademe)**
Havuç, Papatya, Meşe palamudu, Sarkıt kristali, Dere çakılı, Kaktüs çiçeği, Buğday başağı, Çam kozalağı, Orkide, Kutup gelinciği — her biri yeni küçük bir çizim işlevi (`hatiraCiz(c, tema, x, y, olc, kademe)` tek işlev içinde tema dallanır), kademe çerçevesi ortak (`kademeCerceveCiz`).
Ödül (10'unun hepsi en az tahta): **Kâşif şapkası** (Filiz için mağazada olmayan süs).

**Set G — Orman Manzaraları (5)**
Gölet (Bölge 10), Şelale (20), Gökkuşağı (30), Kuzey ışıkları (40), Kadim Ağaç (50). Ormanım'ın kalıcı parçası olurlar (`ormanCiz` içinde, ağaçların arkasında). Çizim: `manzaraCiz(c, ad, vw, vh, o)`.
Ödül: **Altın paylaşım çerçevesi** ve unvan "Kadim Orman" (paylaşım kartında).

### 1.4.3 Albüm sayıları (denetim için)
A 8 + B 8 + C 6 + D 8 + E 8 + F 10 + G 5 = **53**. Bölüm 140 civarında D, bölüm 320 civarında E tamamlanabilir; A ilk 4 bölümde dolmaya başlar (ilk set ödülü erken gelir, çocuk sistemi hemen öğrenir).

## 1.5 Rozetler (24; çekirdek eşlemesi ve rozet 10'un yeni koşulu § 0.5)
Rozetler çekirdeğin rozet defterine kaydedilir; kazanınca toast ve Albüm › Rozetler'de görünür. Kazanılmamış rozet gölge + koşulu açık yazılı.

| # | Tür | Rozet | Koşul |
|---|---|---|---|
| 1 | İlerleme | İlk Filiz 🌱 | Bölüm 1'i bitir |
| 2 | İlerleme | Fidan 🌿 | 50 bölüm bitir |
| 3 | İlerleme | Genç Ağaç 🌳 | Bölüm 200'ü bitir (Filiz devresi) |
| 4 | İlerleme | Ulu Ağaç 🌲 | Bölüm 500'ü bitir |
| 5 | İlerleme | Kadim Orman 🏞️ | Bölüm 1000'i bitir |
| 6 | Ustalık | Üç Yıldız ⭐ | 10 bölümü 3 yıldızla bitir |
| 7 | Ustalık | Mineral Avcısı 💎 | 25 bölümde bütün mineralleri topla |
| 8 | Ustalık | Tutumlu Kök 🪵 | Bir bölümü bütçenin yarısından azını kullanarak bitir (`tasarruf ≥ 0,5`) |
| 9 | Ustalık | Çok Zor Fatihi ⚡⚡ | 5 "çok zor" bölüm bitir |
| 10 | İpucusuz | Kendi Yolum 🧭 | 25 bölümü ipucusuz bitir (çekirdeğin `ipucusuz` sayacı) |
| 11 | İpucusuz | Usta Dedektif 🔍 | "?" rakamlı bir saklı su bölümünü ipucusuz bitir |
| 12 | Seri | Üç Gün 🔥 | 3 günlük seri |
| 13 | Seri | Bir Hafta 🔥 | 7 günlük seri |
| 14 | Seri | Bir Ay 🔥 | 30 günlük seri |
| 15 | Günlük | Günaydın ☀️ | İlk günün bulmacasını çöz |
| 16 | Günlük | Cumartesi Kahramanı 🦸 | Bir Cumartesi bulmacasını çöz |
| 17 | Günlük | Tam Hafta 📅 | Aynı haftanın Pazartesi–Cumartesi bulmacalarının hepsini çöz |
| 18 | Beceri/eğitim | Meraklı 📖 | 5 bilgi kartı oku |
| 19 | Beceri/eğitim | Bilge Solucan 🪱 | Bütün bilgi kartlarının sorusunu doğru cevapla (deneme sayısı fark etmez) |
| 20 | Beceri/eğitim | Planlamacı 🗺️ | Planlama becerisinde 100 puan |
| 21 | Keşif | Koleksiyoncu 📒 | İlk albüm setini tamamla |
| 22 | Keşif | İsim Babası ✏️ | Bir ağacına ve ormanına ad ver |
| 23 | Keşif | Kök Büyüteci 🔎 | Ormanda bir ağacın kökünü incele (set B ödülü açıkken) |
| 24 | Keşif | Misafir Bahçıvan 👫 | Arkadaşının gönderdiği bağlantıyla bir bölüm oyna |

Aşama sırası: 1–9, 21–23 aşama 1'de; 12–17 ve 24 aşama 2'de; 10, 11, 18–20 aşama 3'te (ipucu ve kartlar o aşamada gelir). Rozet defterine 24'ünün hepsi aşama 1'de yazılabilir, henüz gelmemiş olanlar "yakında" değil, yalnız gölge koşuluyla görünür.

## 1.6 Aşama 1 kayıt ve geriye dönük hesap
- Okunur, yazılmaz: `kok-kayit-v1`.
- Toplam bölüm yıldızı: her bölüm `n < seviye` için `max(kayit.yildiz[n] || 0, en yüksek orman[i].oz.yildiz (no == n), 1)` — yıldız sistemi gelmeden önce bitirilmiş bölümler en az 1 yıldız (su) sayılır.
- Albüm: A ve B `orman[].oz`'den; C `Σ oz.mineral`; D/E/F/G bölge sonu ödülleri `seviye`'den hesaplanır (bitmiş her bölge için ödül "kazanılmış" yazılır, sahne oynatılmaz; Ana'da bir kez "Eski yolculuğundan 4 hatıra albümüne eklendi" toast'ı).
- Rozetler: 1–9, 21, 22 (ağaç adı `orman[].ad`, orman adı `ormanAd`) geriye dönük verilir.
- Yeni kayda yazılanlar: `bolgeOdul`, `sandik` (açılan eşikler), `albüm` (kazanılanlar + kazanma tarihi + çizim kaynağı ağacın sırası), `rozet`, `mineralSayac`, `agacEk`, `bekleyenTohum`, `istatistik`.
- **Çekirdekle (§ 0.5):** bunların ilk dördünü çekirdek kendi alanlarında tutar. `mineralSayac`, `mineralTum` gibi sayaçlar `olay(ad, { miktar })` ile yazılır. `agacEk`, `bekleyenTohum` ve `istatistik` Ek A 10'u bekler ve o gelene kadar yazılmaz.
- Geriye dönük işlem kayıt yüklendikten sonra, Ana ilk çizildiğinde bir kez yapılır:
  - A, B, C ve bitmiş bölgelerin hatıra, dost ve konuk parçaları için `albumVer(id)` çağrılır (parça zaten varsa bir şey olmaz);
  - `isim` sayacı yazılır;
  - çekirdeğin bildirimleri sırayla çıkar. Toplu özet Ek A 9 kabul edilirse gelir.
- Çekirdek `bolum`, `ucYildiz` ve `bolge` sayaçlarını zaten `ilerleme()`'den geriye dönük sayar. Eski bölgelerin yağmur ödülü geriye dönük verilmez.

---

# AŞAMA 2 — Günlük, seri, paylaşım, bağlantı, süsler, mevsim

## 2.1 Günün bulmacası

### 2.1.1 Nasıl üretilir: zorluk kalıbı bölüm numarasından, yerleşim günlük tohumdan
- **Kalıp** (zorluk parametreleri + mekanikler) haftanın gününe göre seçilen bir **bölüm numarasından** gelir: `bolumTuru(kalip)`. Böylece bütçe/süre/taş/kil ayarları, doğrulanmış üretici ve çözüm rotası olduğu gibi kullanılır.
- **Yerleşim** çekirdeğin günlük tohumundan gelir (herkes aynı gün aynı tohum). Bunun için `bolumUret(no)`'ya isteğe bağlı bir tohum eklenir: `bolumUret(no, tohum)` → `rastgele((tohum ?? no * 7919 + 17) + deneme * 104729)`. Tohum verilmezse bugünkü bölümler bayt bayt aynı kalır (paylaşılan `?bolum=` bağlantıları ve oyuncunun haritası değişmez).
- Kalıp seçimi (günlük tohumla, adayların arasından): aday = bandın içindeki, mekanik süzgecine uyan ve tanıtım (`tur.zorluk === "yeni"`) olmayan numaralar.

| Gün | Ad | Kalıp bandı (bölüm no) | Mekanik süzgeci | Yaklaşık z |
|---|---|---|---|---|
| Pazartesi | Kolay 🌱 | 25–60 | klasik (mekaniksiz) | 0,15–0,23 |
| Salı | Kolay+ 🌱🌱 | 70–110 | sıralı içeren | 0,26–0,32 |
| Çarşamba | Orta 🌱🌱🌱 | 110–160 | tek çizgi ya da iki dal | 0,32–0,40 |
| Perşembe | Orta+ 🌿 | 160–220 | saklı su içeren | 0,40–0,47 |
| Cuma | Zor 🌿🌿 | 220–300 | iki mekanikli | 0,47–0,56 |
| Cumartesi | En zor 🌳 | 360–460 | saklı su ya da sıralı + dal, "?" rakamlı tercih | 0,60–0,68 |
| Pazar | Aile bulmacası 🏡 | 120–180 | herhangi; süre ×1,5 | 0,33–0,42 |

- Günlük ağacın mevsimi bölüm numarasından değil **takvimden** gelir (bugün kış). `kokOzellikleri()` günlük modda `mevsim` alanını takvim mevsimiyle doldurur.
- Bulmaca girişte boşta (`requestIdleCallback`) bir kez üretilir ve o gün için yeni kayda (`gunluk[tarih].kalip`, `tohum`) yazılır; zor kalıpta üretim yüz milisaniyeleri bulsa da oyuncu beklemez.
- Oyuncu o mekaniği henüz görmediyse (`kayit.ogretici`'de yok) öğretici balon bugünkü gibi bir kez çıkar.
- Sürüm notu: günlük bulmaca üretici koduna bağlıdır; üretici değişirse aynı gün iki sürümde farklı bulmaca çıkar. Paylaşım metnindeki numara "#N" yanında üretici sürümü tutulmaz (çocuk için gereksiz); üretici değişiklikleri günlük tohumu bozmayacak şekilde yapılmalı (§ Çekirdek önerileri).

### 2.1.2 Oynanış kuralları
- Günlük mod `seviye`'yi değiştirmez; ağaç ormana eklenir (üzerinde küçük 📅 işareti, yeni kayıtta `agacEk[i].gunluk = tarih`).
- İlk çözümde yıldızlar `T`'ye eklenir (en çok 3, günde bir kez). Tekrar oynanabilir; sonuç ve yıldız değişmez.
- Kuruma (süre bitti) sonrası tekrar deneme serbest; paylaşımda deneme sayısı görünür.
- İpucu kullanılabilir; sonuç "💡" ile işaretlenir.

### 2.1.3 Sonuç ekranı ve paylaşım metni (hedef biçim; çekirdeğin ortak biçimi ve geçiş kuralı § 0.5 "Günlük ve paylaşım", Kök satırı Ek A 11)
Sonuç ekranı kazanma alt sayfasının günlük hâlidir: başlık "Günün bulmacası çözüldü!", yıldızlar, seri alevi, birincil **"📤 Sonucu paylaş"**, ikincil "Ana ekran".

Paylaşım metni biçimi (her satır bir `t()` şablonu; bağlantı yok):
```
Kök 🌱 Günün Bulmacası #{no} · {gun}
{yildizlar}
{sular}  {mineraller}
🌿 {dal} dal · 🪵 %{artan} artan kök · ⏱ {kalan} sn
{seri} · {yardim}
```
- `{yildizlar}`: ⭐ (kazanılan) ve ☆ (kazanılmayan) — şekil farkı, renk tek başına bilgi taşımaz.
- `{sular}`: her su cebi için 💧 (sıralıysa sıra numarasıyla değil, sayıyla yeter); `{mineraller}`: toplanan 💎, kalan ▫️.
- `{seri}`: "🔥 {n} gün"; `{yardim}`: "🧠 ipucusuz" ya da "💡 {n} ipucu"; deneme > 1 ise sona " · 🔁 {n}. deneme".
- `{no}`: çekirdeğin gün numarası; `{gun}`: hafta günü adı (dile göre).

Örnek (Çarşamba, 2 dal, bir mineral kaçmış):
```
Kök 🌱 Günün Bulmacası #9 · Çarşamba
⭐⭐☆
💧💧💧💧  💎💎▫️
🌿 2 dal · 🪵 %18 artan kök · ⏱ 14 sn
🔥 5 gün · 🧠 ipucusuz
```
- Paylaşım: `navigator.share({ text })`; yoksa panoya kopyala + toast "Kopyalandı · istediğin yere yapıştır". **wa.me açılmaz** (bugünkü yedek kaldırılır, § 2.3).

### 2.1.4 Ana ekrandaki kart
- Çözülmediyse: "📅 Çarşamba · Orta 🌱🌱🌱 · [Oyna ›]"; çözüldüyse: "✓ Bugün çözüldü · ⭐⭐☆ · [Paylaş]" ve "Yarın: Perşembe · Orta+".
- Saat yerel; gece yarısı geçince kart kendiliğinden yenilenir (sayfa açıksa dakikada bir denetim).

## 2.2 Seri kuralları (hafta sonu esnekliği ve çiy damlası Ek A 2 önerisidir; o gelene kadar çekirdeğin kuralı geçerli, § 0.5)
- Seri = günün bulmacasının **çözüldüğü** ardışık günler (yerel tarih). Deneme sayısı ve ipucu seriyi etkilemez.
- Bir gün çözülmezse seri sıfırlanır; **en uzun seri** saklanır ve öğretmen ekranında görünür.
- **Hafta sonu esnek** (varsayılan açık; öğretmen/veli ekranından kapatılabilir): Cumartesi ve Pazar çözülmezse seri bozulmaz ama artmaz. Okulda oynayan çocuk cezalandırılmaz.
- **Çiy damlası** (sandık ve bölge ödülü, en çok 2): hafta içi kaçırılan bir günü otomatik korur; kullanılınca Ana'da "💧 Çiy damlası serini korudu" toast'ı.
- Geçmiş günlerin bulmacası seri için oynanamaz (arşiv yok; sade).
- Seri dönüm noktaları (3, 7, 14, 30, 100): toast + rozet (3/7/30) + Kıvrım tek cümle.

## 2.3 Paylaşım (ağaç kartı)
- Mevcut ağaç kartı (`paylasimKarti()`, 1080×1350) korunur ve güzelleştirilir: takılı süsler (altın kök, kâşif şapkası…), renkli tohum tonu, "Kadim Orman" altın çerçevesi; kış mevsiminde kartın üst köşesine kar tanesi süsü.
- **Dış bağlantı kaldırılır:** `agaciPaylas()` içindeki `window.open("https://wa.me/?text=…")` yedeği okul kuralına (dış bağlantı yok) aykırıdır. Yerine: resmi indir + metni panoya kopyala + toast "Resim indirildi · metin kopyalandı".
- Paylaşım metni (`paylasMetin`) bağlantı içermez.

## 2.4 Arkadaşa bölüm gönderme (`?bolum=342`)
- Kazanma alt sayfasındaki "👫 Gönder": metin "Kök'te 342. bölümü çözebilir misin? 🌱" + oyunun kendi adresi `location.origin + location.pathname + "?bolum=342"` (oyunun kendi adresi dış bağlantı sayılmaz). Paylaşım: `navigator.share` ya da panoya kopyalama.
- Açılış: `?bolum=` 1–99999 arası tamsayı değilse yok sayılır, toast "Bu bölüm bulunamadı". Geçerliyse Ana yerine doğrudan **misafir bölüm kartı**: "Arkadaşın sana Bölüm 342'yi gönderdi 👫" + birincil "▶ Oyna" + ikincil "Şimdi değil".
- Kurallar:
  - `342 < kayit.seviye` (zaten açık): bölüm **tekrar** modunda oynanır, yıldızlar en yükseği tutar.
  - `342 ≥ kayit.seviye` (henüz açılmamış): **misafir** mod — yıldız kaydı yok, `seviye` değişmez, ağaç ormana eklenmez, bölge ödülü yok. Sonda: "Harika! Bu bölüme haritada ulaşınca yıldızların sayılacak." Birincil "Kendi yoluma dön".
  - Misafir bölüm bittikten sonra adres çubuğundaki sorgu `history.replaceState` ile temizlenir (yenileyince tekrar açılmasın).
- Çevrim dışı: `sw.js` gezinme isteklerinde `caches.match(e.request, { ignoreSearch: true })` kullanmalı; bugün `index.html?bolum=342` önbellekte bulunmaz, çevrim dışında açılmaz. Önbellek adı (`ONBELLEK`) artırılır ve `cekicilik.js`, `cekicilik.css`, yeni dil dosyası `DOSYALAR` listesine eklenir.
- Rozet 24 (Misafir Bahçıvan) ilk misafir/tekrar bağlantı oyununda.

## 2.5 Süsler (10 + 6 tohum + 2 özel; yuvalar çekirdeğe göre § 0.5 "Süsler")
- Yıldız kesesinden alınır (harcanır), para yok. Albüm › Süsler sekmesinde vitrin: her süs 96 px önizleme kartı (canlı mini çizim), maliyet, "Al" (kese yetiyorsa) / "Tak" / "Çıkar".
- Yuvalar: **Tohum** (Filiz'in başı), **Kök** (renk), **Kök ucu**, **Su**, **Gökyüzü**, **Orman** (birden çok takılabilir). Bir yuvada bir süs takılı olur (Orman hariç).

| # | Süs | Maliyet | Nerede görünür | Nasıl çizilir |
|---|---|---|---|---|
| 1 | Yaprak şapka | 15★ | Filiz'in başında (oyun, Ana, harita düğümü) | `tohumCiz` içinde filizin yanına iki yapraklı küçük şapka |
| 2 | Çit ve patika | 30★ | Ormanım zemini | `ormanCiz` içinde ağaç sırasının önünde tahta çit + taş patika |
| 3 | Çiçek tacı | 50★ | Filiz | `tohumCiz` içinde 5 küçük çiçek (5 yapraklı, `agacCiz` çiçek çizimiyle aynı) |
| 4 | Altın kök | 80★ | Oyundaki kök + paylaşım kartı kökü | `kokCiz` dolgusu `#ead2a2` yerine altın degrade (#ffd76a → #c99a2e), gölge aynı |
| 5 | Kuş evi | 100★ | Ormanım (ilk ağaca asılı) | `ormanCiz` içinde küçük tahta ev; Serçe konuksa girip çıkar |
| 6 | Ateş böceği ucu | 130★ | Kök çizilirken uç | `kokCiz` sonundaki uç parıltısı sarı-yeşil yanıp sönen ışık + 3 küçük ateş böceği |
| 7 | Kristal su cepleri | 160★ | Su cepleri | `suCizTemel` degradesi buz mavisi, içte yavaş dönen kristal yıldız; dolunca parlar |
| 8 | Gün batımı gökyüzü | 200★ | Oyun gökyüzü | `gokCiz` gündüz renkleri yerine turuncu-pembe; bulutlar pembe |
| 9 | Gece ormanı | 250★ | Ormanım | `ormanCiz` gökyüzü lacivert, yıldızlar, ay, ateş böcekleri; baykuş uyanır |
| 10 | Gökkuşağı kök | 300★ | Oyundaki kök + kart | `kokCiz` rengi tohumdan uzaklığa (`p.d`) göre ton değiştirir; koyu dış çizgi kalır |

- Toplam 1315★: ilk süs ≈ bölüm 7'de, hepsi ortalama oyuncuda ≈ bölüm 600'de (uzun hedef). Mağazada olmayan özel süsler: Kâşif şapkası (set F), Kış atkısı (mevsimlik, ücretsiz, § 2.6).
- Yüksek karşıtlık modunda kök ve su süsleri yine takılı görünür ama koyu dış çizgi zorunludur; gökyüzü süsü oyun alanı karşıtlığını etkilemez.

## 2.6 Mevsim
Takvimden otomatik (çekirdek). Kuzey yarımküre varsayılan; çekirdek "güney yarımküre" ayarı verirse ters çevrilir (pt-BR, id gibi kullanıcılar için öneri § Çekirdek önerileri). Ayarlar'da "Mevsim süsleri" açık/kapalı.

### 2.6.1 Kış (1 Aralık – 28/29 Şubat) — şu an etkin
- **Gökyüzü** (`gokCiz`): soluk mavi-gri degrade (#b8cfe0 → #e8eff4), bulutlar daha beyaz ve yavaş.
- **Kar yağışı**: ekran üstünde 40–60 kar tanesi (dünya koordinatında değil, ekran katmanında; yalnız gökyüzü bölgesinde, toprağa girmez). Azaltılmış harekette 20 durağan kar tanesi.
- **Yüzey** (`cimCiz`): çim yaprakları kısalır, üstte 6 birimlik beyaz kar örtüsü (dalgalı kenar), yer yer çim ucu görünür.
- **Toprak**: üst 24 birim "don bandı" — çok hafif mavi-beyaz buz kristali benekleri (oyun nesnesi değil, kural değişmez). Bilgi kartı 13 ("Kışın toprağın altı") ile bağ: derinde toprak donmaz, kökler ve solucanlar orada kışı geçirir.
- **Filiz**: kırmızı-beyaz örgü atkı (ücretsiz mevsim süsü "Kış atkısı", şapka yuvasını kapatmaz). Soğukta ilk dokunuştan önce hafifçe titrer.
- **Kıvrım**: aynı atkı + kulaklık şeklinde iki küçük kar topu.
- **Ormanım** (`ormanCiz`): gün batımı yerine kış öğleden sonrası (#cfd9e6 → #f3f1ea), zemin kar beyazı (#e9eef2 → #c9d3db), ağaçların tepesinde kar kümeleri (yaprakların üst yarısına beyaz yay), kar yağışı.
- **Ana ekran**: logo harflerinin üstünde ince kar şeridi.

### 2.6.2 Yılbaşı (15 Aralık – 7 Ocak, çekirdeğin `ck-yilbasi` sınıfı), kışın üstüne
- Ormanım'daki ağaçlarda **ışık dizileri**: her ağacın taç kenarında 6–10 küçük renkli ışık (sarı, kırmızı, yeşil, mavi; renk değil yanıp sönme sırası süslüdür), yavaşça sırayla yanar. Azaltılmış harekette sabit yanar.
- Ana ekranda Filiz'in yanında küçük bir **fener** ve logo üstünde ışık dizisi.
- 31 Aralık 23:00 – 1 Ocak 23:59: Ormanım gökyüzünde sessiz **havai fişek** (yumuşak ışık halkaları; ses yok ya da çok hafif). Azaltılmış harekette kapalı.
- Kıvrım 1 Ocak'ta bir kez: "Mutlu yıllar! Yeni yılda ormanın daha da büyüsün 🌱".
- Kültürden bağımsız "yeni yıl" dili (Noel değil); 16 dilde aynı.
- Yılbaşı albüme öğe eklemez (yıllık tekrarlayan kozmetik, kaçıran çocuk üzülmesin).

### 2.6.3 Diğer mevsimler (kısa)
- **İlkbahar** (Mart–Mayıs): çimde papatya ve gelincik, gökyüzünde zaman zaman ince yağmur çizgileri (oyun dışı, durağan), Ormanım'da açan tomurcuklar ve kelebek; Filiz'in filizinde ek bir yaprak.
- **Yaz** (Haziran–Ağustos): parlak gökyüzü, güneş halesi, uzun sarımsı çim; Ormanım'da ağustos böceği sesi (ses ayarına bağlı); Filiz'e güneş şapkası (ücretsiz mevsim süsü).
- **Sonbahar** (Eylül–Kasım): yüzeyde dökülmüş yapraklar ve küçük mantarlar, Ormanım'da sallanarak düşen yapraklar (`agacCiz`'deki kuru yaprak düşüşü yeniden kullanılır), kestane.

---

# AŞAMA 3 — Eğitim ve erişilebilirlik

## 3.1 Bilgi kartları (14; zamanlama çekirdeğe göre § 0.5 "Bilgi kartı zamanlaması")
- Sunucu: Kıvrım (§ 4.2). Çekirdeğin bilgi kartı ekranı kullanılır; Kök kartın başlığına Kıvrım'ın 96×96 canvas çizimini (`maskotCiz`) ve kartın konusuna ait küçük bir canvas resmini (mevcut çizim işlevlerinden) verir.
- Kart yapısı: **başlık** · 2–3 kısa cümle · **Gerçek hayatta:** tek cümle · **mini soru** (3 şık, her şıkta simge + kısa metin) · cevap sonrası tek cümle geri bildirim.
- Zamanlama: kart oyunu **asla bölmez**. Tetik gerçekleşince kart "hazır" olur; kazanma alt sayfasında "📖 Yeni kart" çipi (ikincil) görünür. Tek istisna kart 1: ilk kazanmadan sonra bir kez kendiliğinden açılır (sistemi tanıtmak için).
- Yanlış cevap cezasızdır: "Az kaldı! Doğrusu: …" ve kart kapanır; Albüm › Kartlar'dan istediği kadar tekrar.
- Okundu ve ilk denemede doğru bilgisi yeni kayda yazılır (öğretmen ekranı, rozet 18–19).

| # | Tetik | Başlık | Metin | Gerçek hayatta | Mini soru | Doğru cevap |
|---|---|---|---|---|---|---|
| 1 | İlk kazanma (bölüm 1) | Kökler suyu nasıl bulur? | Kökler topraktaki nemi hisseder ve ıslak yere doğru uzar. Bitki suyunu köklerinden içer. | Saksıdaki çiçeği hep aynı köşeden sularsan kökleri o tarafa toplanır. | Bitki suyu en çok nereden alır? A) Yapraklarından B) Köklerinden C) Çiçeklerinden | B |
| 2 | İlk "Kök yukarı büyüyemez" uyarısı ya da bölüm 2 | Kök neden aşağı uzar? | Kökler yerçekimini hisseder ve aşağı doğru büyür. Tohum ters dursa bile kök döner, yine aşağı iner. | Fasulyeyi ıslak pamukta çimlendir: kökü hep aşağı kıvrılır. | Tohumu baş aşağı ekersen kökü hangi yöne uzar? A) Yukarı B) Aşağı C) Hep yana | B |
| 3 | İlk taşa çarpma | Taşlar ve kökler | Kök taşı delemez, etrafından dolaşır. Ama yıllar içinde ağaç kökleri kaldırımları bile çatlatabilir! | Kaldırım çatlaklarından çıkan otlara bak. | Kök taşa gelince ne yapar? A) Durur ve kurur B) Etrafından dolaşır C) Taşı yer | B |
| 4 | İlk "kök bütçesi bitti" ya da bölüm 5 | Kök yapmak enerji ister | Bitki kök yapmak için yapraklarında ürettiği şekeri harcar. Kısa yol, enerji tasarrufu demektir. | Okula kestirme yoldan gitmek de zaman ve enerji kazandırır. | Suya iki yol var: biri 12 adım, biri 8 adım. Hangisi daha az kök harcar? A) 12 adımlık B) 8 adımlık C) İkisi aynı | B |
| 5 | İlk solucanlı bölüm (`ilkKez(no, "solucan")`) | Solucan: toprağın çiftçisi | Solucanlar toprağı kazarak tüneller açar. Tünellerden hava ve su girer, kökler kolay uzar. | Yağmurdan sonra solucanlar yüzeye çıkar, çünkü tünelleri suyla dolar. | Solucan toprağa ne yapar? A) Sertleştirir B) Gevşetir ve havalandırır C) Kurutur | B |
| 6 | İlk gübre | Gübre ve kompost | Çürüyen yapraklar ve meyve kabukları toprağa besin olur. Buna kompost denir. | Elma kabuğunu çöpe değil komposta atarsan toprağı beslersin. | Hangisi komposta konabilir? A) Plastik şişe B) Muz kabuğu C) Cam kavanoz | B |
| 7 | İlk kil | Kil toprağı | Kil çok küçük tanelerden oluşur ve sıkıca yapışır. Kök kilin içinden zor geçer, su da kilde yavaş akar. | Çömlek ve tuğla kilden yapılır. | Suyu daha uzun tutan hangisi? A) Kum B) Kil C) Çakıl | B |
| 8 | İlk kez bütün mineralleri toplama | Mineraller: bitkinin vitaminleri | Kökler suyla birlikte topraktaki mineralleri de alır. Azot yaprağı yeşertir, fosfor kökü güçlendirir. | Bizim de kalsiyuma (süt) ve demire (mercimek) ihtiyacımız var. | Kökler mineralleri nasıl alır? A) Suyla birlikte B) Havadan C) Güneşten | A |
| 9 | Bölüm 11'i (sıralı) kazanınca | Sırayla düşün | Bazen işleri bir sırayla yapmak gerekir: önce 1, sonra 2. Yolu baştan düşünmek kökü kısaltır. | Okul servisi evleri iyi bir sırayla dolaşırsa yol kısalır. | Sıradaki su 2 numara. 3 numaralı suya şimdi girebilir misin? A) Evet B) Hayır, önce 2 | B |
| 10 | Bölüm 21'i (tek çizgi) kazanınca | Kalemi kaldırmadan | Tek çizgiyle bütün sulara uğramak bir bulmacadır. Önce gözünle yolu çiz, sonra parmağınla. | Bir zarf şeklini kalemi kaldırmadan çizebilir misin? Dene! | Tek çizgi bölümünde parmağını kaldırırsan ne olur? A) Dal hakkın biter B) Süre durur C) Kök uzar | A |
| 11 | Bölüm 41'i (iki dal) kazanınca | İki yöne dallan | Kökler dallanarak toprağın farklı yerlerine ulaşır. Çatal noktasını iyi seçersen iki dal da kısa olur. | Nehirlerin kolları ve akciğerdeki hava yolları da böyle dallanır. | Çatal noktası nerede olmalı? A) İki suya da yakın B) En üstte C) En altta | A |
| 12 | Bölüm 61'i (saklı su) kazanınca | Saklı su dedektifi | Rakamlar ipucudur. Sütunun üstünde 0 varsa orada su yok. 0 olanları ele, kalan yerde ara! | Dedektifler de ipuçlarını birleştirip olasılıkları eler. | (mini ızgara resmi: sütunlar 0-1-0, satırlar 1-0) Saklı su nerede? A) Üst sıra, orta B) Alt sıra, orta C) Üst sıra, sol | A |
| 13 | Kış mevsiminde ilk açılış (mevsimlik) | Kışın toprağın altı | Kışın yüzey donar ama derinlerde toprak daha sıcaktır. Kökler ve solucanlar kışı derinde geçirir. | Kar örtüsü bir yorgan gibi toprağı sıcak tutar. | Kışın toprakta en sıcak yer neresi? A) Yüzey B) Derinler C) Karın üstü | B |
| 14 | Bölüm 3'ü kazanınca ya da Kök büyütecini ilk kullanınca | Ağaç, kökünün aynası | Bir ağacın kökleri çoğu zaman tacı kadar, hatta daha geniş yayılır. Bu oyunda da ağacın, kökünün aynasıdır. | Bir ağacın gölgesi kadar toprağın altında da kök vardır. | Ağacın kökleri ne kadar yayılabilir? A) Yalnız gövdenin altı kadar B) Tacı kadar ya da daha geniş C) Hiç yayılmaz | B |

Kart resimleri (mevcut işlevlerle): 1 `suCizTemel` + `kokCiz` parçası · 2 `tohumCiz` · 3 `tasCiz` · 4 iki kesikli yol + `kokMiniCiz` · 5 `solucanCiz` · 6 `gubreCiz` · 7 `kilCiz` · 8 `mineralCiz` (renkli) · 9 `siraRozetiCiz` + `kilitCiz` · 10 tek çizgi kök · 11 çatal kök · 12 `nemCiz` + `damlaRozet` mini ızgara (2×3) · 13 kar + don bandı kesiti · 14 `agacCiz` + ayna kök.

Geri bildirim metinleri (her kart için ayrı yazılır): doğru → "Evet! " + kısa pekiştirme (ör. "Kökler suyu toprağın içinden içer."); yanlış → "Az kaldı! Doğrusu: " + doğru şık.

## 3.2 Beceri eşlemesi
Beceriler (çekirdek): **Mantık · Planlama · Uzamsal düşünme · Örüntü · Sabır**. Kök puanları çekirdeğin `beceriPuani(olay, veri)` geri çağrısında hesaplar (§ 0.5; ayrı bir `beceri()` çağrısı yok); bölüm başına her beceriden en çok 5 puan (tekrar oynayarak şişirilmesin: tekrar modunda yarım puan, misafir modunda yok).

| Eylem (bölüm kazanınca denetlenir) | Beceri | Puan |
|---|---|---|
| Klasik bölümü bitirmek (taşlar arasında yol bulmak) | Uzamsal | +2 |
| Kil olan bölümde kökün kil içinden geçen kısmı < %10 | Uzamsal | +1 |
| Bütün mineralleri toplamak (rotaya sapma eklemek) | Planlama | +1 |
| Artan kök ≥ %30 (`tasarruf`) | Planlama | +1 |
| Sıralı bölümü bitirmek | Planlama · Örüntü | +2 · +1 |
| Tek çizgi / iki dal bölümünü bitirmek | Planlama | +3 |
| Saklı su bölümünü bitirmek (satır-sütun ilişkisi) | Mantık · Örüntü | +3 · +1 |
| Saklı suda her "?" rakamı | Mantık | +1 |
| Saklı suyu en çok 6 bölge açarak bulmak | Mantık | +1 |
| Zor/çok zor bölümde ilk dokunuştan önce en az 3 sn incelemek ("önce düşün") | Sabır | +1 |
| Kuruma ya da 2+ Baştan'dan sonra vazgeçmeden bitirmek | Sabır | +2 |
| İpucusuz bitirmek | o bölümün ana becerisi | +1 |
| Günün bulmacasını çözmek | o günün kalıbının ana becerisi | +1 |
| Bilgi kartı sorusunu ilk denemede doğru cevaplamak | kartın becerisi: 1–3 ve 14 Uzamsal · 4, 8, 10, 11 Planlama · 9 Örüntü · 5, 6, 7, 12, 13 Mantık | +1 |

Beceri adları her dilde çekirdekten gelir.

## 3.3 İpucu (ipucusuz oranı için gerekli)
Bugün oyunda ipucu düğmesi yok; öğretmen ekranındaki "ipucusuz oran" için eklenir.
- Yer: alt çubuğun üçüncü düğmesi **💡 İpucu** (Orman ☰ menüsüne taşındıktan sonra).
- Davranış: dokununca çözüm rotasının (`bolum.cozum`) henüz ulaşılmamış ilk suya giden çizgisi 3 sn boyunca parlak kesikli "kök izi" olarak görünür; Kıvrım kuyruk ucuyla izi gösterir. Oyuncunun kökü rotadan çok sapmışsa iz yine görünür ve Kıvrım "İstersen Baştan'la bu izi dene" der.
- "Önce düşün": bölümün ilk 10 saniyesinde düğme sönük (dokununca "Biraz düşün, sonra yardım edeyim 🪱"). Kuruma ya da 2 Baştan'dan sonra hemen etkin ve hafifçe parlar.
- Ceza yok (yıldız düşmez); bölüm "ipuçlu" sayılır: her kullanımda `olay("ipucu")` gönderilir ve `bolumBitti`'nin `ipucu` alanı bu sayıyı taşır. Çekirdek ipucusuz oranını bundan hesaplar. Bölüm başına `ipucu[no]` kaydı Ek A 10'u bekler., ipucusuz rozetleri ve +1 beceri bonusu o bölüm için verilmez.
- Örnek oynanışta ve misafir bölümde de çalışır.

## 3.4 Öğretmen / veli ekranı (çekirdeğin bugünkü içeriği ve Kök eklerinin durumu § 0.5; Kök bölümleri Ek A 15)
Çekirdeğin ekranı (kapı sorusuyla açılır). Kök'ün verdiği bölümler:
- **İlerleme:** şimdiki bölüm ve bölge adı, devre, toplam yıldız (`T`), bitirilen bölge sayısı, albüm (53'ün kaçı), rozetler (24'ün kaçı).
- **İpucusuz oran:** son 20 bölüm ve bütün zamanlar (ipucusuz biten / biten). Yanına "Kuruma oranı" (süre biten denemeler / bütün denemeler) ve "Bölüm başına ortalama deneme".
- **Mekanik bazında başarı:** klasik, sıralı, tek çizgi, iki dal, saklı su — her biri için biten bölüm sayısı, ortalama deneme, ipucusuz oranı. Öğretmen hangi düşünme türünde zorlandığını görür.
- **Oynama süresi** (çekirdek): bugün, bu hafta, günlük ortalama; son 7 günün çubuk grafiği.
- **Beceriler:** beş çubuk (0–100 ölçekli), en çok gelişen beceri vurgulu.
- **Bilgi kartları:** okunan / 14, ilk denemede doğru / 14; kart adlarıyla liste (öğretmen konuyu derste açabilsin).
- **Günlük:** şimdiki ve en uzun seri, son 7 günün ✓/– şeridi.
- **Ayarlar:** mola hatırlatıcı (Kapalı / 15 / 20 / 30 / 45 dk; varsayılan 20 dk), **süre ayarı** (Normal / Rahat = süre ×1,5 / Süresiz = süre gizli, üçüncü yıldız "artan kök ≥ %20" olur), hafta sonu esnek seri (açık/kapalı), ses ve titreşim, ilerlemeyi dışa aktar (yalnız ekranda özet; dosya/bağlantı yok).
- Mola hatırlatıcısı süre dolunca bölüm bittiğinde (bölüm ortasında değil) Kıvrım'la çıkar: "Biraz mola verelim mi? Gözlerini pencereden uzağa çevir 🌳" · birincil "Tamam" · ikincil "5 dk daha".

## 3.5 Erişilebilirlik
Ayarlar'da dört anahtar (çekirdek ayarları) + Kök'ün canvas karşılıkları. İşletim sistemi `prefers-reduced-motion` ve `prefers-contrast: more` varsayılanı belirler.

**Büyük yazı**
- DOM metinleri ×1,2 (çekirdek kök yazı boyutu). Üst çubukta bölüm adı kısalır, çipler iki satıra sarılabilir; alt çubuk düğmeleri simge + kısa metin.
- Canvas metinleri: `damlaRozet` rakamı 13 → 17 px (damla 11 → 14 yarıçap), `siraRozetiCiz` rakamı bugün de büyük (değişmez), Ormanım ağaç etiketleri `11 * o` → `max(15, 13 * o)` px, ağaç adı `12 * o` → `max(16, 14 * o)` px, `ormanBos` metni en az 18 px.

**Yüksek karşıtlık**
- Kök: krem dolgu (#fff1c9) + 2 px koyu dış çizgi (#1a0f07) — `kokCiz` gölge katmanı dış çizgiye döner.
- Taş: 2 px açık dış çizgi; su cebi: beyaz halka + ortada damla simgesi; mineral: koyu dış çizgi; kil: kırmızı tonun üstüne çapraz tarama deseni (bkz. renk körü).
- Toprak dokusu (`toprakDokusu` çakıl benekleri) %30'a iner; saklı su kapalı bölgeleri daha koyu, ızgara çizgileri düz ve belirgin.
- DOM panelleri tam opak (#140d07), metin #fff6e6, kenarlık 2 px.

**Renk körü dostu (renk tek başına bilgi taşımaz)**
- Kil: kırmızı-kahve renk + **çapraz tarama** (45°, 6 birim aralık) + kenarında kesikli çizgi. Bugün yalnız renk ve soluk benekler var (oyun-zor-375.png).
- Bütçe azaldı: kırmızıya dönmenin yanında çubukta **çizgili desen** ve başında ⚠ simgesi.
- Yıldızlar: dolu ★ / boş ☆ (dış çizgili) — bugün ikisi de ★, yalnız renk farkı (kazandi-375.png).
- Nem rakamları: 0 → içi boş damla, >0 → dolu damla + rakam, "?" → içi noktalı damla + "?" (bugün renkle ayrılıyor: gri / mavi / mor).
- Kök ucu engellendi: kırmızı parıltıya ek **✕** işareti; kilitli su: kilit simgesi (bugün var, korunur); sıradaki su: nabız halkası + rakam (var).
- Gübre (yeşil filiz), mineral (camgöbeği elmas), su (mavi daire), solucan (pembe dalga) şekilleri zaten farklı — korunur.
- Denetim: oyun görüntüleri döteranopi/protanopi/tritanopi süzgeciyle (CDP `Emulation.setEmulatedVisionDeficiency`) incelenir.

**Azaltılmış hareket**
- Kapatılanlar: ekran sarsıntısı (`titresim`), bulut kayması, `yagmurCiz` yağmur çizgileri (yerine 1 sn mavi ton), kar yağışı (durağan tanelere döner), konukların dolaşması, havai fişek, uç parıltısının yanıp sönmesi.
- Azaltılanlar: parçacıklar ×0,3, ağaç büyümesi 2,6 sn → 0,8 sn soluklaşarak, kamera geçişleri kesme + 200 ms soluklaşma, yıldız gelişi (`yildizGel`) dönmesiz soluklaşma, nabız halkaları sabit halka.
- CSS'te bütün `@keyframes` kullanımları `@media (prefers-reduced-motion: reduce)` ve ayar sınıfıyla kapatılır.

**Diğer**
- Bütün etkileşimli öğeler ≥ 44×44 px (bugün 9 öğe altında, § 4.8 madde 3).
- Ekran okuyucu: düğmelerde `aria-label`, şerit `aria-live` (var), kazanma sonucu bir cümle olarak duyurulur ("2 yıldız: su ve hız. Ağacın büyüdü."). Canvas oyunu ekran okuyucuyla oynanamaz; bu dürüstçe kabul edilir, menüler ve albüm tam erişilebilir olur.
- Klavye: bütün menüler Tab ile gezilir, `:focus-visible` halkası (3 px #ffd45e).
- `user-scalable=no` korunur (canvas oyunu için), büyük yazı modu bunun karşılığıdır.

## 3.6 Ses ayarı (şu an hiç yok)
Okulda zorunlu: Ayarlar'da **Ses** (açık/kapalı + ses düzeyi 3 kademe) ve **Titreşim** (açık/kapalı). Bütün `ton()` çağrıları ana ses düğümünden geçer; kapalıyken `AudioContext` hiç başlatılmaz. Öğretmen ekranından da değiştirilebilir.

---

# AŞAMA 4 — Karakterler ve arayüz cilası

## 4.1 Karakterler
Bugün oyunda yüzü olan karakter yok; tohum, solucan ve su cepleri sevimli ama ifadesiz. Hedef: az çizgiyle çok ifade (iki nokta göz + küçük ağız), canvas'ta ucuz, azaltılmış harekette sakin.

### 4.1.1 Filiz (tohum) — oyuncunun karakteri
Görünüm (`tohumCiz`, dünya biriminde, tohum 9×12 elips): iki göz (yarıçap 1,7, #2a1c10, her birinde 0,6'lık beyaz parıltı) gövdenin üst yarısında; altında küçük ağız yayı; iki yanda pembe yanak (rgba(255,140,150,.45)); filizdeki iki yaprak "saç" gibi. Kazanınca ağaç ondan büyür.

| Durum | İfade | Animasyon |
|---|---|---|
| Bekleme (oyun başı) | gülümseyen, gözler açık | 3–5 sn'de bir göz kırpma (120 ms), yaprakların nefes alır gibi hafif açılıp kapanması (1,6 sn döngü), bugünkü başlangıç halkası korunur |
| Parmak tohuma yaklaşınca | gözler parmağa bakar | göz bebekleri parmak yönüne 1 birim kayar |
| Kök uzarken | kararlı (gözler hafif kısık, dil ucu) | gövde 1° sağa-sola, kök sesine eşlik |
| Taşa çarpınca | şaşkın-acımış (gözler `><`) | 250 ms küçük sarsılma (azaltılmış harekette yok), `sesTas` ile |
| Su cebine ulaşınca | çok mutlu (gözler `^^`, ağız açık) | yapraklar zıplar, 2 küçük kalp parçacığı |
| Saklı su bulununca | hayret (gözler büyük, ağız "o") | 300 ms büyüme 1 → 1,12 → 1 |
| Süre ≤ 5 sn | endişeli (kaşlar yukarı, alında ter damlası) | ter damlası iner |
| Yağmur yağınca | sevinçli, yukarı bakar | yaprakları yağmura açar |
| Kuruma | üzgün (gözler aşağı, yapraklar sarkık, bir gözyaşı) | yapraklar 600 ms'de sarkar; ardından Kıvrım teselli eder |
| Kazanma | kutlama (`^^`, kollar yerine yapraklar havada) | ağaç büyürken Filiz gövdenin dibinde küçük zıplar, sonra ağacın kökünde kalır |
Ana ekranda, harita düğümünde ve albümde aynı çizim küçük ölçekte (`filizCiz(c, x, y, olc, ifade)` olarak `tohumCiz`'den ayrılır; `tohumCiz` bunu çağırır).

### 4.1.2 Su cepleri
- Kök ucu 70 birimden yakına gelince cep "uyanır": iki küçük göz açılır, ağız "o" (susamış). Ulaşılınca gözler `^^`, cep bir kez sekerek dolar (bugünkü dalgalar korunur).
- Sıralı bölümde kilitli cep: gözler kapalı ("uyuyor"), üstünde küçük "z" (kilit simgesi yerinde kalır, bilgi kilitten gelir). Sırası gelince uyanır, esner.
- Saklı cep bulununca: şaşkın yüz + parıltı.
- Yüzler yalnız süsleme; bilgi her zaman rakam/kilit/halka ile verilir. Yüksek karşıtlık modunda yüzler kalır ama göz rengi #000.

### 4.1.3 Solucan (oyun nesnesi)
- `solucanCiz`'e yüz: bugünkü tek göz noktasına ikinci göz ve küçük gülümseme; 4–6 sn'de bir göz kırpma; dalga hareketi korunur.
- Kök dokununca: solucan "teşekkür" eder (küçük kalp), 500 ms'de toprağa dalar (gövde aşağı kıvrılarak kaybolur) — bugün anında kayboluyor. "+{n} kök" yazısı solucanın yerinden bütçe çubuğuna doğru süzülür.

### 4.1.4 Mineral ve gübre
- Mineral: 2–4 sn'de bir yıldız parıltısı (rastgele faz). Toplanınca elmas yay çizerek üst çubuktaki ◆ sayacına uçar (400 ms), sayaç 1,2 kat büyüyüp döner.
- Gübre: filiz yaprağı sallanır; toplanınca "+4 sn" süre çipine uçar, çip yeşil ışıkla parlar.

### 4.1.5 Ağaç ve Ormanım
- Kazanma ağacı: büyüme bittikten sonra yapraklar rüzgârda dalga gibi (bugünkü `sal` hafif), çiçekler açılırken minik parıltı; nadir ağaçta 1 sn'lik ışıltı dalgası; Serçe konuksa ağacın bir dalına konar.
- Ormanım: ağaçlar sırayla hafifçe sallanır (aynı anda değil); konuklar § 1.4.2 Set E davranışlarıyla; ağaca dokununca ağaç kısa bir "hışırtı" ile sallanır ve adı/numarası balonla çıkar; Kök büyüteci açıksa kamera köke iner.
- Ormanım düzeni (1280'de yığılma ve kesilme sorununa çözüm): ağaç aralığı ekran genişliğine göre (`max(95, vw / o / 6)`), ilk ağaç kenardan en az 70 birim içeride, iki sıra derinlik (arka sıra %85 ölçek ve hafif soluk) ile kalabalık ormanlar da sığar; ağaçlar üst üste binmez.

### 4.1.6 Orman konukları (Set E)
Her biri 3–5 karelik basit canvas animasyonu (döngüsel `faz`): serçe zıplar ve başını çevirir; kelebek kanat çırpar (iki elips ölçeklenir); sincap kuyruğunu sallar; arı 8 biçiminde uçar; kirpi burnunu oynatarak yürür; tavşan kulak oynatır; baykuş göz kırpar (gece süsüyle uyanık, gündüz uykulu); geyik başını eğip kaldırır. Hepsi `ormanCiz` içinde, ağaçların önünde/arkasında derinlik sırasıyla. Azaltılmış harekette durağan pozlar.

## 4.2 Rehber maskot: Kıvrım
- **Kim:** bilge ve neşeli bir toprak solucanı. Toprağı en iyi o tanır; bilgi kartlarını o sunar. Tr adı **Kıvrım**; çevirmen her dilde kısa, sevimli, "kıvrılan" anlamlı bir ad seçer (öneri: en *Wiggle*, de *Wackel*, fr *Frisette*, es *Rizo*); ad tek anahtardır (`maskotAd`).
- **Görünüm:** somon-pembe (#e8909f) 5 boğumlu gövde, boğum çizgileri biraz koyu (#c76f80); büyük yuvarlak gözler (beyaz + koyu bebek + parıltı); ince yuvarlak gözlük (bilge görünüm); pembe yanaklar; başında küçük yeşil yaprak (oyunun simgesi). Kışın kırmızı-beyaz atkı. Topraktan yarı belinden çıkmış durur (deliğin kenarı koyu kahve halka).
- **Çizim:** `maskotCiz(c, x, y, olc, ifade, faz)` — oyunda ayrı küçük bir canvas (120×120 CSS px) olarak sol altta, alt çubuğun üstünde; bilgi kartında 96×96; Ana'da Filiz'in yanında. Oyun alanını kalıcı örtmez: yalnız konuşurken kayarak girer (250 ms), konuşma bitince çıkar.
- **İfadeler:** neşeli (gülümseme), meraklı (bir kaş yukarı, baş yana), şaşkın ("o" ağız), düşünceli (gözler yukarı, kuyruk ucu çenede), teselli (yumuşak göz, küçük gülümseme), kutlama (topraktan tamamen fırlar, konfeti).
- **Bekleme:** gövde boğumları faz farkıyla sağa-sola sallanır (sinüs, 2 sn), 2–5 sn'de rastgele göz kırpma, ara sıra etrafa bakma, gözlüğünü kuyruğuyla düzeltme (15 sn'de bir).
- **Ne zaman konuşur** (konuşma balonu en çok 60 karakter, 3,5 sn ya da dokununca kapanır; asla kök çizilirken):
  1. İlk açılış: tanışma.
  2. Yeni mekaniğin öğretici balonuyla birlikte (balon metni değişmez; Kıvrım yanında "Önce düşün, sonra çiz!" der).
  3. Kazanma sonrası kart hazırsa: "Sana bir bilgi kartım var 📖".
  4. Takılınca (kuruma ya da 2 Baştan): "İstersen ipucu vereyim 💡" / "Olsun, tekrar deneyelim!".
  5. Bölge sonu sahnesinde tek cümle.
  6. Mola hatırlatıcısı, seri dönüm noktası, yılbaşı mesajı.
- Ayarlar'da "Kıvrım konuşsun" anahtarı yok; konuşmalar zaten seyrek ve kapatılabilir balonlardır. Örnek oynanışta altyazıyı Kıvrım okur gibi balonla gösterir (metinler `demo1–8` aynı kalır).

## 4.3 Renk paleti ve CSS değişkenleri (gerçek çekirdek değişken adları ve Kök değerleri § 0.5 "CSS"; aşağıdaki tablo rol listesidir, Kök'e özgü olanlar `--kok-*` önekini alır)
Kök'ün bugünkü renkleri iyi ve tutarlı; cila onları adlandırır ve çekirdek parçalarına verir. Değişken adları çekirdeğin `cekicilik.css`'indeki adlara eşlenir (aşağıdaki adlar öneridir).

| Rol | Değişken (öneri) | Değer | Bugün nerede |
|---|---|---|---|
| Zemin | `--ck-zemin` | #1b130d | body, canvas arka planı |
| Panel | `--ck-yuzey` | rgba(20,14,9,.62) + blur 6px | #ust, #alt düğmeleri, çipler |
| Opak panel | `--ck-yuzey-opak` | #22170d | yeni: alt sayfa, kart, menü |
| Metin | `--ck-metin` | #f6ead8 | body |
| Soluk metin | `--ck-metin-soluk` | rgba(246,234,216,.72) | |
| Vurgu (krem) | `--ck-vurgu` | #f7e3b5 | başlıklar, h1 |
| Birincil düğme | `--ck-birincil` | linear-gradient(180deg, #f7e3b5, #e1b874) | `.birincil` |
| Birincil metin | `--ck-birincil-metin` | #2a1c10 | |
| Kenarlık | `--ck-kenar` | rgba(246,234,216,.25) | |
| Yıldız | `--ck-yildiz` | #ffd45e | `.yildiz.dolu` |
| Su | `--ck-su` | #3aa6e0 | damla rozet, su |
| Mineral | `--ck-mineral` | #9fe3ff | #mineral |
| Başarı (filiz yeşili) | `--ck-basari` | #8fd06a | filiz, gübre |
| Uyarı | `--ck-uyari` | #ff9a80 | dal bitti, süre az |
| Tehlike | `--ck-tehlike` | #d9624b | bütçe az |
| Gökyüzü | `--ck-gok-ust` / `--ck-gok-alt` | #7fc4e8 / #d9eef5 | `gokCiz` (mevsime göre değişir) |
| Çim | `--ck-cim` | #5f9a43 / #77b552 | `cimCiz` |
| Yarıçap | `--ck-yaricap` | 16px (düğme), 24px (alt sayfa), 999px (çip) | |
| Gölge | `--ck-golge` | 0 8px 24px rgba(0,0,0,.35) | `.birincil` |
- Metin karşıtlığı: krem metin #f6ead8 opak panel üstünde ≈ 13:1; açık gökyüzü üstünde metin **hiç** yazılmaz (bugünkü kazanma alt yazısı sorunu) — her metin bir panelin üstündedir.
- Yüksek karşıtlık teması bu değişkenlerin ikinci takımıdır (§ 3.5).

## 4.4 Yazı ölçeği
- Yazı ailesi bugünkü yığın (Segoe UI, system-ui, Noto Sans…; CJK, Arapça, Devanagari yedekli). Kalın ağırlıklar (700/800) başlık ve düğmede; gövde 500–600.
- Ölçek (CSS px): 14 çip ve ikincil bilgi (en küçük; 12 px yalnız yıldız etiketinden kalkar → 14) · 16 gövde, özet, ad kutusu · 18 ikincil düğme · 20 birincil düğme · 24 kart başlığı · 28 kazanma başlığı · 34 bölge sonu başlığı · logo `clamp(56px, 18vw, 84px)`.
- Satır yüksekliği gövdede 1,45; çeviride uzayan metin için düğmeler `white-space: normal` + en çok iki satır, `max-width: 92vw` (bugünkü çok dil kuralları korunur).
- Canvas yazıları `KART_FONT` ile, uzun metinde `sigdirYaz` küçültmesi; ar için `ctx.direction = "rtl"`.

## 4.5 Geçişler
- Süreler: basma 120 ms · ekran geçişi 240 ms · panel/alt sayfa 320 ms · kutlama 420 ms. Eğri: standart `cubic-bezier(.2,.8,.2,1)`, zıplayan giriş `cubic-bezier(.3,1.4,.5,1)` (bugünkü `ogrGel`).
- Ana ⇄ Harita ⇄ Albüm ⇄ Ormanım: yatay kayma + soluklaşma; Oyun'a giriş: kamera tohuma yaklaşır gibi 240 ms ölçek 1,04 → 1; kazanma: bugünkü kamera yükselişi korunur, alt sayfa aşağıdan kayar.
- Azaltılmış harekette yalnız 150 ms soluklaşma.

## 4.6 Sesler
Hepsi bugünkü `ton()` sentezleyicisiyle (dosya yok, çevrim dışı), pentatonik `PENTA` dizisinde kalır; uyumlu ve yumuşak.
| Olay | Ses |
|---|---|
| Düğmeye basma | sine 880 Hz, 40 ms, hacim 0,03 |
| Sekme değiştirme | triangle 660 → 880, 60 ms |
| Harita düğümü (açık) | `PENTA[bölge içi sıra % 10]` kısa nota |
| Kilitli düğüm | triangle 220 Hz, 80 ms, çok hafif (sert değil) |
| Sandık hazır (bir kez) | iki nota 784 + 1175 |
| Sandık açılışı | 5 notalık yükselen arpej + 1760 Hz parıltı |
| Albüme öğe girişi | çan: sine 1318 + 1760, 400 ms |
| Rozet | üç nota akor 523 / 659 / 784, yumuşak |
| Bilgi kartı açılışı | kısa "sayfa": triangle 440 → 660, 90 ms |
| Doğru cevap | 659 → 988, mutlu |
| Yanlış cevap | 392 → 330, yumuşak (asla cızırtı değil) |
| Kıvrım konuşması | hece başına 30 ms rastgele pentatonik "bip", hacim 0,02 |
| Bölge sonu | `sesKazan` + 2 nota uzatma |
| Kış ortamı (Ormanım) | çok hafif rüzgâr: filtrelenmiş gürültü yok, yalnız seyrek düşük nota (ses ayarına bağlı) |
Ses kapalıyken hiçbiri çalmaz (§ 3.6).

## 4.7 Dokunma geri bildirimi
- Her düğme: `:active` ölçek .96 + parlaklık 1,1; 120 ms. Dokunma hedefi ≥ 44 px (görsel küçük olsa bile şeffaf dolgu).
- Canvas'ta dokunma: tohuma ya da köke dokununca 18 birimlik yumuşak halka (bugün yalnız başlangıç halkası var); boşluğa dokununca (`noktadanBasla`) en yakın kök noktasına doğru kısa ok parıltısı.
- Titreşim (ayara bağlı): kök başlangıcı 8 ms · su 18 ms (var) · mineral 8 ms (var) · taş [30, 40, 30] (var) · kazanma [20, 60, 20] (var) · sandık [15, 30, 15] · rozet 20 ms.
- Görsel + ses + titreşim üçlüsü her anlamlı olayda birlikte; ses kapalıysa görsel geri bildirim yeterli olacak şekilde güçlü.

## 4.8 Şu anki ekranlarda görülen somut sorunlar
(ekran görüntüsü yolları § 0.4'teki klasörde; ölçümler aynı oturumda DOM'dan alındı)
1. **Kazanma alt yazısı okunmuyor:** "İlkbahar · 1 dal · ◆ 1/3 · artan kök %50" ve "+1 yağmur hakkı" beyaz metin açık gökyüzünün üstünde; gölge yetmiyor. Yıldızlar ve "Ağacın büyüdü" başlığı ağaç gövdesinin üstüne biniyor. → § 1.1.5 alt sayfa. (`kazandi-375.png`, `kazandi-1280.png`)
2. **1280×800'de alt düğme çubuğu oyun alanının alt şeridini örtüyor:** dünya ekran yüksekliğini doldurduğu için (olcek = 800/720) en alttaki taşlar ve olası su cepleri "Baştan" düğmesinin altında kalıyor. → `boyutla()` içinde üst ve alt çubuk için dikey pay: `olcek = min(vw / W, (vh - ustPay - altPay) / H)`. (`oyun-1280.png`, `oyun-sirali-1280.png`)
3. **Dokunma hedefleri 44 px'in altında:** `#b-dil-oyun` 34×30, `#b-geri` 90×42, `#b-bas` 94×42, `#b-orman` 96×42, `#b-ornek` 149×42, `#b-giris-orman` 93×40, `#b-dil` 104×36, `#agac-ad` yükseklik 41, `#b-paylas` yükseklik 42. (`giris-375.png`, `oyun1-375.png`, `kazandi-375.png`)
4. **375'te üst çubuk sıkışık:** 6 öğe yan yana; bütçe çubuğu ≈ 45 px'e düşüyor, kalan kökü okumak zor. → § 1.1.4. (`oyun1-375.png`)
5. **Aynı bilgi iki kez:** "⏳ Süre ilk dokunuşta başlar" çipi ve hemen altındaki balon "Tohumdan aşağı doğru sürükle · süre ilk dokunuşta başlar". → bölüm 1 balonundan süre kısmı çıkar (`ipBasla`: "Tohumdan aşağı doğru sürükle"). (`oyun1-375.png`)
6. **Nem rakamları nesnelerin üstüne biniyor:** "?" damlası kil ve taşla, "0" damlası mineralle, gübre filizi sütun rakamıyla çakışıyor; satır rakamları sol kenarda taşların üstünde. → bölüm üretimini değiştirmeden çizimle çöz: damlaların arkasına koyu yarı saydam yuvarlak taban (r 14), altındaki nesneler damla çevresinde %50 soluk; bölüm içeriği değişmez (paylaşılan bağlantılar ve günlük bulmaca için önemli). (`oyun-zor-375.png`, `oyun-1280.png`)
7. **Öğretici balon başlangıç noktasını örtüyor:** bölüm 61'de balon tohumun ve ilk sıra rakamlarının üstünde. → balon üst şeridin altına değil, ekranın alt yarısına (alt çubuğun üstüne) yerleşsin ya da tohumun üstünde kalacak kadar yukarıda dursun. (`ogretici-gizli-375.png`)
8. **Ormanım:** ilk ağaç sol kenarda kesik; ağaç etiketleri ≈ 10–12 px ve düşük karşıtlık ("4 ★★"); 1280'de ağaçlar sola yığılı, 7 ve 81 numaralı ağaçlar üst üste, sağ üçte bir ve gökyüzünün yarısı boş. → § 4.1.5 düzen, § 3.5 etiket boyutu. (`orman-375.png`, `orman-1280.png`)
9. **Giriş:** "Kök" başlığı tohumun filizine biniyor; arkadaki gerçek bölümün su cebi ("1"), kilitler ve mineraller düğmelerle yarışıyor; 1280'de çim yaprakları yalnız orta sütunda (`cimCiz` x aralığı −40…W+40), yanlarda düz yeşil şerit ve oyun alanı kenarı sert bir dikey çizgi. → § 1.1.3 sakin kesit; `cimCiz` görünür genişliğin tamamına çizilsin; yan alanlarda tema dokusu %60 karartılarak sürsün. (`giris-375.png`, `giris-1280.png`, `oyun-1280.png`)
10. **Dış bağlantı:** `agaciPaylas()` yedeğinde `https://wa.me/` açılıyor (game.js, `window.open` satırı) — okul kuralına aykırı. → § 2.3.
11. **Ses ve hareket ayarı yok:** sesi kapatmanın yolu yok, ekran sarsıntısı ve CSS animasyonları `prefers-reduced-motion`'a bakmıyor. → § 3.5, § 3.6.
12. **Yalnız renkle bilgi:** boş/dolu yıldız aynı ★ (gri/sarı); kil yalnız kırmızımsı; nem rakamı türü renkle (gri/mavi/mor); bütçe azalması yalnız renkle. → § 3.5.
13. **Kazanma ekranı kalabalık:** birincil düğmenin altında her zaman açık ad kutusu + paylaş düğmesi; panel saydam olduğu için toprağın üstünde dağınık duruyor. → § 1.1.5.
14. **İlerleme geri gidebilir:** `buyumeBitti` ve `#b-sonraki` `seviye = bolum.no + 1` yazıyor; harita ve bağlantı gelince eski bölüm oynamak ilerlemeyi düşürür. → § 0.2.
15. **Çevrim dışında sorgulu adres açılmaz:** `sw.js` `caches.match(e.request)` sorgu dizgesini eşler. → § 2.4.
16. **Klasörde artık dosya:** `index.html.yeni` (0 bayt). Silinmesi kurucunun kararı; uygulayıcı dokunmaz.
17. **Dil listesi** (`dil-375.png`) temiz ve 44 px üstü; yalnız dil düğmesi oyun içinden ☰ menüsüne taşınacak.

---

# KABUL ÖLÇÜTLERİ

Ortak (her aşama için): `kok-kayit-v1` içeriği aşamadan önce ve sonra alan alan karşılaştırılır — hiçbir alan silinmemiş, eski kayıt yüklenirken yazılmamış; yeni veriler yalnız çekirdeğin anahtarında. Ortak dosyalar (`zorluk.js`, `cekicilik.js`, `cekicilik.css`) Games kökündeki asılla `cmp` ile bayt bayt aynı. 16 dilde her yeni anahtar var, yer tutucular eşleşiyor, ar sağdan sola düzgün. 375×812 ve 1280×800 ekran görüntüleri alınmış ve **bakılmış**: taşma, binme, kesik metin yok; bütün dokunma hedefleri ≥ 44 px. Çevrim dışı (CDP ağ kapalı) açılıyor. Konsolda hata yok. Bugünkü 1000 bölüm bayt bayt aynı üretiliyor (örnek: 1, 11, 61, 81, 354, 1000 numaralarının `bolum.sular/taslar` imzası değişmemiş).

**Aşama 1**
- *Giriş noktaları:* Ana, Harita, Albüm, Ormanım sekmelerle açılıyor; her ekranda tam olarak bir `.birincil` düğme; oyun içinde sekme çubuğu yok; ☰ menüsü açıkken süre duruyor.
- *Harita:* 50 bölge doğru adla (çekirdeğin "tema + romen devre" biçimi, § 0.5); 1000 düğümün her biri `bolumAc` ile doğru bölüm numarasını açıyor; kilitli düğüm açılmıyor; tamamlanmış düğüm tekrar modunda açılıyor, `seviye` değişmiyor, `bolumBitti` gönderilmiyor; bölge kutusu 375×812'de okunaklı, düğümler 50 px; tema arka planı oyun nesnelerinin rengini değiştirmiyor; açık temada (Kum Tepeleri) kök ve toprak karşıtlığı ≥ 4.5:1.
- *Bölge sonu:* 20, 40 … 1000. bölümler kazanılınca sahne bir kez oynuyor, "Geç" ile atlanıyor, ödül bir kez veriliyor; azaltılmış harekette durağan kart.
- *Sandık:* `T` doğru (geriye dönük hesap dahil); 38 eşiğin her biri bir kez açılıyor; süs almak `T`'yi düşürmüyor; yağmur 9'u aşmıyor (doluyken sandık yağmur göstermiyor); her sandık bir eksik albüm parçası veriyor; 1, 2, 5, 6, 12, 13. sandık o tohum süsünü açıyor ve takılı tohum Ormanım'daki ağaçların tonunu değiştiriyor; `kok-kayit-v1`'e yeni alan yazılmıyor.
- *Albüm:* 53 öğe; kazanılmamışlar gölge + kazanma ipucu; eski kayıttan A, B, C geriye dönük doğru doluyor; 7 set ödülü tamamlanınca açılıyor; her öğenin kesin yolu (`albumVer`) çalışıyor, çekirdeğin rastgele hediyesi bir parçayı iki kez vermiyor; `albumAraligi` 1000; her öğe çizimi 76 ve 160 px'te bulanıksız (dpr 2).
- *Rozetler:* 24 rozet (`varsayilanRozetler: false`; çekirdeğin `ck-*` rozetleri görünmüyor); § 0.5 eşlemesindeki sayaç/koşullar tutuyor; koşul anında veriliyor, aynı rozet iki kez verilmiyor; geriye dönük rozetler ilk açılışta tek toplu toast ile.

**Aşama 2**
- *Günlük:* aynı tarihte iki ayrı profilde aynı bulmaca (sular/taşlar imzası eşit); hafta günü bandı doğru; tohumsuz `bolumUret(no)` çıktısı değişmemiş; günlük `seviye`'yi değiştirmiyor; günlük yıldızlar `T`'ye eklenmiyor (çekirdek ayrı tutar); `gunlukBant` § 0.5'teki dizi; gece yarısında kart yenileniyor.
- *Paylaşım:* günlükte çekirdeğin ortak metni (`Cekicilik.gunlukPaylas`, § 0.5 örneği), altında yalnız oyunun kendi `?gun=` adresi; Ek A 11 gelince Kök satırı § 2.1.3 şablonuna birebir uyuyor; `navigator.share` yoksa panoya kopyalanıyor; kodda `wa.me` ya da başka dış adres yok.
- *Seri:* çekirdeğin kuralı: ardışık gün +1; kaçırılan günde sıfırlanıyor; en uzun seri korunuyor; `?gun=` ile oynanan geçmiş gün seriyi değiştirmiyor. (Hafta sonu esnekliği ve çiy damlası Ek A 2 kabul edilince ayrıca sınanır.)
- *Bağlantı:* `?bolum=342` açık bölümde tekrar, kapalı bölümde misafir modunda açılıyor; misafirde yıldız, `seviye`, orman değişmiyor; geçersiz değerde toast; çevrim dışında da açılıyor; bittikten sonra adres temizleniyor.
- *Süsler:* 18 süs (10 + 6 tohum + Kâşif şapkası + Kış atkısı) çekirdek dükkânında alınıp takılıp çıkarılabiliyor; üç orman yuvası birlikte takılı kalabiliyor; `susDegisti` ile Kök çizimi hemen güncelleniyor; kese yetmezse "Al" pasif ve kalan yıldız yazıyor; takılı süs oyun, Ana ve paylaşım kartında görünüyor; yüksek karşıtlıkta kök dış çizgisi korunuyor.
- *Mevsim:* tarih 9 Aralık → kış + kar; 25 Aralık → kış + yılbaşı ışıkları; 1 Ocak → havai fişek ve Kıvrım mesajı; 15 Nisan → ilkbahar; ayar kapalıyken mevsim süsü yok; azaltılmış harekette kar durağan.

**Aşama 3**
- *Bilgi kartları:* 14 kart doğru tetikte, yalnız kazanma alt sayfası açıldıktan sonra ve kazanma başına en çok bir tane açılıyor (`olay("mekanik")`), oyunu hiç bölmüyor; Bilgi köşesinde yeniden okunuyor; her sorunun doğru/yanlış geri bildirimi var; okundu/doğru kaydı öğretmen ekranında görünüyor; 16 dilde metin karttan taşmıyor (375'te).
- *Beceri:* tablodaki her eylem doğru beceriye doğru puanı veriyor; bölüm başına üst sınır ve tekrar/misafir kuralları işliyor.
- *İpucu:* ilk 10 sn sönük; iz 3 sn görünüyor ve çözüm rotasıyla örtüşüyor; ipuçlu bölüm ipucusuz sayılmıyor.
- *Öğretmen ekranı:* kapı sorusuyla açılıyor; listedeki her bölüm gerçek veriyle doluyor; mola hatırlatıcısı (çekirdek: 0/15/20/30/45/60 dk) seçilen sürede çıkıyor ve bölüm ortasındaysa Kök `Cekicilik.bekle(true)` ile onu bölüm sonuna erteliyor; Kök'e özgü bölümler ve Rahat/Süresiz süre ayarı Ek A 10 ve 15 gelince sınanır.
- *Erişilebilirlik:* büyük yazıda 375'te taşma yok; yüksek karşıtlıkta kök dış çizgili; renk körlüğü öykünmesinde (3 tür) kil, bütçe, yıldız, nem rakamı ayırt ediliyor; azaltılmış harekette sarsıntı, bulut, kar, konuk hareketi yok; ses kapalıyken hiç ses yok.

**Aşama 4**
- *Karakterler:* Filiz'in tablodaki 10 durumu oyunda gözle görülüyor (her biri için ekran görüntüsü); su cepleri yaklaşınca uyanıyor; solucan toprağa dalıyor; mineral ve gübre sayaca uçuyor; Ormanım'da konuklar Set E davranışlarıyla; 60 kare/sn'de kare süresi orta telefonda 16 ms'yi aşmıyor (CDP performans ölçümü).
- *Kıvrım:* listelenen 6 anda ve yalnız onlarda konuşuyor; kök çizilirken asla; oyun alanını kalıcı örtmüyor; bilgi kartında 96 px çizimi net.
- *Arayüz cilası:* bütün renkler § 4.3 değişkenlerinden; açık gökyüzü üstünde metin yok; yazı ölçeği § 4.4; geçişler § 4.5 sürelerinde; her anlamlı olayda ses + görsel + (açıksa) titreşim; § 4.8'deki 1–15 numaralı sorunların her biri kapanmış ve yeni ekran görüntüsüyle kanıtlanmış.

---

## Ek A — Çekirdek önerileri (çekirdeğe yazılmadı, uygulayıcı karar verir)
Çekirdek SURUM 1 incelendi. Şu öneriler zaten karşılanıyor ve yalnız kayıt için duruyor:
- **1:** günlük tohum `tohum(oyun + "|gunluk|" + tarih)`, sürümden bağımsız. Gün numarası yok, tarih kullanılıyor.
- **4:** `harcanabilir = toplamYildiz − sus.harcanan`; sandık toplama bakıyor.
- **6:** `beceriPuani(olay, veri)` işleviyle oyun kendi sınırını koyabiliyor.
- **7:** `bolumAc`'a `misafir` ve `tekrar` bayrakları geliyor.
- **9:** pencere ve toast sırası ile `bekle()` var.
- **5'in maskot kısmı:** `maskot.ciz` var.

Açık kalanlar: 2, 3, 5'in resim ve simgeli şık kısmı, 8, 10–15.

1. **Günlük tohum kararlılığı:** çekirdeğin günlük tohumu tarihten (YYYYMMDD) ve oyun adından türemeli, sürümden bağımsız olmalı; gün numarası (`#N`) tek bir başlangıç tarihinden sayılmalı ve beş oyunda ortak olmalı.
2. **Hafta sonu esnek seri** ve **çiy damlası (seri koruyucu)** çekirdeğin seri mantığında ortak seçenek olsun (beş oyunda aynı kural).
3. **Güney yarımküre** seçeneği mevsim hesabında (pt-BR, id kullanıcıları; varsayılan dile göre değil, ayardan).
4. **Kese (harcanabilir yıldız) ile toplam yıldızın ayrımı** süs defterinde ortak olsun: sandık eşikleri toplama, süs maliyeti keseye baksın.
5. **Bilgi kartı ekranı** başlığa oyunun verdiği bir canvas çizimini (maskot) ve kart gövdesine bir resim canvas'ını kabul etsin; mini sorular 3 şıklı ve şık başına simge alabilsin.
6. **Beceri bildirimi** bölüm başına üst sınır ve "tekrar/misafir" çarpanını desteklesin.
7. **Bağlantı modülü** `?bolum=` için "açık mı" sorusunu oyuna sorabilsin (misafir/tekrar ayrımı oyuna özgü).
8. **Ayarlar:** ses (aç/kapa + 3 düzey) ve titreşim ortak ayar olsun; öğretmen ekranından da değişsin.
9. **Toast** kuyruğu: aynı anda gelen rozet + sandık + albüm bildirimleri sırayla, en çok 3, toplu özetle.
10. **Oyun verisi alanı:** `Cekicilik.oyunVeri()` (kopya döner) ve `Cekicilik.oyunYaz(anahtar, deger)`. Çekirdek anahtarının içinde, boyutu sınırlı (ör. 16 KB) ve oyuna ait küçük bir nesne olur. Kök şunlar için ister: ağaç başına renkli tohum (`agacEk`), ipucu kayıtları, mekanik bazında istatistik ve süre ayarı (Normal / Rahat / Süresiz). Süre ayarı bir erişilebilirlik ayarıdır. Bu alan yokken bunların hiçbiri saklanamaz; eski anahtara yazmak da yasaktır.
11. **Paylaşım eki:** `kur({ paylasimEk: k => "💧💧💧💧  💎💎▫️\n🌿 2 dal · 🪵 %18" })`. Çekirdeğin ortak günlük metnine oyunun bir ya da iki satırı eklenir.
12. **Harita düğüm işareti:** `kur({ dugumIsaret: no => "⚡" | "🔍" | null })`, çekirdeğin düğümünde küçük köşe işareti olarak çizilir (zor bölüm, yeni mekanik). Bölge kutusu için de isteğe bağlı bir arka plan tuvali önerilir: `bolgeler[i].zeminCiz(c, w, h)`, Kök'ün toprak dokusu için.
13. **Rastgele havuz dışı öğe:** albüm öğesinde `rastgele: false` olursa çekirdeğin sandık, bölge, günlük ve aralık hediyeleri o öğeyi seçmez; öğe yalnız `albumVer` ile gelir. Kök'te bölge hatıraları ve manzaralar bölgesine bağlı kalır.
14. **Gizli ve mevsimlik süs:** süste `dukkanda: false` (yalnız ödülle açılır, dükkânda fiyatsız "🔒 ödül" olarak görünür) ve `mevsim: "kis"` (yalnız o mevsim takılabilir) olsun. Kök'te Kâşif şapkası, renkli tohumlar ve Kış atkısı için.
15. **Öğretmen ekranı eki:** `kur({ ogretmenEk: g => { … } })`. Oyun, çekirdeğin öğretmen ekranına kendi bölümlerini ekler ve görünüm `ck-bolum-kutu` sınıfını kullanır. Kök'te mekanik bazında başarı, kuruma oranı, okunan kartlar ve süre ayarı için.

## Ek B — Yeni metinler için not (çevirmen ve uygulayıcıya)
- Yeni metinler ayrı bir dil dosyasında (öneri `dil/cekim.js`), bugünkü `dil/ek.js` ve `dil/mantik.js` düzeniyle: anahtar listesi + 16 dilin dizileri. Yaklaşık sayım: tema adları 10, devre adları 5, albüm öğe adları 53 + bilgi cümleleri ≈ 30, rozet adı + koşulu 48, süs adları 10, bilgi kartları 14 × (başlık, metin, gerçek hayat, soru, 3 şık, 2 geri bildirim) ≈ 112, arayüz ≈ 60, Kıvrım cümleleri ≈ 25, paylaşım şablonları 6, hafta günleri 7.
- Sayılar her zaman `{n}` yer tutucusuyla ("Seri: {n} gün" değil "🔥 {n} gün"), çoğul ekiyle uğraşılmaz (bugünkü `mantik.js` ilkesi).
- Çocuk dili: kısa cümle, "sen" diliyle, cesaretlendirici, jargon yok ("hidrotropizma" gibi terimler kullanılmaz; "kökler nemi hisseder").
- Maskot adı (`maskotAd`) çevirmen tarafından dile uyarlanır; Filiz adı (`filizAd`) da öyle (en *Sprout*, de *Spross*, fr *Pousse*, es *Brote* önerisi).
