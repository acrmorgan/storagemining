# Storage Mining

A personal iPhone web app that photographs storage locations and returns resale valuations using Claude AI.

## What it does

1. Type a location label (e.g. "Attic bag 3") and take 1–3 photos.
2. Photos are compressed to ~800 px, JPEG, under 150 KB each.
3. Claude (`claude-sonnet-5-5`) identifies every visible item and assigns a resale label.
4. For **Likely £50+** items, a second Claude call with web search finds a recent sold price.
5. Works offline — entries are queued in IndexedDB and sent when signal returns.
6. Optionally syncs to a Google Sheet via Apps Script.

## Resale labels

| Label | Meaning |
|-------|---------|
| Likely £50+ | Expected to sell for £50 or more |
| Sell online | Sellable but under £50 |
| Not worth listing | Low resale value |
| Don't sell | Safety items (car seats, cot mattresses…) |
| Not valued | Baby/toddler clothing (grouped) |

Platforms suggested: eBay, Vinted, Facebook Marketplace, WeBuyBooks, 1stDibs, Vinterior.

## Setup

1. **GitHub Pages** — see the *Turning on Pages* section below.
2. Open the app on your iPhone.
3. Go to **Settings** and paste your Anthropic API key (get one at console.anthropic.com).
4. Add to Home Screen: tap the Share icon in Safari → *Add to Home Screen*.

## Turning on GitHub Pages

1. Go to https://github.com/acrmorgan/storage-mining/settings/pages
2. Under *Source*, select **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**. Click Save.
4. After ~1 minute the app is live at **https://acrmorgan.github.io/storage-mining/**

## Google Sheets (optional)

1. Create a Google Sheet.
2. Open **Extensions → Apps Script** and paste the contents of `apps-script.gs`.
3. Click **Deploy → New deployment → Web app**.
   - Execute as: *Me*
   - Who has access: *Anyone*
4. Copy the `/exec` URL and paste it into the app's Settings → Google Sheets URL.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Entire app — HTML, CSS, JS |
| `sw.js` | Service worker for offline / install |
| `manifest.json` | PWA manifest |
| `icon-192.png` | Home screen icon (192×192) |
| `icon-512.png` | Home screen icon (512×512) |
| `apps-script.gs` | Optional Google Sheets logger |
| `scripts/check.mjs` | Sanity checks (run by CI) |
| `.github/workflows/check.yml` | Runs the checks on every PR and push to main |

## No build step

Plain HTML/CSS/JS. Open `index.html` directly in a browser or serve with any static host.

## Checks

`node scripts/check.mjs` checks, with no dependencies:

- JavaScript in `sw.js` and `index.html` has no syntax errors.
- `manifest.json` is valid JSON.
- No paths start with `/` in `sw.js` or `manifest.json` (the site lives under `/storagemining/`, so those 404).
- On pull requests only: if app files changed, `CACHE` in `sw.js` was bumped too. Otherwise installed phones keep the old version.

GitHub Actions runs this on every PR and push to `main`.
