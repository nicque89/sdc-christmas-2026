SDC CHRISTMAS GIFT EXCHANGE — V1.8.3 COMPLETE FIX PACKAGE

WHAT THIS BUILD FIXES
1. Draw plan is rotated once into activeDrawPlan after the first recipient is selected. The live draw no longer recalculates a separate random offset for every tap.
2. First recipient is activeDrawPlan[0].recipientId. Gift draw #1 reads activeDrawPlan[0]. Every later draw reads activeDrawPlan[draws.length].
3. Chain continuity is validated: the next plan entry's recipient must equal the previous entry's giver, including the final-to-first loop.
4. Gift number and giver unit are validated against the registered giver order. Duplicate gift units, duplicate gift numbers, self-gifts, reciprocal pairs and duplicate directed pairs are rejected.
5. Existing V1.8.2 saved sessions are migrated to the rotated plan when their saved draw history is consistent. Inconsistent histories are blocked instead of silently altered.
6. Animation 01 and Animation 02 remain peers in the same RANDOM + SHUFFLE registry for first-recipient reveal and every gift draw. No immediate repeat when another animation is available.
7. Cinema sequence remains phase-locked: all frames finish -> scroll opens -> result reveals -> result hold -> scene closes.
8. Service-worker cache is bumped to v1-8-3 and precaches both animation folders to avoid stale V1.8.2 files.

TESTS RUN
- JavaScript syntax check: PASS (node --check app.js)
- Draw-plan solver + full validation: PASS for 100 generated 10-participant / 20-gift plans.
- Rotated-plan validation and circular chain continuity: PASS for all 100 test plans.
- ZIP integrity and asset-path checks: PASS.
- Note: a real iPhone browser/live GitHub Pages test has not been performed from this build environment. Please test on the event device after deployment.

PACKAGE CONTENTS
index.html, app.js, styles.css, sw.js, manifest.webmanifest, this README, app icons, hero/brand images, Santa scroll image, Animation 01 frames in assets/cinema/, and Animation 02 frames in assets/cinema/animation-02/.

FULL UPLOAD GUIDE (REPLACE THE CURRENT REPOSITORY FILES)
1. Extract SDC_Christmas_V1.8.3_COMPLETE.zip.
2. ROOT: open https://github.com/nicque89/sdc-christmas-2026/upload/main . Upload/replace index.html, app.js, styles.css, sw.js, manifest.webmanifest and README_V1.8.3.txt. Commit the changes.
3. ASSETS ROOT: open https://github.com/nicque89/sdc-christmas-2026/upload/main/assets . Upload/replace sdc-original-transparent.png, sdc-christmas-hero.webp, sdc-christmas-icon-192.png, sdc-christmas-icon-512.png and santa-scroll-3d.webp. Commit the changes.
4. ANIMATION 01: open https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema . Upload/replace frame-01.webp through frame-09.webp from the ZIP's assets/cinema/ folder. Keep these files directly inside assets/cinema/.
5. ANIMATION 02: open https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-02 . Upload frame-01.webp through frame-09.webp from the ZIP's assets/cinema/animation-02/ folder. Keep these files inside the animation-02 subfolder.
6. Do not rename the frames and do not put Animation 02 frames beside Animation 01 frames. The identical frame names are intentional because they are in different folders.
7. Wait for GitHub Pages deployment to finish. Open https://nicque89.github.io/sdc-christmas-2026/ in Safari. Close the old app/PWA, then reopen it. If it still shows the old version, remove the saved Home Screen app and open the live URL in Safari again so the V1.8.3 service worker can install.
8. For a clean new test event, export any results you need first, then use the app's RESET DRAW control. Do not use CLEAR ALL DATA unless you intend to delete giver registrations too. Existing V1.8.2 draw sessions with inconsistent saved history will be blocked and should be reset before starting a fresh test.

UPLOAD LINKS
ROOT: https://github.com/nicque89/sdc-christmas-2026/upload/main
ASSETS: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets
ANIMATION 01: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema
ANIMATION 02: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-02
LIVE APP: https://nicque89.github.io/sdc-christmas-2026/
