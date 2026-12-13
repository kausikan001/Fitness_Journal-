# My Fitness Journey – bodyweight training app (PWA)

Plain HTML/CSS/JavaScript. No build step, no dependencies, works offline once installed.

## Files
index.html · styles.css · app.js · data.js (your programme) · manifest.webmanifest · sw.js · icon-*.png

## Run locally (computer)
1. Open a terminal in this folder.
2. Run: `python3 -m http.server 8080`
3. Open http://localhost:8080 in Chrome.
(Opening index.html by double-click also works, but the service worker and install need http://localhost or HTTPS.)

## Try it on your Android phone
- **USB (installable):** enable USB debugging, connect the phone, run `adb reverse tcp:8080 tcp:8080`, then open http://localhost:8080 in phone Chrome.
- **Same Wi-Fi (works, but not installable):** open http://YOUR-COMPUTER-IP:8080 on the phone.

## Install on Android (recommended)
1. Upload this folder to any free HTTPS host (GitHub Pages, Netlify Drop, Cloudflare Pages).
2. Open the HTTPS address in Chrome on your phone.
3. Tap ⋮ → **Install app** (or **Add to Home screen**). It then opens full-screen and works offline.

## Data
Progress is saved in your browser's localStorage on that device and origin, so the installed app and a browser tab on a different address keep separate data. Settings → Reset all data clears it (with confirmation).

## Editing the programme
Exercise names, sets, reps, rest and the weekly schedule live in data.js. Sets are read from the first number of the "sr" text (e.g. "3 × 8–12" = 3 sets); rest from the first number of "rest". After changing files, bump `C="mfj-v1"` in sw.js so installed copies refresh.
