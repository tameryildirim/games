# Ortak çekicilik çekirdeği

Tüm oyunların paylaştığı tek kopya. **Oyun klasörlerinde kopyası yoktur**; her oyun şunları kök adresten yükler:

```html
<link rel="stylesheet" href="/cekicilik/cekicilik.css">
<script src="/cekicilik/cekicilik.js"></script>
```

Servis çalışanı (`sw.js`) `DOSYALAR` listesine de `"/cekicilik/cekicilik.css"` ve `"/cekicilik/cekicilik.js"` eklenir (çevrim dışı çalışması için).

- `cekicilik.js` — çekirdek (harita, yıldız sandığı, albüm, rozetler, süsler, günlük/seri, bilgi kartları, öğretmen ekranı, 16 dil, ana sayfa düğmesi). API ve kurulum ayrıntısı dosyanın başındaki açıklamada.
- `cekicilik.css` — görünüm yalnız `--ck-*` CSS değişkenleriyle temalanır (her oyunun `style.css`'i verir).
- `test/index.html` — çekirdek testleri ve gösterim (`/cekicilik/test/`). Yayına gitmez.
- Kayıt: her oyun `<oyun>-cekim-v1` anahtarını kullanır; ana kayda çekirdek yazmaz.
- Çekirdeği değiştirirsen bütün oyunlar etkilenir: önce `test/` sayfasını çalıştır, sonra her oyunun `sw.js` önbellek sürümünü artır.

Ortak: `../ortak/seri.js` (günlük seri, rozetler), `../ortak/zorluk.js` (zorluk motoru).
