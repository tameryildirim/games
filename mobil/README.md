# Zihin Bahçesi · mobil paketler (Capacitor)

18 oyun = 18 ayrı uygulama (`com.bygatech.<oyun>`). Her oyun `uygulamalar/<oyun>/` altında kendi Capacitor projesidir
(`www` = oyun + ortak `cekicilik/` + `ortak/` + `seri/`, tamamı pakete gömülü, çevrimdışı çalışır).

## Üretim (Windows)
- Araçlar: `D:\android-tools` (JDK 21, Android SDK 37, emülatör). Node + `npm install` (bu klasörde).
- `powershell -File calistir.ps1` → www'yi tazeler, Android'i derler (debug APK + imzalı release APK + imzalı AAB).
- Tek oyun: `powershell -File uret.ps1 -Derle -Oyun kok`  (çoklu oyunu `calistir.ps1` içindeki dizi ile ver)
- Çıktılar: `cikti/android/<oyun>-debug.apk | -release.apk | -release.aab`
- Oyun dosyaları değişince `uret.ps1` yeniden çalıştırılmalı (www kopyası eskir).

## İmza (ÖNEMLİ)
`anahtar/zihin-bahcesi.jks` + `anahtar/imza.properties` (parola burada). **Yedekle, depoya koyma** (`.gitignore`'da).
Google Play'e ilk yükleme bu anahtarla yapılırsa sonraki güncellemeler de aynı anahtarla imzalanmalıdır.
Play App Signing kullanıyorsan bu anahtarı "yükleme anahtarı" olarak kaydet.

## Emülatör testi
`bash emu-ve-test.sh` → emülatörü açar, 18 release APK'yı kurar/açar, `test/android/` altına ekran görüntüsü + `sonuc.json`.

## iOS
`uygulamalar/<oyun>/ios` projeleri üretildi ama **Windows'ta derlenemez/simüle edilemez**. SPM bağlantıları (symlink) Windows'ta
oluşmadığı için Mac'te ya da CI'da önce `npm install && npx cap sync ios` gerekir. `ios-ci.yml` (GitHub Actions, macOS) örneği hazır.
App Store için Xcode'da Team/imza ve gerekirse paket kimliği ayarlanmalıdır.
