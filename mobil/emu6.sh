export ANDROID_HOME=D:/android-tools/sdk ANDROID_AVD_HOME=D:/android-tools/avd
ADB=$ANDROID_HOME/platform-tools/adb.exe
"$ANDROID_HOME/emulator/emulator.exe" -avd pixel35 -wipe-data -no-window -no-audio -no-boot-anim -no-snapshot -gpu host -cores 4 -memory 3072 > emu-log.txt 2>&1 &
for i in $(seq 1 80); do sleep 6; b=$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r'); [ "$b" = "1" ] && echo "boot ok $i" && break; done
sleep 45
$ADB shell input keyevent KEYCODE_WAKEUP; $ADB shell input keyevent 82
for g in kok fener-adasi gece-treni simit-sarayi uykucu varil-dagi tapinak sorgu-odasi gizli-kural kule-kum hamster-borsasi uc-saniye koloni-gecesi dedektif-zinciri pixel-duello; do
  pkg=com.bygatech.$(echo $g | tr -d '-')
  $ADB install -r "$(cygpath -w cikti/android/$g-release.apk)" | tail -1
  $ADB logcat -c
  $ADB shell am start -W -n $pkg/$pkg.MainActivity | tr -d '\r' | grep -E "Status|ThisTime|Error"
  sleep 12
  echo "$g focus: $($ADB shell dumpsys window | grep mCurrentFocus | tr -d '\r')"
  $ADB exec-out screencap -p > "test/android/$g.png"
  echo "-- hatalar:"; $ADB logcat -d | grep -iE "FATAL|ANR in|Uncaught|Console.*[Ee]rror" | head -3
  $ADB shell am force-stop $pkg; $ADB shell input keyevent KEYCODE_HOME; sleep 2
done
$ADB emu kill >/dev/null 2>&1
echo FIN
