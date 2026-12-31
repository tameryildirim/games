# Zihin BahÃ§esi Â· mobil paket Ã¼retici: her oyun iÃ§in Capacitor projesi (www + android + ios)
# KullanÄ±m: powershell -File uret.ps1 [-Oyun kok,fener-adasi] [-Derle]
param([string[]]$Oyun, [switch]$Derle, [switch]$YalnizWww)
$ErrorActionPreference = "Stop"
$kok = "D:\SourceCodes\Games"; $mobil = "$kok\mobil"; $uyg = "$mobil\uygulamalar"
$env:JAVA_HOME = "D:\android-tools\jdk21"; $env:ANDROID_HOME = "D:\android-tools\sdk"; $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:GRADLE_USER_HOME = "D:\android-tools\gradle-home"; $env:Path = "$env:JAVA_HOME\bin;$env:Path"
$TUM = @(
 @{id="kok";ad="Kök";renk="#1b130d"}, @{id="fener-adasi";ad="Fener Adası";renk="#0a1828"}, @{id="gece-treni";ad="Gece Treni";renk="#120e1c"}, @{id="simit-sarayi";ad="Simit Sarayı";renk="#2a1810"}, @{id="uykucu";ad="Uykucu";renk="#1d1838"}, @{id="varil-dagi";ad="Varil Dağı";renk="#0b0820"}, @{id="tapinak";ad="Taş Tapınağı";renk="#0c1a1f"}, @{id="sorgu-odasi";ad="Sorgu Odası";renk="#0b0f1a"}, @{id="gizli-kural";ad="Gizli Kural";renk="#09121f"}, @{id="kule-kum";ad="Kule Kum";renk="#1b1410"}, @{id="hamster-borsasi";ad="Hamster Borsası";renk="#1b1410"}, @{id="uc-saniye";ad="Üç Saniye";renk="#0d1424"}, @{id="koloni-gecesi";ad="Koloni Gecesi";renk="#120d1c"}, @{id="dedektif-zinciri";ad="Dedektif Zinciri";renk="#0b0f1a"}, @{id="pixel-duello";ad="Pixel Düello";renk="#0a0f2a"}, @{id="eksik-parca";ad="Eksik Parça";renk="#0b1a2a"}, @{id="zincir-reaksiyon";ad="Zincir Reaksiyon";renk="#140f1c"}, @{id="cift-parmak";ad="Çift Parmak";renk="#0a161e"}, @{id="sakin-aynisi";ad="Sakın Aynısı";renk="#7c3aed"}, @{id="inatci-karinca";ad="İnatçı Karınca";renk="#b45309"}, @{id="sicak-iz";ad="Sıcak İz";renk="#0e7490"}, @{id="hangi-torba";ad="Hangi Torba";renk="#be185d"}, @{id="bukalemun";ad="Bukalemun";renk="#0a2a14"}, @{id="tam-yari";ad="Tam Yarı";renk="#2a0a0a"}, @{id="yorunge-sekmesi";ad="Yörünge Sekmesi";renk="#4338ca"}, @{id="yanki";ad="Yankı";renk="#0369a1"}, @{id="kor-tunel";ad="Kör Tünel";renk="#1c1410"}, @{id="terazi-telasi";ad="Terazi Telaşı";renk="#1c1410"})
if ($Oyun) { $TUM = $TUM | Where-Object { $Oyun -contains $_.id } }
$edge = (Get-Command msedge -ErrorAction SilentlyContinue).Source; if (-not $edge) { $edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
Add-Type -AssemblyName System.Drawing
function Kucult($kaynak, $hedef, $boy) {
  $b = [System.Drawing.Image]::FromFile($kaynak); $y = New-Object System.Drawing.Bitmap $boy, $boy; $g = [System.Drawing.Graphics]::FromImage($y)
  $g.InterpolationMode = "HighQualityBicubic"; $g.SmoothingMode = "HighQuality"; $g.DrawImage($b, 0, 0, $boy, $boy); $g.Dispose(); $y.Save($hedef, [System.Drawing.Imaging.ImageFormat]::Png); $y.Dispose(); $b.Dispose()
}
foreach ($o in $TUM) {
  $id = $o.id; $d = "$uyg\$id"; $www = "$d\www"
  Write-Host "=== $id"
  # 1) www: oyun + ortak Ã§ekirdek (mutlak /cekicilik ve /ortak yollarÄ± kÃ¶kte Ã§Ã¶zÃ¼lsÃ¼n)
  if (Test-Path $www) { Remove-Item $www -Recurse -Force }
  New-Item -ItemType Directory -Force $www | Out-Null
  robocopy "$kok\$id" $www /E /XD test /XF *.md *.yeni *.tmp sw.js | Out-Null
  robocopy "$kok\cekicilik" "$www\cekicilik" /E /XD test /XF *.md | Out-Null
  robocopy "$kok\ortak" "$www\ortak" /E /XD test /XF *.md | Out-Null
  robocopy "$kok\seri" "$www\seri" /E /XF *.md | Out-Null
  # uygulama iÃ§inde "Ana sayfa" (siteye dÃ¶nÃ¼ÅŸ) baÄŸlantÄ±sÄ± anlamsÄ±z: gizle (dÃ¼zen bozulmasÄ±n diye visibility)
  $ix = Get-Content "$www\index.html" -Raw -Encoding UTF8
  $ix = $ix -replace '</head>', "<style>a#b-ana[href=`"/`"]{visibility:hidden;pointer-events:none}a.ck-ana{display:none!important}</style></head>"
  Set-Content "$www\index.html" $ix -Encoding UTF8
  if ($YalnizWww) { continue }
  # 2) Capacitor yapÄ±landÄ±rmasÄ±
  $appId = "com.bygatech." + ($id -replace '-', '')
  $cfg = [ordered]@{ appId = $appId; appName = $o.ad; webDir = "www"; backgroundColor = $o.renk; server = [ordered]@{ androidScheme = "https"; iosScheme = "capacitor" };
    android = [ordered]@{ allowMixedContent = $false }; ios = [ordered]@{ contentInset = "never"; backgroundColor = $o.renk } }
  ($cfg | ConvertTo-Json -Depth 5) | Set-Content "$d\capacitor.config.json" -Encoding utf8
  $pk = '{"name":"' + $id + '","private":true,"version":"1.0.0","dependencies":{"@capacitor/core":"*","@capacitor/android":"*","@capacitor/ios":"*"}}'
  Set-Content "$d\package.json" $pk -Encoding utf8
  # 3) ikon: ikon.svg â†’ 1024 PNG (gerÃ§ek Edge ile)
  $svg = "$kok\$id\ikon.svg"; $ik = "$d\ikon-1024.png"
  $html = "$d\_ikon.html"; Set-Content $html ('<!doctype html><body style="margin:0;background:' + $o.renk + '"><img src="file:///' + ($svg -replace '\\', '/') + '" style="width:100vw;height:100vh;display:block">') -Encoding utf8
  Start-Process -FilePath $edge -ArgumentList "--headless=new","--disable-gpu","--hide-scrollbars","--force-device-scale-factor=1","--window-size=1024,1024","--screenshot=$ik","file:///$($html -replace '\\','/')" -Wait -WindowStyle Hidden
  Start-Sleep -Milliseconds 800
  Remove-Item $html -Force
  Push-Location $d
  try {
    if (-not (Test-Path "$d\android")) { & "$mobil\node_modules\.bin\cap.cmd" add android 2>&1 | Out-Host }
    if (-not (Test-Path "$d\ios")) { & "$mobil\node_modules\.bin\cap.cmd" add ios 2>&1 | Out-Host }
    & "$mobil\node_modules\.bin\cap.cmd" copy 2>&1 | Out-Host
    # Android ikonlarÄ± (eski PNG ikon her yerde kullanÄ±lsÄ±n)
    $res = "$d\android\app\src\main\res"
    if (Test-Path "$res\mipmap-anydpi-v26") { Remove-Item "$res\mipmap-anydpi-v26" -Recurse -Force }
    $boy = @{ "mdpi" = 48; "hdpi" = 72; "xhdpi" = 96; "xxhdpi" = 144; "xxxhdpi" = 192 }
    foreach ($k in $boy.Keys) { foreach ($n in "ic_launcher", "ic_launcher_round", "ic_launcher_foreground") { if (Test-Path "$res\mipmap-$k\$n.png") { Kucult $ik "$res\mipmap-$k\$n.png" $boy[$k] } } }
    $ic = "$d\ios\App\App\Assets.xcassets\AppIcon.appiconset"
    if (Test-Path $ic) { Get-ChildItem $ic -Filter *.png | ForEach-Object { Copy-Item $ik $_.FullName -Force } }
  } finally { Pop-Location }
  # imzalı release (APK + AAB): app/build.gradle'ye imza yapılandırmasını ekle (imzala.pl, tekrar çalıştırılabilir)
  if (Test-Path "$d\android\app\build.gradle") { perl "$mobil\imzala.pl" "$d\android\app\build.gradle" }
  if ($Derle) {
    Push-Location "$d\android"
    try { cmd /c ".\gradlew.bat assembleDebug assembleRelease bundleRelease --no-daemon -q 2>&1" | Select-Object -Last 12 | Out-Host } finally { Pop-Location }
  }
}

