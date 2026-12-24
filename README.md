# SDC Christmas 2026 – Gift Exchange (V1.6A)

## V1.6A updates
- Full-screen result reveal with large, high-visibility RECIPIENT and GIVER names.
- Compact next-gift action remains visible below the result.
- FIRST RECIPIENT reveal also uses the full-screen result layout.
- One approved Classic Santa Reveal choreography (Variation 01) for this test build.
- Random result is saved before animation starts; animation cannot change the draw result.
- Service-worker cache version bumped to V1.6A.

## Included app features
- Standalone mobile-first Progressive Web App (PWA).
- SDC Christmas homepage and hero banner.
- Gift giver registration with sequential numbering and per-person quantity.
- Gift unit pool and chain draw.
- Weighted random selection by remaining gift units.
- Excludes self-gifts and duplicate giver → recipient pairs.
- Result history, CSV export, copy-to-group text, print/save PDF.
- JSON backup/restore.

## Important notes
- Data is stored on this browser/device only (localStorage). Use the same device throughout the event.
- No cloud database, account login, multi-device synchronization or remote admin access.
- Admin controls are not password-protected.
- Variation 01 uses lightweight CSS/SVG choreography and the bundled Santa artwork. It is not a generated full-motion 3D video. Variations 02–10 are not included in this build.
- If the no-reciprocal rule leaves no alternative, the app may fall back to a non-reciprocal eligible pair while still preventing self-gifting and duplicate exact pairs. If no valid gift remains, admin intervention is required.

## Deploy with GitHub Pages
1. Extract this ZIP.
2. Upload the contents of `SDC_Christmas_V1.6A` to the root of your GitHub repository.
3. In repository Settings → Pages, choose Deploy from a branch → `main` → `/ (root)` → Save.
4. Open the published URL in Safari on iPhone → Share → Add to Home Screen.


## V1.6A
- Added a visible V1.6A build badge beside the SDC Christmas brand in the top header.
- Updated document title and service-worker cache key to force the new build to load.


## V1.6A update
- iOS Safari and Home Screen safe-area layout refinements.
- Draw Mode remains full-screen after the animation finishes.
- Results show one prominent Recipient and Giver pair; duplicate gift-number line is hidden.
- Service-worker cache version updated to force the V1.6A asset set.
- Added optimized 3D-rendered Santa character asset for the scroll-steal sequence.


## V1.6A — Classic Santa Reveal test build
- Adds the first approved Classic Santa Reveal choreography only.
- Draw animation uses a full-viewport portrait stage with iOS safe-area handling.
- Hand/arm sequence reaches into the sack, rummages, then lifts the scroll; Santa presents the scroll toward the viewer before the reveal.
- Keeps the existing localStorage key (`sdc_christmas_v1`) and draw records unchanged.
- Service worker cache bumped to `sdc-christmas-v1-6a`.
- This is a CSS/SVG hybrid animation using the bundled Santa artwork; it is not a generated full-motion 3D video.


## V1.7B update
- Redesigned the final result as a decorative vertical parchment scroll with rolled ends.
- Recipient and Giver names use matching prominent type sizes; Gift Number is enlarged.
- The next-action prompt names the next participant who must tap.
- Added the missing cinematic frame overlay required by the animation controller.
- Service worker cache version bumped to v1-7b; all nine cinema frames are precached. Navigation, JS and CSS use network-first updates with cache fallback.
- Existing localStorage key `sdc_christmas_v1` is preserved.


## V1.7B update
- Recipient, Giver and Gift Number are given equal visual prominence on the result scroll.
- Draw screen includes HOME / PAUSE; event state and saved results remain stored, with RESUME LIVE DRAW on Home.
- RESET DRAW (KEEP GIVERS) is available from Home and Draw admin controls.
- CLEAR ALL DATA is an admin-confirmed full reset, including after the event has started.
- Service worker cache key bumped to sdc-christmas-v1-7b.
