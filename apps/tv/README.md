# Zeddesk on a Google TV

## Install it (TCL Google TV)

The app is always at this address (a test version, public):
`github.com/akisbelibassakis/zeddesk/releases/download/tv/zeddesk.apk`

**Easiest: on the TV alone.**
1. Install the free app **Downloader** (by AFTVnews) from the TV's Play Store and open it.
2. Type the address above and press Go. It downloads the app and asks to install it.
3. If the TV says that Downloader may not install unknown apps: choose Settings, allow it, go back, and choose Install.

**With a phone or a USB stick.** Open the address on the phone, send `zeddesk.apk` to the TV (for example with the app *Send Files to TV*) or copy it to
a stick, and open it on the TV with an APK installer or a file manager.

**With a computer on the same Wi-Fi.**
- On the TV: Settings > System > About > press OK seven times on **Android TV OS build**. Then Settings > System > Developer options > turn on
  **USB debugging** (or **Network debugging**). (The names can differ a little from TV to TV.) Turn it off again when you finish.
- On the TV: Settings > Network & Internet > your Wi-Fi: write down the IP address, for example 192.168.1.50.
- On the computer, with Google's [platform-tools](https://developer.android.com/tools/releases/platform-tools):

      adb connect 192.168.1.50:5555
      adb install -r zeddesk.apk

  The TV asks "Allow debugging?": choose Allow, and type the command again if it failed.

**Start it.** Zeddesk is with your other apps. If you do not see it: Settings > Apps > See all apps > Zeddesk > Open.

**Updates.** Each build is signed with a new key for now, so the TV may refuse a newer one ("signatures do not match"). Then remove the
old one first (Settings > Apps > Zeddesk > Uninstall). This also deletes the tapes and saves in the app.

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
