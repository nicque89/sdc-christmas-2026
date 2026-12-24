SDC CHRISTMAS GIFT EXCHANGE 2026
VERSION V1.8.6 — COMPLETE PACKAGE

Included:
- index.html, app.js, styles.css, sw.js, manifest.webmanifest
- assets/ including Animation 01, Animation 02 and Animation 03 files from V1.8.5

V1.8.6 changes:
1. Added VIEW RESULTS button directly on the revealed gift panel; it opens the Results page.
2. Added LOAD DUMMY TEST (7 / 10): 7 participants and 10 gifts (quantities 2,2,2,1,1,1,1).
3. Added a hard chain guard before committing each gift: the next giver must equal the previous recipient.
4. Added actual draw-history chain validation in Results and final closed-loop validation before declaring the exchange complete.
5. Tightened plan validation for chain continuity, complete gift-number coverage and all assigned gift units.
6. Updated service-worker cache key to v1.8.6.

Testing performed:
- JavaScript syntax check: passed.
- Draw-plan simulation: 100/100 valid plans for 7 participants / 10 gifts.
- Draw-plan simulation: 100/100 valid plans for 10 participants / 20 gifts.
- ZIP integrity and required asset presence: checked.
- Live GitHub Pages deployment / iPhone browser interaction: not tested from this build environment. Upload and test the package on the live app before using it for the event.

Upload:
ROOT: https://github.com/nicque89/sdc-christmas-2026/upload/main
ASSETS: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets
CINEMA: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema
Animation 02: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-02
Animation 03: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-03

Live app:
https://nicque89.github.io/sdc-christmas-2026/

Deploy the contents of this ZIP to the repository root, preserving the assets folder structure.
