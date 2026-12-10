# PLAN-apps: Zeddesk as a Windows app and as Android / iOS apps

Status: PLAN ONLY, nothing built. Written 2026-12-10 against `main` (the v2 line; the repo has no `v2` branch, `main` is
what CLAUDE.md calls v2). Prices and store rules change: items marked (verify) must be checked on the day we start.

## 1. Where we start (facts from the repo)

- Plain JS, no build step, no libraries. App code ~0.8 MB of JS, 0.16 MB CSS, boxart 1.4 MB, ROMs 0.17 MB (also base64 in `js/rom*.js`),
  whole repo 8.9 MB (docs/promo are not app files). Small enough to bundle inside any app.
- Already a PWA: `manifest.webmanifest` (fullscreen), `sw.js` (network-first, cache copy for offline, `CACHE` list), icons incl. maskable.
- A Windows "installer" exists (`installer/`, IExpress + PowerShell, opens `index.html` from disk in the browser, v1 era, 48K only).
- Storage: IndexedDB `zx-spectrum` v5 (tape/disk/cartridge racks), `zx-libraries` (library index, handles), localStorage (desk
  layouts, timeline seen, hints). Backup format `.zxtapes` already exists (good: it is the migration path between origins).
- Files in: `<input type=file>`, drag and drop, `showOpenFilePicker` (Chromium only), `webkitdirectory` (desktop only, `library.js`).
- Network: catalogue = ZXInfo API + archive.org mirror, both reached with `fetch` from the page (work because they send CORS).
  ZXDB's own files (`spectrumcomputing.co.uk/zxdb/...`) have no CORS: a native shell can fetch them (see 4.2).
- Audio: `AudioContext` + buffer sources (main.js ~208-227), created on a user gesture.
- Rendering: the desks are DOM + SVG + CSS (+ `preserve-3d` only in the unboxing, 4 uses in `css/desk81.css`). The CPU/emulation
  runs on the main thread in `requestAnimationFrame`.
- Owner rules that bind this plan: never remove or degrade a Spectrum feature; bump `CACHE` in `sw.js` when files change;
  few screenshots, mock first, then apply; ROMs shipped with credit (Nine Tiles / Amstrad permission); QL comes in 2.1.

## 2. Options compared

| Option | Windows | Android | iOS | Effort | Store fit | Main risk |
|---|---|---|---|---|---|---|
| A. PWA as it is (install from browser) | Edge/Chrome install | Chrome install | "Add to Home Screen" only | 0 (polish) | none | iOS limits, no store presence |
| B. PWA in store wrappers: PWABuilder MSIX / Bubblewrap TWA | MSIX for Microsoft Store | TWA for Google Play | not possible (Apple rejects thin wrappers) | S | MS Store, Play | Play wants more than a thin site; no native file/HTTP |
| C. Tauri 2 (Rust shell + system WebView) | WebView2 (= Chromium/Edge), 3-10 MB installer | Tauri mobile (beta-quality) | Tauri mobile (beta-quality) | M (Win), L (mobile) | OK | mobile side young; WebView differences |
| D. Electron | bundled Chromium, ~90-120 MB | no | no | M | OK | size; Windows only so a second tool is needed for mobile |
| E. Capacitor (web app in native WebView + plugins) | possible but not its purpose | Android WebView | WKWebView | M | Play, App Store | WKWebView audio/storage quirks; policy |
| F. Native rewrite (C#/Kotlin/Swift/Unity) | yes | yes | yes | XL, three codebases | best | throws away the desk, the manuals, the owner's whole design work |

### Recommendation

1. **Now (M0): make the PWA the single source of truth and the best it can be.** Every app below is this same code in a shell.
2. **Windows: Tauri 2** (WebView2 is Chromium, the engine we already test with Playwright, so the desk, 3D unboxing and audio
   behave as in Edge). Ship an **NSIS/MSI installer** from the GitHub release first, then **MSIX in the Microsoft Store**.
   Fallback if WebView2 or Tauri gives trouble: Electron (same web code, bigger download, identical Chromium).
3. **Android: Capacitor** (assets bundled, offline from the first launch, native file picker, CORS-free HTTP). Quick win before it:
   a **TWA** via Bubblewrap if we want a Play listing early at almost no cost (see M3 note).
4. **iOS: Capacitor** (WKWebView), only after the Android app and the policy check (section 6) are done.
5. **Native rewrite: no.** Only reconsider if WKWebView proves unable to hold 50 fps on an old iPhone, which a measurement
   (M0) will tell us.
6. Tauri 2 can also target Android/iOS, which would give one shell for all three. Not chosen because Capacitor's mobile plugins
   (filesystem, share, status bar, splash, store tooling) are far more mature; revisit if Tauri mobile matures.

## 3. What changes in the code (all of it additive, flagged by a `ZD_APP` detector, so the website keeps working untouched)

3.1 **A bundle build.** The project has no build step and must keep none for the website. Add a small script `tools/pack-app.js`
(plain Node) that copies the app files into `dist/www/` (index.html, css, js, roms, boxart, fonts, icons, manual figures, NOT
docs/promo/tools/test), writes the base64 ROM scripts, a file list and the app version. Shells load that folder.
Lint: a test that every file in `sw.js` FILES exists and that `pack-app` and `sw.js` agree (one list, generated once).

3.2 **Offline.** In the shells all assets are local, so the service worker is not needed there (and must not register on
`capacitor://` / `tauri://` schemes: `main.js` already registers only on http(s)). Keep it for the web/PWA. Single list of files
shared by `sw.js` and `pack-app.js`.

3.3 **Storage and size.**
- Bundle ~4 MB compressed. Games are NOT bundled (section 6): they come from the user's files or the catalogue, then live in the
  IndexedDB racks (32 tapes per bank set; typical tape 10-50 KB, disks 180 KB, so tens of MB at most).
- Request `navigator.storage.persist()` at first save. On iOS a WKWebView's IndexedDB can be purged under storage pressure and is
  lost if the app's origin changes: show "Back up my racks" (existing `.zxtapes` export) after the first saved tape, and add a
  second copy of the racks in the app's private files folder through the shell (Capacitor Filesystem / Tauri fs) as a restore source.
- Origin change = data change. The installed PWA, the Windows app and the mobile apps each have their own IndexedDB. Provide
  **Import from the web version** (export `.zxtapes` there, import here) and say so in the manual's "Keep it on your desk".
- ROMs: stay bundled and credited (Nine Tiles / Amstrad); "Loading a ROM into local storage" keeps working.

3.4 **File access.** One small adapter `js/files.js` with `pickFiles()`, `pickFolder()`, `saveFile(name, bytes)`:
- Web: current behaviour (showOpenFilePicker / input / webkitdirectory / download link).
- Windows (Tauri): native open dialogs, folder libraries with real paths remembered (better than browser handles: no
  "Reconnect" prompt), file association for `.tap .tzx .z80 .sna .dsk .mdr .p .o .81 .80 .zxtapes` (double-click opens Zeddesk on
  the right machine), "Save as" dialogs for `.zxtapes`, printer paper PNG, snapshots.
- Android: Storage Access Framework picker through a plugin (file open and save); zip libraries only (no folder walking via
  `webkitdirectory` in WebView); "Open with Zeddesk" intent filters for the same extensions; share-sheet "Save PNG" for printer paper.
- iOS: document picker (UIDocumentPicker, Files app), "Open in Zeddesk" document types, share sheet for saves.
- Today `library.js` hides folder libraries on touch devices already; keep that.

3.5 **Network.** Catalogue works over `fetch` on the web. In the shells use the native HTTP client (Tauri http plugin /
Capacitor CapacitorHttp) behind a `zdFetch()` wrapper: no CORS limits and it unlocks the ZXDB `/zxdb/` downloads (ZX80 + the
ZX81 files not on the mirror) that the page cannot fetch today. Only after the owner's OK on redistribution (already a
TO-DO in CLAUDE.md); ZXDB "Available" status gates which titles are offered. Allow-list the hosts (zxinfo.dk, archive.org,
spectrumcomputing.co.uk) in each shell's config.

3.6 **Touch and the on-screen keyboard.** Mostly done (phone desks, long-press pickup, latched shifts). To check on real devices:
- No hover-only features; every right-click/wheel feature (the TV channel knob) needs a touch path (already click = next).
- Long-press pickup (450 ms) vs the OS context menu / text selection: `-webkit-touch-callout:none`, `user-select:none`,
  `touch-action` per control; no double-tap zoom (viewport + `touch-action: manipulation`).
- Hardware keyboards on tablets/Chromebooks: `keydown` codes, F-keys (F2, F8, F12) may be taken by Android/iOS; add visible
  buttons for what only has an F-key today (catalogue, reset, timeline) in the phone layouts.
- Bluetooth/USB gamepads: Gamepad API maps to the Kempston/Sinclair joystick (small, high value on mobile and desktop). New feature, not a regression.
- Safe-area insets (`env(safe-area-inset-*)`) for notches and rounded corners.

3.7 **Audio.**
- Android WebView: fine after a gesture; resume on `visibilitychange`.
- iOS: `AudioContext` starts only after a touch; the silent switch mutes Web Audio unless the page also plays an HTML audio element
  (known workaround: loop a silent `<audio>`) or the shell sets the audio session category to playback; pause emulation and sound
  when backgrounded (also an App Store expectation); latency of buffer-source scheduling may crackle on weak devices:
  consider an `AudioWorklet` ring buffer (also better on desktop), with the current path as fallback.
- Tape-loading sound, beeper and AY must keep working in all shells (Never degrade).

3.8 **Full screen and orientation.** Windows: native window full screen (F11/ZOOM double-click) via the shell, remember window
size. Android: immersive mode; iOS: hide status bar and home indicator where allowed. `screen.orientation.lock` is not available
in WKWebView: the app must be fine in both orientations (phone upright/sideways layouts exist) and tablets; add a tablet breakpoint
review (iPad 4:3, split view, Android foldables) to the existing test matrix.

3.9 **Phone and tablet layouts.** The owner's test sizes get extended: Pixel 7 up/side, iPhone SE, iPhone 15 Pro Max, iPad 10th gen
up/side, Galaxy Tab. Tablets currently take the PC (real-scale) desk or the phone desk by window size: check the cut-over, and
the magnifying-glass behaviour with touch. Few screenshots, batched, as the owner likes.

3.10 **3D desk performance on mobile GPUs.** The risk is CSS 3D unboxing (`preserve-3d`, many layered faces, big `box-shadow`/`filter`)
and large SVG art. Plan:
- Measure first (M0): Chrome remote debugging on a mid Android phone (e.g. Pixel 6a class) and Safari Web Inspector on an
  older iPhone (SE 2 / 11). Budget: unboxing >= 30 fps, play >= 50 fps, memory < 300 MB, cold start < 3 s.
- Cheap fixes in order: `will-change`/layer promotion only where needed, lower device-pixel-ratio cap for boxart/PNG, drop
  `filter: blur` and layered shadows on `.coarse` devices, rasterise static SVG once, fewer faces in the 3D bodies.
- A "Simple unboxing" fallback (fade + slide, no 3D) chosen automatically when the first 20 frames of the timeline are slow
  (frame-time probe) and as a setting. Never remove the 3D version.
- Emulation on the main thread: keep; if jank appears, move CPU+audio generation into a Worker only as a last step (large change).

3.11 **Lifecycle.** Pause emulation when the window/app is hidden, resume on return; save desk state on `pagehide`; Android back
button closes overlays first (timeline, catalogue, manuals) then exits; Windows: remember window rectangle.

3.12 **Version, updates, telemetry.** One `APP_VERSION` shown in the About page. No telemetry, no accounts, no ads (keeps store
privacy forms trivial: "Data not collected"; the catalogue contacts zxinfo.dk and archive.org, disclose it). Windows updates:
Microsoft Store handles its own; for the direct installer use the Tauri updater with signed update files on GitHub Releases.

## 4. Per platform notes

4.1 **Windows (Tauri 2).** Project in `apps/windows/` (`src-tauri`, `tauri.conf.json`), frontend dir = `dist/www`. WebView2 runtime is
preinstalled on Windows 10 (since 2022 updates) and 11; the installer bootstraps it if missing. Features: file associations,
single instance (a second double-click on a tape goes to the open window), window state, native menu optional (File: Open, Save
racks...). Output: `.exe` (NSIS) + `.msi`; the old IExpress installer is retired after one release (its README/notes updated).

4.2 **Android (Capacitor).** `apps/mobile/` (`capacitor.config.ts`, `android/`). minSdk 24 (Android 7), target = Play's current
requirement (verify; has been "within one year of latest" every August). Output: AAB for Play, APK for direct download from the
GitHub release. Plugins: Filesystem, Share, App (back button, lifecycle), StatusBar, SplashScreen, a file-picker plugin (community
or a ~100-line local plugin), keep-awake while a tape plays.

4.3 **iOS (Capacitor).** Same project, `ios/`, minimum iOS 15 (verify market share then), Xcode on macOS only (GitHub macOS runner). iPad
supported from day one (universal). Needs a physical-device test before submission.

## 4b. Android TV (added on request, relayed from another session)

**Ship it as a separate build flavour of the same Android project, not a separate app and not a separate codebase.** Reasons: one
Capacitor project and one web bundle; Play lets one listing hold phone/tablet and TV APKs/AABs (the TV build is the same package
name with the TV form factor declared, delivered to TV devices only); the TV needs a different manifest, banner, default layout
and input mode, which a Gradle flavour (`tv`) handles cleanly. Fallback if Play's TV review is slow: ship the TV build only as
an APK on GitHub (sideload) first.

- **Launcher and manifest.** `<uses-feature android:name="android.software.leanback" android:required="false"/>` plus
  `android.hardware.touchscreen required="false"` (TVs have none), a `LEANBACK_LAUNCHER` intent filter on the main activity, a
  320x180 px **banner** (`android:banner`, the Zeddesk title panel with the rainbow; no Sinclair mark), a TV-sized app icon.
- **Input: D-pad and gamepad instead of touch.** One focus model for the whole UI: arrow keys move a visible focus ring between the
  things on the desk (TV, computer, rack, manual, recorder, printer, glass; the opening screen already has an arrow-key highlight to reuse);
  OK/Enter = click, Back = close overlay then exit, long OK = pick up for dragging (arrows then move the item, OK drops, Back
  cancels; same swap/NO ROOM rules as drag.js). Gamepad API: stick/D-pad = move focus or joystick, A/B/X/Y = OK/Back/menu/catalogue; in
  play mode the pad is the Kempston/Sinclair/Cursor joystick (so the joystick work from M7 moves up to this milestone for the TV build).
  Menu/Start = pause + reset/catalogue/timeline buttons (TV remotes have no F-keys).
- **Keyboard.** Bluetooth/USB keyboards work like on a PC (best experience, said in the TV store text). Without one: the on-screen Spectrum/ZX81
  keyboard navigated by D-pad (the keys are the focus targets; latched SHIFT/SYMBOL SHIFT as now), plus the Android TV system keyboard
  for the catalogue search box. A BASIC-typing session with a remote is slow; so the TV version leads with "load a game" and the catalogue.
- **10-foot UI.** Always the up-close layout as the default view (TV + computer big; the magnifying glass state), with the full desk one
  Back/OK away; text at least 24 px equivalent at 1080p; focus rings 4 px; the manual and catalogue fonts enlarged (the catalogue
  already draws in the computer's ROM font on the TV picture, good for the distance). Phone/tablet touch hints are hidden.
- **Overscan-safe layout.** Treat the screen as 1920x1080 CSS px logical (the TV scales the WebView; device pixel ratio is 1-2) with a
  5% safe margin (96 x 54 px) on all sides for anything interactive or readable; backgrounds (the wood desk) bleed to the edge. Test at
  1280x720, 1920x1080 and 3840x2160 (scaled), and with the TV's own overscan on. A `body.tv` class sets the margins, the focus ring and larger sizes.
- **Performance.** TV SoCs are weaker than phones (often 1-2 GB RAM, Mali-450 class on cheap boxes, Chromecast with Google TV / Shield
  much better): the simple-unboxing fallback is the default on TV, shadows and filters off, test on a low-end box and on a Chromecast with Google TV.
- **File access.** There is no good file picker on many TVs: the TV build leans on the catalogue (network), a USB stick through the
  system picker where present, and "send to TV" from the phone app is out of scope for now. Library zips can be put on the TV's storage by ADB or USB.
- **Google Play TV requirements (verify current text).** Not touchscreen-dependent; all functions reachable by D-pad; banner and
  icon; TV screenshots 1920x1080 (min 2 and a 1280x720 banner on the listing); no phone-only features; correct focus behaviour and Back
  handling in the TV quality checklist; ad-free is fine; the app passes the **TV app quality** review (focus never lost or trapped, no
  dead ends, text readable at 10 feet). Declare the TV form factor in Play Console; the TV listing uses the same package.
- **Sideloading via ADB.** `adb connect <tv-ip>:5555` (Developer options -> USB/Network debugging on the TV), `adb install -r zeddesk-tv.apk`;
  also copy games with `adb push game.tap /sdcard/Download/`. The README gets a short "Android TV, sideloading" section and the
  GitHub Release carries `zeddesk-tv.apk` next to the phone APK. Debug builds only; release is signed with the same upload key.
- **Not in the TV build for now:** drag with a finger, multi-window, phone sensors, the install-as-PWA hints; the printer paper "Save PNG"
  goes to the TV's Downloads folder.

## 5. Packaging, signing, store requirements and costs

| Item | Windows | Android | iOS |
|---|---|---|---|
| Developer account | Microsoft Partner Center, individual one-time fee (about USD 19, verify) | Google Play Console, one-time USD 25 | Apple Developer Program, USD 99 per year |
| Code signing | Direct installer: OV/EV certificate (about USD 200-400/yr) or Azure Trusted/Artifact Signing (about USD 10/month, individuals in supported countries; verify eligibility). MSIX in the Store: Microsoft signs it, no certificate to buy | Play App Signing (Google holds the app key, we keep an upload key) | Apple distribution certificate + provisioning (included in the 99) |
| Package | NSIS/MSI (direct), MSIX (Store) | AAB (Play), APK (direct) | IPA through TestFlight then App Store |
| Review | Store certification, usually 1-3 days | Review 1-7 days; new personal accounts must run a **closed test with 12+ testers for 14 days** before production (verify current numbers) | App Review 1-3 days, often a few rounds |
| Required assets | icons (44-300 px set), 3-10 screenshots, privacy policy URL, age rating, description | 512 px icon, 1024x500 feature graphic, 2-8 phone screenshots (+tablet), privacy policy, data-safety form, content rating | icons 1024 px, screenshots per device size (6.9", 6.5", iPad 13"), privacy policy URL, "App privacy" nutrition label, age rating, review notes |
| Unsigned direct download | SmartScreen warning until reputation builds (EV or Store avoids it) | Sideload APK needs "install unknown apps" | not possible outside TestFlight/App Store (EU alternative marketplaces aside) |

One-off assets to make (owner reviews from photos/mocks, batched): square and maskable icons (old icon kept: black, rainbow, "ZX"),
splash screen, store screenshots (use the existing Playwright flow to produce them at each device size), a feature graphic,
a short description and a privacy policy page (one static page on the GitHub Pages site: "no data collected, contacts ZXInfo and archive.org").

**Name and marks.** The app is called Zeddesk, with no "Sinclair" or "ZX Spectrum" in the store name or icon (Sky owns the marks). The
store text must call it a fan project and describe machines in plain words ("emulates 1980s home computers"). The ROM credit line
(Nine Tiles / Amstrad permission) goes into the store description and the About page. Domain and trademark checks (zeddesk.com/.app,
UK IPO, EUIPO) are still the owner's open item: do them before the first store submission, because a rejected or contested name is costly.

## 6. Policy risks (emulators, bundled ROMs, games)

- **No game is bundled in any app.** No tape/disk/cartridge shipped inside the package. This is the single most important rule.
- **Catalogue downloads** only titles ZXDB marks `Available` (makers allow distribution), as now. In the app this is a feature that
  a reviewer may question ("downloads software"): explain in review notes, show the "only titles whose makers allow it" line on the
  catalogue's first page.
- **ROMs.** The Spectrum ROMs ship under Amstrad's permission for emulators; ZX80/ZX81 by Nine Tiles' permission; the credits are in
  the app. Keep the written permission references (links/e-mails) ready for a store reviewer. QL's Minerva (GPL) is for 2.1 and
  needs its licence text bundled if shipped. Never ship original Sinclair QDOS.
- **Apple:** since April 2024 App Review Guidelines allow retro console emulators (4.7); the developer is responsible for the
  legality of any software the app offers; the app must not need code downloaded that adds features, and wrapped websites can be
  rejected under 4.2 "minimum functionality". Zeddesk is a full offline app with its own engine, desk and manuals, so the 4.2 risk
  is low, but expect questions. Plan review notes and a demo video. (verify current text before submitting.)
- **Google Play:** emulators are allowed; the Intellectual Property and Deceptive Behavior policies apply: no trademarked names/icons
  we do not own, no links that mislead about affiliation. The store name must not suggest Sinclair/Sky/Amstrad endorsement.
- **Microsoft Store:** emulators allowed; same IP rules; must not use "ZX Spectrum" in the product name.
- **Fallback if refused:** Windows direct installer + GitHub releases + the PWA (works on iOS via Add to Home Screen). Also keep the
  website as the always-available version. None of the plan depends on one store accepting it.

## 7. Build and release automation (GitHub Actions)

Repo stays `akisbelibassakis/zeddesk`; apps live in `apps/windows` and `apps/mobile`; the web files stay at the root.

- `ci.yml` (every push/PR): run `node test/*.js` (sanity, tape, zx81, printer, drag), `pack-app` smoke check (files exist, `sw.js`
  list in sync), a Playwright run of the web build at the owner's layouts (1920x1080, 1400x900, 2560x1440, Pixel 7 both ways).
- `windows.yml` (tag `v*`): `windows-latest`: pack-app, `tauri build`, sign (secrets: certificate or Azure signing service
  principal), build MSIX, upload to the GitHub Release; a separate manual job submits to the Store (Partner Center API) once
  the first listing is made by hand.
- `android.yml` (tag): `ubuntu-latest`: pack-app, `npx cap sync android`, Gradle `bundleRelease` + `assembleRelease`, sign with the
  upload key from secrets, attach APK to the Release, optional upload to Play internal track with `r0adkll/upload-google-play`
  (service account JSON secret).
- `ios.yml` (tag): `macos-latest`: pack-app, `cap sync ios`, `xcodebuild archive`, export IPA with a distribution cert + provisioning
  profile (secrets) or fastlane `match`, upload to TestFlight with `fastlane pilot` / `xcrun altool` (App Store Connect API key secret).
  macOS minutes cost 10x Linux minutes; run on tags only.
- Versioning: one `VERSION` file at the root (semver) -> `APP_VERSION`, Tauri `version`, Android `versionName`/`versionCode`
  (= build number), iOS `CFBundleShortVersionString`/`CFBundleVersion`.
- Secrets live in GitHub Actions secrets and are never committed; keystores backed up by the owner (losing the Android upload key
  is recoverable through Play, losing the Apple team access is not trivial).
- Release notes: one `CHANGELOG.md`, copied into each store's "What's new".
- Public repo => standard runners are free for Linux/Windows/macOS minutes (macOS is limited but enough for tags).

## 8. Milestones and effort

Sizes are for one developer (me) working in sessions with the owner reviewing from photos and a few screenshots; wall-clock depends on
the owner's reviews and store waiting time (store reviews and Play's 14-day closed test are the long poles).

| M | Goal | Content | Effort | Exit test |
|---|---|---|---|---|
| M0 | Baseline and measurements | Real-device measurements (Android mid-range, older iPhone, iPad, low-end Windows laptop): fps, memory, start time, audio latency; list of touch/keyboard gaps; `tools/pack-app.js` + shared file list; `files.js` / `zdFetch()` adapters (web behaviour unchanged); PWA polish (persist storage, back-up reminder, install prompt, `display_override`, shortcuts); tests green | 3-4 days | numbers in `docs/app-perf.md`; website identical to today |
| M1 | Windows beta | Tauri shell, file associations, single instance, window state, native open/save, ZXDB fetch spike; NSIS/MSI; unsigned or self-signed; GitHub Release | 4-6 days | a clean Windows 10 and 11 VM: install, play a tape, drop a `.z80`, race ZX81, uninstall; import of `.zxtapes` |
| M2 | Windows release | Signing (Azure signing or certificate), MSIX, Store listing assets, privacy page, updater, `windows.yml`, retire IExpress installer | 3-4 days + 1-3 days review | Store certification passed; SmartScreen clean |
| M3 | Android beta | Capacitor project, bundle, SAF file picker, intents, back button, immersive, audio resume, keep-awake, perf fixes (simple unboxing fallback), tablet review; `android.yml`; optional TWA for an early listing (1-2 days, same Play account) | 7-10 days | pass on Pixel 6a-class phone, a 7-8" tablet and a low-end phone; internal test track |
| M3b | Android TV build (flavour `tv` of the Android project) | `body.tv` layout: overscan-safe, up-close default, focus ring and D-pad/gamepad focus model, drag by keyboard, joystick from gamepad, on-screen keyboard by D-pad, banner + leanback manifest, TV screenshots, ADB sideload doc, `android.yml` builds `zeddesk-tv.apk` | 6-8 days | passes the Play TV quality checklist on a Chromecast with Google TV, a Shield and a low-end box; fully usable with a remote only |
| M4 | Android release (phone, tablet and TV listings) | Store listing, screenshots, data-safety, closed test 14 days with 12+ testers, production | 2-3 days work + 14 days wait + review | live on Play |
| M5 | iOS beta | iOS target, audio session, silent-switch workaround, document picker/types, safe areas, WKWebView storage guard + back-up, iPad layouts, perf fixes; `ios.yml`, TestFlight | 7-10 days (macOS runner or Mac needed) | TestFlight build runs on an old iPhone and an iPad |
| M6 | iOS release | App Store listing, review notes + demo video, review rounds | 3-4 days + 2-10 days review | live on the App Store (or documented refusal; fallback = PWA) |
| M7 | Polish after launch | Gamepad support, AudioWorklet, tablet tuning, user feedback, README and manuals ("Keep it on your desk" gets app downloads), 2.1 QL in all shells | ongoing | - |

Total to Windows Store + Android (incl. TV) + iOS live: about 8-10 weeks of calendar time, 36-48 working days of build effort, much of the
calendar being review and testing waits. Windows alone (M0-M2): about 2 weeks.

## 9. Costs

| Item | Cost | Notes |
|---|---|---|
| Apple Developer Program | USD 99 / year | required for iOS; EU/UK VAT may apply |
| Google Play Console | USD 25 once | |
| Microsoft Partner Center | about USD 19 once (individual; company about USD 99) | verify |
| Windows signing (direct installer) | about USD 120-400 / year, or about USD 10/month with Azure Trusted/Artifact Signing | Store/MSIX needs none |
| Test devices | optional: a Chromecast with Google TV (~USD 50) or Shield, plus a used Android phone + a used iPhone/iPad ~ USD 150-300 | or a cloud device farm (Firebase Test Lab free tier, BrowserStack ~USD 30/month) |
| Mac | none if GitHub macOS runners do the build; a Mac helps for iOS debugging and App Store screenshots | |
| GitHub Actions | free for public repos | |
| Domain (optional) | ~USD 12-20 / year | zeddesk.com/.app if free (owner checks) |
| Trademark search/registration | search free; registration is optional (UK about GBP 170+, EU about EUR 850) | owner's decision |
| Developer time | all the work above is paid in sessions, not in cash | |

Minimum recurring cost: about USD 99 / year (Apple) + signing if the direct installer is signed.

## 10. Open questions, each with a recommended answer

1. **Which stores, in which order?** Recommend: Windows (direct + Microsoft Store) -> Android (Play) -> iOS last.
2. **Tauri or Electron for Windows?** Tauri 2 (small, WebView2 = Chromium). Switch to Electron only if a WebView2 problem we cannot fix shows up in M1.
3. **Capacitor or TWA for Android?** Capacitor (offline bundle, file picker, native HTTP). TWA only as a quick early Play listing.
4. **One app name for all stores?** Yes: "Zeddesk". Subtitle: "80s home computers in one room". No Sinclair / ZX Spectrum in the store name.
5. **Free or paid?** Free, no ads, no tracking, source on GitHub (fan project; trademark owner stays calm; privacy forms trivial).
6. **Do we bundle any games or demo tapes?** No. Offer the catalogue and "open a file". (If the owner wants something to try offline on first run: only a title the owner or its author gave written permission for; otherwise none.)
7. **ZXDB `/zxdb/` downloads in the shells (ZX80 + missing ZX81 files)?** Yes after the owner's OK on redistribution; they stay download-on-demand from spectrumcomputing.co.uk, never bundled.
8. **Do app users keep the data of the website?** One-time import/export of `.zxtapes` (and layout) with clear wording; the shell's own copy of the racks in the files folder as a restore source.
9. **Minimum OS versions?** Windows 10 1809+ (WebView2), Android 7+ (API 24), iOS 15+. Re-check market share at M3/M5.
10. **Tablets as first-class?** Yes: iPad and Android tablets use the PC desk when the window is wide enough, phone desk otherwise; test both orientations and split view.
11. **Gamepad/Kempston joystick support in M0 or later?** M7, but design `input` so it slots in; it is the most-asked feature of any emulator app.
12. **Real-speed tape loading (NORMAL/FAST) with sound in the apps?** Already planned for 2.0; ship it before the store launch because "loads like 1982" is the marketing hook and the sound code is touched by the iOS audio work anyway.
13. **Does the QL (2.1) block the apps?** No. Ship apps with 2.0 machines; the QL arrives as an update in all shells (bundle grows by the Minerva ROM, ~0.2 MB).
14. **Where does the code live?** Same repo, `apps/windows`, `apps/mobile`, shared `tools/pack-app.js`; web root stays untouched and keeps working with no build.
15. **Who holds the accounts and keys?** The owner (their name or an org): Apple/Google/Microsoft accounts, signing keys; I only get CI secrets through GitHub Actions. Keystores backed up offline.
16. **Privacy policy and support address?** One page on the GitHub Pages site ("no data collected; contacts zxinfo.dk and archive.org when you search"), support = GitHub Issues. Use a role e-mail for the store forms, not a personal one.
17. **Accessibility and languages?** English first (the manuals are English); store listings can be added in Greek later. Check the store form's accessibility questions honestly (the on-screen keyboard is fully tappable, screen-reader support for the desk is limited).
18. **Age rating?** 4+/Everyone/PEGI 3 for the app itself; downloaded titles may be rated differently: answer the questionnaires with "user-supplied content: no" and the catalogue's "makers allow distribution" text; reconfirm at each store.
19. **What if a store refuses?** Keep the Windows installer, the APK on GitHub and the PWA; do not remove features to appease one reviewer without asking the owner.
20. **Android TV: separate app or part of the Android app?** One Android project with a `tv` flavour, one Play listing/package, a TV-specific build (section 4b). Ship the sideload APK first, the Play TV listing right after M3b.
21. **TV without a keyboard?** Yes: D-pad/gamepad + on-screen keyboard; say plainly in the store text that a Bluetooth keyboard is best for typing BASIC.
22. **Fire TV / Apple TV / tvOS?** Fire TV comes almost free from the same APK (Amazon Appstore, optional, later); Apple TV is out of scope (no WebView on tvOS).

## 11. First steps once the owner says go

1. M0 measurement on real devices (owner lends/identifies an Android phone and an iPhone; otherwise cloud devices).
2. Owner decisions: questions 1, 2, 3, 6, 7, 15 above, and the name/trademark checks.
3. Create `claude/apps-m0` from `main`; `tools/pack-app.js`, adapters, perf notes; open points reported in one batch of screenshots.
