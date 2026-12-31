export ANDROID_HOME=D:/android-tools/sdk ANDROID_AVD_HOME=D:/android-tools/avd
ADB=$ANDROID_HOME/platform-tools/adb.exe
mkdir -p test/android/tam3
ALL="kok fener-adasi gece-treni simit-sarayi uykucu varil-dagi tapinak sorgu-odasi gizli-kural kule-kum hamster-borsasi uc-saniye koloni-gecesi dedektif-zinciri pixel-duello eksik-parca zincir-reaksiyon cift-parmak sakin-aynisi inatci-karinca sicak-iz hangi-torba bukalemun tam-yari yorunge-sekmesi yanki kor-tunel terazi-telasi"
set -- $ALL
while [ $# -gt 0 ]; do
  B="$1 $2 $3 $4 $5"; shift; shift 2>/dev/null; shift 2>/dev/null; shift 2>/dev/null; shift 2>/dev/null
  "$ANDROID_HOME/emulator/emulator.exe" -avd pixel35 -wipe-data -no-window -no-audio -no-boot-anim -no-snapshot -gpu host -cores 4 -memory 3072 > emu-log.txt 2>&1 &
  for i in $(seq 1 80); do sleep 6; b=$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r'); [ "$b" = "1" ] && break; done
  sleep 40; $ADB shell input keyevent KEYCODE_WAKEUP; $ADB shell input keyevent 82
  for g in $B; do
    [ -z "$g" ] && continue
    pkg=com.bygatech.$(echo $g | tr -d '-')
    $ADB install -r "$(cygpath -w cikti/android/$g-release.apk)" | tail -1
    $ADB logcat -c
    echo "$g $($ADB shell am start -W -n $pkg/$pkg.MainActivity | tr -d '\r' | grep Status)"
    sleep 22
    $ADB exec-out screencap -p > "test/android/tam3/$g-1.png"
    $ADB shell input tap 540 1750; sleep 4; $ADB shell input tap 540 1500; sleep 4
    $ADB exec-out screencap -p > "test/android/tam3/$g-2.png"
    echo "$g onplan: $($ADB shell dumpsys window | grep mCurrentFocus | tr -d '\r' | grep -c $pkg)"
    echo "$g hata: $($ADB logcat -d | grep -ciE 'FATAL EXCEPTION|ANR in')"
    $ADB shell am force-stop $pkg; $ADB shell input keyevent KEYCODE_HOME; sleep 2
  done
  $ADB emu kill >/dev/null 2>&1; sleep 15
done
echo FIN
