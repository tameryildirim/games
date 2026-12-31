export ANDROID_HOME=D:/android-tools/sdk ANDROID_AVD_HOME=D:/android-tools/avd
ADB=$ANDROID_HOME/platform-tools/adb.exe
"$ANDROID_HOME/emulator/emulator.exe" -avd pixel35 -no-window -no-audio -no-boot-anim -no-snapshot -gpu host -cores 4 -memory 3072 > emu-log.txt 2>&1 &
for i in $(seq 1 60); do sleep 6; b=$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r'); [ "$b" = "1" ] && echo "boot ok $i" && break; done
sleep 30
for g in eksik-parca zincir-reaksiyon cift-parmak; do
  pkg=com.bygatech.$(echo $g | tr -d '-')
  $ADB uninstall $pkg >/dev/null 2>&1
  $ADB install -r "$(cygpath -w cikti/android/$g-release.apk)" | tail -1
  $ADB logcat -c
  $ADB shell monkey -p $pkg -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
  sleep 25
  echo "$g focus: $($ADB shell dumpsys window | grep mCurrentFocus | tr -d '\r')"
  $ADB exec-out screencap -p > "test/android/$g.png"
  $ADB logcat -d -s chromium:E AndroidRuntime:E Capacitor:E ActivityManager:E | grep -iE "FATAL|ANR in|Uncaught|Exception" | head -3
  $ADB shell am force-stop $pkg; $ADB shell input keyevent KEYCODE_HOME
done
$ADB emu kill >/dev/null 2>&1
echo FIN
