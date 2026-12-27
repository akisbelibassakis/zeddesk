#!/bin/bash
# Starts the APK in an Android TV emulator and presses the remote's keys (used by .github/workflows/android-tv.yml).
# The page reports what happened through the console, which Android writes to its log.
set -eu
apk=$1
sdk=$ANDROID_HOME; tools=$(ls -d $sdk/cmdline-tools/*/bin | tail -1); image='system-images;android-31;android-tv;x86'
sudo chmod 666 /dev/kvm
(yes || true) | $tools/sdkmanager --install emulator platform-tools "$image" > /dev/null
echo no | $tools/avdmanager create avd -n tv -k "$image" -d tv_1080p --force > /dev/null
$sdk/emulator/emulator -avd tv -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 > emulator.log 2>&1 &
adb=$sdk/platform-tools/adb
timeout 400 $adb wait-for-device
timeout 400 $adb shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
$adb install -r $apk
$adb logcat -c
$adb shell am start -W -n app.zeddesk.tv/.MainActivity
say() { $adb logcat -d | grep -o 'ZDTV .*' | tail -1 || true; }
press() { for k in "$@"; do $adb shell input dpad keyevent $k; sleep 1.5; done; }
want() { for i in 1 2 3 4 5 6 7 8 9 10; do s=$(say); if [[ "$s" == *"$2"* ]]; then echo "ok   $1: $s"; return; fi; sleep 2; done; $adb exec-out screencap -p > tv-failed.png; $adb logcat -d | grep -iE 'chromium|AndroidRuntime|zeddesk' | tail -40; echo "::error title=Television::$1: wanted '$2', got '$s'"; exit 1; }
want 'the page runs'            'opening=true'
about=$(say); $adb exec-out screencap -p > tv-1-opening.png
press KEYCODE_DPAD_CENTER;      want 'OK takes a computer'       'opening=false'
$adb exec-out screencap -p > tv-2-desk.png
press KEYCODE_DPAD_RIGHT KEYCODE_DPAD_LEFT; want 'the ring shows' 'active=true'
press KEYCODE_MENU;             want 'MENU opens the menu'       'card=true'
$adb exec-out screencap -p > tv-3-menu.png
press KEYCODE_BACK;             want 'BACK closes it'            'card=false'
press KEYCODE_BACK;             want 'BACK on the desk asks'     'card=true'
press KEYCODE_BACK; sleep 2
if $adb shell dumpsys activity activities | grep -E 'ResumedActivity' | grep -q zeddesk; then echo '::error title=Television::BACK twice did not leave the app'; exit 1; fi
echo "::notice title=Television::all steps passed. $about"
$adb emu kill || true
