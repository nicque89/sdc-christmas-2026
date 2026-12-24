SDC CHRISTMAS GIFT EXCHANGE — V1.8.4 DRAW PLAN HOTFIX

SCOPE
This release focuses ONLY on the current DRAW PLAN MISMATCH problem. No new animation designs or animation assets are introduced. Animation 01 and Animation 02 remain unchanged and continue to use the existing random/shuffle registry.

DRAW FIX
- activeDrawPlan is the sole source of truth for the next gift.
- The next recipient is recovered from activeDrawPlan[draws.length].recipientId.
- A stale currentRecipientId is synchronized from the validated plan instead of causing a false mismatch.
- On app reload, the active plan is restored using firstRecipientId if necessary.
- Every already-committed draw is checked against the corresponding plan entry before continuing.
- If saved history genuinely conflicts with the plan, the app blocks the commit and logs a diagnostic reason to the browser console. No gift is committed on a failed check.
- No new animation files are required. Existing Animation 01/02 folders are preserved.

UPLOAD — REPLACE ALL ROOT FILES
Extract this ZIP. Upload/replace the root files at:
https://github.com/nicque89/sdc-christmas-2026/upload/main
Files: index.html, app.js, styles.css, sw.js, manifest.webmanifest, README_V1.8.4.txt

ASSETS
No new assets are introduced in this hotfix. Existing assets are unchanged. If the repository already contains the V1.8.3 complete assets, do not re-upload the image folders.

If a full repository refresh is preferred, upload the assets from this ZIP too:
ASSETS: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets
ANIMATION 01: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema
ANIMATION 02: https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-02

AFTER UPLOAD
1. Commit the root file replacements.
2. Wait for GitHub Pages deployment.
3. Close the old Home Screen PWA and open the live URL in Safari:
https://nicque89.github.io/sdc-christmas-2026/
4. For a clean test, export any needed results first, then use RESET DRAW (not CLEAR ALL DATA) and run the 20-gift test.
5. Confirm First Picker -> Gift 1 -> Gift 20. Animation folders do not need to be changed for this hotfix.

TEST STATUS
JavaScript syntax check, ZIP integrity, asset-path check, and local simulated draw-plan/cursor-recovery tests are performed in the build environment. A real iPhone and GitHub Pages deployment test is not performed here.
