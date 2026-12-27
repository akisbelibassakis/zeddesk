# Zeddesk on a Google TV

## Install it (TCL Google TV)

**1. Get the APK on a computer.** Open <https://github.com/akisbelibassakis/zeddesk/actions/workflows/android-tv.yml>, signed in to
GitHub. Click the newest run with a green tick. At the bottom, under *Artifacts*, click **zeddesk-tv-apk**. Unzip the file:
inside is `app-debug.apk`.

**2. Turn on Developer options on the TV.** Settings > System > About > go down to **Android TV OS build** and press OK on it seven times.
(The names can differ a little from TV to TV.)

**3. Put the app on the TV.** Choose one way.

*A. With a computer on the same Wi-Fi (best: updates are easy).*
- On the TV: Settings > System > Developer options > turn on **USB debugging** (or **Network debugging**).
- On the TV: Settings > Network & Internet > your Wi-Fi: write down the IP address, for example 192.168.1.50.
- On the computer: install Google's [platform-tools](https://developer.android.com/tools/releases/platform-tools), open a terminal in
  its folder, and type (with your own address):

      adb connect 192.168.1.50:5555
      adb install -r app-debug.apk

- The TV asks "Allow debugging?": choose **Always allow**. If the first command failed, type it again.

*B. With a USB stick.*
- Copy `app-debug.apk` to the stick and put it in the TV.
- Open it with a file manager on the TV (from the Play Store if there is none).
- The TV says that the file manager may not install apps: choose Settings, allow it, go back, and choose Install.

**4. Start it.** Zeddesk is with your other apps. If you do not see it: Settings > Apps > See all apps > Zeddesk > Open.

**Updates.** Each build is signed with a new key for now, so the TV may refuse a newer one ("signatures do not match"). Then remove the
old one first: `adb uninstall app.zeddesk.tv`. This also deletes the tapes and saves in the app.

**When you finish**, turn USB debugging off again.

## The remote

| Key | What it does |
|---|---|
| Arrows | Move the yellow ring from thing to thing |
| OK | Press the thing, or go in to its keys (keyboard, rack, recorder, shelf) |
| OK on the TV picture | Play: the screen comes up close; arrows and OK are the joystick. No joystick plugged in: cursor keys and ENTER |
| OK held down, or MENU | A list of everything: find a game, joystick, type, manual, reset, change computer, leave |
| BACK | One step out. On the desk: BACK twice leaves the app |

While you play, OK is FIRE, so holding it does not open the menu: press BACK first.
In the catalogue, press OK on the empty title line to type with the computer's own keys; ENTER searches.

## A Bluetooth keyboard

It types on the computer, as on a PC. F1 manual, F2 catalogue, F3 open a file, F6 tape, F8 reset, F12 computers, Esc BREAK.
**Ctrl + Enter** gives the arrows to the yellow ring; Esc gives them back.

## If something looks wrong

Hold OK > **About this television**, and send a photo of it.

## For developers

`node tools/pack-app.js` copies the site into `app/src/main/assets/www`; `gradle -p apps/tv assembleDebug` builds. The page's side is
`js/tv.js` + `css/tv.css` (try it in a browser: `?tv=remote`, arrows / Enter / Esc are the remote). Tests: `node test/tv-test.js` (Playwright and
`node serve.js`), and `smoke.sh` in a TV emulator on GitHub.
Not yet: saving files (tape backups, the printer's picture), moving things on the desk with the remote.
