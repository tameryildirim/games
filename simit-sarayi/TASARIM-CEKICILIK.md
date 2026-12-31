# Simit Sarayı — Çekicilik, Eğitim ve Karakter Tasarımı

> Tasarım belgesi (kod yok). Tarih: 9 Aralık 2026. Hedef kitle: okullarda 7–14 yaş çocuklar, öğretmenler ve aileler.
> Uygulama dört aşamada yapılacak. Belge bu sırayla bölümlendi:
> - **1:** harita, sandık, albüm, rozetler
> - **2:** günlük, seri, paylaşım, bağlantı, süsler, mevsim
> - **3:** eğitim ve erişilebilirlik
> - **4:** karakterler ve arayüz cilası
>
> Her özelliğin kabul ölçütleri belgenin sonunda.
> Metinlerin yalnız Türkçesi yazıldı. Uygulayıcı bunları 16 dile çevirir (tr en de fr it es pt nl pl ru zh ja ko ar hi id). Yer tutucular (`{n}`) her dilde aynı kalır, ar sağdan sola yazılır.
> Seviyeye bağlı özellikler (harita, sandık, günlük, `?bolum=` bağlantısı) **Usta bulmacası**na aittir. **Mesai** kipi rozetlerden, albümden, süslerden ve sandıktan pay alır: mesai yıldızları da toplam yıldıza sayılır.

---

## 0. Başlamadan önce: oyunun bugünkü hâli ve değişmez kurallar

### 0.1 Oyunun özü (koddan okunan)
Oyunun iki kipi var.

**Mesai** (ana oyun, `game.js`):
- 90 saniyelik bir mesai (`MESAI_SURE`). Tahta 5×6 karedir.
- Eş ürünler sürüklenip birleştirilir. Ürün siparişi veren müşteriye sürüklenir.
- Her müşterinin bir sipariş balonu ve bir sabır çubuğu var.
- Boşalan kareye fırından sıradaki malzeme düşer. Üstte 2 malzeme görünür (`SIRA_GORUNEN`, `dusur()`).
- 3. mesaiden sonra takım siparişleri gelir (`TAKIM_MESAI`).

Mahalleler (`veri.js`):

| Mahalle | Açılış | Vakit | Üst ürün | Hedef (müşteri / para) |
|---|---|---|---|---|
| Balat | baştan açık | sabah | 5 | 9 / 45 |
| Kadıköy | 20 kalp | akşam | 6 | 11 / 75 |
| Eminönü | 50 kalp | öğle | 7 | 12 / 115 |

İlk mesainin hedefi 5 müşteri / 20 paradır (`ILK_HEDEF`).

Yıldız ve ödüller:
- Bir mesaide en çok 3 yıldız kazanılır (`mesaiBitir`): hedef müşteri, hedef kazanç, kusursuz mesai. Kusursuz mesai için hiçbir müşteri kaçmamalı, hata olmamalı ve en az 3 müşteri servis edilmeli.
- Bahşiş: `⌈fiyat · 0,5 · sabır oranı⌉`. Müdavim için +2, takım siparişi için ayrıca ek pay var.
- Kalp: her müşteri 1 kalp verir. Müdavim ve takım siparişi 2 kalp verir.
- Üst üste 5 servis +1 çay verir. Kusursuz mesai +2 çay verir.
- Süre biterken bir **çay molası** +10 sn kazandırır. Her mesaide bir kez kullanılır (`sureBitti`).

Müdavimler ve hikâyeler:
- 5 müdavim var: Nevin Öğretmen, Kerem, Melis, Sinan Bey, Rasim Reis.
- Her birinin 3 adımlık bir hikâyesi var: Kırmızı Kalem, Martı Kaptan, Simit Valsi, Son Vapur, Köprüdeki Olta.
- Mutlu bir müdavim servisi hikâyeyi bir adım ilerletir.
- Kerem'in martısı **Kaptan** bir anne martıdır. Hikâyenin 3. adımında üç yavrusu olur.

**Usta bulmacası** (`usta.js`):
- 1000 bulmaca var. Süre yok.
- Bir ürün yalnız yanındaki kareye gider: boş kareye taşınır ya da eşiyle birleşir.
- Her hamleden sonra fırın, sıradaki malzemeyi boşalan kareye koyar.
- Hedef türleri:
  - 1–10. bulmaca: "X yap";
  - 11. bulmacadan sonra: "siparişleri ver".
- Mekanikler şu bulmacalarda tanıtılır (`USTA_MEK`, `zorluk.js` `ACILIS`):
  - 11: ver
  - 21: takım
  - 41: iki müşteri
  - 61: üçlü takım
  - 81: saray tepsisi
- Tahta 3×3'ten 5×6'ya büyür. En kısa çözüm 3 hamleden 15 hamleye uzar.
- Her 10. bulmaca "zor" (⚡), her 50. bulmaca "çok zor" (⚡⚡) sayılır.
- Yıldız sınırları: `P.yildiz = [limit, enAz+1, enAz]`. İpucu kullanılırsa en çok ★★ alınır. Geri alma sınırsız.
- Her 9 yeni yıldız +1 çay verir (`USTA_CAY_YILDIZ`, `kayit.ustaCay`).
- Bir bulmaca `ustaAcik(no) = no ≤ ustaEnBuyuk() + 2` ise açıktır. Yani takılan oyuncu bir sonrakine geçebilir.
- Bugünkü liste 20'şerli sayfalar hâlindedir (`USTA_SAYFA = 20`). Bu, çekirdeğin bölge boyuyla aynıdır.
- Bulmacalar numaradan tohumlanır. Çözücü düğüm bütçesiyle çalışır (`USTA_BUTCE`), süreyle değil. Bu yüzden aynı numara her makinede aynı bulmacayı verir.

**Para birimleri:**

| Simge | Ad | Nasıl çalışır |
|---|---|---|
| 💰 | para | Toplam kazançtır, hiçbir yerde harcanmaz. |
| ❤ | kalp | Birikir, harcanmaz. Mahalle açar. |
| ☕ | çay | 0–9 arasıdır (`CAY_UST`). Mesaide harcanır. |

Yıldızın iki kaynağı var:
- mesai yıldızları, `kayit.yildiz` (toplam);
- usta yıldızları, `kayit.usta[no]` (1–3).

**Değer zinciri:** `FIYAT = [0, 0, 2, 4, 8, 16, 32, 64]`. Susam birimiyle ürünlerin değeri iki katına çıkarak gider:
- susam 1
- simit 2
- açma 4
- poğaça tepsisi 8
- börek tepsisi 16
- çay tepsisi 32
- saray tepsisi 64

Bu, oyunun en güçlü eğitim fırsatıdır (§ 3.6).

**Görünüm:**
- Her şey canvas'a çizilir:
  - ürünler (`urunCizHam`);
  - kişiler (`kisiCiz`);
  - mahalle manzaraları (`balatCiz`, `kadikoyCiz`, `eminonuCiz`);
  - vapur (`vapurCiz`), tente (`tenteCiz`) ve hava (`hava.js`).
- `hava.js` gerçek İstanbul havasını open-meteo'dan çeker. Bu bir **dış istektir** (§ 4.8 madde 20). İstek başarısız olursa hava rastgele seçilir.

**Ses ve paylaşım:**
- Sesler Web Audio ile üretilir. Ses açık mı kapalı mı, `kayit.ses` tutar.
- Mesai özetindeki paylaşım bugün `gunuPaylas()` ile yapılır. Paylaşım menüsü yoksa `wa.me` açılır. Bu bir **dış bağlantıdır** ve kaldırılır (§ 0.5).

**Örnek oynanış:** `demo` çalışırken `kaydet()` hiçbir şey yazmaz. Çekirdek olayları da bu sırada **gönderilmez** (§ 0.5).

### 0.2 Kayıt kuralları (kesin)

**Eski kayıt.** Eski kayıt `localStorage["simit-sarayi-v1"]` anahtarında durur. İçindeki alanlar:
- `surum`, `mesai`, `kalp`, `para`, `enIyi`, `musteri`, `yildiz`, `cay`, `ses`;
- `ipucu: {}`, `hikaye: { id: 0–3 }`, `tanisilan: []`;
- `tezgahAd`, `mahalle`;
- `usta: { no: 1–3 }`, `ustaCay`.

Oyunun başka anahtarları da var:
- `"simit-sarayi-dil"` (dil);
- `"simit-sarayi-ozel-isim"` (`ayarlar.js`);
- `"simit-sarayi-konum"` (hava önbelleği).

**Eski kayıt silinmez ve ezilmez. Yükleme sırasında da yazılmaz.** Oyun bugün yazdığı alanları bugünkü gibi yazmayı sürdürür. Yeni özelliklerin bütün verisi çekirdeğin ayrı anahtarına gider: `localStorage["simit-sarayi-cekim-v1"]`. Bu anahtara yalnız çekirdek API'siyle yazılır (§ 0.5). Kurulumda `anaKayit: "simit-sarayi-v1"` verilir. Böylece çekirdek eski anahtara yanlışlıkla yazmaya kalkarsa hata alınır.

**İzin verilen tek "yeni yazma".** Sandık, bölge ve set ödülleri `kalp` ve `cay` alanlarına yazılır. Bunlar oyunun bugün de yazdığı alanlardır ve anlamları değişmez: `kalp += n`, `cay = min(9, cay + n)`. Yeni alan açılmaz.

**Kip kuralı (usta bulmacası).** Harita gelince her bulmaca bir kiple açılır: `normal`, `tekrar`, `misafir`, `gunluk` ya da `ornek`. Kip, oyunun kendi verisinden şu sırayla bulunur:
1. `ornek`: `demo` doluysa. Hiçbir şey yazılmaz, hiçbir olay gönderilmez.
2. `gunluk`: `gunlukBaslat` ile açıldıysa.
3. `tekrar`: `kayit.usta[no] > 0` ise.
4. `normal`: `ustaAcik(no)` ise. Böylece bugünkü "bir sonrakine geçebilirsin" kuralı korunur.
5. `misafir`: yukarıdakilerin hiçbiri değilse. Bu, bağlantıyla gelen ve henüz açılmamış bulmacadır.

Kiplere göre ne yazılır:

| Kip | `kayit.usta[no]` | `ustaCay` / çay | Çekirdek olayı |
|---|---|---|---|
| `normal` | yazılır | bugünkü gibi | `bolumBitti` gönderilir |
| `tekrar` | `max(eski, yeni)` yazılır (yıldız iyileştirme, bugünkü gibi) | yalnız yıldız gerçekten arttıysa, bugünkü kuralla | `bolumBitti` **gönderilmez**, `olay("haritaTekrar")` gönderilir |
| `misafir` | yazılmaz | verilmez | `bolumBitti` `misafir: true` ile |
| `gunluk` | yazılmaz | yalnız günün ilk çözümünde +1 çay (`min(9, …)`) | `bolumBitti` `gunluk: anahtar` ile |

Çekirdeğin bağlantı işleyicisi `bolumAc`'a kendi `misafir` ve `tekrar` bayraklarını gönderir. Simit Sarayı bu bayrakları **kullanmaz**, kipi yukarıdaki sırayla kendisi bulur. Örnek: çekirdek `seviye + 1` için `misafir: true` der, ama `ustaAcik` o bulmacayı açık sayar.

**Geriye dönük hesap** yalnız okuyarak yapılır (§ 1.6).

### 0.3 Çekirdekle iş bölümü
**Çekirdek ne verir.** Çekirdek `cekicilik.js` ve `cekicilik.css` dosyalarıdır (SURUM 1). Ortak mantığı ve ortak arayüz parçalarını verir:
- günlük tohum ve seri, paylaşım, `?bolum=` ve `?gun=` bağlantısı;
- harita, sandık, albüm, rozet ve süs defterleri;
- mevsim, erişilebilirlik ayarları, oynama süresi, beceri puanları;
- öğretmen ekranı, bilgi kartı ekranı, bildirimler.

**Bu belge ne tanımlar.** Simit Sarayı'na özgü şeyleri:
- içerik: adlar, eşikler, koşullar, metinler;
- yerleşim;
- çizimler.

Çekirdek parçaları CSS değişkenleriyle Simit paletine boyanır (§ 0.5 "CSS", § 4.3).

**Ortak dosyalar.** `zorluk.js`, `cekicilik.js` ve `cekicilik.css` oyun klasöründe Games kökündeki asılla bayt bayt aynı kalır. Bugün klasörde yalnız `zorluk.js` var, aslıyla aynı (`cmp` ile denetlendi). `cekicilik.js` ve `cekicilik.css` Aşama 1'de kopyalanır. Çekirdekte eksik görülen şeyler sondaki **Ek A**'dadır.

### 0.4 Bu belge için alınan ekran görüntüleri
Hepsi başsız Edge'de, 8784 portunda, ayrı profille ve Türkçe arayüzle alındı. Yalnız son satır Arapça arayüzdür.

| Ekran | 375×812 | 1280×800 |
|---|---|---|
| Giriş | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/giris-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/giris-1280.png` |
| Mahalle seçimi | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/hazir-375.png` | — |
| Mesai oyunu | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/oyun-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/oyun-1280.png` |
| Mesai özeti (kazanma) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/ozet-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/ozet-1280.png` |
| Usta kural kartı | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-kural-375.png` | — |
| Usta oyunu (bulmaca 21 takım / 22) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-oyun-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-oyun-1280.png` |
| Usta kazanma | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-kazandi-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-kazandi-1280.png` |
| Usta listesi | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-liste-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/usta-liste-1280.png` |
| Koleksiyon: Defter › Müdavimler | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/defter-mudavim-375.png` | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/defter-mudavim-1280.png` |
| Koleksiyon: Defter › Ürünler | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/defter-urun-375.png` | — |
| Giriş (ar, sağdan sola) | `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/giris-ar-375.png` | — |

Görülen somut sorunlar § 4.8'de. 375 px'te ölçülen dokunma hedefleri de orada.

### 0.5 Çekirdeğin gerçek API'siyle eşleme (bağlayıcı)
Uygulayıcı Simit Sarayı'nı `Games/cekicilik.js` (SURUM 1) API'sine bağlar. Bu bölüm aşağıdaki bölümlerle çelişirse **bu bölüm geçerlidir**. Çekirdeğin bugün yapamadığı şeyler Ek A önerisi olarak kalır. Öneri kabul edilene kadar burada yazan **yedek kural** uygulanır.

**Yükleme sırası (`index.html`):**
- `cekicilik.css`, `style.css`'ten önce bağlanır.
- Betik sırası bugünkü `index.html` düzenini korur: `dil/dil.js` → `dil/isimler.js` → `veri.js` → 16 dil dosyası → `dil/ek.js` → `dil/mantik.js` → **yeni `dil/cekim.js`** → `hak.js` → `hava.js` → satır içi `dilUygula()` → `zorluk.js` → **yeni `cekicilik.js`** → `game.js` → `usta.js` → `ayarlar.js` → satır içi betik → `egitim/ornek-oynanis.js`.
- `Cekicilik.kur(...)` çağrısı `usta.js` yüklendikten sonra yapılır, çünkü `ilerleme` usta işlevlerini kullanır. Bunun için `ayarlar.js`'ten sonraki satır içi betik ya da `usta.js` sonu uygundur.

**Kurulum** (`Cekicilik.kur`):

| Alan | Simit değeri |
|---|---|
| `oyun`, `ad`, `simge` | `"simit-sarayi"`, `() => t("ui.baslik")`, `"🥯"` (`dil/ek.js` paylaşım metninde de bu simge kullanılıyor) |
| `anaKayit` | `"simit-sarayi-v1"` |
| `dil`, `t` | `() => DIL`, `(k, v) => t(k, v)` |
| `ilerleme` | `() => ({ seviye: ustaEnBuyuk() + 1, yildizlar: kayit.usta, toplamYildiz: ustaToplamYildiz() + kayit.yildiz })`. Yani toplam = usta yıldızları + mesai yıldızları. Seviye, haritada "şimdiki" düğümdür. `ustaAcik`'in izin verdiği atlama (+2) haritada kilitli görünür, oyun içinde sunulur (§ 1.2.6). |
| `odul(tur, miktar, bilgi)` | `kalp` → `kayit.kalp += miktar`; `cay` → `kayit.cay = min(CAY_UST, cay + miktar)`. Sonra `kaydet()`, `hudYaz()` ve `cayGoster("artti")`. Kalp bir mahalle açtıysa `albumVer("mh-…")` ve balon "{mahalle} açıldı!" gelir. **Para ödül olarak verilmez** (§ 1.3.1). |
| `odulTurleri` | `{ kalp: { simge: "❤️", ad: "ck.kalp" }, cay: { simge: "☕", ad: "cay.ad" } }` |
| `bolumAc(no, …)` | Kip § 0.2'deki sırayla bulunur, sonra `ustaBaslat(no, kip)` çağrılır. Bayraklar yok sayılır. Bulmaca 1000'den büyükse balon "Bu bulmaca bulunamadı" çıkar. |
| `gunlukBaslat(bilgi)` | Günlük kip (§ 2.1.1). |
| `gunlukBant` | Pazar'dan Cumartesi'ye `[60, 14, 28, 48, 75, 120, 190]`. Çekirdeğin zorluk noktaları buna uyar: Pzt 1 · Salı 2 · Çar 3 · Per 3 · Cum 4 · Cmt 5 · Paz 3. |
| `toplamBolum` | `1000` |
| `albumAraligi` | `1000`. Çekirdeğin varsayılanı her 5 yeni bölümde bir rastgele parça verir. Bu, 54 parçalık albümü bulmaca 270'ten önce bitirir. |
| `sandikAlbum` | `true`. Her sandık bir eksik parça verir. Beş oyun aynı kuralı kullanır. |
| `bolgeler` | **50 kayıt**, her bölge için bir tane (§ 1.2.3). Alanlar: `ad`, `simge`, `renk`, `zemin`, `sahne`, `odul`. Elli farklı ad olduğu için çekirdek 1–1000 arasında romen rakamı eklemez. 1000'den sonraki bölgeler "Balat II" diye kendiliğinden sürer. |
| `sandik` | `esikler`: § 1.3.2'deki 20 eşik. Sonrasını çekirdek son aralıkla (+100) sürdürür. `odul: i => …` de § 1.3.2'de. |
| `album.setler` | § 1.4'teki 7 set, 54 öğe. Her öğede `id`, `ad`, `emoji` (yedek) ve `ciz(c, w, h, oge, acik)` var. |
| `rozetler` + `varsayilanRozetler: false` | § 1.5'teki 25 rozet. Çekirdeğin 18 varsayılan rozeti kapatılır, çünkü çoğu Simit rozetleriyle çakışır. |
| `yuvalar` / `susler` | § 2.5: 5 yuva, 12 süs. Her süste `ciz` var (çekirdeğin `ogeResmi` işlevi bunu kullanır). |
| `bilgiKartlari` | § 3.1'deki 14 kart. `mekanik` alanı tetik adıdır ve her kartta tektir. |
| `beceriler` / `beceriPuani` | Çekirdeğin beş becerisi kullanılır: `mantik`, `planlama`, `uzamsal`, `oruntu`, `sabir`. `beceriPuani(olay, veri)` § 3.2'yi uygular. |
| `maskot` | `{ ad: () => t("ck.maskotAd"), ciz: (c, w, h, o) => kaptanCiz(c, w, h, o) }`. Kaptan'ın ifadeleri çekirdeğin beş ifadesine eşlenir (§ 4.2). |
| `sesAyari` | `{ oku: () => kayit.ses !== false, yaz: b => { kayit.ses = b; kaydet(); sesDugmesiYaz(); } }`. `sesDugmesiYaz` yeni küçük bir işlevdir: bugün `game.js` 1559–1560. satırlarda `b-ses` düğmesinin 🔊/🔈 yazısını güncelleyen kod buraya taşınır. `kayit.ses` oyunun bugünkü alanıdır; ses düğmesi ile çekirdek ayarı aynı şeyi gösterir. |
| `sesCal(tur)` | § 4.6'daki Simit sesleri (çay bardağı, vapur, martı). |
| `susDegisti(takililar)` | Tente, tabela, tezgâh, başlık ve bardak çizimleri yenilenir: tente/tabela önbelleği (`tezgahHazirla`) ve portre önbelleği (`portreOnbellek["sen"]`) temizlenir. |
| `ayarDegisti(ad, deger)` | `azHareket`, `yuksekKarsitlik` ve `renkKoru` değişince sahne önbelleği yenilenir (`arkaYenile`). |

**Olaylar ve sıra (usta bulmacası, normal kip, kazanınca):**
1. `ustaBaslat` bulmaca başlarken `Cekicilik.bekle(true)` der. Böylece bildirimler, mola hatırlatıcısı ve pencereler bulmaca çözülürken çıkmaz.
2. Kazanınca oyun önce kendi kaydını yazar (`ustaKazandi`: `kayit.usta[no]`, `ustaCay`, `cay`).
3. Sonra `Cekicilik.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure: 0 })` gönderilir. Usta bulmacasının sözü "süre yok, acele yok" olduğu için `sure` hep 0 gider. Paylaşım metninde de ⏱ görünmez.
4. Simit sayaçları gönderilir (aşağıda).
5. Bulmaca 20'nin katıysa `albumVer(hatıra)` çağrılır, varsa `albumVer(kedi)` de (§ 1.2.3).
6. Kazanma kartı açılır, yıldızlar yerine oturur (≈ 900 ms). Bilgi kartı tetiği varsa `olay("mekanik", { id })` gönderilir. En sonda `Cekicilik.bekle(false)` gelir. Çekirdeğin bildirimleri ve pencereleri kartın üstünde sırayla çıkar.

**Mesai bitince** (`mesaiBitir`, oyun kendi kaydını yazdıktan sonra):
- `Cekicilik.bekle(true)` mesai başında (`mesaiBaslat`) çağrılır.
- Mesai bitince şu olaylar gönderilir:
  - `olay("mesai", { yildiz, musteri, kazanc, kacan, hata, hedefMusteri, hedefPara, takim, enUst })`. Sayaç +1 olur. `miktar` alanı **verilmez**, yoksa sayaç yanlış artar.
  - Kusursuz mesaide `olay("kusursuz")`.
  - Takım siparişi verildiyse `olay("takimServis", { miktar: takim })`.
  - Albüm parçaları: yeni müdavim (`m-…`), hikâye adımı (`h-…`), mahalle (`mh-…`) ve aletler (§ 1.4.2) için `albumVer(id)`.
- Özet kartı açılınca `Cekicilik.bekle(false)` çağrılır.
- Mesai yıldızları `ilerleme().toplamYildiz` içinde. Çekirdek `olay` içinde sandık ve rozetleri zaten yeniden denetler.
- `bolumBitti` mesai için **gönderilmez**: mesainin bölüm numarası yok, `bolum` sayacı şişmesin.

**Kipler şöyle bildirir:**
- **Günlük kip:** `bolumBitti` + `gunluk: bilgi.anahtar`.
- **Misafir kip:** `bolumBitti` + `misafir: true`.
- **Tekrar kip:** yalnız `olay("haritaTekrar")`. Yıldız artışı `ilerleme()`'den okunur.
- **Yeniden deneme:** Usta'da "Baştan" ve mesaide "Mesaiyi baştan al" düğmeleri `olay("tekrar")` gönderir (sabır puanı).
- **İpucu:** her ipucu `olay("ipucu")` gönderir.
- **Örnek oynanış (`demo`):** hiçbir olay gönderilmez.

**Simit sayaçları** (rozet koşulları için, `olay(ad)` ile):

| Sayaç | Ne zaman | Kipler |
|---|---|---|
| `mesai` | her mesai sonu | — |
| `kusursuz` | kusursuz mesai | — |
| `takimServis` | bir takım siparişi verildi (mesai ya da usta) | normal, günlük, mesai |
| `zorBulmaca` | `ustaRozet(no)` doluyken (⚡ ya da ⚡⚡) çözüldü | normal, günlük |
| `cumartesi` | günlükte `bilgi.haftaGunu === 6` | günlük |
| `tamHafta` | günlük çözülünce bu haftanın Pzt–Cmt sonuçlarının hepsi var. `Cekicilik.gunlukSonuc(k)` ile bakılır, haftada bir kez sayılır. | günlük |
| `geriAl` | bir bulmacada ilk geri alma. Bulmaca başına en çok 1 kez, beceri için. | — |

**Rozet eşlemesi (§ 1.5).**

Hazır sayaçla (`{ sayac, hedef }`):

| Rozet | Sayaç | Hedef |
|---|---|---|
| 1 | `bolum` | 1 |
| 2 | `bolge` | 1 |
| 3 | `bolge` | 10 |
| 4 | `bolge` | 50 |
| 5 | `ucYildiz` | 10 |
| 6 | `ucYildiz` | 100 |
| 8 | `ipucusuz` | 10 |
| 9 | `ipucusuz` | 100 |
| 10 | `seri` | 3 |
| 11 | `seri` | 7 |
| 12 | `seri` | 30 |
| 13 | `gunluk` | 1 |
| 22 | `misafir` | 1 |
| 23 | `kart` | 5 |
| 25 | `set` | 1 |

Simit sayacıyla:

| Rozet | Sayaç | Hedef |
|---|---|---|
| 7 | `zorBulmaca` | 10 |
| 14 | `cumartesi` | 1 |
| 15 | `tamHafta` | 1 |
| 18 | `kusursuz` | 1 |
| 19 | `takimServis` | 10 |

Koşulla (`kosul`). Bunlar eski kaydı **yalnız okur**, bu yüzden kendiliğinden geriye dönüktür:
- 16: `() => kayit.mesai >= 1`
- 17: `() => kayit.musteri >= 100`
- 20: `() => mahalleAcik("eminonu")`
- 21: `() => Object.values(kayit.hikaye).some(a => a >= 3)`
- 24: `d => bilgiKartlari.every(k => d.kart[k.id] && d.kart[k.id].d)`

**Harita.** Haritayı **çekirdek çizer**:
- dikey kaydırılan bölge kutuları;
- her kutuda 5 sütun × 4 satır yılan yolu;
- 50 px düğümler.

Bölge sonu düğümünde 🎁 ya da bölge simgesi görünür. Simit'in yaptıkları:
- `renk` ve `zemin` kutuya `--ck-bolge` ve `--ck-bolge-zemin` olarak iner. `zemin` kutunun üstüne %28 saydamlıkla serilir. Bu yüzden zeminler orta-koyu tonlardır (§ 1.2.2), krem yazının karşıtlığı korunur.
- `sahne(c, 300, 150, t)` bölge sonu kutlamasının resmidir (§ 1.2.4).
- Düğümde ⚡ işareti ve kutuda yer silüeti çekirdekte yok. Bunlar Ek A 12'de bekler.

Bugünkü 20'şerli **usta listesi** (`ustaListeAc`) haritayla değiştirilir. "Bulmacalar" girişleri `Cekicilik.ac("harita")` açar. Liste kodu silinmez, yalnız girişi kalkar. Ek A 16 gelirse liste yedek olarak kalabilir.

**Gezinme (§ 1.1'e not).** Çekirdeğin sayfası tek bir alt sayfadır. İçinde kendi sekmeleri vardır: Harita · Albüm · Rozetler · Süsler · Bilgi köşesi. Simit'in Ana ekranındaki sekme çubuğu şöyledir:
- 🏠 Ana (Simit)
- 🗺️ Harita → `ac("harita")`
- 📔 Albüm → `ac("album")`
- 📒 Defter → `defterAc()` (Simit)

Ana'daki diğer girişler:
- Günün bulmacası kartı → `ac("gunluk")`.
- Sandık şeridi → `ac("harita")`. Çekirdek sandık şeridini haritanın üstünde gösterir.
- ⚙️ → Simit'in küçük ayar menüsü (§ 1.1.3). Oradan şunlar açılır:
  - `ac("ayarlar")`: erişilebilirlik, ses, mola;
  - `ayarlarAc()`: müdavim adları;
  - `dilListeAc()`;
  - `ac("ogretmen")`: öğretmen ve veli.

  Çekirdeğin ayar sayfasında öğretmen girişi yok. Kapı sorusunu çekirdek sorar.

**Sandık (§ 1.3).**
- Her sandık çekirdekten bir eksik albüm parçası alır.
- `odul(i)` ayrıca çay, kalp ya da süs verir.
- Seri koruyucu yok (Ek A 2).

**Albüm (§ 1.4'e not).**
- Çekirdek dört yerde **rastgele bir eksik parça** verir: her sandıkta, her bölge sonunda, günlüğün ilk çözümünde ve `albumAraligi`'nda (1000, yani pratikte hiç).
- § 1.4.2'deki koşullar her parçanın **kesin yoludur**. Koşul gerçekleşince oyun `albumVer(id)` çağırır. Parça zaten varsa bir şey olmaz.
- **Spoiler kuralı:** rastgele hediye, bir hikâye bölümünün çıkartmasını oyuncu hikâyeyi okumadan önce getirebilir. Bu yüzden hikâye öğelerinin adı ve çizimi **olayı ele vermez**. Ad "Kırmızı Kalem · Bölüm 2" biçimindedir. Çizimde hikâyenin simgesi ve bölüm numarası olur, olay olmaz.
- Defter'deki hikâye metni yine yalnız `kayit.hikaye` ile açılır.
- Ek A 13 (`rastgele: false`) gelince müdavim, hikâye ve mahalle öğeleri rastgele havuzdan çıkarılır.

**Süsler (§ 2.5'e not).**
- Çekirdekte bir yuvada bir süs takılı olur. Beş yuva birlikte takılı kalabilir.
- Simit, takılı süsleri `susDegisti(takililar)` ve `Cekicilik.susTakililar()` ile okur.
- 0★ süs bedavadır: Kırmızı bere.
- Gizli ve mevsimlik süs yok (Ek A 14). Bu yüzden ödülle açılan süsler dükkânda da fiyatıyla görünür.

**Günlük ve paylaşım (§ 2.1–2.4'e not).**
- Çekirdeğin paylaşım metni **beş oyunda ortaktır**:
  ```
  🥯 Simit Sarayı · Günün bulmacası
  9 Aralık 2026 · ●●●○○
  ⭐⭐⭐  💡0  👣6
  🔥 Seri: 4
  ⬜⬜⬜🟩🟩🟩🟩
  ```
  Altına oyunun kendi adresi eklenir: `?gun=2026-12-09`. Bu dış bağlantı sayılmaz.
- `sure: 0` gönderildiği için ⏱ yazmaz. Simit'in sipariş satırı Ek A 11'i bekler.
- Seri kuralı çekirdeğindir: bir gün kaçarsa seri sıfırlanır, en uzun seri saklanır. `?gun=` ile oynanan geçmiş gün seriye sayılmaz.
- **`wa.me` kaldırılır.** Mesai özetindeki "Günümü paylaş" düğmesi şöyle çalışır:
  - `navigator.share` dosyayı paylaşabiliyorsa resim ve metin paylaşılır (bugünkü gibi);
  - yoksa resim indirilir ve metin `Cekicilik.paylas(metin)` ile panoya kopyalanır.

  `ui.indirildi` metni "Resim indirildi · Metin kopyalandı" olur, WhatsApp adı geçmez. 16 dilde güncellenir.
- `?bolum=` bağlantısını çekirdek okur ve adres çubuğunu temizler. `sw.js` bugün de `ignoreSearch: true` kullanıyor, bu korunur.
- `sw.js` güncellemesi:
  - `DOSYALAR` listesine `./cekicilik.js`, `./cekicilik.css` ve `./dil/cekim.js` eklenir;
  - `ONBELLEK` `"simit-sarayi-v4"` olur.

**Bilgi kartı zamanlaması (§ 3.1'e not).**
- `olay("mekanik", { id })`'i oyun **yalnız şu iki anda** çağırır:
  - usta kazanma kartı açıldıktan sonra;
  - mesai özeti açıldıktan sonra.
- Kart açılması için üç koşul gerekir: tetik o bölümde ya da mesaide gerçekleşmiş olmalı, kart daha önce görülmemiş olmalı (`Cekicilik.durum().kart[id]` yok) ve bir kazanmada en çok bir kart açılır.
- Böylece kart 90 saniyelik mesaiyi ve bulmacayı hiç bölmez.
- Bekleyen tetik kaydedilmez. Tetik bir sonraki gerçekleşişinde yeniden denenir.
- Kartlar Albüm › 💡 Bilgi köşesinde yeniden okunur.

**Öğretmen ekranı (§ 3.4'e not).** Çekirdeğin ekranında şunlar var:
- ilerleme (bölüm, yıldız, ipucusuz %, seri, günlük, rozetler);
- oynama süresi (bugün, bu hafta, 7 günlük sütunlar);
- beceriler;
- kazanılan rozetler;
- mola seçenekleri: `[0, 15, 20, 30, 45, 60]` dk.

Simit'e özgü bölümler Ek A 15'i (`ogretmenEk`) bekler: mesai özeti, mekanik bazında başarı ve "gerçek hava" ayarı. Gelene kadar bunlar yapılmaz.

**Mevsim.**
- Çekirdek `<html>` öğesine iki sınıf koyar: `ck-mevsim-kis`, `ck-mevsim-ilkbahar`, `ck-mevsim-yaz`, `ck-mevsim-sonbahar` sınıflarından biri ve yılbaşında `ck-yilbasi` (15 Aralık – 7 Ocak).
- Simit mevsimi `Cekicilik.mevsim()`'den okur: `{ ad, yilbasi }`. Canvas çizimleri (tente karı, ışıklar, atkılar) bu değere bakar (§ 2.6).

**CSS (§ 4.3'e not).** Çekirdek yalnız `--ck-*` değişkenlerini okur. Simit'in kendi renkleri `--simit-*` önekini alır. Bugünkü `--zemin`, `--krem`, `--altin` gibi adlar `--simit-zemin`, `--simit-krem`, `--simit-altin` olur. Böylece çekirdeğin değişken adları çakışmaz. Simit'in `:root` değerleri:

| Çekirdek değişkeni | Simit değeri | Not |
|---|---|---|
| `--ck-yuzey` | `#3a2216` | kart zemini (bugünkü pencere kahvesi) |
| `--ck-yuzey2` | `#2a1810` | iç kutu, bölge kutusu (`--zemin`) |
| `--ck-yazi` | `#fff4e2` | `--krem` |
| `--ck-soluk` | `rgba(255,244,226,.74)` | |
| `--ck-cizgi` | `rgba(255,244,226,.18)` | |
| `--ck-vurgu` | `#f6c453` | birincil düğme (`--altin`) |
| `--ck-vurgu-yazi` | `#2a1810` | birincil düğme yazısı |
| `--ck-vurgu2` | `#2aa3a3` | Kadıköy turkuazı, ikincil vurgu |
| `--ck-iyi` | `#5fcf80` | |
| `--ck-uyari` | `#ff7a6b` | `--kotu` biraz yumuşatıldı |
| `--ck-yildiz` | `#ffd45e` | |
| `--ck-perde` | `rgba(16,9,5,.66)` | |
| `--ck-golge` | `0 10px 28px rgba(0,0,0,.42)` | |
| `--ck-yaricap` | `22px` | |
| `--ck-sandik` | `#8a4b1b` | simit kabuğu kahvesi |
| `--ck-sandik-metal` | `#f6c453` | |
| `--ck-maskot` | `#ffffff` | yalnız yedek, Kaptan Simit'in kendi çizimi |
| `--ck-odak` | `#ffe08a` | `--altin2` |
| `--ck-nokta` | `#d6453d` | yeni öğe noktası (Balat kırmızısı) |
| `--ck-giris-zemin` | `rgba(26,15,10,.72)` | |
| `--ck-giris-cizgi` | `rgba(255,244,226,.18)` | |

- `--ck-yazi-tipi` verilmez: çekirdek oyunun yazı tipini miras alır.
- `--ck-olcek` verilmez: büyük yazıyı `ck-buyuk-yazi` sınıfı açar.
- `html.ck-yuksek-karsitlik` altında ikinci bir değer takımı yazılır (§ 3.5).

**Ayarlar.** Çekirdeğin ayarları şunlardır:
- büyük yazı, yüksek karşıtlık, renk koruma, az hareket, ses ve mola;
- ses ayarı `sesAyari` ile `kayit.ses`'e bağlıdır;
- `Cekicilik.azHareket()` işletim sisteminin tercihini de okur. Simit'in canvas hareketleri (sarsıntı, martı, vapur, yağış, çay buharı) buna uyar (§ 3.5).

Ses düzeyi ve titreşim ayarı Ek A 8'i bekler. Titreşim bugünkü gibi `titre()` ile çalışır.

---

# AŞAMA 1 — Harita, sandık, albüm, rozetler

## 1.1 Giriş noktaları ve ekran yapısı

### 1.1.1 İlke
- **Her ekranda tek birincil düğme** (altın, `.birincil`) ve en çok iki ikincil düğme olur. Bugünkü giriş ekranında 6 düğme alt alta duruyor (§ 4.8 madde 1).
- **Sekme çubuğu yalnız Ana ekranda.** Oyun içinde (mesai, usta) sekme çubuğu yoktur. Çıkış ⏸ düğmesinden yapılır.
- **Dokunma hedefi en az 44×44 px.** Sekmeler ve alt düğmeler en az 52 px yüksek olur. Bugün 375 px'te ölçülen 17 dokunma hedefinin hepsi 44 px'ten alçak. En alçağı tezgâh adı (22 px), en darları 34×36 simge düğmeleri (§ 4.8 madde 21).
- **Düğme metni tek satır.** Metin 375 px'te sığmazsa kısa anahtar kullanılır ya da düğme tam genişliğe alınır. Bugün "Sonraki bulmaca ▶" ve "Günümü paylaş" iki satıra kırılıyor.
- **İki kapı.** Mesai ve Usta bulmacası Ana'da iki ayrı kapıdır. Günlük kart ve sandık şeridi de Ana'da görünür, ama sessizdir: yanıp sönmez, yalnız yeni bir şey varsa noktası olur.

### 1.1.2 Gezinme haritası
```
Ana ─┬─ ▶ Mesaiye başla (birincil) → Mahalle seç (#hazir) → Mesai → Özet → [Sonraki mesai | 🏠 Ana]
     ├─ 🧩 Usta kartı → sıradaki bulmaca (ilk kezse kural kartı) → Kazanma → [Sonraki | ⏸ › 🗺️ Harita]
     ├─ 📅 Günün bulmacası kartı → ac("gunluk") → ▶ Oyna → Usta (günlük kip) → Günlük kazanma
     ├─ 🎁 Sandık şeridi → ac("harita") (çekirdeğin sandık şeridi haritanın üstünde)
     ├─ Sekme çubuğu: 🏠 Ana · 🗺️ Harita → ac("harita") · 📔 Albüm → ac("album") · 📒 Defter → defterAc()
     │     (Rozetler, Süsler, 💡 Bilgi köşesi çekirdek sayfasının kendi sekmeleridir)
     ├─ ⚙️ → Ayar menüsü: ♿ Erişilebilirlik ve ses → ac("ayarlar") · ✏️ Müdavim adları → ayarlarAc()
     │                    · 🎓 Öğretmen / veli → ac("ogretmen")
     └─ 🌐 → dilListeAc()
Oyun içi ⏸ ─ Mesai: Devam (birincil) · Mesaiyi baştan al · ⚙️ Ayarlar · 🏠 Ana
            └ Usta:  Devam (birincil) · 🗺️ Harita · ⚙️ Ayarlar · 🏠 Ana
```

### 1.1.3 Ana ekran — 375 px taslağı (bugünkü `#giris` katmanının yerine)
```
┌──────────────── 375 ────────────────┐
│ [🌐]                          [⚙️]  │  üst şerit 56 px, iki simge düğme 44×44
│        (simit logosu 72 px)          │
│          Simit Sarayı                │  32 px başlık (--simit-y6)
│   🕊 Kaptan (88 px) tente kenarında  │  balon: "Günaydın! Tezgâh seni bekliyor."
│ ┌─────────────────────────────────┐ │
│ │ 📅 Günün bulmacası  Salı ●●○○○  │ │  kart 64 px (usta 3 çözülünce görünür)
│ │    🔥 4 gün                   ›  │ │
│ └─────────────────────────────────┘ │
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃       ▶  Mesaiye başla          ┃ │  BİRİNCİL, 56 px, tam genişlik
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│ ┌─────────────────────────────────┐ │
│ │ 🧩 Usta bulmacası · Bulmaca 22   │ │  kart 72 px (ikincil görünüm)
│ │    ⛴️ Kadıköy İskelesi · ★ 57  › │ │
│ └─────────────────────────────────┘ │
│  🎁 Sonraki sandık  ▓▓▓▓▓▓░░ 57/70★ │  şerit 44 px (ilk yıldızdan sonra)
│        ▶ Nasıl oynanır? (izle)       │  metin düğmesi 44 px, yalnız ilk 2 mesai
├──────────────────────────────────────┤
│  🏠 Ana │ 🗺️ Harita │ 📔 Albüm │ 📒 Defter │  sekme çubuğu 64 px + güvenli alan
└──────────────────────────────────────┘
```
Ana ekranın kuralları:

**Logo ve başlık.** Logo, bugünkü `logoCiz` simididir, 72 px'e küçülür. `ui.giris1` ve `ui.giris2` tanıtım metni Ana'dan kalkar. Bunun yerine Kaptan'ın balonu konuşur. Bugün "aç." sözcüğü tek başına alt satıra düşüyor (§ 4.8 madde 1). Balon en çok 2 satırdır ve 6 sn sonra kendiliğinden küçülür.

**Usta kartı.**
- Dokununca doğrudan sıradaki bulmaca açılır: `ustaBaslat(ustaSiradaki())`. Haritaya gitmeden tek dokunuşla oyun başlar.
- İlk kez açılıyorsa (`ustaEnBuyuk() === 0`) önce resimli kural kartı gelir (§ 3.6).
- Kartta bölgenin adı ve simgesi yazar (§ 1.2.3).

**Günlük kart.** `ustaEnBuyuk() >= 3` olunca görünür. Böylece çocuk temel kuralı öğrenmiş olur. Kartın sağında bugünün zorluk noktaları ve seri görünür. Bugün çözüldüyse "✓ Çözüldü · ⭐⭐⭐" yazar.

**Sandık şeridi.** Toplam yıldız 1 olunca görünür. Açılmamış sandık varsa sağında 🎁 noktası olur.

**İlk açılış** (`kayit.mesai === 0` ve `ustaEnBuyuk() === 0`): yalnız logo, Kaptan, birincil düğme, usta kartı ve "Nasıl oynanır?" görünür. Sekme çubuğu yine vardır.

**⚙️ Ayar menüsü** küçük bir alt sayfadır. Satırları 56 px yüksek, simge + ad + ›:
- ♿ Erişilebilirlik ve ses
- ✏️ Müdavim adları
- 🎓 Öğretmen / veli

Tek birincil düğmesi "Kapat"tır. Bugünkü `b-ayarlar`, `b-giris-defter` ve `b-dil` düğmeleri bu menüye, sekme çubuğuna ve üst şeride dağılır.

**Ar (sağdan sola):** üst şeritte 🌐 sağa, ⚙️ sola geçer. Sekme sırası ayna olur. Kartlardaki "›" "‹" olur. Bugünkü giriş ekranı ar'da düzgün çalışıyor (`giris-ar-375.png`). Yeni öğeler de aynı `dir="rtl"` kurallarıyla sınanır.

### 1.1.4 Oyun ekranları — 375 px taslakları
**Mesai** (`oyun-375.png`'deki yerleşimin sadeleşmiş hâli):
```
┌──────────────── 375 ────────────────┐
│ [⏸] Tezgâhım ✏️           🌙4° [🔊] │  52 px · ⏸ ve 🔊 44×44 · hava çipi dokunulmaz
│      Balat · sabah                   │
│ ⏱ 81 ▓▓▓▓▓▓▓▓░░   💰 0  ❤ 0  ☕ 2   │  gösterge satırı 40 px
│ Sıradaki  [susam] [susam]            │  36 px
│ ─ tente ─ müşteriler ─ manzara ───── │  sahne (bugünkü oran)
│ ┌ tahta 5×6 ──────────────────────┐ │
│ └─────────────────────────────────┘ │
│        ··· balon alanı (en çok 2 satır, alt düğmelerin ÜSTÜNDE) ···
│            [ 💡 İpucu ]              │  alt şerit 60 px, düğme 52 px
└──────────────────────────────────────┘
```
- 📒 Defter ve 🌐 Dil oyun içi üst şeritten kalkar. Bunlar ⏸ menüsünden ve Ana'dan açılır.
- ⏸, bugünkü "Mola" düğmesinin yerine sol üste geçer. Alt şeritte yalnız İpucu kalır, böylece ipucu düğmesi büyür.
- Tezgâh adı (`#tezgah-ad`) bugün 22 px yüksek bir dokunma hedefi. Yeni yerleşimde ✏️ ile birlikte en az 44 px yüksek bir alan olur.
- **Balon alanı** (`#ipucu-balon`) alt şeridin hemen üstüne alınır: `bottom = alt şerit yüksekliği + 8 px`. Balon düğmelerin üstüne asla binmez. Bugün `oyun-1280.png`, `usta-oyun-375.png` ve `usta-oyun-1280.png`'de binme var.
- Para simgesi her yerde 💰 olur. Bugün HTML 🪙 ile başlıyor, `hudYaz` 💰 yazıyor.
- Kalp simgesi her yerde pembe ❤️ olur. Bugün özet ekranında beyaz harf, göstergede pembe çıkıyor.

**Usta bulmacası:**
```
┌──────────────── 375 ────────────────┐
│ [⏸] 🧩 Bulmaca 21               [🔊] │  52 px
│      ⛴️ Kadıköy İskelesi             │  bölge adı (eskiden "Hedef: sipari…" kesiliyordu)
│ 🎯 Siparişler │ 👣 0/6 ▓▓▓░ │ ★★★ ≤4 │  gösterge satırı 40 px: hedef çipi + hamle + yıldız sınırı
│ Fırın sırası [simit][simit][susam]…  │  36 px
│ ─ sahne: müşteri(ler) ve balonları ─ │
│ ┌ tahta 3×3 … 5×6 ────────────────┐ │
│ └─────────────────────────────────┘ │
│        ··· balon alanı ···            │
│  [ ↩ Geri al ] [ ⟲ Baştan ] [ 💡 İpucu ] │ 3 düğme, her biri ≥ 104×52 px
└──────────────────────────────────────┘
```
- Hedef üst şeritten gösterge satırındaki **hedef çipine** taşınır.
  - "Siparişleri ver" hedefinde 🎯 + "Siparişler" yazar.
  - "X yap" hedefinde 🎯 + ürünün 24 px resmi + adı görünür.
- "Bulmacalar" düğmesi alt şeritten kalkar. Harita ⏸ menüsünden açılır. Böylece alt şerit 4 düğmeden 3 düğmeye iner.
- Başlangıç balonu ("Hedef: … · ★★★ için en çok 4 hamle") balon alanında 3,6 sn görünür. Artık alt düğmeleri örtmez.
- **Günlük kipte** üst şerit "📅 Günün bulmacası" + ikinci satırda "Salı ●●○○○" olur.
- **Misafir kipte** üst şerit "👫 Arkadaş bulmacası 342" olur.

### 1.1.5 Kazanma ekranları — 375 px taslakları
**Usta kazanma** (bugünkü `#usta-kart` alt sayfası, `usta-kazandi-375.png`):
```
┌──────────────────────────────────────┐
│       🧩 BULMACA 21 · KADIKÖY         │  13 px, harf aralıklı
│          Tam bir usta!                │  24 px
│          ★    ★    ★                 │  40 px, sırayla yerine oturur (§ 4.5)
│    4 hamlede çözdün · En kısası 4!   │
│ (portre 56) "Ne akıllıca bir plan!"   │  konuşan: o bulmacanın müşterisi (müdavimse) ya da Kaptan
│ ┌──────────────────────────────────┐ │
│ │ ☕ +1 çay molası                  │ │
│ │ ★ 57 · 🎁 sandığa 13 yıldız kaldı │ │  sandık ilerlemesi buraya taşındı
│ └──────────────────────────────────┘ │
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃       Sonraki bulmaca ▶            ┃ │  BİRİNCİL, tam genişlik → tek satır
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│   [ ⟲ Baştan ]      [ 👫 Gönder ]    │  iki ikincil, yarım genişlik
└──────────────────────────────────────┘
```
**Övgü cümlesi.** Bugün övgüyü rastgele bir portre söylüyor (`uk.ov0–3`), bulmacayla ilgisi yok. Yeni kural: bulmacada bir müdavim müşteri varsa övgüyü o söyler. Yoksa Kaptan söyler (`kutla` ifadesi, § 4.2).

**Yıldız satırının altındaki cümle:**
- ★★★: "En kısası {n}!" (en kısa çözümü bulduğunu söyler)
- ★★: "Usta {n} hamlede çözüyor. Bir daha dener misin?"
- İpuçlu: "İpucuyla çözdün. Bir de kendi başına dene!"

Hepsi cesaretlendirici, hiçbiri azarlamaz.

**Bölge sonu.** Bölge sonu bulmacasında (20, 40 …) kartın üstünde önce çekirdeğin "Bölge tamamlandı" penceresi açılır (§ 1.2.4).

**Günlük kazanma** (aynı kart, günlük kip):
- Başlık "📅 Günün bulmacası çözüldü!" olur.
- Seri satırı eklenir: "🔥 4 gün oldu!"
- Birincil düğme "Tamam" olur ve Ana'ya döner. İkinciller "📤 Sonucu paylaş" (`Cekicilik.gunlukPaylas()`) ve "⟲ Baştan" olur.
- Günlükte "Sonraki bulmaca" yoktur.

**Mesai özeti** (`#ozet`, `ozet-375.png`):
```
│        MESAİ 3 · BALAT                │
│        Harika bir gün!   ★★☆         │
│  ┌──────┬──────┬──────┐               │
│  │ 😊 9 │ 💰 52│ ❤️ 10 │  sayı üstte 24 px, etiket altta 13 px
│  │müşteri│kazanç│ kalp │  "Kazanç · Bahşiş 9" satırı ikiye ayrılır, kırılma biter
│  └──────┴──────┴──────┘               │
│  (portre 72) hikâye kartı: "Kırmızı Kalem · 2. bölüm açıldı" [📖 Oku]
│ ┏━━━━━━━━━━━━ Sonraki mesai ━━━━━━━━━┓│  BİRİNCİL
│   [ 📤 Paylaş ]      [ 🏠 Ana ]        │  "Günümü paylaş" → "Paylaş" (tek satır)
```
- Hikâye bölümü özetin içinde bugünkü gibi okunur.
- Portreler 42 px'ten 72 px'e büyür.
- Uzun hikâye metni 375 px'te kart içinde kaydırılır. Düğmeler hep görünür kalır (yapışkan alt şerit).

### 1.1.6 Harita, Albüm, Defter — 375 px taslakları
**Harita ve Albüm** çekirdeğin sayfalarıdır. Simit'in verdiği şeyler:
- **Harita:**
  - üstte çekirdeğin sandık şeridi;
  - altında bölge kutuları. Her kutuda simge 46 px, bölge adı ve "Bulmaca 41–60" yazar. Sağda "★ 54/60" görünür;
  - düğümler 50 px, kutunun rengi temadan gelir (§ 1.2.2).
- **Albüm:**
  - 7 set kutusu, öğeler 52 px'te çizilir;
  - eksik öğe gölge ve "?" olarak görünür;
  - set ödülü kutunun üstünde yazar ("🎁 Ödül: 🎀 Ceviz tezgâh  ❤️ +5").

**Defter** (Simit'in, 4 sekme). Albüm "toplama" yeridir, Defter "okuma" yeridir:
- **Müdavimler:**
  - portre 56 px'ten 72 px'e büyür;
  - her hikâye bölümü için "📖 1. bölüm", "📖 2. bölüm" düğmeleri (her biri ≥ 44 px). Bugünkü anlamı belirsiz "📖 1" düğmesinin yerine geçer;
  - kalpler (♥♡♡) 12 px'ten 18 px'e büyür;
  - tanışılmamış müdavimlerde bugünkü bulanık portre ve "Henüz tanışmadın" kalır.
- **Ürünler:** zincir artık **değerle** yazılır (§ 3.6): "🥯 Simit (2) + 🥯 Simit (2) = Açma (4)". Bugün "2 + 2 = 3↓" yazıyor; bu, çocuğa yanlış toplama gösteriyor (§ 4.8 madde 16).
- **Mahalleler:** bugünkü gibi.
- **Tezgâh:** tezgâh adı, istatistikler (bugünkü `defterCiz` "tezgah") ve "🗺️ Usta: 21 bulmaca · ★ 57" satırı.

### 1.1.7 1280 px yerleşimi
- Oyun sütunu bugünkü gibi en çok 520 px kalır (`#uygulama`).
- **Yan boşluklar.** Bugün yanlar düz koyu (`giris-1280.png`, `oyun-1280.png`). Yeni hâlinde arkada tam pencere bir `#yan-zemin` canvas'ı olur:
  - o anki mahallenin manzarası çizilir (`manzaraCiz`). Ana ekranda Balat çizilir;
  - üstüne CSS `filter: blur(6px) brightness(.42)` uygulanır;
  - gökte 1–2 yavaş martı uçar. Az harekette martılar durur.
  - Canvas yalnız boyut ya da mahalle değişince yeniden çizilir.
- **Çekirdek sayfaları** 1280'de ortalanır, en çok 560 px genişlikte olur.
- **Tahtanın iki yanı.** Usta tahtası 3×3 olunca iki yanda boş tahta zemin kalıyor (`usta-oyun-1280.png`). Her yanda en az 120 px boşluk varsa süs eşyaları çizilir: solda bir çay bardağı (`bardakCiz`), sağda simit sepeti (`simitCiz` × 3). Bunlar dokunulmaz ve sesizdir.

## 1.2 Bölge haritası

### 1.2.1 Hesap
- 1000 bulmaca ÷ 20 = **50 bölge**. Bölge *k* (1–50), bulmaca `20(k−1)+1` … `20k` arasıdır.
- Tema = `(k−1) mod 10`, yer sırası = `⌊(k−1)/10⌋` (0–4).
- 10 tema × 5 yer = **50 farklı ad**. Hepsi gerçek İstanbul yerleri ya da fırının bölümleridir.
- Çekirdeğe 50 kayıt verildiği için 1–1000 arasında romen rakamı çıkmaz. 1000'den sonra çekirdek "Balat II" diye sürdürür.
- Temalar her 10 bölgede bir döner. Çocuk her 200 bulmacada İstanbul'u bir kez dolaşır; her turda aynı temanın yeni bir yerine gider.

### 1.2.2 On tema ve görsel kimlik
`renk` simge kutusunu ve bitmiş yolu boyar. `zemin` kutunun üstüne %28 saydamlıkla serilir (çekirdek `.ck-bolge::before`). Zeminler orta-koyu tonlardır. Krem yazının kutu üstündeki karşıtlığı 4.5:1'den az olmaz.

| # | Tema | `renk` | `zemin` | Simge | Görsel kimlik | Sahne işlevi (yeni) |
|---|---|---|---|---|---|---|
| 1 | Haliç Kıyısı | `#e2574e` | `#b8362e` | 🏘️ | Cumbalı renkli evler, tepede Kırmızı Mektep, Haliç'in sakin suyu | `sahneHalic`: `balatCiz` + alt şeritte su |
| 2 | Taş Fırın | `#d9822f` | `#a35a1c` | 🔥 | Kemerli taş fırın ağzı, turuncu ateş, kürek, susam ve pekmez | `sahneFirin`: yeni taş kemer + `simitCiz` tepsisi + kıvılcımlar |
| 3 | Kadıköy | `#2aa3a3` | `#1a7272` | ⛴️ | İskele, yanaşan vapur, karşıda Tarihi Yarımada silüeti | `sahneKadikoy`: `kadikoyCiz` + `vapurCiz` |
| 4 | Boğaz Kıyısı | `#4a8fd0` | `#285f91` | 🌉 | Asma köprü kemeri, yalılar, akıntı çizgileri, balıkçı teknesi | `sahneBogaz`: yeni köprü çizgisi + su + `vapurCiz` |
| 5 | Eminönü | `#5b7fe0` | `#3355ad` | 🎣 | Yeni Cami silüeti, Galata Köprüsü'nde oltalar, güvercinler | `sahneEminonu`: `eminonuCiz` |
| 6 | Galata ve Beyoğlu | `#9a6ad0` | `#6a4290` | 🗼 | Galata Kulesi, kırmızı nostaljik tramvay, merdivenli sokaklar, kediler | `sahneGalata`: kule (`eminonuCiz` içindeki kule, büyütülmüş) + tramvay |
| 7 | Üsküdar Kıyısı | `#f08a45` | `#c4652a` | 🌅 | Kız Kulesi, turuncu gün batımı, ahşap evler | `sahneUskudar`: turuncu gök (`gokCiz`) + deniz + kule |
| 8 | Adalar | `#52b46e` | `#357f4b` | 🚲 | Çam ağaçları, ahşap köşkler, bisikletler, berrak deniz | `sahneAdalar`: tepeler + köşk + bisiklet |
| 9 | Çarşılar | `#e0a530` | `#a87515` | 🧺 | Kubbeli çarşı kapısı, baharat külahları, lokum, fenerler | `sahneCarsi`: kemer + `kupCiz` lokum + üçgen baharat yığınları |
| 10 | Saraylar | `#c24767` | `#852740` | 🌷 | Saray kapısı, lale bahçesi, bakır kazanlar, saray tepsisi | `sahneSaray`: iki kuleli kapı + laleler + `urunCizHam(c, 7, …)` |

Ortak sahne kuralları:
- Bütün sahneler `sahne(c, 300, 150, t)` biçimindedir. `t` saniyedir.
- Gök `gokCiz` ile çizilir, her zaman **gündüz** ve açık havadır. Bölge kutlaması gece karanlığında olmaz.
- Kışın (`Cekicilik.mevsim().ad === "kis"`) çatılarda kar olur. Mahalle işlevlerinin `kar` parametresi bu iş için zaten var.

### 1.2.3 Elli bölge
Tablodaki kısaltmalar:
- **☕ +2:** `odul: { tur: "cay", miktar: 2 }`. Çay 9'sa `odul(i)` yerine `{ tur: "kalp", miktar: 3 }` döner. `odul` bölgede işlev olabilir.
- **❤ +10:** `{ tur: "kalp", miktar: 10 }`.
- **🎀:** `{ sus: id }`. Süs zaten açıksa yerine ❤ +10 verilir.
- **Albüm sütunu:** bölge sonunda oyunun `albumVer` ile verdiği kesin parçalar. Ayrıca çekirdek her bölge sonunda bir rastgele parça verir.

| # | Bulmaca | Ad | Tema | Sahnenin yere özgü ayrıntısı | Ödül | Albüm |
|---|---|---|---|---|---|---|
| 1 | 1–20 | Balat | Haliç | Renkli cumbalı evler; Nevin Öğretmen pencereden el sallar | ☕ +2 | Hatıra: Cumbalı ev |
| 2 | 21–40 | Fırın Kapısı | Taş Fırın | Fırının ağzında simitler kızarır, kürek uzanır | ☕ +2 | Hatıra: Altın simit |
| 3 | 41–60 | Kadıköy İskelesi | Kadıköy | Vapur yanaşır; Melis iskelede keman çalar (♪ yükselir) | ☕ +2 | Hatıra: Vapur maketi |
| 4 | 61–80 | Ortaköy | Boğaz | Kıyıdan Boğaz köprüsü; altından tekne geçer | ☕ +2 | Hatıra: Köprü kartpostalı |
| 5 | 81–100 | Eminönü İskelesi | Eminönü | Güvercinler havalanır; Rasim Reis oltasını sallar | ❤ +10 | Hatıra: Köprü oltası |
| 6 | 101–120 | Galata Kulesi | Galata | Kulenin tepesinde bayrak; bir kedi kuleye bakar | ☕ +2 | Hatıra: Galata Kulesi · Kedi: Tekir |
| 7 | 121–140 | Üsküdar İskelesi | Üsküdar | Gün batımında iskele; karşıda Kız Kulesi | ☕ +2 | Hatıra: Kız Kulesi |
| 8 | 141–160 | Kınalıada | Adalar | Kızıl tepeler, kıyıda bisiklet; Kaptan iskele babasına konar | ☕ +2 | Hatıra: Bisiklet zili |
| 9 | 161–180 | Mısır Çarşısı | Çarşılar | Renkli baharat külahları, lokum kutuları | ☕ +2 | Hatıra: Baharat kesesi |
| 10 | 181–200 | Topkapı Sarayı | Saraylar | İki kuleli saray kapısı, lale bahçesi | 🎀 Lale tente | Hatıra: Saray lalesi |
| 11 | 201–220 | Fener | Haliç | Tepede Kırmızı Mektep büyük; Haliç'te kayık | ☕ +2 | — |
| 12 | 221–240 | Hamur Teknesi | Taş Fırın | Hamur yoğrulur, halkalar tepsiye dizilir | ☕ +2 | — |
| 13 | 241–260 | Moda Sahili | Kadıköy | Sahilde çay bahçesi, pembe gün batımı | ☕ +2 | — |
| 14 | 261–280 | Arnavutköy | Boğaz | Ahşap yalılar, kıyıda akıntı çizgileri | ☕ +2 | — |
| 15 | 281–300 | Galata Köprüsü | Eminönü | Köprüde sıra sıra olta, altından vapur geçer | ❤ +10 | — |
| 16 | 301–320 | Karaköy | Galata | İskelede simitçi tablası; tablanın yanında kedi | ☕ +2 | Kedi: Sarman |
| 17 | 321–340 | Kız Kulesi | Üsküdar | Denizin ortasında kule, fener ışığı döner | ☕ +2 | — |
| 18 | 341–360 | Burgazada | Adalar | Küçük liman, çam ağaçları | ☕ +2 | — |
| 19 | 361–380 | Kapalıçarşı | Çarşılar | Kubbeli yollar, tavanda fenerler | ☕ +2 | — |
| 20 | 381–400 | Dolmabahçe Sarayı | Saraylar | Deniz kıyısında saray, saat kulesi | 🎀 Yıldızlı gece tentesi | — |
| 21 | 401–420 | Ayvansaray | Haliç | Eski şehir surları, dibinde bostan | ☕ +2 | — |
| 22 | 421–440 | Pekmez Kazanı | Taş Fırın | Büyük bakır kazanda üzüm pekmezi kaynar | ☕ +2 | — |
| 23 | 441–460 | Yeldeğirmeni | Kadıköy | Duvar resimli sokak, çatıda küçük yel değirmeni | ☕ +2 | — |
| 24 | 461–480 | Bebek | Boğaz | Koyda yelkenliler | ☕ +2 | — |
| 25 | 481–500 | Sirkeci Garı | Eminönü | Tarihi tren garı, buharlı tren | ❤ +10 | — |
| 26 | 501–520 | Tünel | Galata | Dünyanın en eski yeraltı trenlerinden biri, kırmızı vagon | ☕ +2 | Kedi: Van kedisi |
| 27 | 521–540 | Kuzguncuk | Üsküdar | Renkli ahşap evler, bostan | ☕ +2 | — |
| 28 | 541–560 | Heybeliada | Adalar | Çam ormanı, tepede eski okul binası | ☕ +2 | — |
| 29 | 561–580 | Tahtakale | Çarşılar | Kahve kokusu (buhar kıvrımları), el arabaları | ☕ +2 | — |
| 30 | 581–600 | Beylerbeyi Sarayı | Saraylar | Köprünün altında beyaz saray | 🎀 Çini tezgâh | — |
| 31 | 601–620 | Hasköy | Haliç | Haliç'te eski tersane, kayıklar | ☕ +2 | — |
| 32 | 621–640 | Susam Ambarı | Taş Fırın | Susam çuvalları, tavada kavrulan susam | ☕ +2 | — |
| 33 | 641–660 | Altıyol | Kadıköy | Meydanda boğa heykeli, kalabalık | ☕ +2 | — |
| 34 | 661–680 | Rumeli Hisarı | Boğaz | Üç büyük kule; Boğaz'ın en dar yerlerinden biri | ☕ +2 | — |
| 35 | 681–700 | Gülhane Parkı | Eminönü | Lale tarhları, ulu ağaçlar | ❤ +10 | — |
| 36 | 701–720 | İstiklal Caddesi | Galata | Kırmızı nostaljik tramvay çan çalarak geçer | ☕ +2 | Kedi: Duman |
| 37 | 721–740 | Salacak | Üsküdar | Sahilde gün batımı, karşıda Tarihi Yarımada | ☕ +2 | — |
| 38 | 741–760 | Sedef Adası | Adalar | Küçük ada, berrak deniz, kayalar | ☕ +2 | — |
| 39 | 761–780 | Mahmutpaşa | Çarşılar | Kumaş topları, rengârenk tezgâhlar | ☕ +2 | — |
| 40 | 781–800 | Yıldız Sarayı | Saraylar | Koru içinde köşkler, havuz | 🎀 Gökkuşağı tente | — |
| 41 | 801–820 | Pierre Loti | Haliç | Tepeden Haliç manzarası, teleferik kabini kayar | ☕ +2 | — |
| 42 | 821–840 | Odun Fırını | Taş Fırın | Odun ateşi, ilk sıcak simit tepsisi çıkar | ☕ +2 | — |
| 43 | 841–860 | Kalamış | Kadıköy | Yat limanı, parkta uçurtma | ☕ +2 | — |
| 44 | 861–880 | Sarıyer | Boğaz | Boğaz Karadeniz'e açılır, balıkçı tekneleri | ☕ +2 | — |
| 45 | 881–900 | Sultanahmet Meydanı | Eminönü | Dikilitaş, meydanda simitçi arabası | ❤ +10 | — |
| 46 | 901–920 | Cihangir | Galata | Merdivenli sokak, pencere önünde kediler | ☕ +2 | Kedi: Gece |
| 47 | 921–940 | Çengelköy | Üsküdar | Çınar altında çay, kıyıda bostan | ☕ +2 | — |
| 48 | 941–960 | Büyükada | Adalar | Tepeye çıkan çamlı yol, büyük ahşap köşkler | ☕ +2 | — |
| 49 | 961–980 | Vefa | Çarşılar | Boza dükkânı, leblebi | ☕ +2 | — |
| 50 | 981–1000 | Saray Mutfağı | Saraylar | Bakır kazanlar, ortada saray tepsisi; beş müdavim ve Kaptan alkışlar | 🎀 Altın usta başlığı | — |

Bölge simgesi temanın simgesidir (§ 1.2.2).

### 1.2.4 Bölge sonu sahnesi (20, 40 … 1000. bulmaca normal kipte kazanılınca)
1. Usta kazanma kartı açılır, yıldızlar oturur.
2. `Cekicilik.bekle(false)` ile çekirdeğin büyük **"Bölge tamamlandı"** penceresi gelir. İçinde şunlar var:
   - `sahne(c, 300, 150, t)`;
   - bölgenin adı;
   - ödül satırı (`odulVer` gösterimi).
3. Sahnenin akışı (4 sn döngü):
   - **0–1,2 sn:** Tema minyatürü belirir. Gök gündüzdür; martılar sağdan sola geçer.
   - **1,2–2,4 sn:** Kaptan soldan uçarak gelir. Gagasında o bölgenin hatırası vardır (ilk 10 bölge) ya da bir simit (diğerleri). Ortaya konar.
   - **2,4–4 sn:** Kaptan `kutla` ifadesine geçer: kanat çırpar, iki kez zıplar. Ardından susam pırıltıları saçılır.
     - Tema 1, 3 ve 5'te o mahallenin müdavimi (Nevin, Melis, Rasim) sağda `kisiCiz(..., "mutlu", ...)` ile el sallar.
     - Bölge 50'de beş müdavim yan yana durur.
4. Ses: `sesCal("kazan")`, ardından vapur düdüğü (`sesVapur`). Kaptan konunca bir martı sesi (`sesMarti`) gelir.
5. Bölge 6, 16, 26, 36 ve 46'da yeni kedi albüme gelince bildirim olarak çıkar. Kedi sahnede de belirir.

**Azaltılmış hareket:** sahne `t = 3` karesinde donar. Kaptan konmuş, hatıra yerinde durur. Ses yine çalar.

### 1.2.5 Harita çizim fikri
Haritayı çekirdek çizer. Simit'in katkısı:
- tema renkleri ve simgeler (§ 1.2.2);
- bölge sonu sahneleri.

Çekirdekte henüz olmayan şu fikirler Ek A 12'de bekler:
- **Düğüm işareti.** Zor bulmacalarda ⚡, çok zor bulmacalarda ⚡⚡ (`ustaRozet(no)`). Mekanik tanıtım bulmacalarında (11, 21, 41, 61, 81) 🆕. Bugünkü listedeki ⚡ işaretinin karşılığıdır.
- **Kutu zemini.** `zeminCiz(c, w, h)` ile kutunun arkasına %12 saydamlıkta yer silüeti çizilir: Galata Kulesi, köprü kemeri, kubbe, fırın kemeri.
- **Susam yolu.** Bitmiş yol çizgisi düz yerine noktalı çizilir; noktalar küçük susam tanelerine benzer.

### 1.2.6 Haritadan tekrar oynama ve takılınca geçme
- **Bitmiş düğüm** (`kayit.usta[no] > 0`) **tekrar** kipinde açılır. Yıldız iyileşirse kaydedilir. `bolum` sayacı artmaz; bölge ödülü ikinci kez gelmez (çekirdek `bolgeOdul`).
- **Şimdiki düğüm** (`ustaEnBuyuk() + 1`) **normal** kipte açılır.
- **Takılınca geçme.** Çekirdeğin haritası `seviye + 1` düğümünü kilitli gösterir. Bugünkü "bir sonrakine geçebilirsin" hakkı (`ustaAcik`) oyunun içinde sunulur:
  - Normal kipte bir bulmacada 3 kez "Baştan" denirse ya da 2 ipucu alınırsa, balon alanında Kaptan konuşur: "Zorlandın mı? İstersen sonrakine geç, buna sonra dönersin." Yanında ikincil bir "Sonrakine geç ›" düğmesi olur.
  - Düğme `ustaBaslat(no + 1, "normal")` açar.
  - Geçilen bulmaca haritada "geçilmiş, yıldızsız" görünür. Çekirdek `no < seviye` olduğu için düğümü bitmiş çizer, yıldızı 0 gösterir.
  - O düğüme dokununca bulmaca **normal** kipte açılır, çünkü `kayit.usta[no]` boştur. İlk çözümde `bolumBitti` gönderilir.
  - Geçilen bulmaca 20'nin katıysa bölge ödülü o bulmaca çözülünce gelir.
- **Kilitli düğüme dokunma.** Çekirdek bunu engeller. Simit ayrıca bir şey yapmaz.

## 1.3 Yıldız sandığı

### 1.3.1 Ekonomi
**Yıldız ve kese:**
- Toplam yıldız `T` = usta yıldızları (0–3000) + mesai yıldızları (mesai başına 0–3, sınırsız).
- Sandık eşikleri `T`'ye bakar.
- Süs almak `T`'yi düşürmez. Süsler çekirdeğin **kesesinden** harcanır: `T − harcanan`.

**Para (💰) ödül olarak verilmez:**
- Harcandığı hiçbir yer yok.
- Para yalnız mesaide kazanılır, mesai hedefleri ve "toplam kazanç / en iyi gün" istatistiği için kullanılır.
- Sandıktan para gelirse bu sayı çocuğun gerçekten tezgâhta kazandığı parayı göstermez. Öğretmen ve veli için anlamlı bir ekonomi sayısı bozulur.

**Kalp (❤️):**
- Kalp mahalle açar (Kadıköy 20, Eminönü 50) ve hiç harcanmaz.
- Bir mesai 9–14 kalp getirir. Sandık ve bölge kalbi bunun yanında küçük kalır.
- Yalnız usta oynayan çocuk için kalp, mahalle açmanın ikinci yoludur. İki kip arasında köprü kurar.
- İlk 5 sandık en çok 5 kalp verir, yani Kadıköy'ü tek başına açmaz.

**Çay (☕):**
- Çay 0–9 arasıdır. Mesaide süreyi bir kez uzatır.
- Usta oyuncusunun çayı çabuk dolar: 9 yıldız +1 çay eder.
- Bu yüzden çay ödülü çay doluysa kalbe çevrilir: ☕ +1 → ❤ +2, ☕ +2 → ❤ +3. Hiçbir ödül boşa gitmez. Kural `odul(i)` işlevinde, ödül seçilirken uygulanır. Böylece çekirdeğin gösterdiği ödülle verilen ödül aynı olur.

**Süs (🎀):**
- Bazı sandıklar, bölgeler ve setler süsü bedava açar.
- Süs zaten açıksa yerine kalp verilir: sandıkta ❤ +2, bölgede ❤ +10.

### 1.3.2 Eşikler ve ödüller
`esikler = [10, 25, 45, 70, 100, 135, 175, 220, 270, 325, 385, 450, 520, 595, 675, 760, 850, 945, 1045, 1145]`. Sonrasını çekirdek son aralıkla sürdürür: 1245, 1345 … 3000 yıldıza kadar **38 sandık** olur. Mesai yıldızlarıyla sandıklar 3000'den sonra da gelir.

Her sandık çekirdekten **bir eksik albüm parçası** da verir (`sandikAlbum: true`). Albüm doluysa yalnız aşağıdaki ödül verilir.

| Sandık (`i`) | Eşik (★) | Ödül (`odul(i)`) |
|---|---|---|
| 1 (0) | 10 | ☕ +1 |
| 2 (1) | 25 | ☕ +1 |
| 3 (2) | 45 | 🎀 Aşçı başlığı |
| 4 (3) | 70 | ☕ +1 |
| 5 (4) | 100 | ❤ +5 |
| 6 (5) | 135 | ☕ +1 |
| 7 (6) | 175 | 🎀 Lale bardak |
| 8 (7) | 220 | ☕ +1 |
| 9 (8) | 270 | ☕ +1 |
| 10 (9) | 325 | ❤ +5 |
| 11 (10) | 385 | ☕ +1 |
| 12 (11) | 450 | 🎀 Çini tabela |
| 13 (12) | 520 | ☕ +1 |
| 14 (13) | 595 | ☕ +1 |
| 15 (14) | 675 | ❤ +5 |
| 16–19 (15–18) | 760, 850, 945, 1045 | ☕ +1 |
| 20 (19) | 1145 | ❤ +5 |
| 21+ (20+) | +100 | `i % 5 === 4` ise ❤ +5, değilse ☕ +1 |

Kurallar:
- Her ☕ +1, çay 9'sa ❤ +2'ye döner.
- Her 🎀 süs zaten açıksa ❤ +2'ye döner.

İşlev biçimi (açıklama, kod değil):
1. `i` 2, 6 ya da 11'se: o süs açık değilse süs verilir.
2. Değilse `i % 5 === 4` ise ❤ +5 verilir.
3. Değilse çay 9'un altındaysa ☕ +1 verilir.
4. Hiçbiri değilse ❤ +2 verilir.

### 1.3.3 Sandık görünümü ve açılış
- Çekirdeğin sandığı Simit renkleriyle boyanır:
  - `--ck-sandik #8a4b1b`: pişmiş simit kabuğu;
  - `--ck-sandik-metal #f6c453`: altın kulp.
- Açılış sesi `sesCal("sandik")`: kısa bir hışırtı (`hisirti`), ardından çay bardağı tıkırtısı (`sesBardak`) ve üç notalık yükselen ton (523–659–784 Hz). Sesler `sesBitti`'deki akordan alınır.
- Kaptan sandık sayfasında `mutlu` ifadesiyle durur. Çekirdek ödül kartında maskotu çizer.

## 1.4 Albüm

### 1.4.1 Genel
- **7 set, 54 öğe.** Mevcut dört koleksiyon set olur: Ürünler, Müdavimler, Hikâyeler, Mahalleler. Üç yeni set eklenir: İstanbul Hatıraları, Fırın Aletleri, Sokak Kedileri. Mesai oynayan çocuk Ürünler, Müdavimler, Hikâyeler, Mahalleler ve Aletler setlerini doldurur.
- **Çizim.** Öğeler çekirdeğin ızgarasında **52 px**'te çizilir (`ogeResmi(o, acik, 52)`, dpr ile keskin). Çizimler kalın ve sadedir, 52 px'te okunur. Eksik öğeyi çekirdek gölgeye çevirir (`source-in`).
- **İpucu yok.** Çekirdekte öğe başına "nasıl kazanılır" metni yok (Ek A 17). O gelene kadar kazanma yolları Bilgi köşesindeki kısa bir "Albüm nasıl dolar?" kartında yazar. Bu kart yalnız okunur; bilgi kartı sayısına katılmaz, Defter › Tezgâh sekmesinde durur.
- **Set ödülleri** sabit nesnedir: `[{ sus }, { tur: "kalp", miktar: 5 }]`. Böylece çekirdek ödülü set kutusunda önizler. Süs zaten açıksa kalp yine gerçek bir ödüldür. Tek ayrık Sokak Kedileri setidir: ödülü `[{ tur: "kalp", miktar: 10 }]`, kedi oyunun kendi çizimidir.

### 1.4.2 Setler, öğeler, kazanım ve çizim
**Set A — Fırın Ürünleri** (`urunler`, 🥯, 7)

| id | Ad | Kesin yol | Çizim |
|---|---|---|---|
| `u1` … `u7` | Susam · Simit · Açma · Poğaça tepsisi · Börek tepsisi · Çay tepsisi · Saray tepsisi | O ürün **ilk kez yapıldığında**, mesaide ya da ustada. Birleştirme sonucu `lv` olunca `albumVer("u" + lv)` çağrılır. `u1` ilk oyunda verilir. | `c.translate(w/2, h/2); urunCizHam(c, lv, w)`. Bugünkü `urunGorsel` gibi. |

Set ödülü: 🎀 Ceviz tezgâh + ❤ +5.

**Set B — Müdavimler** (`mudavimler`, 💛, 5)

| id | Ad | Kesin yol | Çizim |
|---|---|---|---|
| `m-nevin`, `m-kerem`, `m-melis`, `m-sinan`, `m-rasim` | Müdavimin adı (`dil/isimler.js` ve `ayarlar.js` özel adı) | İlk tanışma. Mesai sonunda `kayit.tanisilan`'a eklenince verilir. | `portreCiz` gibi: krem daire içinde `kisiCiz(c, g, w/2, h·1.32, w·1.27, "mutlu", 0, null)`. Kırpma daireyle yapılır. |

Set ödülü: 🎀 Pirinç tabela + ❤ +5.

**Set C — Hikâyeler** (`hikayeler`, 📖, 15). Öğeler olayı ele vermez (§ 0.5 spoiler kuralı).

| id | Ad | Kesin yol | Çizim |
|---|---|---|---|
| `h-nevin-1..3` | Kırmızı Kalem · Bölüm 1/2/3 | `kayit.hikaye[id]` o adımı geçince (`mesaiBitir` → `s.hikaye`) | Mor zemin (`#efe4f7`) üstünde kırmızı kalem (`kisiCiz`'deki kalem kodu → `kalemCiz`), altta ●○○ / ●●○ / ●●● |
| `h-kerem-1..3` | Martı Kaptan · Bölüm 1/2/3 | aynı | Mavi zemin üstünde uçan martı silüeti (`martiCiz`, yeni; gökteki martı kodundan) + noktalar |
| `h-melis-1..3` | Simit Valsi · Bölüm 1/2/3 | aynı | Turuncu zemin üstünde keman (`kemanCiz`, `kisiCiz`'deki keman kodu) + ♪ + noktalar |
| `h-sinan-1..3` | Son Vapur · Bölüm 1/2/3 | aynı | Turkuaz zemin üstünde `vapurCiz` + noktalar |
| `h-rasim-1..3` | Köprüdeki Olta · Bölüm 1/2/3 | aynı | Lacivert zemin üstünde olta ve ip (`oltaCiz`, `kisiCiz`'deki olta kodu) + noktalar |

Set ödülü: 🎀 Yıldızlı gece tentesi + ❤ +5.

**Set D — Mahalleler** (`mahalleler`, 🧭, 3)

| id | Ad | Kesin yol | Çizim |
|---|---|---|---|
| `mh-balat` | Balat | İlk oyunda | Üstte üç dilim tente (`TENTE_RENK.balat`), altında `balatCiz`'in Kırmızı Mektep tepesi |
| `mh-kadikoy` | Kadıköy | `mahalleAcik("kadikoy")` olduğunda: mesai sonu ya da sandık/bölge kalbi | Turkuaz tente + deniz şeridi + küçük `vapurCiz` |
| `mh-eminonu` | Eminönü | `mahalleAcik("eminonu")` olduğunda | Mavi-altın tente + Yeni Cami kubbesi silüeti (`eminonuCiz`'den) |

Set ödülü: 🎀 Yaldızlı bardak + ❤ +5.

**Set E — İstanbul Hatıraları** (`istanbul`, 🗺️, 10). Kesin yol: bölge 1–10'un sonu, her tema için ilk bölge (§ 1.2.3).

| id | Ad | Bölge | Çizim (yeni küçük işlevler) |
|---|---|---|---|
| `i-halic` | Cumbalı ev | 1 | Pembe ahşap ev, çıkıntılı cumba, iki pencere |
| `i-firin` | Altın simit | 2 | `simitCiz` + altın gradyan + iki `yildiz4` pırıltı |
| `i-kadikoy` | Vapur maketi | 3 | `vapurCiz` (gündüz), altında dalga çizgisi |
| `i-bogaz` | Köprü kartpostalı | 4 | Beyaz çerçeveli kart: iki kule, asma halat eğrisi, mavi su |
| `i-eminonu` | Köprü oltası | 5 | `oltaCiz` + ucunda küçük balık |
| `i-galata` | Galata Kulesi | 6 | Konik külahlı taş kule, pencere halkası |
| `i-uskudar` | Kız Kulesi | 7 | Kayalık adacık üstünde küçük kule, turuncu gök |
| `i-adalar` | Bisiklet zili | 8 | Gümüş kubbe zil, kırmızı kol |
| `i-carsi` | Baharat kesesi | 9 | Bağcıklı bez kese, ağzından kırmızı ve sarı baharat |
| `i-saray` | Saray lalesi | 10 | İnce uzun Osmanlı lalesi, kırmızı, sivri yapraklar |

Set ödülü: 🎀 Gökkuşağı tente + ❤ +5.

**Set F — Fırın Aletleri** (`aletler`, 🧰, 8). Mesaiye bağlıdır. Mesai oynayan çocuk bu seti doldurur.

| id | Ad | Kesin yol (mesai) | Çizim (yeni) |
|---|---|---|---|
| `a-kurek` | Fırın küreği | İlk mesai bitti | Uzun tahta sap, yassı ağız, ağızda bir simit |
| `a-tabla` | Simitçi tablası | 5. mesai | Yuvarlak tepsi, üstünde 5 simit (`simitCiz`), altında kumaş simit |
| `a-zil` | Tezgâh zili | 10. mesai | Pirinç masa zili, üstte düğme |
| `a-oklava` | Oklava | Mesaide ilk takım siparişi verildi | İnce uzun tahta merdane, iki ucu yuvarlak |
| `a-pekmez` | Pekmez kabı | İlk kusursuz mesai | Cam kavanoz, koyu kızıl pekmez, tahta kaşık |
| `a-demlik` | Çaydanlık | İlk çay molası kullanıldı | Üst üste iki demlik (altta büyük su, üstte küçük demlik), yanında `bardakCiz` |
| `a-terazi` | Terazi | İlk rekor (`s.rekor`) | İki kefeli terazi; bir kefede simit, ötekinde 2 susam kâsesi (denge = değer) |
| `a-tekne` | Hamur teknesi | İlk 5'li servis serisi (`seriOdul`) | Tahta tekne, içinde kabarık hamur |

Set ödülü: 🎀 Çini tezgâh + ❤ +5.

**Set G — Sokak Kedileri** (`kediler`, 🐈, 6). Çizim: yeni `kediCiz(c, x, y, boy, tur, ifade, zm)`. Oturan kedi; büyük baş, iki üçgen kulak, kuyruk kıvrımı. Kedilerin her biri yalnız renkle değil **desenle** de ayrılır (renk körü dostu, § 3.5).

| id | Ad | Kesin yol | Desen |
|---|---|---|---|
| `k-tekir` | Tekir | Bölge 6 (Galata Kulesi) | Gri-kahve, alında "M" çizgisi, kuyrukta halkalar |
| `k-sarman` | Sarman | Bölge 16 (Karaköy) | Turuncu, sırtta kalın çizgiler |
| `k-van` | Van kedisi | Bölge 26 (Tünel) | Bembeyaz; bir gözü mavi, bir gözü kehribar |
| `k-duman` | Duman | Bölge 36 (İstiklal) | Düz gri, yeşil göz, desensiz |
| `k-gece` | Gece | Bölge 46 (Cihangir) | Siyah, sarı göz, kulak içi pembe |
| `k-pamuk` | Ankara kedisi | Günlükte 7 günlük seri (`Cekicilik.seri().uzunluk >= 7`) | Uzun beyaz tüy (kenarı tırtıklı), kabarık kuyruk |

Set ödülü: ❤ +10. Ayrıca set bitince tezgâhın köşesinde bir kedi uyumaya başlar. Bu kedi süs değildir (§ 2.5.2, § 4.1.5).

Kediler oyunda da görünür (§ 4.1.5).

### 1.4.3 Albüm sayıları
- A 7 + B 5 + C 15 + D 3 + E 10 + F 8 + G 6 = **54 öğe**, **7 set ödülü**.
- **Dolma hızı.** Çekirdeğin rastgele hediyeleri (38 sandık, 50 bölge, her günlük ilk çözüm) toplamda 54'ten fazladır. Bu yüzden düzenli oynayan çocukta albüm yaklaşık bulmaca 250–350 arasında dolar. Bu kabul edilir; setler ve süs ödülleri o noktada heyecan verir.
- Ek A 13 (`rastgele: false`) gelince B, C, D ve F rastgele havuzdan çıkar. O zaman albüm daha çok gerçek ilerlemeyle dolar.

## 1.5 Rozetler (25; çekirdek eşlemesi § 0.5)
Rozetler çekirdeğin rozet sayfasında simge + ad + kısa koşulla görünür (`ad`, `aciklama`). Kazanılmayanlarda ilerleme çubuğu olur ("7/10").

| # | Simge | Ad | Koşul (çocuğun gördüğü metin) | Tür |
|---|---|---|---|---|
| 1 | 🥯 | İlk Simit | İlk usta bulmacanı çöz. | ilerleme |
| 2 | 🧭 | Mahalle Çırağı | İlk bölgeyi bitir (Bulmaca 20). | ilerleme |
| 3 | 🗺️ | Şehir Gezgini | 10 bölge bitir. | ilerleme |
| 4 | 🏛️ | Saray Ustası | 50 bölgenin hepsini bitir. | ilerleme |
| 5 | ⭐ | Üç Yıldız | 10 bulmacada ★★★ al. | ustalık |
| 6 | 🌟 | Usta Eli | 100 bulmacada ★★★ al. | ustalık |
| 7 | ⚡ | Zor İş | 10 zor (⚡) bulmaca çöz. | ustalık |
| 8 | 🤔 | Kendi Kafam | 10 bulmacayı ipucusuz çöz. | ipucusuz |
| 9 | 🧠 | Akıl Fırını | 100 bulmacayı ipucusuz çöz. | ipucusuz |
| 10 | 🔥 | Üç Gün | Günün bulmacasını 3 gün üst üste çöz. | seri |
| 11 | 📆 | Bir Hafta | 7 gün üst üste çöz. | seri |
| 12 | 🏅 | Bir Ay | 30 gün üst üste çöz. | seri |
| 13 | 📅 | Günaydın Usta | İlk günün bulmacasını çöz. | günlük |
| 14 | 🗓️ | Cumartesi Ustası | Cumartesi bulmacasını çöz (en zoru!). | günlük |
| 15 | 🧺 | Tam Hafta | Bir haftanın Pazartesi–Cumartesi bulmacalarının hepsini çöz. | günlük |
| 16 | 🛎️ | İlk Mesai | İlk mesaini bitir. | ilerleme (mesai) |
| 17 | 😊 | Mahallenin Sevgilisi | 100 müşteriyi mutlu et. | ustalık (mesai) |
| 18 | ✨ | Kusursuz Mesai | Hiç müşteri kaçırmadan ve hata yapmadan bir mesai bitir. | ustalık (mesai) |
| 19 | 🤝 | Takım Oyuncusu | 10 takım siparişi ver. | beceri |
| 20 | 🌉 | Üç Mahalle | Eminönü'nü aç. | keşif |
| 21 | 📖 | Hikâye Dinleyici | Bir müdavimin hikâyesini sonuna kadar dinle. | keşif |
| 22 | 👫 | Misafir Usta | Arkadaşının gönderdiği bir bulmacayı çöz. | keşif |
| 23 | 💡 | Meraklı Çırak | 5 bilgi kartı oku. | eğitim |
| 24 | 🎓 | Bilge Simitçi | Bütün bilgi kartlarının sorusunu doğru cevapla. | eğitim |
| 25 | 📔 | Albüm Meraklısı | Bir albüm setini tamamla. | keşif |

Rozet kazanınca çekirdeğin bildirimi çıkar. Simit sesi kısa bir vapur düdüğüdür (`sesVapur`, 0,4 sn'ye kısaltılmış, § 4.6).

## 1.6 Aşama 1 kayıt ve geriye dönük hesap
**Okunur, yazılmaz:** `simit-sarayi-v1`.

**Toplam yıldız:** `ustaToplamYildiz() + kayit.yildiz`. İkisi de bugünkü alanlardır. Usta'da yıldız sistemi baştan beri var, ek kural gerekmez.

**Çekirdeğin kendiliğinden saydıkları.** Çekirdek `bolum`, `ucYildiz` ve `bolge` sayaçlarını `ilerleme()`'den kendisi geriye dönük sayar. Rozet 16, 17, 20 ve 21 koşullu olduğu için eski kayıttan kendiliğinden gelir.

**Geriye dönük albüm.** Kayıt yüklendikten sonra Ana ilk çizildiğinde bir kez yapılır. Aşağıdaki parçalar için `albumVer(id)` çağrılır; parça zaten varsa bir şey olmaz:
- **A:** `kayit.mesai >= 1` ya da `ustaEnBuyuk() >= 1` ise `u1` ve `u2`. Daha yüksek ürünlerin yapılıp yapılmadığı eski kayıttan bilinemez. Bunlar bir sonraki yapılışta gelir.
- **B:** `kayit.tanisilan`'daki her müdavim.
- **C:** `kayit.hikaye[id]` kaçsa, o kadar bölüm (1..adım).
- **D:** `mahalleAcik` olan her mahalle.
- **E ve G:** `ustaEnBuyuk() >= 20k` olan bölgelerin hatıraları (k = 1–10) ve kedileri (bölge 6, 16, 26, 36, 46).
- **F:** `kayit.mesai >= 1` ise `a-kurek`, `>= 5` ise `a-tabla`, `>= 10` ise `a-zil`. Diğer aletler eski kayıttan bilinemez, bir sonraki gerçekleşişte gelir.

**Geriye dönük işlemin kuralları:**
- Eski bölgelerin `odul`'ü (çay, kalp, süs) geriye dönük **verilmez**. Çekirdek bölge ödülünü yalnız `bolumBitti` ile verir. Eski oyuncu ilk 10 bölgenin hatıralarını yine alır.
- Bildirimler çekirdeğin sırasıyla çıkar. Toplu özet önerisi Ek A 9'un devamıdır.
- Geriye dönük işlem sırasında `Cekicilik.bekle(true)` çağrılır. Sonra bir kez `bekle(false)` çağrılır, böylece bildirimler Ana açılırken sırayla akar.

**Yeni kayda yazılanlar.** Hepsini çekirdek kendi alanlarında tutar:
- albüm, rozet, sandık, `bolgeOdul`;
- sayaçlar (`mesai`, `kusursuz`, `takimServis`, `zorBulmaca`, `cumartesi`, `tamHafta`, `geriAl`).

Simit'e özgü bir "oyun verisi" alanı gerekmez. Aşama 1 Ek A 10'u beklemez.

---

# AŞAMA 2 — Günlük, seri, paylaşım, bağlantı, süsler, mevsim

## 2.1 Günün bulmacası

### 2.1.1 Nasıl üretilir
Günlük bulmaca bir **usta bulmacasıdır**. Kuralı, tahtası ve yıldızları aynıdır. Tek fark: o gün dünyadaki bütün Simit Sarayı oyuncuları aynı bulmacayı çözer.

**1. Çekirdeğin verdiği bilgi.** Çekirdek her gün `gunlukBaslat(bilgi)` ile şunları verir:
- `anahtar`: "2026-12-09";
- `haftaGunu`: 0 Pazar … 6 Cumartesi;
- `no`: `gunlukBant[haftaGunu]`;
- `nokta`: zorluk noktası (1–5);
- `tohum`: `"simit-sarayi|gunluk|2026-12-09"` metninden türeyen sayı;
- `r()`: bu tohumla çalışan rastgele sayı üreteci.

Tohum yalnız tarihten ve oyun adından türer. Bu yüzden aynı tarih her cihazda aynı sayıyı verir.

**2. Kalıp bulmaca.**
- `kalip = bilgi.no + ⌊r() · 10⌋ − 4`. Böylece aynı hafta günü her hafta biraz farklı bir zorluk alır.
- Kalıp bir mekanik **tanıtım** bulmacasıysa (`ZORLUK.bilgi(kalip, USTA_MEK).tur === "yeni"`: 11, 21, 41, 61, 81) `kalip + 1` alınır. Tanıtım bulmacası tek mekanikli ve çok kolaydır; günün bulmacası olmaz.

**3. Ayar.** `ustaAyar(kalip)` kullanılır: tahta boyu, en kısa çözüm aralığı, mekanikler ve "düşündürme" farkı. Bunlar bugünkü bulmaca üreticisinden olduğu gibi gelir.

**4. Aday arama.** Yeni küçük işlev `ustaGunluk(bilgi)`, `ustaDene`'nin aynısıdır. Tek fark tohumdur:
- `k = 0, 1, 2 …` için `P = ustaAday(kalip, ustaAyarK(kalip, k), rastgele((bilgi.tohum + k · 7919) >>> 0))`.
- Aday, `ustaCoz` ile `USTA_BUTCE` bütçesinde doğrulanır. Kabul şartları `ustaDene`'ninkilerle aynıdır: en kısa çözüm aralıkta olmalı, fark şartı tutmalı.
- İlk uyan aday günün bulmacasıdır. `k ≥ 300` olursa `ustaAyarK` bugünkü gibi bir basamak kolaya iner (`USTA_YEDEK`).
- `ustaDene` değişmez. Böylece günün bulmacası 1000 bulmacadan birinin kopyası olmaz.

**5. Aynı sonuç.** Çözücünün bütçesi **düğüm sayısıdır**, saniye değildir. Hızlı ve yavaş cihaz aynı adayı kabul eder. Bugünkü 1000 bulmacanın her cihazda aynı olmasının nedeni de budur.

**6. Hazırlık.** Ana ekran açılınca bulmaca boşta hazırlanır (`requestIdleCallback`, `ustaOnceden` gibi). Oyuncu düğmeye bastığında bekleme olmaz.

Hafta günlerine göre kalıp aralıkları. Değerler bugünkü `ustaAyar` ile başsız Edge'de ölçüldü:

| Gün | `gunlukBant` | Kalıp | Nokta | Tahta | En kısa çözüm | Olası mekanikler |
|---|---|---|---|---|---|---|
| Pazartesi | 14 | 10–19 | ●○○○○ | 3×3 · 4×4 | 3–6 hamle | tek ürün yap · sipariş ver |
| Salı | 28 | 24–33 | ●●○○○ | 4×4 | 4–7 | + ikili takım |
| Çarşamba | 48 | 44–53 | ●●●○○ | 4×4 · 4×5 | 4–9 | + iki müşteri |
| Perşembe | 75 | 71–80 | ●●●○○ | 4×4 · 4×5 | 5–9 | + üçlü takım |
| Cuma | 120 | 116–125 | ●●●●○ | 4×5 | 6–11 | + saray tepsisi |
| Cumartesi | 190 | 186–195 | ●●●●● | 4×5 · 5×5 | 8–12 | hepsi (en zor) |
| Pazar | 60 | 56–65 | ●●●○○ | 4×4 · 4×5 | 4–8 | iki müşteri · takımlar (rahat gün) |

**Görülmemiş mekanik.** Cumartesi bulmacasında saray tepsisi olabilir. Oysa çocuk henüz bulmaca 81'e gelmemiş olabilir. Bulmaca başlamadan önce o mekaniğin **resimli kural kartı** gösterilir (§ 3.6). Kart, `ustaEnBuyuk()` o mekaniğin tanıtım numarasından küçükse çıkar. Herkes yine aynı bulmacayı çözer.

### 2.1.2 Akış
1. Ana'daki "📅 Günün bulmacası" kartı `Cekicilik.ac("gunluk")` açar. Çekirdeğin günlük sayfasında bugünün tarihi, zorluk noktaları, seri ve son 7 gün görünür. Tek birincil düğme "▶ Oyna"dır.
2. "▶ Oyna", `gunlukBaslat(bilgi)` çağırır. Simit `ustaBaslat(no, "gunluk")` ile günlük kipte açar.
3. Üst şeritte "📅 Günün bulmacası · Çarşamba ●●●○○" yazar.
   - Fırın sırası, müşteriler, alt düğmeler ve ipucu normal bulmacadaki gibidir.
   - ⏸ menüsünde "🗺️ Harita" yerine "📅 Günlük sayfası" vardır.
4. Kazanınca günlük kazanma kartı açılır (§ 1.1.5). Kart açılırken olaylar şu sırayla gider:
   - `bolumBitti` + `gunluk: bilgi.anahtar`;
   - sayaçlar (`cumartesi`, `tamHafta`, gerekirse `zorBulmaca` ve `takimServis`).
5. Bugün zaten çözüldüyse Ana'daki kart "✓ Çözüldü · ⭐⭐⭐" gösterir. Kart yine açılır:
   - çekirdeğin sayfasında sonuç ve "📤 Paylaş" görünür;
   - "⟲ Bir daha oyna" ikincil düğmesi bulmacayı yeniden açar. Bu oyun seriyi ve ödülü değiştirmez.

### 2.1.3 Ödül
- **Günün ilk çözümü:**
  - ☕ +1 çay (`min(9, …)`, § 0.2). Çay doluysa çay verilmez, bunun yerine kart "Çayın zaten dolu! ☕" der;
  - çekirdeğin rastgele albüm parçası.
- Günlük yıldızları `kayit.usta`'ya yazılmaz, bu yüzden toplam yıldıza ve sandığa sayılmaz. Günlük bulmacanın ödülü **seri, rozet ve albümdür**. Böylece günlüğü her gün yeniden oynayarak yıldız çoğaltılamaz.
- Rozetler: 10–15 (§ 1.5).
- 7 günlük seri, Sokak Kedileri setinden **Ankara kedisini** getirir (§ 1.4.2).

## 2.2 Seri
- **Kural** çekirdeğindir:
  - günün bulmacası çözülen her ardışık gün seriyi +1 yapar;
  - bir gün kaçarsa seri sıfırlanır;
  - en uzun seri ayrıca saklanır.
- `?gun=` ile oynanan **geçmiş gün** seriye sayılmaz.
- **Pazartesi kolay, Cumartesi en zor** (§ 2.1.1 tablosu). Pazar rahat bir gündür (●●●○○), hafta sonu aile ile birlikte oynamak için.
- **Gösterim:**
  - Ana kartında "🔥 4 gün";
  - günlük sayfasında son 7 gün kareleri. Çözülen gün 🟩 ve ✓, çözülmeyen ⬜ olur; renk tek başına bilgi taşımaz.
- **Kaybedince azar yok.** Seri sıfırlanırsa Kaptan der ki: "Yeni bir seri başlıyor! En uzun serin {n} gün, onu geçebilirsin." Kırmızı yazı ya da üzgün yüz kullanılmaz.
- Hafta sonu esnekliği (Cumartesi ve Pazar'dan biri yeter) ve seri koruyucu **Ek A 2**'de bekler. O gelene kadar çekirdeğin kuralı geçerlidir.

## 2.3 Paylaşım

### 2.3.1 Günlük sonucu
Çekirdeğin ortak metni kullanılır (§ 0.5). Örnek (9 Aralık 2026, Çarşamba):
```
🥯 Simit Sarayı · Günün bulmacası
9 Aralık 2026 · ●●●○○
⭐⭐⭐  💡0  👣6
🔥 Seri: 4
⬜⬜⬜🟩🟩🟩🟩
```
Satır satır anlamı:
1. Oyunun simgesi ve adı.
2. Tarih ve zorluk noktaları.
3. Kazanılan yıldızlar, kullanılan ipucu ve hamle sayısı.
4. Seri.
5. Son 7 gün.

Kurallar:
- Altına oyunun kendi adresi eklenir: `?gun=2026-12-09`. Arkadaş o bağlantıyla aynı günün bulmacasını çözer.
- Metinde **çözüm yoktur**: hangi kareden hangi kareye gidildiği yazmaz. Metin bulmacayı ele vermez.
- `navigator.share` varsa paylaşım menüsü açılır. Yoksa metin panoya kopyalanır ve "Kopyalandı ✓" bildirimi çıkar (`Cekicilik.paylas`).
- Simit'in sipariş satırı (ör. "🥯🥯🥐 · 🧑‍🍳 2 müşteri") **Ek A 11**'i bekler.

### 2.3.2 Mesai özeti
Bugünkü resimli paylaşım kartı (`paylasimKarti`) güzel ve kalır.

Metin:
```
Simit Sarayı'nda bugün 52 💰 kazandım, 9 müşteriyi mutlu ettim! ★★☆
```
Bu, bugünkü `ui.paylasMetin` şablonudur ve değişmez.

Davranış değişir:
- `navigator.share` dosya paylaşabiliyorsa resim ve metin paylaşılır (bugünkü gibi).
- Yoksa:
  - resim indirilir;
  - metin `Cekicilik.paylas(metin)` ile panoya kopyalanır;
  - bildirim "Resim indirildi · Metin kopyalandı" der (`ui.indirildi`, 16 dilde güncellenir).
- **`window.open("https://wa.me/…")` satırı silinir.** Bu bir dış bağlantıdır; 7–14 yaş için yasak.
- Düğme metni "📤 Günümü paylaş" yerine "📤 Paylaş" olur. 375 px'te tek satıra sığar (§ 4.8 madde 9).

### 2.3.3 Paylaşımın kuralları
- Ad, tezgâh adı, konum ve müdavim adları paylaşım metnine **girmez**.
- Paylaşım kartındaki tezgâh adı bugünkü gibi resimde kalır. Bunu çocuk kendi yazdığı için kabul edilir. Öğretmen ekranına bir uyarı satırı eklenir: "Paylaşılan resimde tezgâh adı görünür." (Ek A 15)
- Paylaşım her zaman çocuğun düğmesiyle başlar. Kendiliğinden paylaşım ya da "paylaş, ödül kazan" yoktur.

## 2.4 Arkadaş bağlantısı (`?bolum=342`)
**Bağlantıyı üretmek.** Usta kazanma kartındaki "👫 Gönder" düğmesi (§ 1.1.5) şu adımları izler:
1. `Cekicilik.baglantiUret({ bolum: no })` ile oyunun kendi adresine `?bolum=342` ekler.
2. Bağlantıyı `Cekicilik.paylas("🥯 Simit Sarayı · Bulmaca 342'yi çözebilir misin? 🧩", url)` ile paylaşır.

**Bağlantıyı açmak.** Çekirdek adresi okur ve adres çubuğunu temizler. Sonra `bolumAc(342, …)` çağırır. Simit kipi § 0.2'deki sırayla bulur:

| Arkadaşın durumu | Kip | Ne olur |
|---|---|---|
| 342'yi çözmüş | `tekrar` | Bulmaca açılır. Yıldızını iyileştirebilir. |
| 342 açık (`ustaAcik`) | `normal` | Sıradaki bulmacası gibi oynar. |
| 342 henüz açık değil | `misafir` | Bulmaca açılır ve oynanır. İlerlemesi **atlanmaz**. |

**Misafir kip:**
- Üst şeritte "👫 Arkadaş bulmacası 342" yazar.
- Kazanma kartı:
  - başlık "Arkadaşının bulmacasını çözdün!";
  - birincil düğme "Kendi bulmacama dön ▶". Bu düğme `ustaBaslat(ustaSiradaki())` açar;
  - yıldızlar gösterilir ama kaydedilmez. Kartta küçük bir not olur: "Bu bulmaca sırası gelince haritanda açılacak."
- Kayıt (§ 0.2):
  - `kayit.usta[342]` yazılmaz;
  - çay verilmez;
  - `bolumBitti` `misafir: true` ile gider. Bu, rozet 22'yi verir.
- Bulmaca 1000'den büyükse ya da sayı değilse "Bu bulmaca bulunamadı" balonu çıkar ve Ana açılır.

**Gizlilik.** Bağlantıda yalnız bulmaca numarası vardır. Ad, yıldız ve kimlik gibi bilgiler bağlantıya konmaz.

## 2.5 Süsler (yıldızla, parasız)

### 2.5.1 Yuvalar
| Yuva | `konum` | Nerede görünür |
|---|---|---|
| `tente` | `arka` | Mesai sahnesinin tentesi (`tenteCiz`), Ana ekrandaki tente kenarı, paylaşım kartı |
| `tabela` | `arka` | Tentenin altındaki tezgâh adı tabelası, Ana'da logo altı |
| `baslik` | `bas` | Oyuncunun simitçi portresi (`SIMITCI`, `portreOnbellek["sen"]`) ve **Kaptan'ın başı** (maskot `susler` alır) |
| `tezgah` | `arka` | Tahtanın zemini ve kenarı (mesai ve usta), 1280'de yan süsler |
| `bardak` | `el` | Çay göstergesindeki bardak, çay molası çizimi (`cayMolasiCiz`), sandık açılışında çay tıkırtısı resmi |

### 2.5.2 On iki süs
Fiyat çekirdeğin **kesesinden** düşer: toplam yıldız − harcanan (§ 1.3.1). Toplam fiyat **2120★**.

| id | Yuva | Ad | Fiyat | Başka yol | Çizim (`ciz(c, w, h)`, 52 px önizleme + oyundaki gerçek yeri) |
|---|---|---|---|---|---|
| `bere-kirmizi` | baslik | Kırmızı bere | 0 | Baştan açık | Yuvarlak kırmızı bere, tepede küçük ponpon |
| `basl-asci` | baslik | Aşçı başlığı | 30 | Sandık 3 | Beyaz, üstü üç kabarık bulut, altında bant |
| `bardak-lale` | bardak | Lale bardak | 40 | Sandık 7 | İnce belli bardak, üstünde kırmızı lale deseni; `bardakCiz` + desen |
| `tente-lale` | tente | Lale tente | 60 | Bölge 10 | Pembe-kırmızı dilimler, her dilimin ucunda lale silüeti |
| `tabela-cini` | tabela | Çini tabela | 90 | Sandık 12 | Beyaz zemin, mavi kenar, köşelerde çini çiçeği |
| `tezgah-cini` | tezgah | Çini tezgâh | 120 | Bölge 30, Aletler seti | Tahta zemini turkuaz-beyaz çini karolar, kenarda lacivert şerit |
| `tente-gece` | tente | Yıldızlı gece tentesi | 160 | Bölge 20, Hikâyeler seti | Lacivert dilimler, altın küçük yıldızlar (`yildiz4`), uçta ay |
| `tabela-pirinc` | tabela | Pirinç tabela | 200 | Müdavimler seti | Altın-pirinç levha, oyma kenar, iki perçin |
| `tezgah-ceviz` | tezgah | Ceviz tezgâh | 260 | Ürünler seti | Koyu ceviz damarları, cilalı parlama çizgisi |
| `tente-gokkusagi` | tente | Gökkuşağı tente | 300 | Bölge 40, Hatıralar seti | Yedi renk dilim; her dilimde renk adı yerine farklı küçük desen (nokta, çizgi, dalga…) |
| `bardak-yaldiz` | bardak | Yaldızlı bardak | 360 | Mahalleler seti | Bardak kenarında altın yaldız, altında altın tabak |
| `basl-usta` | baslik | Altın usta başlığı | 500 | Bölge 50 | Uzun aşçı başlığı, altın şerit, önünde küçük simit işareti |

**Tezgâh kedisi süs değildir.** Sokak Kedileri seti bitince tezgâhın köşesinde bir kedi uyumaya başlar (§ 4.1.5). Oyun bunu `Cekicilik.durum()`'dan set bitmiş mi diye okur. Kedi bir yuvaya takılmaz ve satın alınmaz. Ek A 14 gelince `dukkanda: false` bir süs olabilir.

Ek kurallar:
- Süsler mesai sırasında da görünür, ama oyunu etkilemez: süre, fiyat ve bahşiş değişmez. Süs **yalnız görünüştür**.
- Tente süsünde mahalle rengi tabelada küçük bir şerit olarak kalır. Böylece mahalleyi tanımak kolay olur.
- 375 px'te tente yazısı süsle birlikte de okunur. Dilim desenleri yazının arkasında %40 saydamdır.

### 2.5.3 Süs dükkânı
Dükkânı çekirdek gösterir (Albüm › Süsler sekmesi):
- yuva başına bir satır;
- her süs 52 px önizleme;
- altında fiyat ya da "✓ Takılı" yazar;
- kese yetmiyorsa "🔒 {n}★ daha" yazar. Kilit yalnız renkle gösterilmez, yazı ve simgeyle de gösterilir.

Simit'in katkısı **önizlemedir**. Süse dokununca 1,5 sn boyunca gerçek yerinde gösterilir: tente ve tabela küçük bir tezgâh resminde, başlık Kaptan'ın başında.

Satın alma "Takayım mı?" sorusuyla değil tek dokunuşla olur. Geri almak için başka bir süs takılır. Yıldız geri verilmez. Bunu dükkânın altında tek satır anlatır: "Yıldızların süs alınca bitmez; sandıklar toplam yıldızına bakar."

## 2.6 Mevsim (kendiliğinden)
Mevsimi çekirdek `Cekicilik.mevsim()` ile bildirir. Simit canvas çizimlerinde bu değere bakar.

**Kış (Aralık–Şubat), bugün:**
- **Tente:** dilimlerin üstünde 4–6 px kalınlıkta kar şeridi. Uçlarında küçük buz sarkıtları olur. Tente ve kar renkleri farklı ışıklıktadır, beyaz kenar çizgisi vardır.
- **Manzara:** `balatCiz`, `kadikoyCiz` ve `eminonuCiz` **`kar = true`** ile çizilir. Bu parametre bugün de var: çatılarda kar, sokak lambası halesi.
- **Yağış:** gökte seyrek kar (`yagisCiz` kar kipinde). Az harekette kar taneleri durur.
- **Müşteriler:** `kisiCiz`'in `atki` aksesuarı %50 olasılıkla eklenir. Atkı rengi müşterinin ceket rengine karşıt seçilir.
- **Kaptan:** kırmızı atkı takar (§ 4.2).
- **Bardak:** çay molasında bardağın yanında bir salep fincanı belirir, üstünde tarçın noktaları olur. Bilgi kartı "kis" bu anı tetikleyebilir.
- **Albüm ve harita:** bölge kutularının üst kenarında ince kar şeridi (`zemin` üstüne CSS `::after`, `ck-mevsim-kis` altında).

**Yılbaşı (15 Aralık – 7 Ocak, `ck-yilbasi`):**
- **Tente:** dilimlerin altında renkli küçük ampuller (kırmızı, sarı, yeşil, mavi). Her renk ayrı biçimdedir: daire, yıldız, damla, kare. Az harekette yanıp sönmez, sabit yanar.
- **Tabela:** köşede bir çam dalı ve kırmızı fiyonk.
- **Logo:** Ana'daki simit logosunun üstünde kırmızı fiyonk.
- **1 Ocak:** Ana açılınca bir kez, 2 sn süren küçük havai fişek gelir (`parcaEfekt`). Kaptan "Mutlu yıllar!" der. Az harekette havai fişek yerine sabit bir yıldız süsü çizilir.
- **Dil:** metinler "yeni yıl" der. Dinî bayram adı kullanılmaz; 16 dilde de aynı tarafsızlık.

**Öbür mevsimler (kısaca):**

| Mevsim | Simit'teki işaretler |
|---|---|
| İlkbahar (Mart–Mayıs) | Kaldırımda lale saksıları, ağaçlarda erguvan pembesi, havada seyrek çiçek yaprağı. Kerem'in hikâyesindeki yuva dönemi (martı yavruları bilgisi). |
| Yaz (Haziran–Ağustos) | Denizde parıltı noktaları, martı sayısı 2'den 4'e çıkar, müşterilerde şapka ve güneş gözlüğü, bardak yanında ayran. |
| Sonbahar (Eylül–Kasım) | Kaldırımda sarı-turuncu yapraklar, tezgâhın yanında közde kestane arabası, rüzgârla uçan yaprak. |

Ek kurallar:
- Mevsim oyunu değiştirmez: süre, fiyat ve zorluk aynı kalır.
- **Gerçek saat ve başlık.** Mesai başlığı "Balat Sabahı" diyor, sahne ise gerçek havadan gece çiziliyor (§ 4.8 madde 4). Başlık sahnenin gününe uyar: gece ise "Balat Akşamı". Gerçek hava kapalıyken (§ 4.8 madde 20) gündüz-gece cihazın saatinden bulunur. Bu, dış istek değildir.
- Güney yarımküre seçeneği **Ek A 3**'te bekler.

## 2.7 Aşama 2 kayıt
- Seri, günlük sonuçlar, süsler ve harcanan yıldız çekirdeğin anahtarındadır (`simit-sarayi-cekim-v1`).
- `simit-sarayi-v1`'e yeni olarak yalnız günlük ilk çözümün +1 çayı yazılır. Bu, oyunun bugünkü `cay` alanıdır (§ 0.2).
- Süs takılınca oyunun önbellekleri temizlenir (`susDegisti`), kayda bir şey yazılmaz.

---

# AŞAMA 3 — Eğitim ve erişilebilirlik

## 3.1 Bilgi kartları (14)

### 3.1.1 Kurallar
- **Sunucu Kaptan'dır.** Kart penceresinde Kaptan solda durur, metin onun balonundadır (§ 4.2).
  - Kaptan kart açılınca `bekle` ifadesindedir.
  - Doğru cevapta `mutlu` olur, yanlış cevapta `üzgün` yerine **düşünceli** olur: kanadını çenesine koyar.
- **Ne zaman açılır.** Kart yalnız usta kazanma kartından ya da mesai özetinden sonra açılır (§ 0.5 "Bilgi kartı zamanlaması"). Bir kazanmada en çok bir kart açılır. Bulmaca ve 90 saniyelik mesai hiç bölünmez.
- **Kartın parçaları:** çekirdeğin alanlarıyla şunlar:
  - `simge`, `baslik`;
  - `metin`: en çok 2 kısa cümle;
  - `hayat`: gerçek hayattan bir bağ, tek cümle;
  - `soru`: 3 şıklı mini soru.
- **Yanlış cevapta ceza yok.** Çekirdek "Bir daha bak!" der, çocuk yeniden seçer. Doğru cevap rozet 24'e ve beceri puanına sayılır.
- **Yeniden okuma.** Kartlar Albüm › 💡 Bilgi köşesinde durur.
- Karta resim koymak (ör. ikiye katlanan simit çizimi) **Ek A 5**'i bekler.

### 3.1.2 Kart listesi
| # | `id` = `mekanik` | Simge | Beceri | Tetik (oyunun `olay("mekanik", { id })` gönderdiği an) | Başlık |
|---|---|---|---|---|---|
| 1 | `komsu` | 🧭 | uzamsal | Usta bulmacası 1 kazanılınca | Yan yana kareler |
| 2 | `sira` | 📋 | planlama | Usta 2 kazanılınca ya da ilk mesai özetinde | Fırın sırası |
| 3 | `ikiyeKatla` | 🔁 | örüntü | İlk kez açma (ürün 3) yapılan bulmaca ya da mesaiden sonra | İki katına |
| 4 | `enAz` | ⭐ | mantık | İlk ★★★ | En kısa yol |
| 5 | `fiyat` | 💰 | mantık | İlk mesai özeti (o anda `sira` görüldüyse, değilse ikinci mesai) | Değer ve fiyat |
| 6 | `bahsis` | 🪙 | sabır | Bir mesaide toplam bahşiş ≥ 3 | Bahşiş |
| 7 | `takim` | 🧺 | planlama | Usta 21 kazanılınca ya da mesaide ilk takım siparişi | Takım sipariş |
| 8 | `ikiMusteri` | 👫 | planlama | Usta 41 kazanılınca | İki müşteri |
| 9 | `takim3` | 🧩 | uzamsal | Usta 61 kazanılınca | Üçlü takım |
| 10 | `saray` | 👑 | örüntü | Usta 81 kazanılınca ya da ilk saray tepsisi (ürün 7) | Saray tepsisi |
| 11 | `cay` | ☕ | sabır | Mesaide ilk çay molası kullanılınca | Çay molası |
| 12 | `simit` | 🥯 | planlama | Bölge 2 bitince (bulmaca 40) ya da 10. mesai | Simit nasıl yapılır? |
| 13 | `bogaz` | 🌉 | uzamsal | Kadıköy açılınca ya da bölge 3 bitince | İki kıtanın şehri |
| 14 | `kis` | ❄️ | örüntü | Kış mevsiminde ilk kazanma (usta ya da mesai); kış gelmeden bölge 5 biterse orada (hangisi önce) | Mevsimler sırayla gelir |

### 3.1.3 Kart metinleri
Doğru şık ✓ ile gösterildi. Çekirdekte `dogru` alanı şıkkın sırasıdır (0'dan başlar).

**1. Yan yana kareler** (`komsu`)
- Metin: "Bir ürünü yalnız yanındaki kareye taşıyabilirsin: yukarı, aşağı, sağa ya da sola. Çapraz gidemez."
- Hayatta: "Satrançta kale de böyle gider: hep düz, hiç çapraz."
- Soru: "3×3 tahtada ortadaki karenin kaç yan komşusu var?" · 2 · **4 ✓** · 8

**2. Fırın sırası** (`sira`)
- Metin: "Fırından çıkacak ürünler sırayla bekler. Bir ürünü taşıyınca boşalan kareye sıradaki düşer."
- Hayatta: "Otobüs durağındaki sıra gibi: önce gelen önce biner."
- Soru: "Sıra: simit, susam, açma. Bir ürün taşıdın. Boşalan kareye ne düşer?" · **Simit ✓** · Susam · Açma

**3. İki katına** (`ikiyeKatla`)
- Metin: "İki aynı ürün birleşince bir üst ürün olur ve değeri iki katına çıkar: susam 1, simit 2, açma 4, poğaça 8."
- Hayatta: "Bir kâğıdı ikiye katlarsan 2 kat olur, bir daha katlarsan 4 kat."
- Soru: "Poğaça tepsisi kaç susam eder?" · 4 · 6 · **8 ✓**

**4. En kısa yol** (`enAz`)
- Metin: "Usta her bulmacanın en kısa çözümünü bilir. O kadar hamlede çözersen ★★★, bir fazlasında ★★ alırsın."
- Hayatta: "Okula giden en kısa yolu bilen sabah daha çok uyur."
- Soru: "En kısa çözüm 4 hamle. Sen 5 hamlede çözdün. Kaç yıldız alırsın?" · ★ · **★★ ✓** · ★★★

**5. Değer ve fiyat** (`fiyat`)
- Metin: "Bir ürünün fiyatı, onu yapan iki ürünün toplamıdır. İki simit bir açma eder."
- Hayatta: "Paralarda da böyle: iki yarım lira bir lira eder."
- Soru: "Hangisi daha değerli: 2 simit mi, 1 açma mı?" · 2 simit · 1 açma · **İkisi aynı ✓**

**6. Bahşiş** (`bahsis`)
- Metin: "Müşteriyi çok bekletmeden mutlu edersen bahşiş bırakır. Müdavimler ve takım isteyenler daha çok bırakır."
- Hayatta: "Güler yüzlü ve hızlı bir esnafa herkes yine gelir."
- Soru: "Hangi müşteri daha çok bahşiş bırakır?" · **Hemen hizmet ettiğin ✓** · Çok beklettiğin · İkisi aynı

**7. Takım sipariş** (`takim`)
- Metin: "Bazı müşteriler birkaç ürünü birlikte ister. Hepsi tahtada hazır olunca birini müşteriye sürükle, öbürleri de gelir."
- Hayatta: "Kahvaltı sofrası gibi: çay, simit ve peynir birlikte gelince tamam olur."
- Soru: "Müşteri simit ve açma istiyor. Tahtada yalnız simit var. Ne yaparsın?" · Simidi hemen veririm · **Önce açmayı yaparım ✓** · Müşteriyi gönderirim

**8. İki müşteri** (`ikiMusteri`)
- Metin: "İki müşteri birden bekleyebilir. Hangisini önce hazırlayacağını sen seçersin."
- Hayatta: "Ödevlerini sıraya koymak gibi: kısa olanı önce bitirince gerisi rahatlar."
- Soru: "Biri simit, öbürü poğaça istiyor. Hangisi daha az hamlede hazır olur?" · **Simit ✓** · Poğaça · İkisi aynı

**9. Üçlü takım** (`takim3`)
- Metin: "Üçlü takımda bir ürünü müşteriye sürüklersin. Öbür parçalar ona en yakın karelerden alınır."
- Hayatta: "Markette en yakın raftan almak zaman kazandırır."
- Soru: "Açmayı sürüklüyorsun. Tahtada iki simit var: biri 1 kare, öbürü 3 kare uzakta. Hangisi alınır?" · **Yakın olan ✓** · Uzak olan · İkisi de

**10. Saray tepsisi** (`saray`)
- Metin: "Saray tepsisi en büyük üründür ve 64 susam eder. Susamdan başlayıp altı kez iki katına çıkarsın."
- Hayatta: "Her karede buğdayı iki katına çıkaran satranç masalını duydun mu? Sonunda dağ gibi buğday olur!"
- Soru: "Bir saray tepsisi kaç simit eder?" · 16 · **32 ✓** · 64

**11. Çay molası** (`cay`)
- Metin: "Süre biterken bir bardak çay içersin ve mesaiye 10 saniye eklenir. Çayı usta yıldızlarıyla ve kusursuz mesailerle kazanırsın."
- Hayatta: "Türkiye'de çay ince belli bardakta içilir; çaydanlıkta iki demlik üst üste durur."
- Soru: "Çay molası mesaiye kaç saniye ekler?" · 5 · **10 ✓** · 20

**12. Simit nasıl yapılır?** (`simit`)
- Metin: "Hamur burulup halka yapılır. Halka pekmezli suya batırılır, susama bulanır ve taş fırında pişer."
- Hayatta: "Yemek tarifi de bir plandır: adımların sırası değişirse sonuç değişir."
- Soru: "Simit susama bulanmadan önce neye batırılır?" · **Pekmezli suya ✓** · Süte · Bala

**13. İki kıtanın şehri** (`bogaz`)
- Metin: "İstanbul'u Boğaz ikiye ayırır. Balat ve Eminönü Avrupa'da, Kadıköy Asya'dadır."
- Hayatta: "Vapura binip bir kıtadan öbürüne yarım saatte geçebilirsin."
- Soru: "Kadıköy hangi kıtadadır?" · Avrupa · **Asya ✓** · Afrika

**14. Mevsimler sırayla gelir** (`kis`)
- Metin: "Kış, ilkbahar, yaz, sonbahar, sonra yine kış. Mevsimler hep aynı sırayla döner."
- Hayatta: "Kışın simitçiler salep de satar. Salep bir orkide çiçeğinin kökünden yapılır."
- Soru: "Kıştan sonra hangi mevsim gelir?" · Sonbahar · **İlkbahar ✓** · Yaz

Metinlerin doğruluğu koddan denetlendi:
- **Değerler:** susam 1, simit 2, açma 4, poğaça 8 … saray 64.
- **Fiyat:** `FIYAT[2] = 2`, `FIYAT[3] = 4`.
- **Yıldız:** `P.yildiz = [limit, enAz + 1, enAz]`.
- **Komşu:** `ustaKomsu`, 4 yön.
- **Sıra:** `ustaUygula`, boşalan kareye `sira[d]` düşer.
- **En yakın parça:** `takimSec`, Manhattan uzaklığı.
- **Bahşiş:** sabır oranı, müdavim +2, takım +%25.
- **Çay:** `cayMolasiCiz`, +10 sn.

## 3.2 Beceri eşlemesi
Çekirdeğin beş becerisi Simit'te şu işlere karşılık gelir:

| Beceri | Oyunda nerede | Puan veren olaylar |
|---|---|---|
| 🧠 Mantık | Değer zinciri, en kısa çözüm, fiyat ve hedef karşılaştırma | Bulmaca çözmek (★★★ ile fazlası), mesaide kazanç hedefi |
| 🗺️ Planlama | Fırın sırası, takım siparişleri, iki müşteri, mesai hedefi | "Ver" hedefli bulmaca, takım, mesai müşteri hedefi |
| 🧭 Uzamsal | Yan kareler, en yakın parça, büyük tahta, İstanbul haritası | 4×4 ve 5×5 tahtalar, hatasız mesai |
| 🔁 Örüntü | İki katına zinciri, saray tepsisi, mevsimler | Büyük ürünlü siparişler, mesaide büyük ürün |
| 🌱 Sabır | İpucusuz çözmek, baştan denemek, müşteriyi kaçırmamak | İpucusuz çözüm, "Baştan", kaçansız mesai |

`beceriPuani(olay, veri)` ne döndürür (her beceri olay başına en çok 5):

| Olay | Dönüş |
|---|---|
| `bolumBitti` (normal ve günlük) | `mantik` +1, ★★★ ise +2 · `planlama` +1 hedef "ver" ise, +1 daha sipariş takımsa · `uzamsal` +1 tahta ≥ 4×4 ise, +2 tahta ≥ 5×5 ise · `oruntu` +1 hedef ya da siparişte ürün ≥ 5 (börek tepsisi) varsa · `sabir` +2 ipucusuz ise, +1 geri alma kullanıp yine ★★★ ise |
| `bolumBitti` + `misafir` | `{}`. Aynı bağlantı tekrar tekrar açılabilir, beceri şişmesin. |
| `mesai` | `planlama` +1, +1 müşteri hedefi tuttuysa, +1 takım verildiyse · `mantik` +1 kazanç hedefi tuttuysa · `sabir` +1 hiç müşteri kaçmadıysa · `uzamsal` +1 hiç hata yoksa · `oruntu` +1 en üst ürün ≥ 5 ise |
| `tekrar` | `sabir` +1 |
| `haritaTekrar` | `sabir` +1 |
| `kartDogru` | çekirdeğin varsayılanı: kartın becerisine +3 |
| `ipucu` ve öbür sayaçlar | `{}` |

- Tahta boyu ve sipariş `veri`'de gelmez. `beceriPuani` bunları açık bulmacadan (`usta.P`) okur. Olay kazanınca hemen gönderildiği için açık bulmaca odur.
- Geri alma bilgisi (`usta.gecmis` kullanıldı mı) yine `usta`'dan okunur.

## 3.3 İpucu ve ipucusuz oran
- **Usta'da ipucu:** `ustaIpucu` en kısa çözümün sıradaki hamlesini parlatır (`ipucuVurgu`). Çözümü söylemez, yalnız bir adımı gösterir.
  - İpucu ile en çok ★★ alınır (`ustaYildizHesap`). Bunu ipucu düğmesinin altında küçük bir yazı söyler: "İpucuyla en çok ★★". Çocuk bilerek seçer.
  - Her ipucu `olay("ipucu")` gönderir. `bolumBitti`'nin `ipucu` alanı sayıyı taşır. Çekirdek ipucusuz oranını buradan hesaplar.
- **İkinci ipucunda** Kaptan "sonrakine geç" önerisini yapar (§ 1.2.6). Çocuk takılıp kalmaz.
- **Mesaide ipucu:** bugünkü gibi birleşecek iki ürünü gösterir (`ipucuCiz`). Mesai yıldızlarını etkilemez, oran hesabına girmez.

## 3.4 Öğretmen / veli ekranı
**Giriş.** Ana › ⚙️ › 🎓 Öğretmen / veli → `Cekicilik.ac("ogretmen")`. Kapı sorusunu çekirdek sorar (çarpma). Çocuk yanlışlıkla girmez; girse de zararı olmaz.

**Çekirdeğin bugünkü içeriği:**
- ilerleme: bölüm, yıldız, ipucusuz yüzdesi, seri, günlük, rozet sayısı;
- oynama süresi: bugün, bu hafta, son 7 günün sütunları;
- beceriler: beş çubuk;
- kazanılan rozetler;
- mola hatırlatıcısı: 0 · 15 · 20 · 30 · 45 · 60 dk.

**Mola.** Simit, mesai ve bulmaca boyunca `Cekicilik.bekle(true)` der. Hatırlatıcının süresi bir mesainin ortasında dolarsa pencere özet açılınca gelir. Kaptan şunu söyler: "Harika çalıştın! Biraz su iç, gözlerini dinlendir. Tezgâh seni bekler." Pencerenin tek düğmesi "Tamam"dır. Oyunu kilitlemez; amaç hatırlatmaktır.

**Simit bölümleri** Ek A 15'i (`ogretmenEk`) bekler. Hepsi var olan kayıttan **yalnız okunarak** hesaplanır:

| Bölüm | İçerik | Kaynak |
|---|---|---|
| Mesai | Mesai sayısı · mutlu müşteri · en iyi gün · kusursuz mesai · açık mahalleler | `kayit.mesai`, `kayit.musteri`, `kayit.enIyi`, sayaç `kusursuz`, `mahalleAcik` |
| Hikâyeler | Tamamlanan bölümler (5 müdavim × 3) | `kayit.hikaye` |
| Usta | Çözülen bulmaca · ★★★ oranı · en uzun atlama | `kayit.usta` |
| Mekanik bazında | Her mekanik için çözülen bulmaca ve ortalama yıldız (Tek ürün · Sipariş · Takım · İki müşteri · Üçlü takım · Saray) | `kayit.usta` + `ustaAyar(no).mek`; yeni kayıt gerekmez |
| Paylaşım notu | "Mesai paylaşım resminde tezgâh adı görünür." | sabit metin |
| Gerçek hava | "Gerçek İstanbul havasını göster" anahtarı (varsayılan kapalı, § 4.8 madde 20) | Ek A 10 + 15 |

Öğretmen ekranında **kayıt silme ya da sıfırlama düğmesi yoktur.** Kayıtlar asla silinmez.

**375 px taslağı:**
```
┌──────────────── 375 ────────────────┐
│ 🎓 Öğretmen / veli             [✕]   │
│ ┌ İlerleme ───────────────────────┐ │
│ │ Bulmaca 57 · ★ 151 · İpucusuz %82 │ │
│ │ 🔥 Seri 4 (en uzun 9) · Günlük 21 │ │
│ └─────────────────────────────────┘ │
│ ┌ Oynama süresi ──────────────────┐ │
│ │ Bugün 18 dk · Bu hafta 1 sa 42 dk │ │
│ │ ▁▃▅▂▇▄▃  (7 gün)                  │ │
│ └─────────────────────────────────┘ │
│ ┌ Beceriler ──────────────────────┐ │
│ │ 🧠 Mantık    ▓▓▓▓▓▓▓░░           │ │
│ │ 🗺️ Planlama  ▓▓▓▓▓░░░░  …        │ │
│ └─────────────────────────────────┘ │
│ ┌ Mesai (Ek A 15) ┐ ┌ Usta (Ek A 15) ┐
│ ⏰ Mola: [0][15][20][30][45][60] dk   │  her düğme ≥ 44 px
│ ┏━━━━━━━━━━━━━ Kapat ━━━━━━━━━━━━━┓ │
└──────────────────────────────────────┘
```

## 3.5 Erişilebilirlik

### 3.5.1 Ayarlar
Ayarları çekirdek verir (§ 0.5 "Ayarlar"): büyük yazı, yüksek karşıtlık, renk koruma, az hareket, ses, mola. Simit her birine şöyle uyar:

**Büyük yazı (`html.ck-buyuk-yazi`):**
- Simit CSS'inde `--simit-olcek: 1.2` olur. Bütün yazı boyları `calc(… × var(--simit-olcek))` ile büyür (§ 4.4).
- Canvas yazıları da `olcek` ile çarpılır: balon, `yaziEfekt`, tente yazısı ve sipariş balonu. Değer `getComputedStyle` ile bir kez okunur, `ayarDegisti`'de yenilenir.
- 375 px'te taşma olmaz:
  - düğme metinleri tek satırda kalır; sığmazsa kısa anahtar kullanılır ("Sonraki ▶");
  - özet ızgarası 3 sütunda kalır, etiketler 2 satıra inebilir;
  - tahta küçülmez, sahne yüksekliği %8 azalır.

**Yüksek karşıtlık (`html.ck-yuksek-karsitlik`):**
- İkinci değer takımı:
  - `--ck-yuzey #140b07`, `--ck-yuzey2 #000`;
  - `--ck-yazi #fff`, `--ck-soluk rgba(255,255,255,.92)`, `--ck-cizgi rgba(255,255,255,.7)`;
  - `--ck-vurgu #ffd23f`.
- Tahta kareleri 2 px beyaz çizgiyle çevrilir. Ürünlerin dış çizgisi koyu ve kalın olur.
- Balonların arkası tam opak olur.
- Bugün mahalle seçimindeki kilitli yazı soluk ve zor okunuyor (§ 4.8 madde 3). Bu kipte kilitli yazı da beyaz olur, yanında 🔒 durur.

**Renk koruma (`renkKoru`, renk körlüğü):** Simit'te **renk tek başına hiçbir bilgiyi taşımaz.** Bugün rengin tek başına bilgi taşıdığı yerler ve çözümleri:

| Yer | Bugün | Yeni (her zaman; renk koruma açıkken daha belirgin) |
|---|---|---|
| Müşteri sabır çubuğu (`siparisBalonu`) | yalnız yeşil → sarı → kırmızı | Çubuğun ucunda küçük yüz: 🙂 / 😐 / 😟. Doku: dolu / çizgili / noktalı. Son %30'da çubuk yavaşça titrer; az harekette titremez, kalınlaşır. |
| Takım siparişinde eksik parça (usta) | soluk resim | Eksik parçanın çevresi kesik çizgi, köşesinde "1", "2" sırası. Hazır parça ✓ alır. |
| Hata (yanlış birleşme) | kırmızı parlama + sarsıntı | Kırmızıya ek olarak ✗ simgesi ve `sesHata`. Az harekette sarsıntı yok, ✗ kalır. |
| İpucu vurgusu | sarı parıltı | Parıltıya ek olarak iki kare arasında ok. |
| Kilitli mahalle | soluk kart | 🔒 + "{n} ❤️ daha" yazısı |
| Yıldızlar | sarı / gri | ★ dolu ve ☆ boş biçim (bugün de doğru; korunur) |
| Mahalle tenteleri | renk | Tabelada mahalle adı yazar (bugün de var) |
| Günlük 7 gün | 🟩 / ⬜ | Çözülen günde ✓ |
| Kediler, gökkuşağı tente | renk | Desen farkı (§ 1.4.2, § 2.5.2) |

Renk koruma açıkken ürünlerin rengi değişmez. Ürünler zaten biçimleriyle ayrılır: susam, halka simit, burgulu açma, tepside poğaça. Bu biçim farkı korunur, ileride yeni ürün eklenirse de biçimle ayrılır.

**Az hareket (`Cekicilik.azHareket()`, işletim sistemi tercihi dahil):**

| Hareket | Az harekette |
|---|---|
| Hata sarsıntısı | yok (✗ simgesi kalır) |
| `parcaEfekt`, `halkaEfekt` (susam pırıltısı, halka) | yok |
| `yaziEfekt` (+12 💰 yükselen yazı) | yükselmez, 0,8 sn yerinde görünüp söner |
| Martılar, vapur, bulutlar | sabit çizilir |
| Yağış (kar, yağmur) | seyrek ve sabit noktalar |
| Çay buharı, tente sallanması | yok |
| Birleşme "pop" büyümesi | yalnız saydamlık geçişi |
| Yıldızların oturması, sandık açılışı | sallanma yok, sırayla belirme (yumuşak geçiş) |
| Bölge sonu sahnesi | tek kare (§ 1.2.4) |
| Kaptan'ın nefes ve göz kırpması | göz kırpma kalır, nefes yok |

Titreşim (`titre`) ayrı bir şeydir, az harekete bağlı değildir. Ses kapalıysa titreşim de olmaz (bugünkü gibi). Ayrı titreşim ayarı Ek A 8'i bekler.

### 3.5.2 Genel kurallar
- **Dokunma hedefi en az 44×44 px.** Oyun içi alt düğmeler 52 px olur (§ 1.1). Tahta kareleri 375×812'de 5×6 tahtada 71 px'tir (`boyutla`, başsız Edge'de ölçüldü). Ama `boyutla` kısa ekranlarda kareyi 34 px'e kadar küçültebilir (`sinirla(…, 34, 96)`). Alt sınır 44 px'e çıkarılır; yer yetmezse önce sahne (müşteri alanı) küçülür.
- **Her dokunuşa ses ve görüntü** birlikte cevap verir (§ 4.7). Ses kapalıysa görüntü tek başına yeter. Görüntü az harekette de vardır.
- **Ekran okuyucu:**
  - canvas'ın `aria-label`'ı durumu söyler: "Bulmaca 21, hedef: siparişler, 0 hamle, ★★★ için en çok 4";
  - balon ve bildirimler `aria-live="polite"` bölgesine de yazılır;
  - simge düğmelerin `aria-label`'ı vardır (⏸ "Mola", 🔊 "Ses").
- **Klavye (isteğe bağlı, usta bulmacası):**
  - ok tuşları seçili kareyi gezdirir;
  - Enter ürünü tutar, ok tuşu ve Enter bırakır;
  - Z geri alır, R baştan başlatır, H ipucu verir.

  Odak çerçevesi `--ck-odak` renginde, 3 px olur. Mesai süreli olduğu için klavye yalnız ustada sunulur.
- **Süre baskısı.** Mesai 90 saniyedir. Süre baskısı istemeyen çocuk için usta bulmacası **süresizdir**. Ana'da usta kartı mesai düğmesinin hemen altındadır. Mesaiye "rahat süre" ayarı Ek A 10'u bekler (ayarın kaydı için).
- **Sağdan sola (ar):** yeni bütün ekranlar `dir="rtl"` ile 375 px'te sınanır. Oklar (›, ▶) aynalanır; ★, sayılar ve tahta yönü aynalanmaz.

## 3.6 Eğitim yerleşimleri (oyunun kendi ekranlarında)

**1. Resimli kural kartı** (bugünkü `ustaKartKural`, yalnız metin, `usta-kural-375.png`): üç küçük canvas paneli eklenir. Her panel 96 px yüksektir, altında tek satır yazı vardır.
1. İki simit yan yana → ok → açma. Yazı: "Aynı iki ürünü birleştir."
2. Ortada bir simit, dört yönde ok, çaprazda ✗. Yazı: "Yalnız yan kareye."
3. Hedef çipi (🎯 + ürün) → ✓. Yazı: "Hedefi tamamla."

Her mekanik için bir panelli ek kart da vardır. Mekaniğin tanıtım bulmacasında (11, 21, 41, 61, 81) ve günlükte görülmemiş mekanik çıkınca gösterilir:
- **ver:** müşteri balonu → ürün → 😊;
- **takim:** iki parça + kesik çizgi → müşteri;
- **ikiMusteri:** iki balon, hangisi önce?;
- **takim3:** üç parça, en yakınlar okla birleşir;
- **saray:** 64 susam → saray tepsisi.

Bu kartlar Simit'in kendi alt sayfasıdır (`#usta-kart`), çekirdek gerekmez.

**2. Birleşme yazısı.** İki ürün birleşince kısa bir yazı belirir: "2 + 2 = 4" (değerlerle). Yazı birleşilen karenin üstünde, krem renkte, 15 px'tir.
- Ne zaman: `kayit.mesai < 3` ya da `ustaEnBuyuk() < 10` olduğu sürece her birleşmede. Sonra yalnız o mesai ya da bulmacada **ilk kez** yapılan büyük üründe.
- Bu sınırlar var olan alanlardan okunur, yeni kayıt gerekmez.
- Mesaide servis yazısı ("+12 💰") ile aynı anda çıkarsa birleşme yazısı 0,3 sn sonra gelir. İkisi üst üste binmez.

**3. Defter › Ürünler düzeltmesi.** Bugün "2 + 2 = 3↓" yazıyor (`defter-urun-375.png`). Bu, çocuğa yanlış toplama gösteriyor (§ 4.8 madde 16). Yeni satır biçimi:
```
[simit] Simit   2 💰    =  [susam] + [susam]   1 + 1 = 2
[açma]  Açma    4 💰    =  [simit] + [simit]   2 + 2 = 4
```
Değer sütunu `FIYAT`'tan değil **değer zincirinden** (1, 2, 4 … 64) gelir. Susamın fiyatı 0'dır, çünkü satılmaz; ama değeri 1'dir. Bu fark satırın altında küçük bir notla açıklanır: "Susam tek başına satılmaz."

**4. Mesai hedefi.** Özet kartında hedef karşılaştırması gösterilir: "💰 52 / 50 ✓" ve "😊 9 / 8 ✓". Tutmayan hedefte ✓ yerine "2 eksik" yazar; kırmızı kullanılmaz.

**5. Dil.** Bütün eğitim metinleri "sen" diliyle ve kısa cümlelerle yazılır. "Algoritma", "optimizasyon" gibi terimler kullanılmaz; "en kısa yol", "plan yap" denir.

## 3.7 Aşama 3 kayıt
- Kart okumaları, doğru cevaplar ve beceri puanları çekirdeğin anahtarındadır.
- Öğretmen ekranının Simit bölümleri eski kayıttan yalnız okur.
- Yeni bir Simit alanı gerekmez. İstisnalar Ek A'ya taşındı: gerçek hava ayarı ve rahat süre (Ek A 10).

---

# AŞAMA 4 — Karakterler ve arayüz cilası

## 4.1 Karakterler

### 4.1.1 `kisiCiz`'e eklenenler
Bugün `kisiCiz(c, g, x, y, boy, ruh, zm, m)` şunları çiziyor:
- baş, saç, gövde ve aksesuarlar;
- üç ruh hâli: `bekle`, `mutlu`, `uzgun`;
- `bekle` hâlinde sabır azalınca kaşları kalkan `endise` görünümü;
- nefes (`zm`).

Karakterlerin **kolu yok**, sevinçleri yalnız yüzde görünüyor. Eklenecekler:

**1. Kollar.** Ceket renginde iki yuvarlak uçlu kalın çizgi ve ten renginde el dairesi çizilir. Duruşlar (`m.kol = { tur, t }`):

| Duruş | Ne zaman |
|---|---|
| `yan` | varsayılan; kollar yanlarda, nefesle hafifçe iner kalkar |
| `al` | ürün verilince iki kol öne uzanır (0,3 sn) |
| `salla` | sevinç ve veda: bir el havada iki kez sallanır |
| `alkis` | kazanma kartında bulmacanın müşterisi (0,8 sn) |
| `cene` | `dusunceli`: bir el çenede |

**2. Yeni ruh hâlleri:**

| Ruh hâli | Yüz | Ne zaman |
|---|---|---|
| `saskin` | yuvarlak büyük gözler, kalkık kaşlar, "o" ağız | yanlış ürün sürüklenince (0,6 sn). Bugünkü müşteri sarsıntısının yerine geçer. |
| `dusunceli` | bir kaş yukarıda, gözler yana bakar | müşteri iki ürün arasında "seçiyor" gibi idle anı; Kaptan'ın üzgün yerine kullandığı yüz |

**3. Göz kırpma.** Her karakter 3–5 sn'de bir göz kırpar (0,12 sn). Az harekette de kalır; küçük ve sakin bir harekettir.

**4. Büyüklük.** Bugün müşteriler küçük, sipariş balonu yüzün üstüne biniyor (`oyun-375.png`, § 4.8 madde 8). Önerilen ölçüler:
- `G.boy` alt sınırı 375 px'te 102'den 116'ya çıkar;
- balon karakterin başının **üstüne** konur: `by = baş tepesi − balon yüksekliği − 6`;
- sahne yetmezse balon ölçeği %90'a iner, yüz hiç örtülmez.

### 4.1.2 Müdavimler
Her müdavimin kendine özgü bir **bekleme hareketi** (4–7 sn'de bir, 1,2 sn) ve bir **sevinç tepkisi** vardır. Çizim parçaları bugünkü aksesuarlardır: `kalem`, `marti`, `keman`, `kravat` + `ter`, `olta` + `sakal`.

| Müdavim | Bekleme hareketi | Servis sevinci | Şaşkın | Üzgün (kaçınca) | Usta kazanma tepkisi |
|---|---|---|---|---|---|
| Nevin Öğretmen (Balat) | Gözlüğünü parmağıyla yukarı iter; kırmızı kalemini çevirir | Havaya kırmızı bir ✓ çizer, ✓ 0,8 sn kalır | Gözlüğü burnunun ucuna kayar | Başını yavaşça sallar, gülümser ("Bir dahakine!") | Kalemle havaya ★ çizer: "Aferin!" |
| Kerem (Balat) | Ayak ucunda zıplar; omzundaki martıya bakıp güler | Simidi havaya kaldırır, omzundaki martı kanat çırpar | Kasketi havaya kalkar | Dudak büker; martı başını onun omzuna yaslar | Simidini ikiye böler, yarısını martıya verir |
| Melis (Kadıköy) | Kemanı omzuna koyar, iki nota (♪ ♪ yükselir) | Hafif bir dans adımı, ♪♫ | Yay havada kalır | Kemanına sarılır | Kısa melodi (3 nota, `sesBitti` akoru) ve reverans |
| Sinan Bey (Kadıköy) | Saatine bakar; alnında ter damlası (`ter`) | Kravatını gevşetir, derin nefes: "Yetiştim!" | Saatine iki kez bakar | Koşarak sahneden çıkar (vapura) | El sallar, uzaktan kısa vapur düdüğü |
| Rasim Reis (Eminönü) | Sakalını sıvazlar; olta ucu hafifçe sallanır | Oltaya küçük bir balık takılır, Rasim onu nazikçe suya bırakır | Olta seğirir | Beresini düzeltir | "Rastgele!" der, balık sudan sıçrar |

- Rasim'in balığı adlandırılmaz. Hikâyedeki balık adı (3. bölüm) ele verilmez.
- Melis'in hikâyesinin sonu da ele verilmez. Dans adımı yalnız "sevinç" anlamındadır, iskele sahnesi gösterilmez.

### 4.1.3 Sıradan müşteriler
- Görünüşleri bugünkü gibi `rastgeleGorunus` ile seçilir.
- Bekleme hareketi her müşteriye rastgele verilir:
  - etrafına bakınır (baş sağa sola);
  - gazetesini açıp kapar (yeni küçük `gazete` aksesuarı);
  - kolundaki saate bakar;
  - tezgâhtaki simitlere eğilip bakar.
- Sevinçte `al` + `salla` duruşları kullanılır. Kaçarken bugünkü `uzgun` yürüyüşü kalır.
- Az harekette bekleme hareketi yoktur, yalnız göz kırpma kalır.

### 4.1.4 Simitçi (oyuncu)
`SIMITCI` portresi (aşçı saçı, kırmızı fular) hikâye konuşmalarında ve özette görünür. Özette 42 px'ten 72 px'e büyür.

Özetteki ifade yıldıza göre değişir:

| Yıldız | İfade | Söz |
|---|---|---|
| ★★★ | mutlu + `alkis` | "Harika bir gün!" |
| ★★ | mutlu | "Güzel iş!" |
| ★ ya da hiç | `dusunceli` | "Yarın daha iyi olacak!" |

Başlık süsü takılıysa portrede aşçı saçının yerine o başlık çizilir (`baslik` yuvası, § 2.5).

### 4.1.5 Sokak kedileri
- **Çizim:** yeni `kediCiz(c, x, y, boy, tur, ifade, zm)`, desenler § 1.4.2'de.
- **Nerede:**
  - **Ana ekran:** albümde açılmış kedilerden biri tente kenarında oturur. Kedi her açılışta değişir.
  - **Mesai sahnesi:** açık kedilerden biri 30–40 sn'de bir kaldırımda yürüyüp geçer.
    - Kedi müşterilerin **arkasından** geçer. Tahtanın ve balonların üstüne asla çıkmaz.
    - Aynı anda en çok bir kedi görünür.
  - **Tezgâh kedisi:** Sokak Kedileri seti bitince tezgâhın sağ köşesinde bir tekir uyur. Hem Ana'da hem mesaide görünür.
- **Kedi hareketleri:** kuyruk sallar, esner, uyurken "z z" çıkar.
  - Az harekette kedi oturur, kuyruğu sabit durur.
- **Dokunma (yalnız Ana'da):** yumuşak bir miyav sesi (iki tonlu, `ton` ile) ve küçük ♥ belirir. Mesaide kediye dokunulmaz; dokunuşlar tahtaya gider.

## 4.2 Rehber maskot: Kaptan

**Kim?**
- Kerem'in hikâyesindeki **anne martı Kaptan**'dır (`h.kerem.*`).
- Kerem'in omzunda bugün çizilen martı odur (`game.js` 377–383. satır: beyaz gövde, gri kanat `#9aa4ae`, sarı gaga `#f2b134`).
- Mahallenin her köşesini uçarak gezer. Fırını da, Boğaz'ı da, mevsimleri de bilir. Bu yüzden bilgi kartlarını o anlatır.
- Kız karakterdir. Çevirilerde dişil ya da tarafsız söylenir (Ek B).

**Görünüş** (`kaptanCiz(c, w, h, { ifade, t, ifadeT, susler, mevsim, azHareket })`):

| Parça | Çizim |
|---|---|
| Gövde | Oval, beyaz `#ffffff`; ince gri dış çizgi (`#c9d1d8`), koyu zeminde okunsun |
| Baş | Büyük yuvarlak, gövdeye oranı 0,9 (sevimli oran) |
| Kanatlar | Gri `#9aa4ae`; uçları siyah, siyahın içinde iki beyaz benek |
| Gaga | Sarı `#f2b134`; alt gagada kırmızı benek `#d6453d` (gerçek gümüş martılarda vardır) |
| Gözler | Büyük siyah, her birinde beyaz parıltı noktası |
| Ayaklar | Pembe `#f4a7a0`, üç parmaklı perde |
| Şapka | Lacivert kaptan şapkası `#22355e`, siper beyaz, önünde altın çapa `#f6c453` |

Siluet 44 px'te de okunur: şapka ve gaga en belirgin parçalardır.

**İfadeler** (çekirdeğin beş ifadesine eşleme):

| Çekirdek ifadesi | Kaptan'ın hâli |
|---|---|
| `bekle` | Nefes alır (gövde %2 büyüyüp küçülür, 3 sn). 4 sn'de bir göz kırpar, ara sıra başını yana eğer. |
| `mutlu` | Gözler ^^ olur, kanatlar yarı açılıp yukarı kalkar, gaga gülümser. |
| `saskin` | Tüyleri kabarır (gövde kenarı tırtıklı), şapka 6 px zıplar, gözler büyür. |
| `uzgun` | **Düşünceli:** bir kanadı çenesinde, gözleri yukarıda, yanında "…" balonu. Kaptan hiç ağlamaz, çocuğu üzmez. |
| `kutla` | Kanat çırpar, iki kez zıplar, gagasından susam taneleri saçılır. |

Az harekette `t = 0` gelir. Kaptan sabit durur, ifade yüzden okunur.

**Süs ve mevsim:**
- `baslik` yuvasında bir süs takılıysa kaptan şapkasının yerine o çizilir: Aşçı başlığı, Kırmızı bere ya da Altın usta başlığı.
- Mevsime göre:

| Mevsim | Kaptan'ın eki |
|---|---|
| Kış | kırmızı atkı |
| Yılbaşı | şapkada küçük çam dalı |
| İlkbahar | şapkada lale |
| Yaz | şapkanın üstünde güneş gözlüğü |
| Sonbahar | boynunda turuncu fular |

**Yavrular.** `kayit.hikaye.kerem >= 3` olunca Ana'da Kaptan'ın yanında üç kabarık gri yavru belirir (her biri 28 px). Kaptan `kutla` ifadesine geçince onlar da zıplar. Hikâye okunmadan görünmezler, böylece hikâyeyi ele vermezler.

**Ne zaman konuşur?**

| An | Örnek söz | Yer |
|---|---|---|
| İlk açılış | "Merhaba! Ben Kaptan. Simit tezgâhına hoş geldin!" | Ana, tente kenarı |
| Ana her açılış | "Günaydın!" / "İyi akşamlar!" + tek öneri ("Günün bulmacası seni bekliyor.") | Ana; 6 sn sonra küçülür |
| Bilgi kartı | kart metni | Kart penceresi |
| İlk usta bulmacası | "Aynı iki ürünü yan yana getir, birleşsinler!" | Kural kartı |
| Takılınca (ustada 3 "Baştan", 2 ipucu ya da 60 sn hamlesiz) | "Fırın sırasına bir bak!" sonra "İstersen sonrakine geç." | Balon alanı, solda 44 px baş |
| Bölge sonu | "{bölge} tamam! Sana bir hatıra getirdim." | Bölge penceresi |
| Günlük sonuç | "4 gün oldu! Yarın yine gel." / seri kırılınca teselli (§ 2.2) | Günlük kazanma kartı |
| Mola | "Harika çalıştın! Biraz su iç." | Mola penceresi |
| Mevsim | "Kar yağıyor! Salep zamanı." / 1 Ocak "Mutlu yıllar!" | Ana, yılda birkaç kez |
| Sandık | konuşmaz, yalnız `mutlu` | Sandık penceresi |

**Hiç konuşmadığı yerler:**
- mesai sırasında (90 sn çocuğundur);
- tahtanın üstünde;
- kazanma kartının birincil düğmesinin üstünde.

**Sözlerin dili ve sesi:**
- Bir söz en çok 12 sözcüktür, "sen" diliyle söylenir, ünlem azdır.
- Balon açılınca kısa bir martı sesi çalar (`sesMarti`, 0,3 sn). Bu ses 30 sn'de en çok bir kez çalar.

## 4.3 Renk paleti
Simit'in renkleri `--simit-*` adlarını alır (§ 0.5). Bugünkü değerler korunur; kullanım kuralları netleşir:

| Değişken | Değer | Kullanım kuralı |
|---|---|---|
| `--simit-zemin` | `#2a1810` | sayfa zemini (koyu fırın kahvesi) |
| `--simit-zemin2` | `#1a0f0a` | en koyu katman, 1280 kenarları |
| `--simit-yuzey` | `#3a2216` | kart ve alt sayfa zemini |
| `--simit-krem` | `#fff4e2` | bütün gövde yazısı |
| `--simit-altin` | `#f6c453` | **yalnız** birincil düğme, yıldız ve sandık kulpu |
| `--simit-altin2` | `#ffe08a` | odak çerçevesi, parıltı |
| `--simit-kirmizi` | `#d6453d` | marka: tente, fular, logo fiyonku, yeni öğe noktası. "Yanlış" anlamında **kullanılmaz**. |
| `--simit-turkuaz` | `#2aa3a3` | ikincil vurgu (Kadıköy), bağlantı ve paylaşım düğmeleri |
| `--simit-iyi` | `#5fcf80` | ✓ işaretleri, hedef tuttu |
| `--simit-uyari` | `#ff7a6b` | hata; her zaman ✗ simgesiyle birlikte |
| `--simit-lacivert` | `#22355e` | Kaptan'ın şapkası, gece tentesi |

Kurallar:
- Krem yazının `--simit-zemin` üstündeki karşıtlığı 14:1'den, birincil düğmedeki koyu yazının altın üstündeki karşıtlığı 9:1'den fazladır. Yeni çiftler 4.5:1'den az olamaz.
- Mahalle renkleri (`TENTE_RENK`) bugünkü gibi kalır. Bölge renkleri § 1.2.2'dedir.
- Gri yazı kullanılmaz. Soluk yazı `--ck-soluk` (krem %74) olur.

## 4.4 Yazı ölçeği
Bugün `style.css`'te yaklaşık 20 farklı yazı boyu var. Bunlar yedi basamağa iner:

| Değişken | Boy | Kullanım |
|---|---|---|
| `--simit-y1` | 13 px | etiketler (özet etiketleri, rozet koşulu, gösterge altı yazılar). En küçük boy budur. |
| `--simit-y2` | 15 px | balon, bildirim, kart altı notlar |
| `--simit-y3` | 17 px | gövde yazısı, ikincil düğme, kart metni |
| `--simit-y4` | 20 px | birincil düğme, kart başlığı |
| `--simit-y5` | 24 px | kazanma başlığı, özet sayıları |
| `--simit-y6` | 32 px | Ana başlığı ("Simit Sarayı") |
| `--simit-y7` | 44 px | sayaç ve sahne içi büyük sayılar (çay molası "+10") |

- Satır yüksekliği gövdede 1.35, başlıkta 1.15.
- Kalınlık: düğmede 700, başlıkta 800, gövdede 500.
- Göstergedeki sayılar `font-variant-numeric: tabular-nums` kullanır; değişirken titremez.
- Yazı tipi bugünkü Segoe UI yığınıdır (`KART_FONT`). Dışarıdan yazı tipi indirilmez, oyun çevrim dışı çalışır.
- Büyük yazıda bütün basamaklar ×1,2 olur (§ 3.5).

## 4.5 Geçişler
Bütün süreler `--simit-sure-*` değişkenleriyle tanımlanır. Az harekette (`html.ck-az-hareket` ya da `prefers-reduced-motion`) hepsi yalnız saydamlık geçişine (120 ms) iner.

| Geçiş | Süre ve eğri | Hareket |
|---|---|---|
| Alt sayfa açılış | 220 ms, `ease-out` | aşağıdan 24 px kayar + saydamlık |
| Alt sayfa kapanış | 160 ms, `ease-in` | aşağı 16 px + saydamlık |
| Sekme değişimi | 180 ms | çapraz solma |
| Bildirim (toast) | 180 ms giriş, 3 sn bekleme, 160 ms çıkış | alttan kayar |
| Birleşme | 140 ms | ürün 1 → 1,18 → 1 büyür |
| Yıldızlar | 3 × 120 ms, aralarında 80 ms | büyüyerek yerine oturur, her birinde `sesTik` |
| Sandık kapağı | 400 ms | kapak açılır, ödül yükselir |
| Düğmeye basma | 80 ms | 0,96 küçülür (§ 4.7) |
| Bölge sahnesi | 4 sn döngü | § 1.2.4 |

`style.css`'teki bugünkü `prefers-reduced-motion` bloğu korunur ve aynı kurallar `html.ck-az-hareket` için de yazılır.

## 4.6 Sesler
Bütün sesler bugünkü Web Audio işlevleridir. Ses dosyası yoktur, oyun çevrim dışı çalışır. Çekirdeğin istediği sesler `sesCal(tur)` ile verilir:

| `sesCal(tur)` | Simit sesi | Not |
|---|---|---|
| `dokun` | `sesTasi` | düğme ve sekme |
| `ac` | `sesBardak` | alt sayfa açılınca: çay bardağı tıkırtısı |
| `kazan` | `sesBitti`'nin kısa hâli (yalnız 3 nota, vapursuz) | ödül, rozet, set |
| `hata` | `sesHata`, ses düzeyi %60 | yumuşak, korkutmaz |
| `sandik` | `hisirti` + `sesBardak` + 523–659–784 Hz | § 1.3.3 |
| `tik` | `sesTik` | yıldız ve sayaç |

Simit'in kendi anları:

| An | Ses |
|---|---|
| Bölge sonu | `sesBitti` (vapur + akor), Kaptan konunca `sesMarti` |
| Rozet | `sesVapur`, 0,4 sn'ye kısaltılmış (Ek A 18 gelince `sesCal("rozet")`) |
| Albüm parçası | `sesMarti` (Ek A 18 gelince `sesCal("oge")`) |
| Kedi | iki tonlu yumuşak miyav (`ton` 660 → 520 Hz, üçgen dalga) |
| Kaptan balonu | `sesMarti`, 30 sn'de en çok bir |

Ses kapalıysa (`kayit.ses === false`) hiçbiri çalmaz. Ses düzeyi seçeneği Ek A 8'i bekler.

## 4.7 Dokunma geri bildirimi
- **Her düğme:** `:active` hâlinde 80 ms içinde 0,96'ya küçülür, `sesCal("dokun")` çalar. Birincil düğme ayrıca 1 px aşağı iner, gölgesi kısalır.
- **Tahta:**
  - ürünü tutunca ürün %8 büyür, gölge belirir, `sesTasi` çalar;
  - bırakınca `sesDus` çalar, birleşirse `sesBirles(lv)`;
  - müşteriye verince `sesServis`;
  - yanlışta ✗ + `sesHata` çalar ve müşteri şaşkın yüz yapar (§ 4.1.1).
- **Titreşim:** bugünkü `titre()` işlevi kalır. Yalnız destekleyen cihazda ve ses açıkken çalışır: hata 20 ms, büyük ürün 8 + 8 ms.
- **Uzun basma ve çift dokunma yoktur.** Yalnız dokun ve sürükle kullanılır; 7 yaş için basit kalır.
- **Hiçbir dokunuş sessiz ve görüntüsüz kalmaz.** Kilitli bir şeye dokununca 🔒 sallanır (az harekette parlar) ve balon "Önce {koşul}" der.

## 4.8 Ekran görüntülerinde görülen somut sorunlar
Hepsi `C:/Users/beta/AppData/Local/Temp/claude/s/687415606168/scratchpad/simit-cekim-ekran/` klasöründedir (§ 0.4).

| # | Sorun | Ekran görüntüsü | Çözüm |
|---|---|---|---|
| 1 | Giriş ekranında 6 düğme alt alta; tanıtım metninde "aç." tek başına alt satıra düşüyor; ekranda karakter yok | `giris-375.png` | § 1.1.3: tek birincil düğme, Kaptan'ın balonu, sekme çubuğu |
| 2 | 1280'de oyun sütununun iki yanı boş ve düz koyu | `giris-1280.png`, `oyun-1280.png` | § 1.1.7: `#yan-zemin` bulanık manzara |
| 3 | Mahalle seçiminde kartlar yalnız ürün gösteriyor; kilitli mahalle yazısı soluk, zor okunuyor | `hazir-375.png` | Kartın üstüne mahallenin küçük manzarası (`manzaraCiz`, 64 px şerit); kilitte 🔒 + "{n} ❤️ daha" krem yazı |
| 4 | Başlık "Balat Sabahı" ama sahne gece çiziliyor (gerçek hava gece diyor) | `oyun-375.png` | § 2.6: başlık sahnenin gününe uyar |
| 5 | Müşteri sabır çubuğu yalnız renkle konuşuyor | `oyun-375.png` | § 3.5: yüz simgesi + doku |
| 6 | Para simgesi önce 🪙, `hudYaz` sonrası 💰 | `oyun-375.png` | § 1.1.4: her yerde 💰 |
| 7 | Balon (`#ipucu-balon`) alt düğmelerin üstüne biniyor | `oyun-1280.png`, `usta-oyun-375.png`, `usta-oyun-1280.png` | § 1.1.4: balon alanı alt şeridin üstünde |
| 8 | Sipariş balonu müşterinin yüzünü örtüyor; müşteriler küçük | `oyun-375.png` | § 4.1.1: büyüklük ve balon yeri |
| 9 | Özet: "Kazanç · Bahşiş 9" iki satıra kırılıyor; kalp beyaz harf; "Günümü paylaş" iki satır; portreler 42 px | `ozet-375.png`, `ozet-1280.png` | § 1.1.5: 3 sütunlu sayı ızgarası, pembe ❤️, "📤 Paylaş", 72 px portre |
| 10 | Paylaşım menüsü yoksa `wa.me` açılıyor; `ui.indirildi` WhatsApp diyor | `ozet-375.png` (düğme) · `game.js` `gunuPaylas` | § 2.3.2: satır silinir, panoya kopyalanır |
| 11 | Usta kural kartı yalnız metin | `usta-kural-375.png` | § 3.6: üç resimli panel |
| 12 | Usta üst şeridinde "Hedef: sipari…" kesiliyor | `usta-oyun-375.png` | § 1.1.4: hedef çipi gösterge satırına iner |
| 13 | Takım siparişinde eksik parçalar soluk ve numarasız; hangisinin hazır olduğu belli değil | `usta-oyun-375.png` | § 3.5: kesik çizgi + sıra numarası + ✓ |
| 14 | "Sonraki bulmaca ▶" iki satıra kırılıyor | `usta-kazandi-375.png` | § 1.1.5: tam genişlik birincil düğme |
| 15 | Övgüyü bulmacayla ilgisi olmayan rastgele bir portre söylüyor | `usta-kazandi-375.png`, `usta-kazandi-1280.png` | § 1.1.5: müşterisi ya da Kaptan söyler |
| 16 | **Defter › Ürünler "2 + 2 = 3↓" yazıyor: yanlış toplama** (eğitim hatası) | `defter-urun-375.png` | § 3.6: "Simit (2) + Simit (2) = Açma (4)" |
| 17 | Defter › Müdavimler: kalpler çok küçük; "📖 1" düğmesinin ne yaptığı belli değil | `defter-mudavim-375.png`, `defter-mudavim-1280.png` | § 1.1.6: 18 px kalpler, "📖 1. bölüm" düğmeleri |
| 18 | Usta listesinde ⚡ işaretleri kart kenarına biniyor; gezinme düğmeleri 42×36 | `usta-liste-375.png`, `usta-liste-1280.png` | Liste haritayla değişir (§ 0.5); liste kalırsa düğmeler 48×48 ve işaret kartın içinde |
| 19 | Arapça (sağdan sola) giriş ekranı düzgün | `giris-ar-375.png` | Sorun değil; yeni ekranların hepsi aynı biçimde sınanır (§ 3.5.2) |
| 20 | `hava.js` open-meteo'ya istek atıyor (mahalle adı ve koordinat): çocuk oyununda dış istek | `hava.js` 38 ve 54. satır | Varsayılan **kapalı**. Yerine yeni küçük `havaMevsim(yer)`: gündüz ya da gece cihazın saatinden (07–19 gündüz), hava türü mevsime göre ağırlıklı (kar yalnız kışın, yazın çoğu açık). Bugünkü `havaRastgele` mevsime bakmıyor, kar her mevsim çıkabiliyor. Ek A 10 + 15 gelince gerçek hava öğretmen ekranından açılabilir |
| 21 | 375 px'te ölçülen 17 dokunma hedefinin hepsi 44 px'ten alçak | ölçüm: `simit-cekim-olc.js` | Aşağıdaki tablo; yeni yerleşimde hepsi ≥ 44 × 44 |

Madde 21'in ölçümü (375×812, başsız Edge, `getBoundingClientRect`):

| Öğe | Bugün (G × Y) | Yeni |
|---|---|---|
| `#tezgah-ad` | 182 × 22 | ✏️ ile birlikte ≥ 44 yükseklik |
| `#b-ses`, `#b-defter`, `#b-dil-oyun` | 34 × 36 | 🔊 44 × 44; 📒 ve 🌐 ⏸ menüsüne taşınır |
| `#b-ipucu` | 92 × 40 | ≥ 104 × 52 |
| `#b-mola` | 88 × 40 | ⏸ 44 × 44 |
| `#b-usta`, `#b-ornek`, `#b-giris-defter`, `#b-ayarlar`, `#b-dil` | 101–165 × 40 | Ana kartları ≥ 64 yükseklik, simge düğmeleri 44 × 44, sekmeler 64 |
| Usta listesi gezinme (⏮ ‹ › ⏭) ve `#ul-aralik` | 42 × 36, 109 × 36 | Liste haritayla değişir; kalırsa 48 × 48 |
| `.birincil` | 309 × 43 | 56 yükseklik |

---

# KABUL ÖLÇÜTLERİ

## K.0 Ortak (her aşama, her özellik)
1. **Kayıt güvenliği:**
   - Beş korunan anahtar (`fener-adasi-v1`, `gece-treni-v1`, `kok-kayit-v1`, `simit-sarayi-v1`, `uykucu-v1`) oyun açılırken **bayt bayt değişmez**.
   - `simit-sarayi-v1`'e yalnız oyunun bugün yazdığı alanlar yazılır; yeni alan açılmaz.
   - Yeni veri yalnız `simit-sarayi-cekim-v1`'dedir.
   - Sınama: yedekteki eski kayıtla (`scratchpad/simit-sarayi-cekim-yedek-tasarim/`) açılır; eski alanların hepsi okunur ve korunur.
2. **Ortak dosyalar:** `zorluk.js`, `cekicilik.js` ve `cekicilik.css` Games kökündeki asıllarla `cmp` ile aynıdır.
3. **Çevrim dışı:** `sw.js` `ONBELLEK = "simit-sarayi-v4"` olur ve yeni dosyaları içerir. Ağ kapalıyken oyun açılır; harita, albüm, günlük, paylaşım (panoya) çalışır.
4. **Dış istek yok:** ağ kaydında oyunun kendi adresinden başka istek yoktur. `wa.me` ve open-meteo isteği yoktur; reklam, satın alma ve izleme yoktur.
5. **Gerçek tarayıcı:** her yeni ve değişen ekranın 375×812 ve 1280×800 ekran görüntüsü alınır ve **bakılır**. Taşma (`scrollWidth > clientWidth`), üst üste binme ve kesik yazı yoktur.
6. **Dokunma:** ölçüm betiğiyle bütün dokunma hedefleri ≥ 44 × 44 px çıkar.
7. **Tek birincil düğme:** her ekranda `.birincil` (ya da `.ck-birincil`) sayısı en çok 1'dir.
8. **16 dil:**
   - yeni anahtarların hepsi 16 dilde vardır;
   - yer tutucular (`{n}`, `{mahalle}`, `{bolge}`) her dilde aynıdır;
   - ar'da yeni ekranlar `dir="rtl"` ile 375 px'te taşmasız görünür.
9. **Erişilebilirlik ayarları:** büyük yazı, yüksek karşıtlık, renk koruma ve az hareket açıkken her yeni ekranın 375 px görüntüsü alınır ve bakılır.
10. **Örnek oynanış:** `demo` sırasında hiçbir çekirdek olayı gönderilmez, hiçbir şey kaydedilmez.

## K.1 Aşama 1
**Giriş noktaları (§ 1.1)**
- Ana ekranda tek birincil düğme ("▶ Mesaiye başla") vardır.
- Usta kartı tek dokunuşla sıradaki bulmacayı açar.
- Günlük kart `ustaEnBuyuk() < 3` iken görünmez.
- Sekme çubuğunun 4 sekmesi doğru sayfayı açar.
- ⚙️ menüsünden üç sayfa açılır.
- Oyun içinde 📒 ve 🌐 üst şeritte yoktur. ⏸ menüsünde Devam birincildir.
- Balon alanı alt düğmelerin üstüne hiç binmez. Sınama: bulmaca açılışı ve ipucu anında `#ipucu-balon` ile alt şeridin dikdörtgenleri kesişmez.
- "Sonraki bulmaca ▶" ve "📤 Paylaş" 375 px'te tek satırdır.
- Para her yerde 💰, kalp her yerde pembe ❤️ görünür.
- 1280'de `#yan-zemin` çizilir. Az harekette martılar durur.

**Harita ve bölgeler (§ 1.2)**
- Haritada 50 bölge vardır, adları tablodaki gibidir, 1–1000 arasında romen rakamı yoktur. Bölge 51 "Balat II" olur.
- Bölge renk ve simgeleri temaya göre gelir. Krem yazının kutu üstündeki karşıtlığı ≥ 4.5:1'dir.
- Bölge sonu (20k, normal kip) çekirdeğin bölge penceresini sahneyle açar.
  - Ödül tablodaki gibidir. Çay 9'ken ödül ❤ +3 olur. Açık süs ❤ +10'a döner.
  - Bölge 1–10'da hatıra, bölge 6/16/26/36/46'da kedi albüme gelir.
- Az harekette sahne tek kare durur.
- Tekrar kipinde aynı bölge ödülü ikinci kez gelmez.
- 3 "Baştan" ya da 2 ipucu sonrası "Sonrakine geç ›" çıkar ve `no + 1`'i açar. Geçilen düğüm sonradan normal kipte oynanır ve `bolumBitti` gönderir.

**Sandık (§ 1.3)**
- Eşikler 10, 25, 45 … 1145, sonra +100'dür. 3000 yıldıza kadar 38 sandık olur.
- Ödüller tablodaki gibidir. Sandık 3, 7 ve 12 süs verir; süs açıksa ❤ +2 gelir. Çay 9'ken ☕ yerine ❤ +2 gelir.
- **Hiçbir sandık para vermez.** `kayit.para` sandıkla değişmez.
- Her sandıkla bir eksik albüm parçası gelir.
- Süs almak sandık ilerlemesini geri götürmez.

**Albüm (§ 1.4)**
- 7 set, 54 öğe vardır. Eksik öğe gölge ve "?" olarak görünür.
- Her öğe 52 px'te keskin ve tanınır çizilir. Ekran görüntüsünde 54'ü de bakılır.
- Her kesin yol `albumVer` çağırır: ürün yapılınca, tanışınca, hikâye adımında, mahalle açılınca, bölge sonunda, aletlerde, 7 günlük seride.
- Hikâye öğeleri olay ele vermez: yalnız simge ve bölüm numarası görünür.
- Set bitince set ödülü (süs + ❤ +5; Kediler ❤ +10) bir kez gelir.
- Tezgâh kedisi set bitince Ana'da ve mesaide görünür.

**Rozetler (§ 1.5)**
- 25 rozet vardır, çekirdeğin 18 varsayılan rozeti görünmez.
- Her rozet § 0.5'teki sayaç ya da koşulla açılır.
- Koşullu rozetler (16, 17, 20, 21) eski kayıtla ilk açılışta gelir.
- Kazanılmayan rozetlerde ilerleme "7/10" biçiminde görünür.

**Geriye dönük hesap (§ 1.6)**
- Eski kayıtla (ör. 60 bulmaca, 12 mesai, Kadıköy açık) ilk açılışta albüme şunlar gelir:
  - B, C ve D'den hak edilenler;
  - `u1`–`u2`;
  - hatıra 1–3, `a-kurek`, `a-tabla`, `a-zil`.
- Bu sırada `simit-sarayi-v1` değişmez.
- Eski bölgelerin çay ve kalp ödülü verilmez.

## K.2 Aşama 2
**Günlük (§ 2.1)**
- Aynı tarih iki farklı profilde ve iki farklı pencere boyunda **aynı bulmacayı** verir (tahta, sıra, hedef ve en kısa çözüm aynı).
- Hafta günlerinin kalıp aralığı tablodaki gibidir. Tanıtım bulmacası (11, 21, 41, 61, 81) kalıp olmaz.
- Görülmemiş mekanik için kural kartı çıkar.
- Bulmaca ≤ 1 sn'de açılır (önceden hazırlanmışsa anında).
- İlk çözüm +1 çay verir, ikinci çözüm vermez. Günlük yıldızlar `kayit.usta`'ya yazılmaz.

**Seri (§ 2.2)**
- Ardışık günlerde seri +1 olur. Kaçan günde sıfırlanır, en uzun seri korunur.
- `?gun=` ile oynanan geçmiş gün seriyi değiştirmez.
- Seri kırılınca kırmızı ya da üzgün bir şey çıkmaz, Kaptan teselli eder.

**Paylaşım (§ 2.3)**
- Günlük metni § 2.3.1 örneğine birebir uyar, altında yalnız `?gun=` adresi vardır.
- Kodda `wa.me` geçmez.
- `navigator.share` yokken metin panoya kopyalanır ve "Kopyalandı ✓" çıkar.
- Mesai paylaşımında resim iner, metin kopyalanır, bildirim "Resim indirildi · Metin kopyalandı" der.

**Bağlantı (§ 2.4)**
- `?bolum=342` üç durumda doğru kipi açar: çözülmüş → tekrar, açık → normal, kapalı → misafir.
- Misafir kipte `kayit.usta[342]` yazılmaz, çay verilmez. Rozet 22 gelir. "Kendi bulmacama dön ▶" sıradaki bulmacayı açar.
- `?bolum=abc` ve `?bolum=5000` "Bu bulmaca bulunamadı" der, oyun çökmez.
- Adres çubuğu temizlenir.

**Süsler (§ 2.5)**
- 12 süs 5 yuvada fiyatlarıyla görünür. Toplam fiyat 2120★, Kırmızı bere bedavadır.
- Süs takılınca tente, tabela, tezgâh, başlık ve bardak hem mesaide hem ustada hemen değişir (önbellek temizlenir).
- Başlık süsü Kaptan'da ve simitçi portresinde görünür.
- Kese yetmeyen süste "🔒 {n}★ daha" yazar.
- Süs oyunu etkilemez: süre, fiyat ve bahşiş aynıdır.

**Mevsim (§ 2.6)**
- Sistem tarihi 15 Aralık'a çekilince şunlar görünür:
  - tentede kar ve renkli ampuller;
  - tabelada çam dalı;
  - logoda fiyonk;
  - Kaptan'da atkı;
  - manzaralarda kar.
- 8 Ocak'ta yılbaşı süsleri kalkar, kış kalır. 1 Mart'ta ilkbahar gelir.
- Ampuller renk dışında biçimle de ayrılır. Az harekette yanıp sönmez.
- Mesai başlığı sahnenin gece ya da gündüzüne uyar.

## K.3 Aşama 3
**Bilgi kartları (§ 3.1)**
- 14 kart vardır, her biri tablodaki tetikte yalnız kazanma kartından ya da özetten sonra açılır. Bir kazanmada en çok bir kart açılır.
- Mesai ve bulmaca sırasında kart açılmaz.
- Mini sorunun doğru şıkkı tablodaki gibidir. Yanlış şık ceza vermez.
- Kartlar Bilgi köşesinde yeniden okunur.
- Rozet 23 beş okumada, rozet 24 on dört doğruda gelir.

**Beceriler (§ 3.2)**
- `beceriPuani` tablodaki puanları döndürür. Her beceri olay başına ≤ 5 alır.
- Misafir kip beceri vermez.
- Öğretmen ekranında beş çubuk oynandıkça dolar.

**Öğretmen ekranı (§ 3.4)**
- Kapı sorusu olmadan açılmaz.
- Çekirdeğin bölümleri gerçek veriyle dolar.
- Mola hatırlatıcısı mesai ortasında dolarsa özetten sonra çıkar.
- Kayıt silme düğmesi yoktur.
- Simit bölümleri Ek A 15 gelince sınanır. Mekanik bazında tablo `kayit.usta`'dan doğru hesaplanır.

**Erişilebilirlik (§ 3.5)**
- Renk koruma kapalıyken de sabır çubuğunda yüz ve doku vardır. Eksik takım parçalarında kesik çizgi ve numara vardır.
- Gri tonlamalı ekran görüntüsünde bütün durumlar ayırt edilir. Sınama: CSS `filter: grayscale(1)`.
- Büyük yazıda 375 px'te taşma yoktur. Canvas yazıları da büyür.
- Yüksek karşıtlıkta kareler beyaz çizgilidir.
- Az harekette tablodaki hareketlerin hepsi durur. `prefers-reduced-motion` tek başına da yeter.
- Ustada klavyeyle bir bulmaca baştan sona çözülebilir.
- `boyutla` 375×640 ekranda da kareyi 44 px'in altına indirmez.

**Eğitim yerleşimleri (§ 3.6)**
- Kural kartında üç resimli panel vardır.
- Defter › Ürünler her satırda doğru toplamı yazar: "1 + 1 = 2", "2 + 2 = 4" … "32 + 32 = 64". Hiçbir satırda yanlış sayı yoktur.
- Birleşme yazısı ilk 3 mesaide ve ilk 10 bulmacada her birleşmede görünür. Servis yazısıyla üst üste binmez.

## K.4 Aşama 4
**Karakterler (§ 4.1)**
- Müşterilerin kolları vardır. Servis sevinci (`al` + `salla`), şaşkın ve düşünceli yüzler ekran görüntüsünde görülür.
- Sipariş balonu hiçbir müşterinin yüzünü örtmez (375 ve 1280).
- Beş müdavimin bekleme hareketi ve kazanma tepkisi tablodaki gibidir. Hikâye sonları ele verilmez.
- Kediler tahtanın ve balonların üstüne çıkmaz. Aynı anda en çok bir kedi görünür.

**Kaptan (§ 4.2)**
- Kaptan 44, 72 ve 88 px'te tanınır.
- Beş ifadenin hepsi ekran görüntüsünde görülür. `uzgun` düşünceli çizilir.
- Başlık süsü ve mevsim eki doğru çizilir.
- Yavrular yalnız `kayit.hikaye.kerem >= 3` iken görünür.
- Kaptan mesai sırasında hiç konuşmaz. Balon en çok 2 satırdır ve 6 sn'de küçülür.

**Arayüz cilası (§ 4.3–4.7)**
- `style.css`'te yalnız yedi yazı boyu değişkeni kullanılır. 13 px'ten küçük yazı yoktur.
- Altın yalnız birincil düğme, yıldız ve sandıkta kullanılır.
- Geçiş süreleri tablodaki gibidir. Az harekette yalnız saydamlık geçişi kalır.
- Her düğmeye basınca ses (ses açıksa) ve 0,96 küçülme olur. Kilitli öğe 🔒 ile cevap verir.
- § 4.8'deki 21 maddenin her biri için "önce / sonra" ekran görüntüsü alınır ve bakılır. Madde 19 ve 20 kod ve ağ kaydıyla sınanır.

---

## Ek A — Çekirdek önerileri (çekirdeğe yazılmadı; uygulayıcı karar verir)
Numaralar beş oyunun ortak listesidir (Kök belgesiyle aynı).

**SURUM 1'de zaten karşılananlar:**

| # | Öneri | Durum |
|---|---|---|
| 1 | Günlük tohum tarih ve oyun adından | var |
| 4 | Kese ile toplam yıldız ayrımı | var |
| 6 | `beceriPuani` ile oyunun kendi sınırı | var |
| 7 | `bolumAc`'a `misafir` ve `tekrar` | var (Simit kendi kip kuralını kullanır, § 0.2) |
| 9 | Pencere ve bildirim sırası, `bekle()` | var |
| 5 (maskot) | `maskot.ciz` | var (Kaptan) |

**Açık kalanlar ve Simit'teki karşılığı:**

| # | Öneri | Simit neden ister |
|---|---|---|
| 2 | Hafta sonu esnek seri ve seri koruyucu | Hafta sonu aileyle oynanır; Pazar rahat gün (§ 2.2) |
| 3 | Güney yarımküre mevsimi (ayardan) | pt-BR ve id kullanıcıları; `kis` kartı ve kış süsleri (§ 2.6) |
| 5 | Bilgi kartında resim tuvali ve simgeli şıklar | Kartlara simit, değer zinciri ve Boğaz çizimi (§ 3.1) |
| 8 | Ses düzeyi ve titreşim ayarı | Mesai sesleri sık; okul ortamında kısık ses (§ 4.6) |
| 10 | Oyun verisi alanı (`oyunVeri`, `oyunYaz`) | Gerçek hava anahtarı (§ 4.8 madde 20), mesai için rahat süre (§ 3.5.2) |
| 11 | Paylaşım eki satırı | Günlük metnine sipariş satırı (§ 2.3.1) |
| 12 | Harita düğüm işareti ve bölge zemin tuvali | ⚡ / ⚡⚡ / 🆕 işaretleri ve yer silüetleri (§ 1.2.5) |
| 13 | Rastgele havuz dışı öğe (`rastgele: false`) | Hikâye, müdavim, mahalle ve alet öğeleri kendi yoluyla gelsin (§ 1.4.3) |
| 14 | Gizli ve mevsimlik süs | Tezgâh kedisi, ödülle açılan süsler, kış atkısı (§ 2.5) |
| 15 | Öğretmen ekranı eki (`ogretmenEk`) | Mesai, hikâye ve mekanik bazında tablolar (§ 3.4) |

**Yeni öneriler (Simit'ten):**
- **16. Açık düğüm sorusu:** `kur({ dugumAcik: no => bool })`.
  - Çekirdek bugün yalnız `seviye`'yi şimdiki düğüm sayar. Simit'te takılan oyuncu bir sonrakine geçebilir (`ustaAcik`: en büyük çözülen + 2).
  - Bu geri çağrı varsa çekirdek `seviye + 1` düğümünü de açık çizer. Geçme önerisi haritadan da yapılabilir (§ 1.2.6).
  - Gelene kadar geçme önerisi oyun içinden yapılır. Eski 20'li liste kodu yine silinmez, yalnız girişi kalkar (§ 0.5).
- **17. Albüm öğesi ipucu ve işlev ödül önizlemesi:**
  - Albüm öğesinde isteğe bağlı `ipucu` alanı olsun, ör. "Bölge 6'yı bitir". Eksik öğeye dokununca küçük bir kartta görünsün.
  - `odulOnizleme`, işlev olan ödülleri de gösterebilsin, ör. `odul.onizle(i)`. Bugün işlev ödül boş görünüyor; Simit'in bölge ödülleri çay dolu mu diye seçildiği için işlevdir.
- **18. Yeni ses türleri:** `sesCal` türlerine `rozet` ve `oge` eklensin. Simit rozette vapur düdüğü, albüm parçasında martı sesi çalar (§ 4.6).

## Ek B — Çevirmen ve uygulayıcı için not
**Dosya.** Yeni metinler yeni `dil/cekim.js` dosyasına gider. Biçim bugünkü `dil/ek.js` gibidir: anahtar listesi + 16 dilin dizileri (tr en de fr it es pt nl pl ru zh ja ko ar hi id). Dosya `dil/mantik.js`'ten sonra yüklenir.

**Yaklaşık sayım:**

| Grup | Metin sayısı |
|---|---|
| Bölge adları | 50 |
| Tema adları | 10 |
| Albüm | set adları 7 + yeni öğe adları 24 (Hatıralar 10, Aletler 8, Kediler 6). Ürünler, Müdavimler, Hikâyeler ve Mahalleler için var olan anahtarlar kullanılır. |
| Rozetler | 25 ad + 25 koşul |
| Süsler | 12 ad + 5 yuva adı |
| Bilgi kartları | 14 × (başlık, metin, hayat, soru, 3 şık) = 98 |
| Kaptan sözleri | ≈ 30 |
| Arayüz | ≈ 70: sekmeler, ayar menüsü, kazanma kartı satırları, misafir ve günlük kipi, kural kartı panelleri, öğretmen ekleri |
| Paylaşım | 3 |
| Mevsim selamları | 6 |

**Var olan anahtarlar yeniden kullanılır:**
- ürün adları `u.{lv}.ad`;
- müdavim adları `k.{id}.ad` ve kullanıcının özel adı (`ayarlar.js`);
- hikâye başlıkları `h.{id}.baslik`. Hikâye öğesi adı "{baslik} · Bölüm {n}" şablonudur;
- mahalle adları `m.{id}.ad`. Gece başlığı için üç yeni anahtar gerekir (`m.{id}.baslikGece`: "Balat Akşamı" …), çünkü bugünkü `m.{id}.baslik` hep "Sabahı" der (§ 2.6).

**Kaptan'ın adı.** `ck.maskotAd` her dilde Kerem'in hikâyesindeki adla **aynı** olur: en "Captain", de "Kapitän", ja "キャプテン"; ar'da da hikâyedeki ad. Kaptan dişidir (hikâyede anne martı). Dişil zamir ya da cinsiyetsiz söyleyiş kullanılır.

**Yer adları:**
- Yerleşik dış adlar kullanılır: Galata Kulesi → Galata Tower, Kız Kulesi → Maiden's Tower, Kapalıçarşı → Grand Bazaar, Mısır Çarşısı → Spice Bazaar, Topkapı Sarayı → Topkapı Palace, Adalar → Princes' Islands, Haliç → Golden Horn, Boğaz → Bosphorus.
- Kalan semt adları Latin yazılı dillerde Türkçe yazımıyla kalır (Balat, Kadıköy, Kuzguncuk). ru, zh, ja, ko, ar ve hi'de yerleşik okunuşla yazılır.

**Yiyecekler.** "Simit" her dilde simit kalır (bugünkü çeviriler gibi). Açma, poğaça, börek, salep ve boza da öyle; gerekiyorsa kart metni kısaca açıklar.

**Yer tutucular:**
- `{n}`, `{bolge}`, `{mahalle}`, `{baslik}`, `{kosul}` her dilde aynen bulunur.
- Sayılar hep yer tutucuyla verilir ("🔥 {n} gün"); çoğul ekiyle uğraşılmaz. Bu, bugünkü `mantik.js` ilkesidir.

**Arapça (sağdan sola):**
- Simge ve emoji cümlenin başında durabilir.
- Oklar (›, ▶) arayüzde aynalanır, metne yazılmaz.
- Sayı ve yıldız dizileri ("★★☆") aynalanmaz.

**Para benzetmesi.** "fiyat" kartının hayat cümlesi ("iki yarım lira bir lira eder") her dilde o dilin kendi parasıyla söylenir.

**Çocuk dili:**
- kısa cümle, "sen" diliyle, cesaretlendirici;
- jargon yok ("algoritma", "optimizasyon" denmez; "en kısa yol", "plan yap" denir);
- ünlem az, büyük harfle bağırma yok.
