# Nightcap

Android-friendly, private bar menu scanner and taste-based drink recommendations.

Live: https://menu.junyahonda.com

## Development

Requires Node.js 22+ and npm. No API keys, backend, or account needed.

```sh
npm ci
npm run build
npm run dev
```

`npm run build` copies the local Tesseract worker, WASM cores, and English language model before building. Build once before starting development so photo recognition can load `/ocr/` assets. `npm test` runs parser and recommendation tests. `npm run preview` serves the production build.

## Features

- Persistent 21+ self-attestation, including a blocked underage state.
- Android rear-camera capture, upload, text entry, and three sample menus.
- Grayscale/contrast preprocessing and entirely on-device Tesseract OCR with progress, editable text, and drink editing.
- Local taste profile, ranked explanations, avoided spirits, favorites, and the latest 20 scans.
- 46 classic cocktail recipes plus spirit aliases and ingredient flavor rules. Results are estimates, not nutrition, ABV, or allergy guarantees.
- Installable PWA with PNG icons and a network-first app-shell cache. OCR needs the locally hosted language assets on first use; offline OCR is not promised.

All personal data stays in `localStorage` on the current browser/device. Photos are processed in memory, not saved or uploaded. Clearing browser data removes the profile and saved drinks. Google Fonts is used for typography, with system fallbacks; no analytics or model APIs are used.

## Deployment

The Pages workflow tests/builds pull requests and deploys pushes to `main` with the official Pages actions. `public/CNAME` points to `menu.junyahonda.com`. GitHub Pages must use the workflow build type; DNS must point this subdomain to `junyahonda.github.io`. GitHub provisions the domain certificate. No credentials are included in the application.
