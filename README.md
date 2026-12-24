# SDC Christmas 2026 – Gift Exchange (V1.1A)

## What's included
- Standalone mobile-first Progressive Web App (PWA)
- SDC Christmas homepage and hero banner
- Gift giver registration with sequential numbering and per-person quantity
- Gift unit pool
- Chain draw: admin starts first recipient randomly; current recipient draws a giver; selected giver becomes next recipient
- Weighted random selection by remaining gift units
- Excludes self-gifts and duplicate giver → recipient pairs
- 10 CSS-based Santa animation variations, random selection, no same animation twice in a row
- Result history, CSV export, copy-to-group text, print/save PDF
- JSON backup/restore
- PWA manifest, icons and service worker

## Important V1 limitations
- Data is stored in this browser/device only (localStorage).
- No cloud database, account login, multi-device synchronization or remote admin access yet.
- Admin controls are not password-protected.
- The draw chain can still reach a dead-end if no eligible gift giver remains for the current recipient. The app stops rather than silently re-drawing or changing a locked result; test the full sequence with dummy names before the event.
- Santa animation uses lightweight CSS/emoji character motion, not 10 individually rendered 3D video clips. This keeps the app light.

## Deploy with GitHub Pages
1. Create a NEW GitHub repository, e.g. `sdc-christmas-2026` (do not use the NP Sales Tracker repository).
2. Extract this ZIP.
3. Upload all files and folders inside `SDC_Christmas_V1` to the repository root (not the outer ZIP folder).
4. In repository Settings → Pages, choose Deploy from a branch → `main` → `/ (root)` → Save.
5. Wait for GitHub Pages to publish. The URL will be `https://YOUR-GITHUB-USERNAME.github.io/sdc-christmas-2026/`.
6. Open that URL in Safari on iPhone → Share → Add to Home Screen.

## Before using at the event
- Test with sample contributors and quantities.
- Export JSON backup before the first live draw.
- Keep the same host device/browser throughout the event.
- Do not clear Safari website data.
- Export CSV and JSON after the event.

## Future enhancements
Possible later improvements: dead-end-safe assignment validation, admin PIN, cloud database and live sync across devices, controlled admin correction/audit log, and dedicated rendered Santa video assets.

## V1.1A fixes
- Each physical gift now receives a unique sequential gift number (e.g. quantity 3 = 001–003).
- Gift number is shown in the giver list, draw reveal, remaining gift pool, CSV export, and final results.
- Live draw now plays a staged hand-to-sack, paper-lift, Santa-steals-and-runs sequence with 10 randomized Santa escape variations and a white flash before reveal.
- Draw screen switches to an immersive full-screen layout with an exit control.
- Service worker cache version bumped to prevent stale V1 assets from persisting.


V1.1A hotfix: iOS Safari full-screen Santa paper-steal overlay, forced animation visibility, navigation suppression during animation, and white-flash reveal.
