# AJ Hill — portfolio

A static portfolio built with Vite, Three.js and GSAP. The homepage is an interactive, textured 3D universe; the Liquid Death case study is an editorial presentation of the supplied IMS/ART 392 coursework.

## Run locally

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use the development server rather than opening the source HTML directly: the JavaScript uses bundled ES modules.

```sh
npm run build
npm run preview
```

The complete deployable site is in `dist/`. No backend, API keys, paid services, remote font requests or analytics are required.

## GitHub Pages

Build with `npm ci && npm run build`, then publish **the contents of `dist/`**, not the source folder. The production Vite base is `/portfolio/`, and browser tests serve the production build at `/portfolio/` to verify repository-subdirectory compatibility. The case study URL is `https://<username>.github.io/<repository>/liquid-death.html`. Pages can serve the output from a deployment branch or a GitHub Actions Pages artifact. The portfolio is deployed at https://miamistudent.github.io/portfolio/ with search-exclusion directives.

## Architecture

- `index.html`: accessible homepage, identity, experience, contact and native destination links.
- `space.js`: accessible destination controls and a dynamically imported scene. `universe-scene.js` keeps all five planets in one persistent world with shared directional light, cloud shadows, a single-scattering atmosphere approximation, shadowed Saturn rings, two depth bands of restrained stars, and interruptible curved camera routes. `universe-data.js` owns the fixed planetary positions and destination content. Distances and rotation are art-directed, not a scientific simulation.
- `liquid-death.html`: all 15 assignment components, source limitations, original-file downloads and source credits.
- `case.js`: six-stage journey, four-week calendar, swipeable carousel, keyboard-accessible modal blog/image reader, section navigation and reading progress.
- `motion.js`: progressive entrance/scroll animations, disabled when reduced motion is preferred. `transitions.js` adds a short fade for local page entry, preserves native navigation fallbacks, and resets correctly on browser Back. Project entry includes a brief camera approach; case-study return links retain the selected discipline.
- `style.css`: responsive dark portfolio and separate cream/black/cherry campaign design systems.
- `credits.html`: public texture licensing and coursework attribution.
- `assets/`: original assignments and local images; originals are preserved. Downloaded full-size planetary JPEG source maps are retained locally but excluded from deployment because optimized WebP maps are used.
- `tests/portfolio.spec.js`: production browser tests, including accessibility checks.

React/Astro/React Three Fiber were evaluated but would add a second component/rendering layer to this small, two-page content site. Direct Three.js with static HTML keeps the content indexable, portable, and readable without JavaScript. GSAP handles camera/entrance choreography and ScrollTrigger handles progressive reveals. Native scrolling, rather than a scroll interception library, preserves touch and keyboard behavior. No bloom pipeline is needed for the restrained, dark art direction.

## Accessibility and resilience

Native menu links reach work, about, contact and the resume directly. Planet links work as direct links without JavaScript and become cinematic previews when scripts run. Separate desktop/mobile still renders of the complete universe provide WebGL fallbacks. Reduced-motion preferences and a pause control stop continuous motion; camera transitions are immediate in paused mode. Rendering pauses offscreen and in hidden tabs, device pixel ratio is capped, shadow maps update intermittently, and mobile Earth/Mars maps use 2K textures. The scene code is dynamically loaded while the semantic page remains usable. All five planets load together so they coexist spatially. Paused/reduced-motion views render on demand rather than running a continuous animation loop. Modal readers support Escape, arrow keys, focus containment and focus restoration. Original files remain available without JavaScript.

## Source integrity

- Main case study: IMS/ART 392 Liquid Death. No Brimble or IMS 419 brand audit material was added.
- Supplied originals: final social plan DOCX and PPTX, copywriting PDF, blog PDF, handwritten journey scan and resume with phone removed. The five carousel frames come from the final presentation.
- Dead Serious Cherry Lime is a **fictional proposed product**, not an existing or approved Liquid Death product.
- The Bare Minimum Olympics is a **separate copywriting concept**, clearly identified beside the email exercise.
- The original pitch explored teens; the final social plan targets adults. The older teen platform-use figures remain labeled as historical pitch context, not findings about the final adult audience.
- Moodboard and digital journey map are portfolio reconstructions, not original submitted graphics. The handwritten source remains accessible.
- Ahrefs screenshots are missing. Historical volume bands remain labeled approximate and unverified; no screenshots, exact metrics or measured campaign results were invented.
- External Google source links may require permission. Upstream rights for imagery embedded in the supplied coursework are not documented by the source package; the portfolio does not claim new commercial rights to those images.
- Education, skills, contact and experience were checked against the supplied resume. No private phone number was added.

## Validation

```sh
npx playwright install chromium
npm run build
npm test
```

Tests cover all five destinations, motion preferences, all 15 assignment index entries, six journey stages, all 12 calendar posts, original-file downloads, carousel/blog controls, focus restoration, mobile overflow, no-JavaScript content, unavailable WebGL, WCAG accessibility scans and local asset/link resolution under a repository base path.

Visual QA screenshots and scripts are in `qa/`; they are not included in `dist/`. The original project checkpoint is `backups/portfolio-before-overhaul.tar.gz`.

The primary resume links download `assets/AJ-Hill-Resume.pdf`, converted locally from the current Word document at the supplied Google Docs link. The phone number is omitted to preserve the established public-portfolio privacy preference. The original layout and content otherwise remain intact, and only the PDF is publicly served; editable source documents are not published. The Google file was not changed. The older `assets/resume.pdf` is preserved among the original assets; the homepage LinkedIn link now matches the current resume.

## Immersive universe refinement

The pre-enhancement Git checkpoint is `71d27cc`. Desktop presents a spatial overview alongside the existing editorial identity. At widths up to 1100px, the text and 3D stage occupy separate layout rows so imagery cannot obscure copy. The mobile Liquid Death hero retains its original artwork and palette with more compact typography and an earlier image.

Planet labels are keyboard-operable native links. Escape returns to the overview and restores focus to the corresponding persistent discipline link. New selections can interrupt a flight safely. Motion preferences take effect immediately, including during travel. Conventional Work/About/Resume/Contact navigation and original source links remain available independently of WebGL.

## GitHub Pages publication

The deployment workflow builds and runs the complete Chromium test suite before uploading only `dist/` to Pages. Set the repository Pages source to GitHub Actions. Pushes to `main` trigger deployment. Required original pitch, earlier carousel and caption are included as local PDFs, so graders do not need Google Drive access. QA screenshots, backups, dependencies and environment files are excluded from the publication branch.

## Link sharing and search visibility

All HTML pages request `noindex, nofollow, noarchive`. Visitors do not need an account and may forward the link. This is not access control: the site and repository are public, and search engines must honor the directives. GitHub Pages cannot set custom X-Robots-Tag headers on PDF/Office downloads. Do not add sensitive files. No sitemap is published. Crawling is not blocked, so crawlers can read the HTML noindex directive.

## Prototype 3 game design case study

`prototype-3.html` holds the editable case-study text and image slots. See `PROTOTYPE-3-CONTENT.md` for replacement instructions and print guidance. `prototype-3.css` contains the scoped game theme and three-sheet print layout; `prototype-3.js` reuses shared motion/transitions and enables printing. Forge reuses the Moon surface map with a metallic-gray tint, bump shading, copper ring lanes and subtle atmosphere. These are navigational art, not photographs of the game. Original case-study materials are pending, explicitly marked as placeholders.
