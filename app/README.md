# Android app (Capacitor wrapper)

This folder wraps the game's web suite (the repo-root `index.html`, or `hidden-king-suite.html`
if that file exists) into the Android app **Critical: Hidden King** (`com.athargames.critical`).
The game HTML is copied byte-for-byte; nothing inside it is changed.

- `scripts/sync-web.sh` (`npm run sync-web`) copies the HTML into `www/index.html`, plus the
  bundled fonts (`web-extra/fonts`) and PeerJS 1.5.4 (`node_modules/peerjs`).
- `android/.../OfflineAssetsWebViewClient.java` answers the suite's Google Fonts and unpkg PeerJS
  requests from those bundled copies, so the app looks right and solo play works offline.
- `android/.../MainActivity.java`: keeps the screen awake, and maps the Android back button to the
  game's own visible back button (never to Menu / Leave room). With nothing to go back to, a second
  press within 2 s sends the app to the background (the game state is kept).
- Portrait lock, navy (#0B1430) window/status-bar background with light icons (SystemBars `DARK`).
- Icon and launch screen: the owner's CRITICAL logo (`assets/`, `web-extra/img/intro.jpg`), then
  `npx @capacitor/assets generate --android`; portrait launch images from `assets/splash-portrait.png`.
  `sync-web.sh` adds one `<script src="app-intro.js">` tag (the in-app launch screen) to the app's copy only.

CI: `.github/workflows/android.yml` builds the debug APK (artifact `Critical-debug-apk`) and, when
the four signing secrets exist, a signed release AAB + APK. `create-keystore.yml` makes the upload
keystore once. Arabic steps for the owner: `ANDROID-AR.md`.
