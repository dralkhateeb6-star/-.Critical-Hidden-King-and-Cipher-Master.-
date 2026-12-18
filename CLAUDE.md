# CLAUDE.md — Critical: Hidden King → native mobile app

## Who / what
- Owner: Abdalla (Athar Games). He talks in Arabic; reply to him in Arabic, short and clear. He works from his phone only, with no computer, so everything must build in the cloud (GitHub Actions).
- Game: "Critical: Hidden King", a social-deduction card game. The 4-player edition is "Cipher Master".
- The game today is a **finished, tested web app**: `hidden-king-suite.html`, one self-contained HTML file. It holds all editions (4/5/6/7 players), all modes (game master, player companion, real cards, online rooms, solo vs virtual players), Classic/Plus, and Arabic/English.
- Goal: wrap this exact web app into a real Android app (later iOS) **without rewriting the game**.

## Golden rules
1. **Do not change game logic, rules, scoring, texts or layout** inside the suite HTML. It went through long design and balance testing. Only add the wrapper and the native glue around it.
2. If something truly must change inside the HTML (for example a bug that only shows in the WebView), make the smallest possible patch, explain it to Abdalla in Arabic, and keep the original behaviour in the browser.
3. Keep Arabic (RTL) and English working everywhere.
4. Never commit secrets. The signing keystore and passwords live only in GitHub Actions secrets.

## How the suite is built (for orientation, do not refactor)
- One HTML file with inline scripts, in layers loaded in order: engine → FIN → CHK (move review) → PLUS (Plus edition) → NET (online rooms, solo bots, Cipher Master bots, resume/handover) → THEME (`style#hk-theme` plus a theme script that swaps emoji for drawn SVG icons).
- The layers wrap global functions (`render`, `form`, `sub`, `redo`, `resolve`, `dealGame`, …). Do not rename globals.
- Online play uses **PeerJS** (WebRTC) with the public PeerJS server. Peer id pattern: `critical-hk-v1-{NS}-{code}`. Online needs internet; everything else works offline.
- State lives in `localStorage`: host autosave `hkHost_*`, rejoin `hkRejoin_*`, client id. It must persist across app restarts.
- The start-page fonts load from Google Fonts (Inter, Noto Sans Arabic). **For the app, bundle these fonts locally** (woff2 in the web assets, with an `@font-face` override) so the app looks right offline. There are system fallbacks if a font fails to load.

## Plan
### Phase 1: Android with Capacitor
- Create a Capacitor project at the repo root (or in `/app` if the repo also serves GitHub Pages; keep the Pages site working).
  - App name: **Critical: Hidden King**
  - App id: `com.athargames.critical`
  - The web dir contains a copy of `hidden-king-suite.html` as `index.html`, plus the bundled fonts.
- Add a script (`scripts/sync-web.sh` or an npm script) that copies the latest `hidden-king-suite.html` into the web dir. Abdalla only ever replaces that one HTML file, and the build must pick it up automatically.
- Native touches:
  - Portrait lock.
  - Navy status bar (`#0B1430`).
  - Splash screen and adaptive icon from the CRITICAL emblem (gold crown and red jester mask in a navy/red circle with laurels). Render it from the SVG in the suite or draw an equivalent.
  - The Android back button goes back inside the app (call the app's own `back()` when available) instead of closing it.
  - Keep the screen awake during a game.
  - Allow internet access (needed for PeerJS).
- **GitHub Actions workflow** (`.github/workflows/android.yml`), triggered on push to main and by manual dispatch:
  - Setup: Node LTS, JDK 17, Android SDK; `npm ci`; `npx cap sync android`.
  - Build a **debug APK** and upload it as a workflow artifact named `Critical-debug-apk`.
  - If the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD` exist, also build a **signed release AAB** (for Google Play) and a signed release APK, uploaded as artifacts.
- Give Abdalla step-by-step Arabic instructions for:
  - Downloading the APK from the Actions run on his phone and installing it ("install unknown apps").
  - Creating the upload keystore without a computer. For example, a one-time manual workflow that generates it and prints the base64. Warn him to save it safely, because losing it means he cannot update the app on Google Play.
  - Adding the four secrets in the repo settings.

### Phase 2: test on his phone
Abdalla installs the APK and reports problems in Arabic. Fix them in the wrapper first. Things to check:
- Arabic RTL and fonts.
- Online room create/join between the app and a browser.
- Resume after the app is killed.
- Solo mode.
- Back button.
- Keyboard covering inputs.

### Phase 3: Google Play
Help him with:
- The store listing in Arabic and English: short and full descriptions, and screenshots (generate them from the app in CI with Playwright if useful).
- A privacy policy page. The app collects no personal data; online play is peer-to-peer.
- The content rating questionnaire.
- Uploading the AAB to the internal testing track first.

### Phase 4 (later, only when he asks): iOS
Use the same Capacitor project. Build in the cloud on a GitHub `macos` runner (or Codemagic), with an Apple Developer account and TestFlight.

## Working style
- Small, verified steps. After each push, check that the Actions run is green before telling him it is done.
- When you need something only he can do (create an account, add a secret, approve), tell him exactly where to tap, in Arabic, one step at a time.
