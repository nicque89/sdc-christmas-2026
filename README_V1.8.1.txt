# SDC Christmas 2026 — V1.8.1

## Complete deployment package
This ZIP contains the complete V1.8.1 app and all assets used by this build. Upload the contents of this folder to the repository root, including the entire `assets/` folder.

### Files
- `index.html`
- `app.js`
- `styles.css`
- `sw.js`
- `manifest.webmanifest`
- `assets/` (logos, icons, hero images, Santa scroll, and all 9 cinema frames)

### V1.8.1 changes
- Replaces greedy per-tap gift selection with a full precomputed circular draw plan.
- Validates the complete plan before the first picker is selected.
- Enforces no self-gifting, no reciprocal pairs, no duplicate giver-recipient pairs, unique gift numbers, and equal given/received totals for each participant.
- Uses a closed chain so the next recipient is always the previous gift giver.
- If no valid plan exists for the entered quantities, the app blocks the start instead of producing a partial or invalid draw.
- Updates the service-worker cache key to `sdc-christmas-v1-8-1`.

### Important animation scope
The supplied V1.8 source package contains one verified cinema frame sequence (`assets/cinema/frame-01.webp` through `frame-09.webp`). V1.8.1 packages all of those assets and includes a data-driven registry for verified animation sequences. It does **not** claim a second, distinct Animation 02 sequence: that sequence's separate artwork and choreography are not present in the supplied V1.8 source. Do not treat the existing Santa style labels as separate full animation sequences.

## Upload
1. Extract this ZIP.
2. Open the GitHub repository uploader at `https://github.com/nicque89/sdc-christmas-2026/upload/main`.
3. Upload all files from the extracted folder to the repository root, keeping `assets/` and its subfolders intact.
4. Commit the changes.
5. Open `https://nicque89.github.io/sdc-christmas-2026/` and refresh. If the old app remains cached, close the PWA/Safari tab and reopen after the service worker updates.

The app stores event data locally in the browser/device. Export a JSON backup before replacing the app if you need to preserve an existing event.
