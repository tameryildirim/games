export ANDROID_HOME=D:/android-tools/sdk ANDROID_AVD_HOME=D:/android-tools/avd
ADB=$ANDROID_HOME/platform-tools/adb.exe
"$ANDROID_HOME/emulator/emulator.exe" -avd pixel35 -no-window -no-audio -no-boot-anim -no-snapshot -gpu host -cores 4 -memory 3072 > emu-log.txt 2>&1 &
for i in $(seq 1 50); do sleep 6; b=$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r'); [ "$b" = "1" ] && echo "boot ok $i" && break; done
sleep 15
powershell -NoProfile -ExecutionPolicy Bypass -File emulator-test-yeni.ps1
