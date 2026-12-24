SDC CHRISTMAS GIFT EXCHANGE — V1.8.5
ANIMATION 03 ADD-ON RELEASE

WHAT CHANGED
- Added Animation 03: Santa's Magical Gift Reveal.
- Animation 03 contains 9 independent WebP frames.
- Registered Animation 03 alongside Animation 01 and 02.
- Animation 01, 02 and 03 are peers in the existing RANDOM + SHUFFLE picker.
- Animation 03 is eligible for both FIRST RECIPIENT and EVERY GIFT DRAW.
- Service worker cache bumped to v1.8.5 and pre-caches all 9 Animation 03 frames.

ANIMATION 03 FILE LOCATION
assets/cinema/animation-03/frame-01.webp
...
assets/cinema/animation-03/frame-09.webp

UPLOAD GUIDE
1. Extract SDC_Christmas_V1.8.5_COMPLETE.zip.
2. Upload/replace the ROOT files at:
   https://github.com/nicque89/sdc-christmas-2026/upload/main
   Required root files: app.js, sw.js. The complete ZIP also includes all existing app files.
3. Upload the new folder contents to:
   https://github.com/nicque89/sdc-christmas-2026/upload/main/assets/cinema/animation-03
   Upload frame-01.webp through frame-09.webp. Preserve the animation-03 folder.
4. Existing Animation 01 and 02 folders remain unchanged. Do not overwrite them with Animation 03 frames.
5. Commit changes and wait for GitHub Pages deployment.
6. Open https://nicque89.github.io/sdc-christmas-2026/ in Safari and refresh/reopen the app so the v1.8.5 service worker can install.

SCOPE NOTE
This release adds Animation 03 only. It does not change draw-plan logic or fix the previously reported DRAW PLAN MISMATCH. The requested RESULTS shortcut button is also not included in this animation-only release.

CHECKS PERFORMED
- JavaScript syntax check.
- All 9 Animation 03 asset paths exist in the package.
- Service worker precache list includes all 9 Animation 03 frames.
- ZIP integrity check.
- Animation registry includes IDs animation-01, animation-02, animation-03 for triggers first and gift.

Live deployment and iPhone playback have not been tested from this build environment.
