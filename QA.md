# Portfolio overhaul verification

Verified December 5, 2026 against the production build served at `/portfolio/`.

- `npm run build`: passed. Vite reports the expected large Three.js-containing homepage chunk (~555 KB minified, ~140 KB gzipped; dynamically imported). The case study does not load Three.js.
- `npm test`: **17 passed**, including automated WCAG A/AA scans with zero reported violations for the homepage, selected destination, case study, reader and credits page.
- Four planet selections, return controls, keyboard focus, reduced motion, all six journey stages, twelve calendar entries, carousel and blog-reader navigation, Escape, original-file downloads, mobile overflow, WebGL-disabled and JavaScript-disabled states passed.
- All local page links, images and same-page anchor targets resolve under the repository subdirectory. External Google links may require account access and were preserved, not newly permission-tested.
- Desktop 1440 × 1000, tablet 768 × 1024 and 1024 × 768, and mobile 390 × 844 screenshots captured and inspected. Homepage, work, about, campaign hero, creative direction, journey, original deliverables, reader and mobile destination layouts checked. Blog zoom manually exercised in Chromium.
- All 33 assets tracked in checkpoint `71d27cc` compared byte-for-byte and confirmed unchanged. The updated resume and optimized mobile maps are additional files.
- No runtime JavaScript errors were reported during the four-destination navigation check.

## Academic component map

| Requirement | Case-study anchor |
| --- | --- |
| Introduction to me | `#creator` |
| Project and company overview | `#overview` |
| Company mission | `#mission` |
| Skills and programs | `#skills` |
| Moodboard | `#moodboard` |
| Storytelling ideas | `#storytelling` |
| Consumer habits and internal motivators | `#audience` |
| Visuals and tone | `#tone` |
| Journey map | `#journey` |
| Keyword data and focus | `#search` |
| Publishing schedule | `#calendar` |
| Saves, shares and engagement | `#engagement` |
| Hashtags | `#hashtags` |
| Calls to action | `#calls-to-action` |
| Original posts, email and blog | `#deliverables`, `#email`, `#blog` |

Automated checks are not a claim of complete accessibility certification or testing on every physical device. Safari, Firefox and physical touchscreen hardware have not been separately tested. The site's astronomy is art-directed, not a physical simulation. No public deployment was performed.

## Shared-universe checks

- All four textured destinations coexist in fixed world coordinates. Keyboard-operated planet markers, direct sphere picking, curved intermediate camera poses, rapid selection changes, pause during travel and destination-aware page return passed.
- Paused views stop scheduling continuous frames; the renderer also rests when its stage is offscreen. Missing WebGL and simulated context loss preserve usable conventional navigation.
- The local PDF download passed. The new one-page PDF was rendered and visually inspected, and extracted text was checked to confirm the phone number is absent. The existing Google document was not modified.
- The complete suite passed 17 tests. After the final analytics copy correction, the universe, accessibility and resume checks were rerun against the rebuilt production output.
- Final screenshots are `qa/enhancement-<device>-home.png`, `qa/enhancement-<device>-stage.png`, and `qa/enhancement-<device>-case.png`.
- The browser environment reports ANGLE/SwiftShader (software rendering). A concurrent-test profiling sample rendered 55 frames in 4.13 seconds; this is not a hardware GPU frame-rate benchmark or a claim of 60 fps. Physical GPU devices and touch hardware have not been separately tested.
- Mobile maps are 2K, pixel ratio is capped, the star count is 860 rather than the former 1800, cloud/ring shadow maps are cached between updates, and the case-study page does not import Three.js.
- The scene uses a single-scattering approximation and common sunlight with shadow mapping. Planet spacing and rotation remain art-directed. It is not a scientific solar-system model.

No public deployment was performed.

## GitHub Pages preparation — December 6, 2026

Production base set to `/portfolio/`. Build succeeds. Original pitch and earlier carousel/caption exported to local PDFs and visually inspected. All public PDF and Office text checked for phone numbers; resume PDF verified. The original Google resume remains unchanged and is no longer linked publicly because it contains a personal phone number. No credential patterns or GPS image metadata found in publication candidates. The Actions workflow tests before deployment. `node qa/verify-public.mjs https://OWNER.github.io/portfolio/` performs unauthenticated desktop/mobile checks and captures screenshots after publication. Public deployment and live verification completed successfully on December 6, 2026.

## Live deployment verification — December 6, 2026

Homepage: https://miamistudent.github.io/portfolio/
Case study: https://miamistudent.github.io/portfolio/liquid-death.html

GitHub Actions run 47689748798 passed all 19 tests and deployed successfully. Six additional tests passed against the unauthenticated live site, covering the universe, all academic anchors, calendar/journey, readers, local links, images and noindex directives. Desktop (1440), tablet (768) and mobile (390) screenshots were captured and visually inspected. All then-linked PDF/Office downloads returned usable files without Google permissions. No runtime/network errors or horizontal overflow were found. A Linux font-fallback overflow was fixed with a licensed local condensed fallback and safe heading wrapping. Search exclusion is a crawler directive, not private access; the site and source repository are public.

## Prototype 3 expansion — December 7, 2026

Added Forge as the fifth persistent scene destination, with a rocky surface and copper track-inspired rings. Reused camera routes, picking, keyboard selection, reduced-motion behavior and page transitions. The case study uses explicit placeholders; no game mechanics, findings or outcomes were invented. Local visual review covered 1440px desktop, 768px tablet and 390px mobile. Fixed a mobile label overlap and an empty hero-copy region intercepting the fifth planet's pointer events. Updated fallback stills include all five bodies.

The test suite now contains 22 checks, including Prototype 3 direct access, navigation, print control, static fallback, label separation and the removed editable resume returning 404. Existing Liquid Death content remains unchanged. The two-iteration draft and a temporary four-iteration fixture both printed to three A4 pages; rendered pages were visually inspected. The PDF resume remains downloadable. No lint or type-check scripts are configured in this JavaScript project.

Deployment run 47907045221 passed all 22 tests. Five live-site checks passed, including both case studies, Forge pointer/label selection and return navigation, local links, the PDF download, and HTTP 404 for the removed resume DOCX. Live desktop/tablet/mobile captures showed no overflow or runtime/network errors. A final scoped CSS correction prevents the shared wrap padding from overriding the case-study navigation spacing.

## Prototype 3 source photographs — December 11, 2026

Added six authentic photographs from AJ’s source chat: the dashboard before/after exhaustion removal and four event cards. Preserved the original files, displayed sideways photos upright through CSS, and linked each image to its full-size original. Board photos and authored reasoning/results remain clearly pending. No visible contact details or GPS metadata were found in these photos.

Production build passed. Desktop (1440), tablet (768) and mobile (390) captures were visually inspected with all lazy-loaded photos decoded; no overflow or runtime/network errors were observed. The updated draft prints to three A4 pages with the dashboard comparison and four card thumbnails. Added a browser test for image loading, original-file responses and opening the full-size photograph.

## Board photographs — December 11, 2026

All four remaining image slots now use AJ’s supplied finished hex-tile board and original index-card board. Captions record AJ’s confirmation that event cards moved from a laid-out arrangement to a draw pile; no playtest outcome is inferred. Both new originals have no GPS metadata. Production build and four targeted browser checks passed (accessibility, local resources, responsive/print/static behavior, and all ten photo placements with original-file links). Desktop/tablet/mobile screenshots showed no overflow or runtime/network errors. Compact print thumbnails retain the three-page A4 draft after adding board captions.
