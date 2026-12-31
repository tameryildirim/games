# Android emülatör testi: 18 APK'yı kur, aç, ekran görüntüsü + logcat hataları + ön planda mı
$adb = "D:\android-tools\sdk\platform-tools\adb.exe"; $cikti = "D:\SourceCodes\Games\mobil\test\android"; New-Item -ItemType Directory -Force $cikti | Out-Null
function Adb { param([string[]]$a) & $adb @a 2>&1 }
$sonuc = @()
foreach ($d in (Get-ChildItem D:\SourceCodes\Games\mobil\uygulamalar -Directory | Where-Object { @("eksik-parca","zincir-reaksiyon","cift-parmak") -contains $_.Name })) {
  $id = $d.Name; $pkg = "com.bygatech." + ($id -replace '-', ''); $apk = "D:\SourceCodes\Games\mobil\cikti\android\$($d.Name)-release.apk"
  Adb @("uninstall", $pkg) | Out-Null
  $k = (Adb @("install", "-r", $apk)) -join " "
  Adb @("logcat", "-c") | Out-Null
  Adb @("shell", "monkey", "-p", $pkg, "-c", "android.intent.category.LAUNCHER", "1") | Out-Null
  Start-Sleep 12
  $on = (Adb @("shell", "dumpsys window | grep mCurrentFocus")) -join " "
  Start-Process $adb -ArgumentList "exec-out", "screencap", "-p" -RedirectStandardOutput "$cikti\$id.png" -NoNewWindow -Wait
  $anr = (Adb @("logcat", "-d", "-s", "ActivityManager:E")) -join " "
  $log = (Adb @("logcat", "-d", "-s", "Capacitor/Console:*", "chromium:E", "AndroidRuntime:E", "Capacitor:E")) -join "`n"
  $hata = @($log -split "`n" | Where-Object { $_ -match "Error|Uncaught|FATAL|Exception|Failed to load" -and $_ -notmatch "favicon" })
  $sonuc += [pscustomobject]@{ oyun = $id; kurulum = $k.Substring(0, [Math]::Min(30, $k.Length)); onPlanda = [bool]($on -match $pkg); hata = $hata.Count; anr = [bool]($anr -match "ANR in $pkg"); ilk = (($hata | Select-Object -First 2) -join " || ") }
  Adb @("shell", "am", "force-stop", $pkg) | Out-Null; Adb @("shell", "input", "keyevent", "KEYCODE_HOME") | Out-Null
  Write-Host "$id anr=$($sonuc[-1].anr) onPlanda=$($sonuc[-1].onPlanda) hata=$($hata.Count)"
}
$sonuc | ConvertTo-Json | Set-Content "$cikti\sonuc-yeni.json" -Encoding utf8
"BITTI"
