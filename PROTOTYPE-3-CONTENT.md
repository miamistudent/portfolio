# Adding your Prototype 3 materials

Edit `prototype-3.html`. All case-study content is static HTML; editing it requires no changes to scene, navigation or animation JavaScript. The page works without JavaScript. Keep section IDs so navigation continues working.

1. Replace every visible “Placeholder” passage with your own case study. Update the draft notice and footer only when the evidence and authored text are complete. Confirm the final game name, individual responsibilities and tools.
2. Put original photographs/sketches in `assets/prototype-3/`. Replace each `<div class="image-placeholder">…</div>` with `<img src="assets/prototype-3/filename.webp" alt="Describe the visible design and important detail">`. Retain the surrounding figure and supply a meaningful figcaption. Do not replace or remove `.project-image`.
3. The hero slot is the attraction photograph. Each iteration has before/after slots, captions, observed problem, reasoning and implemented change. Duplicate one entire `<article class="iteration">` to support a third or fourth iteration, changing its number and content. Remove unused slots rather than presenting them as completed work.
4. Add real test context, observations, feedback and evidence links in `#playtesting`. Attribute quotations appropriately, omit unnecessary personal information and distinguish observations from proposed improvements. Add your final design photograph to `#final-outcome` and your own reflection to `#reflection`.
5. Update the homepage destination summary in `universe-data.js` and the draft label in the selected-work link in `index.html` when the project is ready. The moon texture in the destination preview is a navigation illustration, not a project photograph; replace `forge.image` with the actual attraction photo if desired.

Use “Print / save PDF” on the case study. The print stylesheet uses three sheets: introduction/overview/challenge; iterations; evidence/outcome/reflection. Choose A4, 100% scale and disable browser headers/footers. Concise content and two to four iterations are supported. Longer text can naturally flow to extra pages; nothing is silently truncated. Inspect the exported PDF after inserting final materials and shorten text or images as needed to stay within two to three pages.

Only add assets intended to be publicly accessible. The site is link-shareable, not access-controlled. The resume is PDF-only; do not restore the removed editable resume file to public assets.

Six original photographs recovered from AJ’s “Portfolio Progress Checklist” chat are included: dashboard-before.jpg (with exhaustion), dashboard-after.jpg (without exhaustion), and the four named event-card JPGs. Files are unaltered; CSS displays sideways photographs upright. Each photograph links to its original file. The print layout includes the dashboard comparison and compact event-card thumbnails.


Update: AJ supplied both board photographs directly. `board-before.jpg` shows the original index-card layout with event cards laid out; `board-after.jpg` shows the finished hex-tile version. These now fill the hero, board comparison and final outcome. AJ also confirmed the event cards were moved into a draw pile. All photo slots are filled; the remaining placeholders are authored text and evidence.
