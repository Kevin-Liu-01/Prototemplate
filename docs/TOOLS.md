# Tools

Every command this repository runs, by `pnpm <name>` (`pnpm run doctor`, since a bare `pnpm doctor` is a command of pnpm itself), and the scripts the skills bundle. Skills, documents and the `/skills` install line name these commands, never a script path, so a script can move without breaking them. Run any script with `--help` for its full usage.

This file is written by `pnpm build:tools` from `package.json` and the opening comment of each file a command runs; `pnpm lint:tools` fails while it is stale. To change a line, edit that comment, or `DESCRIBE` in `scripts/build/tools.mjs` for a command that runs no file of its own.

## Site

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm build` | Runs the key-shape scan and the static lints that guard a deploy, checks src/lib/updated.ts, builds the site with next build, then checks every prerendered head with lint:seo --built. | `node scripts/lint/public.mjs --keys && node scripts/lint/...` |
| `pnpm dev` | Starts the dev server on port 3005. | `next dev --turbopack --port 3005` |
| `pnpm start` | Serves the production build. | `next start` |
| `pnpm sync:copies` | Syncs the copies scripts/lint/copies.json records from the repositories they come from: gt-cloud (the live site, its posts, images and code), the content repository and the legal repository. | `scripts/sync/copies.mjs` |
| `pnpm sync:locked` | Uploads an area's files to the private Blob store under locked/\<area>/, where the raise pages read them (src/lib/raise.ts) and their files route serves them (src/lib/blob-area.ts), open to anyone with the link. | `scripts/locked/sync.mjs` |

## Setup

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm run doctor` | Checks that this machine can run the repository's tools from a fresh clone. | `scripts/doctor.mjs` |
| `pnpm postinstall` | Runs after every install: compiles the docs site's MDX collection (source.config.ts, content/docs) into .source/ with fumadocs-mdx, which the type check and the docs routes import. | `fumadocs-mdx` |

## Lints

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm lint:all` | Runs lint:static, then the live lints against PT_BASE (default `http://localhost:3005`). | `pnpm lint:static && pnpm lint:lines:shell && pnpm lint:ty...` |
| `pnpm lint:blog` | Builds src/lib/blog-posts.ts, the post and release list behind /blog, its sidebar run and the search: the frontmatter of every post in content/blog (title, summary, date, authors, tags, covers) with each author's name and avatar from content/authors, and every release of the ... | `scripts/build/blog.mjs --check` |
| `pnpm lint:code` | Runs oxlint with the gt-ui plugin (scripts/lint/oxlint-plugins/gt-ui.ts) over the live surfaces under src/. | `oxlint` |
| `pnpm lint:copies` | Holds every copy in this repository to its record in scripts/lint/copies.json. | `scripts/lint/copies.mjs` |
| `pnpm lint:heads` | Holds every book page to one structure (DESIGN.md section 4, The book page): BookHead renders the front matter (the mast with the title, the lead and the panel, one rule, the note, the contents and the hatch band), every section opens with the shared divider, and every space ... | `scripts/lint/heads.mjs` |
| `pnpm lint:heads:live` | Holds every book page to one structure (DESIGN.md section 4, The book page): BookHead renders the front matter (the mast with the title, the lead and the panel, one rule, the note, the contents and the hatch band), every section opens with the shared divider, and every space ... | `scripts/lint/heads.mjs --live` |
| `pnpm lint:lines` | Renders the pages it is given and audits the hairlines they draw: doubled lines from two owners, missing seams between sections and two owners on one seam. | `scripts/lint/lines.mjs` |
| `pnpm lint:lines:shell` | Audits the shell routes at PT_BASE the same way, and holds every chrome border to its three line tokens. | `scripts/lint/lines.mjs --shell` |
| `pnpm lint:logo` | Holds every logo in this repository to its one drawing, LOGO.d in src/lib/logo.ts, and to the manifest scripts/lint/logo.json, which lists the files a generator writes from it (generated), the files that show a previous mark on purpose (history), the files that look like a logo ... | `node scripts/lint/logo.mjs && node scripts/build/logo-mot...` |
| `pnpm lint:pictures` | Holds the artifact pictures to the standard (docs/ARTIFACT-PICTURES.md, scripts/media/mood-tone/standard.json). | `scripts/lint/pictures.mjs` |
| `pnpm lint:practices` | Practice lint with a ratchet: every check counts its violations and records their locations in scripts/lint/practices.baseline.json. | `scripts/lint/practices.mjs` |
| `pnpm lint:public` | Scans the checkout for what must never be public: key shapes, machine paths and the terms on a private denylist. | `scripts/lint/public.mjs` |
| `pnpm lint:radius` | Holds the site's corners to one law: rounded controls, square shells (DESIGN.md section 2, Corners). | `scripts/lint/radius.mjs` |
| `pnpm lint:radius:live` | Holds the site's corners to one law: rounded controls, square shells (DESIGN.md section 2, Corners). | `scripts/lint/radius.mjs --live` |
| `pnpm lint:registries` | Reports drift between the registries a Prototemplate page, document or skill has to appear in. | `scripts/lint/registries.mjs` |
| `pnpm lint:seo` | Holds every route's head to the SEO system: each route gets its title, description, canonical, robots, card and JSON-LD from one call to seoRoute() (src/lib/seo/route.ts), under the policy in src/lib/seo/policy.ts. | `scripts/lint/seo.mjs` |
| `pnpm lint:seo:live` | Holds every route's head to the SEO system: each route gets its title, description, canonical, robots, card and JSON-LD from one call to seoRoute() (src/lib/seo/route.ts), under the policy in src/lib/seo/policy.ts. | `scripts/lint/seo.mjs --live` |
| `pnpm lint:shell` | Token discipline for the shell layer: no raw color literals, every stroke and fill must draw a token (var(--shell-*), var(--tc-*), or a local custom property defined at a root class). | `scripts/lint/shell.mjs` |
| `pnpm lint:skills` | Builds src/lib/skills.ts, the typed registry behind /skills, /skills/\<slug> and the raw files under /skills/\<slug>/, from the curated skills in this repository: skills/\<slug>/SKILL.md and the supporting files beside it. | `scripts/build/skills.mjs --check` |
| `pnpm lint:static` | Runs every lint and test that needs no running server; the gate CI and each lane run. | `pnpm lint:shell && pnpm lint:practices && pnpm lint:type ...` |
| `pnpm lint:tools` | Builds docs/TOOLS.md, served at /docs/handbook/tools: every pnpm command in package.json with the first sentence of the opening comment of the file it runs, grouped by its prefix, then every script a skill bundles (skills/\<slug>/scripts/) and the environment the tools read. | `scripts/build/tools.mjs --check` |
| `pnpm lint:type` | Holds the site's type to one system: Katagami Text through the tokens in src/components/viewer/tokens.css (DESIGN.md section 4, "Book type"; BRAND.md section 6). | `scripts/lint/type.mjs` |
| `pnpm lint:type:live` | Holds the site's type to one system: Katagami Text through the tokens in src/components/viewer/tokens.css (DESIGN.md section 4, "Book type"; BRAND.md section 6). | `scripts/lint/type.mjs --live` |
| `pnpm lint:updated` | Builds src/lib/updated.ts: the date each page with a book head last changed, shown in the Updated row of the head's panel (DESIGN.md section 4, The book page). | `scripts/build/updated.mjs --check` |

## Tests

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm test:access` | Tests for src/lib/access.ts and LOCKED in src/lib/seo/policy.ts, loaded through Node's type stripping: the environment failing closed, the key check, the session cookie (signed, tampered, expired, revoked), isLocked, the next-path guard, the gate's answers and the proxy's ... | `scripts/lint/access.test.mjs scripts/locked/sync.test.mjs` |
| `pnpm test:brand-kit` | Tests for scripts/build/brand-kit.mjs: node --test scripts/build/brand-kit.test.mjs (pnpm test:brand-kit). | `scripts/build/brand-kit.test.mjs` |
| `pnpm test:capture` | Runs the offline tests of graphics:capture: its layout, capture density, presets and the design.capture request, with no browser or network. | `-m unittest discover -s graphics/capture -p 'test_*.py'` |
| `pnpm test:copies` | Tests for scripts/lint/copies.mjs: node --test scripts/lint/copies.test.mjs (pnpm test:copies). | `scripts/lint/copies.test.mjs scripts/sync/copies.test.mjs` |
| `pnpm test:every-lines` | Tests for src/lib/every-lines.ts, loaded through Node's type stripping: EverySentence's dust sampler groups a hidden copy's glyph boxes into the browser's own line boxes, so the ink it samples breaks where the print does. | `scripts/lint/every-lines.test.mjs` |
| `pnpm test:glyph-globe` | Tests for the glyph globe configurator (src/components/docs/demos/GlyphGlobeDemo.tsx): every control and every group has its own accessible name, as Chrome for Testing computes them through playwright-core from the rendered markup, and under every preset each slider ... | `scripts/lint/glyph-globe.test.mjs` |
| `pnpm test:glyph-morph` | Tests for the glyph morph's pairing (src/lib/glyph-morph.ts): the longest common subsequence, lanes that never trade characters, and the shaped scripts that fade whole. | `scripts/lint/glyph-morph.test.mjs` |
| `pnpm test:heads` | Tests for scripts/lint/heads.mjs: a passing and a failing fixture per static rule, and each live judge fed recorded geometry (the judges are pure functions over what collectHead measures, so no browser runs here). | `scripts/lint/heads.test.mjs` |
| `pnpm test:line-globe` | Tests for the line globe animations (src/lib/graticule/): Language globe turn and Mark to globe, each for Graticule GT, heavy and Graticule jaw, thicker. | `scripts/lint/line-globe.test.mjs` |
| `pnpm test:logo` | Tests for scripts/lint/logo.mjs: node --test scripts/lint/logo.test.mjs (pnpm test:logo). | `scripts/lint/logo.test.mjs` |
| `pnpm test:logo-pixels` | Tests for scripts/lint/logo-pixels.mjs (pnpm lint:logo --pixels): node --test scripts/lint/logo-pixels.test.mjs (pnpm test:logo-pixels). | `scripts/lint/logo-pixels.test.mjs` |
| `pnpm test:marks` | Tests for the marks catalog (src/lib/marks.ts) against public/marks: every file a row names exists, every file under public/marks/dynamic has a row, every dynamic file is one path in currentColor on the canonical 256 unit header and at most 8 KB (the logo and its state are drawn ... | `scripts/lint/marks.test.mjs scripts/lint/mark-file.test.m...` |
| `pnpm test:pagecheck` | Tests for the page check's console allow list (scripts/check/pagecheck/hooks.mjs): a hydration error is counted and the dev server's notices are not. | `scripts/check/pagecheck/hooks.test.mjs` |
| `pnpm test:pictures` | Tests for scripts/lint/pictures.mjs: the repository passes, and each kind of defect in a fixture copy of the picture files is reported. | `scripts/lint/pictures.test.mjs` |
| `pnpm test:public` | Tests for scripts/lint/public.mjs: node --test scripts/lint/public.test.mjs (pnpm test:public). | `scripts/lint/public.test.mjs` |
| `pnpm test:radius` | Tests for scripts/lint/radius.mjs: a passing and a failing string per static rule, the live judges over recorded corners, and the repository. | `scripts/lint/radius.test.mjs` |
| `pnpm test:seo` | Tests for scripts/lint/seo.mjs: a passing and a failing fixture per static rule (the passing page fixture is the real src/app/page.tsx), the ratchet, the head and sitemap judges on fixture HTML, the image header reader, and one test that the repository passes. | `scripts/lint/seo.test.mjs scripts/lint/seo-*.test.mjs` |
| `pnpm test:skill-scripts` | Runs the offline test of every script a skill bundles: each skills/\<slug>/scripts/\<name>.test.mjs with node --test, \<name>.test.py with python3 and \<name>.test.sh with sh, from the checkout root. | `scripts/skills/script-tests.mjs` |
| `pnpm test:skills` | Tests for scripts/skills/install.mjs: node --test scripts/skills/install.test.mjs (pnpm test:skills). | `scripts/skills/install.test.mjs scripts/skills/script-tes...` |
| `pnpm test:type` | Tests for scripts/lint/type.mjs: the repository passes, and each rule reports its defect in a fixture string and passes the fixed string. | `scripts/lint/type.test.mjs` |
| `pnpm test:updated` | Tests for scripts/build/updated.mjs, each in a throwaway git repository with two pages, so nothing here reads or writes the checkout. | `scripts/build/updated.test.mjs` |

## Checks and captures

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm capture:atlas` | Captures the pictures /atlas/notes shows (src/app/atlas/notes/AtlasViewer.tsx) from the running site into public/shots/atlas/\<file>.webp, one entry of SHOTS per picture: its route, theme, viewport and the reader's actions before the shot. | `scripts/check/capture-atlas.mjs` |
| `pnpm capture:components` | Captures the stage of every plate in the docs Components section: on each page (content/docs/components, its groups and pages in their meta.json order), the first plate stage under each h2 (.dmo-stage, or the blog globe figure's .bgf or .bgg) that src/lib/plate-heights.json does ... | `scripts/check/capture-components.mjs` |
| `pnpm capture:pages` | Captures the first fold of every page the index panel and the sidebar preview (directive 8.6) against the running dev server, in both themes, into public/shots/pages/\<id>-light.jpg and \<id>-dark.jpg, where \<id> is the surface id in src/lib/surfaces.ts. | `scripts/check/capture-pages.mjs` |
| `pnpm capture:plate-heights` | Measures the height of every live plate on /components across the viewport widths, into src/lib/plate-heights.json. | `scripts/check/capture-plate-heights.mjs` |
| `pnpm check:pages` | The page check: one line of automatic reads and a capture of the first screen per (page, device, theme) cell on the running site, the declared interactions with before and after captures, and REPORT.md with the defects, the notes, a page by device grid, the presenter's and the ... | `scripts/check/pagecheck/pagecheck.mjs` |

## Generators

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm build:armillary-gif` | Writes the armillary GIFs to public/marks/armillary, a pair for each version: the logo as an armillary sphere, its pieces each turning on its own (scripts/lib/armillary-pieces.mjs, numbers in scripts/build/armillary.json). | `scripts/build/armillary-gif.mjs` |
| `pnpm build:ascii-armillary` | Writes the ASCII armillary to public/marks/armillary: the axis armillary GIF's own frames (scripts/lib/armillary-pieces.mjs, the logo's pieces each turning on its own axis) on the dot-matrix header's grid. | `scripts/build/ascii-armillary.mjs` |
| `pnpm build:ascii-header` | Writes the dot-matrix header to public/marks/ascii: the General Translation globe and the name on two lines, sampled onto one grid of round dots, as the terminal header Kevin sent on 2026-11-25 draws them. | `scripts/build/ascii-header.mjs` |
| `pnpm build:blog` | Builds src/lib/blog-posts.ts, the post and release list behind /blog, its sidebar run and the search: the frontmatter of every post in content/blog (title, summary, date, authors, tags, covers) with each author's name and avatar from content/authors, and every release of the ... | `scripts/build/blog.mjs` |
| `pnpm build:blog-figures` | Writes src/components/blog/paraglide/tokens.json, the highlighted code the four Paraglide JS figures draw (CallSiteDiff, ContextWindow, OrderSenses, TracingSteps). | `scripts/build/blog-figures.mjs` |
| `pnpm build:brand-kit` | Copies the brand kit's zip, previews and small files into public/brand/kit and writes public/brand/kit/manifest.json, which the brand kit section on /brand reads for every file's name and size. | `scripts/build/brand-kit.mjs` |
| `pnpm build:deck` | Builds public/brand-deck.html, the standalone brand deck viewer, from the deck source checked in at deck/. | `scripts/build/deck.mjs` |
| `pnpm build:gimbal-ascii` | Writes the gimbal in a 20-line character grid from scripts/build/gimbal-ascii.json: the live mark's gimbal (its pieces from scripts/lib/armillary-pieces.mjs with the rings parted, seen through the live mark's idle camera from src/lib/gimbal/lines.ts) set as text for a terminal ... | `scripts/build/gimbal-ascii.mjs` |
| `pnpm build:gimbal-films` | Writes the metal gimbal's films to public/marks/gimbal, on ink and on paper: the gimbal of scripts/build/armillary.json built as a detailed solid, lit out of the dark and filmed by a moving camera, settling into the logo as its rings close. | `scripts/build/gimbal-films.mjs` |
| `pnpm build:inter` | Cut the rsms InterVariable roman to the Latin subset the presenter loads, and the two static Latin TTF instances the social card route draws with (pnpm build:inter; needs fonttools and brotli). | `scripts/build/subset-inter.py` |
| `pnpm build:kb-films` | Mirrors gt-cloud's knowledge base films into the hub: writes src/lib/kb-films.ts, the typed list /motion's knowledge base section reads. | `scripts/build/kb-films.mjs` |
| `pnpm build:locadex-logo` | Writes the Locadex logo's brand files from its catalog file, public/marks/locadex/locadex-logo.svg (the doubled-line lambda that leads the Locadex section of /marks): public/brand/locadex-logo.svg in currentColor on its drawn box, for masks and inline use, and ... | `scripts/build/locadex-logo.mjs` |
| `pnpm build:lockup` | Draw the General Translation lockup, the logo beside "General" over "Translation", from Katagami Text 400 as outlines. | `scripts/build/lockup.py` |
| `pnpm build:logo` | Writes the logo's files from its one drawing, LOGO in src/lib/logo.ts: public/brand/gt-globe-logo.svg currentColor on the drawn box, for masks (the docs lead demo) and inline use public/brand/gt-globe-logo-light.svg #070707 ink on the 256 square ... | `scripts/build/logo.mjs` |
| `pnpm build:logo-armillary` | Writes src/components/brand/GtLogoArmillary.geometry.ts, the numbers the armillary loader (GtLogoArmillary.tsx) draws its Open and Close beats from: the lap's beats and the rings' turns from the `armillary` block of scripts/build/logo-motion.json, and the courses of the four ... | `scripts/build/logo-armillary.mjs` |
| `pnpm build:logo-ascii` | Writes src/components/brand/GtLogoAscii.frames.ts, the ASCII loader's frames, from scripts/build/logo-ascii.json and the sphere model in src/components/brand/GtLogoArmillary.frame.ts (the logo's lines read as rings on a sphere). | `scripts/build/logo-ascii.mjs` |
| `pnpm build:logo-gap-turn` | Writes src/components/brand/GtLogoGapTurn.geometry.ts, the numbers the gap turn loader (GtLogoGapTurn.tsx) draws from: the meridian and the latitude as ellipses (src/lib/logo-construction.json), the arcs of each that the logo draws, the bar, and the stem's cut. | `scripts/build/logo-gap-turn.mjs` |
| `pnpm build:logo-motion` | Writes the live logo motion from its numbers: the loader, from the logo to the logo (the meridian draws back along its oval and a line runs once round it, then the G draws off and back on once round the equator while the meridian draws on again), which is also the hover, and the ... | `scripts/build/logo-motion.mjs` |
| `pnpm build:marks` | Builds the speed marks under public/marks: the race-type set for General Translation (wide letters, a forward slant, one horizontal cut through the letters, speed bars into the first letter), every file one color in currentColor with a tight viewBox, so the marks page inlines ... | `scripts/build/speed-marks.mjs` |
| `pnpm build:motion` | Builds src/lib/motion.ts, the typed data behind /motion and /motion/\<slug>, and public/motion/\<slug>.md, the research package each translation-series page renders, from the motion folder: the roster in motion/MOTION.md (its "## The films" section, one "### \<slug>: \<title> ... | `scripts/build/motion.mjs` |
| `pnpm build:previous-mark` | Writes src/lib/previous-mark.json from the logo manifest's history (scripts/lint/logo.json): the films that end on the previous mark, the films that end on the logo but show captures from before it, and the pictures under public/ that show it, as manifest paths. | `scripts/build/previous-mark.mjs` |
| `pnpm build:skills` | Builds src/lib/skills.ts, the typed registry behind /skills, /skills/\<slug> and the raw files under /skills/\<slug>/, from the curated skills in this repository: skills/\<slug>/SKILL.md and the supporting files beside it. | `scripts/build/skills.mjs` |
| `pnpm build:strip` | Draw the four-globe lockup: three graticule globes, the logo, then "General" over "Translation". | `scripts/build/strip.py` |
| `pnpm build:thumbs` | Builds the preview thumbnails the preview layer reads (directive 8.6): public/shots/thumb/\<stem>.webp and \<stem>-dark.webp at 640x360 (the 320x180 card at 2x), cut from the 1440-wide exhibit captures under public/shots. | `scripts/build/thumbs.mjs` |
| `pnpm build:tools` | Builds docs/TOOLS.md, served at /docs/handbook/tools: every pnpm command in package.json with the first sentence of the opening comment of the file it runs, grouped by its prefix, then every script a skill bundles (skills/\<slug>/scripts/) and the environment the tools read. | `scripts/build/tools.mjs` |
| `pnpm build:updated` | Builds src/lib/updated.ts: the date each page with a book head last changed, shown in the Updated row of the head's panel (DESIGN.md section 4, The book page). | `scripts/build/updated.mjs` |
| `pnpm gen:all` | Runs every generator in write mode. | `scripts/build/gen-all.mjs` |
| `pnpm import:marks` | Copies finished marks into public/marks/dynamic, or the Locadex marks into public/marks/locadex, from a manifest kept outside this repository. | `scripts/build/import-marks.mjs` |
| `pnpm mood-tone` | Cuts the artifact pictures' tone grids to the house standard and writes the manifest the lint reads (docs/ARTIFACT-PICTURES.md). | `scripts/media/mood-tone/mood-tone.mjs` |

## Skills

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm skills:install` | Installs Prototemplate's curated skills (skills/\<slug>/, the canonical copy) into any project or agent home, so Claude Code, Codex and other agents load them there. | `scripts/skills/install.mjs` |
| `pnpm skills:stale` | Counts how often each skill loaded in Claude Code sessions on this machine. | `scripts/skills/usage.mjs --stale` |
| `pnpm skills:usage` | Counts how often each skill loaded in Claude Code sessions on this machine. | `scripts/skills/usage.mjs` |

## Graphics

| Command | What it does | Runs |
| --- | --- | --- |
| `pnpm graphics:audit` | Audit the generated visuals in a real browser: every visible text must be at least MIN_TEXT px on the 1600px stage after zoom-to-fit (declared size × fit scale), and content boxes should not overlap. | `graphics/build/audit.js` |
| `pnpm graphics:capture` | ui-capture: a General Translation surface set at 16:9 on a Glyphfield ground. | `graphics/capture/capture.py` |
| `pnpm graphics:export` | Export the rendered visuals for the gt-cloud blog post. | `graphics/build/export-blog.py` |
| `pnpm graphics:gen` | Writes the illustration pages from graphics/build/manifest.json. | `graphics/build/gen-visuals.js` |
| `pnpm graphics:render` | Renders the illustrations through agent-browser (docs/GRAPHICS.md). | `graphics/build/render.sh` |
| `pnpm graphics:serve` | Serves graphics/ on port 8765 for the illustration toolchain (docs/GRAPHICS.md). | `graphics/serve/server.js graphics` |

## Skill scripts

Each skill carries the scripts its procedure calls, self-contained so an installed copy runs on its own. Run one from a checkout with `node skills/<slug>/scripts/<file>`; `pnpm test:skill-scripts` runs their offline tests.

| Skill | Script | What it does |
| --- | --- | --- |
| `gt-aesthetic` | `measure-type.mjs` | measure-type.mjs: reads the type of a page's headings and leads the way Kevin reviews it, at each width and theme, and flags what the gt-aesthetic review standard calls a defect. |
| `gt-code-review` | `scan-diff.mjs` | The candidate scan of gt-code-review (SKILL.md section 4). |
| `gt-code-review` | `stack-shape.mjs` | The stack shape check of gt-code-review (references/stack.md). |
| `gt-deck` | `check-deck.mjs` | Reads the brand deck's source in a Prototemplate checkout and reports where the slide files and the places that restate them disagree. |
| `gt-deck` | `heroicon-symbol.mjs` | Prints the sprite \<symbol> for one or more Heroicons 20 solid glyphs, in the form deck/parts/head.html uses, read from the @heroicons/react package in a Prototemplate checkout. |
| `gt-diagrams` | `deck-page.mjs` | Writes the brand deck as one HTML file with its fonts inlined, assembled the way deck/shoot-slide.mjs assembles it (parts/head.html, every slide in order, parts/tail.html, deck/fonts/deck-fonts.css in place of \<!--FONTS-->), so figure-check.mjs can open one slide in present mode ... |
| `gt-diagrams` | `figure-check.mjs` | Captures one figure at 2x device pixels in the light and dark themes and reports the SVG facts the line auditor cannot see, because scripts/lint/lines.mjs skips every element inside an svg or a canvas: - labels whose rendered size is under the surface's floor (--min); - labels ... |
| `gt-explorations` | `distinct-set.mjs` | distinct-set.mjs: checks that a set of options actually differ before Kevin sees them. |
| `gt-films` | `measure-render.mjs` | Measures a General Translation film render against the motion brief's delivery targets (motion/MOTION.md, "Sound" and "What each film delivers"): H.264 at 1920 x 1080, 60 fps for a final (30 for a draft), AAC audio as long as the video, integrated loudness near -16 LUFS and a ... |
| `gt-films` | `scan.mjs` | The critic's whole-film scan (skills/gt-films/references/critic.md). |
| `gt-orchestration` | `replay-edits.py` | Rebuild files from the Write and Edit calls recorded in agent transcripts. |
| `gt-performance` | `frame-probe.mjs` | frame-probe.mjs: measures how smoothly a page animates, the way the gt-performance skill asks for before and after numbers. |
| `gt-performance` | `pixel-diff.mjs` | pixel-diff.mjs: proves that a performance change left the picture alone. |
| `gt-reporting` | `pr-slate.mjs` | Drafts Kevin's PR slate: every open PR he authored in gt-cloud, gt and content, sorted into the groups the slate uses, with the full link, the purpose (the title without its type), the line counts and the facts that put it in its group. |
| `gt-ship` | `contact-sheet.py` | contact-sheet.py: lays labelled screenshots out on one PNG grid, for a review page or a PR comment that has to show many states at once (gt-ship section 4). |
| `gt-ship` | `patch-body.py` | patch-body.py: replaces one marked section of a PR body (the screenshots, by default) and leaves every other byte of the body as it was, the bot summaries included (gt-ship section 4). |
| `gt-ship` | `pr-assets.sh` | pr-assets.sh: uploads PR screenshots to the repository's pr-assets orphan branch under screenshots/pr-\<n>/ and prints the link for each file, without touching the checkout's index, working tree or branch (gt-ship section 4, references/pr-body.md "Where the images live"). |
| `gt-ship` | `pr-bots.mjs` | Reads one PR's review state through the GitHub CLI and reports what still stands between it and a merge: the title policy, the bot summaries and the commit each one reviewed, the unresolved and unanswered review threads, and the checks. |
| `gt-ship` | `pr-size.mjs` | Groups a branch's diff by kind so every large group in a PR can be justified before it is pushed. |
| `gt-verify` | `compare-signatures.py` | compare-signatures.py: fetches the same routes from two servers and reports every structural difference between the two renders, page by page (gt-verify references/parity-review.md). |
| `gt-verify` | `page-signature.py` | page-signature.py: reads the structural signature of one server-rendered page, the unit a parity review compares (gt-verify references/parity-review.md). |
| `gt-verify` | `probe.mjs` | probe.mjs: measures what renders at one spot of a page, the way a fix is verified before it is reported as done (gt-verify sections 1 and 4). |
| `gt-verify` | `row-diff.py` | row-diff.py: compares before and after screenshots of the same pages row by row and writes a side-by-side crop of every changed block (gt-verify references/parity-review.md). |
| `gt-verify` | `stress.mjs` | stress.mjs: walks a scroll story or an animated section through the stress matrix of gt-verify section 3 at several viewports and writes the readings and the captures a reviewer looks at. |
| `gt-website` | `routing-matrix.sh` | routing-matrix.sh: checks generaltranslation.com's routing cases (real pages, near-miss corrections, section fallbacks, locale prefixes) by the status and redirect target each path answers, so a routing change is gated before it ships (gt-website section 4). |

## Environment

Each tool reads its setting from a flag first, then the variable, then the default. No tracked file names a machine path.

| Variable | What it sets | Default |
| --- | --- | --- |
| `PT_BASE` | The base URL for the live lints, the page check and the captures; CAPTURE_BASE and REDESIGN_BASE are older names for it. | `http://localhost:3005` |
| `CHROME_PATH` | The Chrome for Testing binary the browser tools launch. | playwright-core's `chromium.executablePath()` |
| `GT_CLOUD` | A gt-cloud checkout, for sync:copies and build:kb-films, which read it with git, and for lint:logo --external notes. | `~/gt/gt-cloud` (lint:logo: none) |
| `GT_CONTENT` | A clone of the generaltranslation/content repository, for sync:copies. | `~/gt/content` |
| `GT_LEGAL` | A clone of the generaltranslation/legal repository, for sync:copies. | a blob-less clone sync:copies makes under `~/.cache/prototemplate-sync` |
| `GT_CLOUD_REF` | The gt-cloud commit build:kb-films reads the knowledge base films at. | `origin/main` |
| `GLYPHFIELD` | A Glyphfield checkout, for lint:logo --external notes on its copies of the logo. | none |
| `TURBOSLIDE` | A Turboslide checkout, for lint:logo --external notes on its copies of the logo. | none |
| `MOTION_DIR` | The motion folder build:motion reads. | `<repo>/motion` |
| `UICAP_BASE` | The base URL graphics:capture resolves relative routes against. | `http://localhost:3001` |
| `GLYPHFIELD_URL` | The Glyphfield studio graphics:capture asks to frame each still. | `https://www.glyphfield.com` |
| `PT_DENYLIST` | The private term list lint:public reads; skipped under VERCEL or CI. | none |
| `PT_PUBLIC_NO_DENYLIST` | Set to 1 to let the pre-push hook run without the private term list, in a clone that has none. | unset |
| `LOCKED_BLOB_READ_WRITE_TOKEN` | The read-write token of the locked areas' own private Blob store, which sync:locked writes and the locked routes read. | none |
