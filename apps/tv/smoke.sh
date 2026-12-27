#!/bin/bash
# Starts the APK in an Android TV emulator and presses the remote's keys (used by .github/workflows/android-tv.yml).
# The page reports what happened through the console, which Android writes to its log.
set -eu
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p "$ANDROID_AVD_HOME" # avdmanager and the emulator look in different places otherwise
apk=$1
sdk=$ANDROID_HOME; tools=$(ls -d $sdk/cmdline-tools/*/bin | tail -1); image='system-images;android-31;android-tv;x86'
sudo chmod 666 /dev/kvm
(yes || true) | $tools/sdkmanager --install emulator platform-tools "$image" > /dev/null
echo no | $tools/avdmanager create avd -n tv -k "$image" -d tv_1080p --force > /dev/null
adb=$sdk/platform-tools/adb
$adb start-server; [ -f ~/.android/adbkey.pub ] || { sleep 3; ls ~/.android; } # adb's key must exist before the emulator starts, or it is refused
$sdk/emulator/emulator -avd tv -no-window -no-audio -no-boot-anim -no-snapshot -no-metrics -gpu swiftshader_indirect -memory 3072 -partition-size 2048 > emulator.log 2>&1 &
emu=$!
# a problem before the app is even started: say so, with the end of the emulator's own log
broken() { echo "::error title=Emulator::$1 | $($adb devices | tr '\n' ' ') | $(tail -25 emulator.log | cut -c1-300 | tr '\n' '|')"; exit 1; }
for i in $(seq 1 90); do
  kill -0 $emu 2>/dev/null || broken 'it stopped'
  [ "$(timeout 5 $adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break
  [ $((i % 20)) = 0 ] && $adb devices | grep -q unauthorized && $adb kill-server
  [ $i = 90 ] && broken 'it did not start in time'
  sleep 3
done
$adb install -r $apk
$adb logcat -c
$adb shell am start -W -n app.zeddesk.tv/.MainActivity
say() { $adb logcat -d | grep -o 'ZDTV .*' | tail -1 || true; }
press() { for k in "$@"; do $adb shell input dpad keyevent $k; sleep 1.5; done; }
# what the app's log says, in pieces short enough for GitHub's notes
story() {
  $adb exec-out screencap -p > tv-failed.png || true
  echo "::error title=WebView::$($adb shell dumpsys webviewupdate | grep -i 'current webview' | tr -d '\r') | $($adb shell dumpsys activity activities | grep ResumedActivity | tr -d '\r' | tr '\n' ' ')"
  $adb logcat -d | grep -iE 'chromium|cr_|AndroidRuntime|zeddesk|WebViewFactory' | grep -viE 'PackageManager|dex2oat' | cut -c20-320 | tail -40 > app.log || true
  split -l 10 app.log part. ; for f in part.*; do echo "::error title=Log $f::$(tr '\r\n' ' |' < $f)"; done
}
# want what text [seconds]
want() {
  for i in $(seq 1 $(( ${3:-20} / 2 ))); do s=$(say); if [[ "$s" == *"$2"* ]]; then echo "ok   $1: $s"; return; fi; sleep 2; done
  echo "::error title=Television::$1: wanted '$2', got '$s'"; story; exit 1
}
want 'the page runs'            'opening=true' 90
want 'the page is 1280 wide'     'page=1280x720'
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
