# General Translation brand deck: grammar and working rules

The deck builds to one HTML page, `public/brand-deck.html`, with its pictures as files beside it under `public/deck-assets`; `scripts/build/deck.mjs --out` writes the same deck as one self-contained file for the artifact copy. Source lives in this directory:

- `parts/head.html`: tokens, slide CSS, viewer CSS, viewer markup up to the stage. Do not edit unless told to.
- Full-picture slides (`.opener`, `.s-mood`): the image sits at `inset: -57px` under the rails at object-fit cover, and in slide mode the viewer also paints it across the whole stage area through the `.backdrop` layer (`syncBackdrop()` in `parts/tail.html`), so on any viewport the picture fills the space edge to edge and only the plate, the rails and the chrome sit on the sheet. An opener holds its heading at the lower left and nothing else (Kevin, 2026-12-29). A mood slide's plate is lower right and holds the picture's title and its credit. Keep the picture's important region clear of its plate; the Blue Marble is fit to its plate, see `shots/OPENERS.md`.
- Mood pictures are artifact pictures and follow the standard in `docs/ARTIFACT-PICTURES.md`: a mood slide's `<canvas class="mood-img" data-tone="shots/tone/mood-<name>.jpg">` names a tone grid that `scripts/media/mood-tone` cut and `shots/tone/manifest.json` records, the engine in `parts/tail.html` screens it live at 2 CSS px cells, and `node scripts/lint/pictures.mjs` holds all three to the standard.
- `slides/NN-slug.html`: one file per slide, in order. Each file is exactly one `<section class="slide"><div class="in"> ... </div></section>` preceded by an HTML comment naming the slide. Edit only your assigned slide files.
- `parts/tail.html`: closing markup, surfaces panel, help, script. Do not edit.
- `parts/shaders.js`: the shaders behind four section openers, inlined into the script by `assemble.mjs`.
- `node shoot-slide.mjs 8 15` renders slides 8 and 15 to `preview/s08-light.jpg`, `preview/s08-dark.jpg`, and so on, and prints any element that overflows the 1600x900 sheet. Safe to run concurrently. Look at both themes after every edit.
- `shots/` holds the screenshots and images that slides reference with `src="shots/name.jpg"` and optional `data-dark="shots/name-dark.jpg"`. The build encodes them later. Do not add new image files; use inline SVG for any new visual.

## The sheet

- 1600 x 900. Two vertical rails at 56px from the left and right edges, two horizontal rules at 56px from the top and bottom, registration crosses where they meet. These are drawn by the viewer; a slide never redraws them.
- `.slide` is inset 57px on every side and padded 72px top and bottom, 80px left and right. The usable area is therefore about 1326 x 642. Nothing may leave the sheet. Text must not touch the rails or rules.
- The wordmark sits at the bottom left, the slide counter at the bottom right, both inside the bottom margin. Leave them alone.

## Type

- The brand face is Katagami Text. `--display` and `--text` both resolve to it. Headings use weight 500 at most. Never bold beyond 500 for display text; `<b>` inside rows and scales is weight 500.
- Sizes: `h1` 88px, `h2` 44px, `.big` 72px, `p` 22px at line-height 1.5, `.lead` 26px, `.cap` 15px in titanium, `.rows` 20px. SVG labels: 20px in `--ink-2` minimum, `.lab` 26px in ink; never smaller than 18px (`.sm`). Text below 15px on the sheet is a defect.
- Headings have no trailing period. Sentences in body copy do. Headings are plain nouns or plain statements in sentence case: a capital first letter, proper nouns capitalized (General Translation, Prototemplate, Glyphfield, Locadex), product tokens in their exact form (gt-next, gt, npx, CLI, API) and never as the first word, and a heading is a name, not a URL (Prototemplate, not prototemplate.com; the domain belongs in the body). Title Case only on buttons.
- Copy register: straight technical English. No metaphors, no "X, not Y" contrast pairs, no fragment rhythm, no noun-phrase-with-comma-tail headings, no em dashes, no exclamation marks, no eyebrow labels above headings. Full sentences even in captions. Title Case only for button labels.
- The Typography slide shows the weights of Katagami Text.

## Color

- Light: paper `#ffffff`, ink `#070707`, ink-2 `#3a3d44`, titanium `#8a8f98`, hairlines at 18% and 9% ink, plate at 3.5% ink. Dark is a token remap (paper `#070707`, ink `#f2f2f0`). Use only the CSS variables `--paper`, `--ink`, `--ink-2`, `--titanium`, `--hair`, `--hair-soft`, `--plate`, `--cross`, `--edge`. Never hard-code a color except inside the swatch and code-panel rules that already exist.
- Dithered artifacts print in the accent: `#2f5ce0` on light and `#86a8ff` on dark, at full strength (Kevin, 2026-12-29). The four shader openers (Design system, Blog, Developer experience and Prototemplate) keep their own colors.
- No accent color on text, lines, or fills anywhere else in the deck. Outside the artifacts, the brand accent is only ever shown as an outlined, labeled swatch.
- Semantic color appears only on icons: green for done or passing, amber for open or in review, red for excluded or rejected, General Translation blue for General Translation itself; text and lines stay monochrome. The four hues (`#12a37a`, `#f0a020`, `#e5484d`, `#2f5ce0`) are the same in both themes.
- Code sits on the `#101010` panel (`.panel`) in white monospace. Nothing else uses monospace.

## Layout classes (already defined in head.html)

- `.center` centered block. `.left-mid` left, vertically centered. `.split` head above body with a 56px gap; `.split > .body` fills and centers its content. `.cols` two columns 5fr/7fr with 72px gap, `.cols.even` 1fr/1fr, `.cols.wide-right` 4fr/8fr. `.stack` vertical flex with 22px gap.
- `.rows` ruled key/value table, `--key` sets the key column (default 240px), `.rows.tight` 14px padding, `.rows.narrow` 180px key. Two lines per value at most.
- `.pair` two figures side by side with captions. `.shot` bordered screenshot, `.shot.fit` fits its box. `.shot-wrap` centers a shot in the remaining space.
- `.scales` / `.scale` slider rows (150px label, track, 150px label). `.spec` type specimen. `.lang` multilingual grid. `.ladder` type ladder. `.swatches` / `.swatch` color plates. `.plain` ruled statement list (`.no` strikes a line through). `.refs` two-column reference list. `.say` two quoted registers.
- Lists are ruled rows, never bullets. No cards with shadows, no rounded corners, no gradients, no icons from icon fonts.
- Icons are Heroicons 20 solid from the sprite in `parts/head.html`, written as `<svg class="ic ok" aria-hidden="true"><use href="#i-check-circle"/></svg>` with `ok`, `warn`, `no`, or `info` for the four semantic colors and no color class for a monochrome category glyph. An icon sits only in a key cell (`.rows > div > b`) or at the start of a `.plain` row, never inside a body sentence: 20px on 20px rows, 24px on 24px display lists, one gap before the label, and a key that wraps keeps its second line under the label. `.ic.ext` is the 16px titanium external glyph that follows a link in a table. A glyph missing from the sprite is added as a `<symbol id="i-name" viewBox="0 0 20 20">` from heroicons `optimized/20/solid`.

## Diagrams

- Inline `<svg class="dia" viewBox="0 0 W H">`, width 100%, `overflow: visible`. Strokes: `class="ink"` (1px ink), `class="mid"` (ink-2), `class="hair"` (hairline); use `stroke-width="1"` or `1.5`, square caps, no rounded joins. Fills only `var(--ink)`, `var(--paper)`, `var(--plate)`. No arrowheads with filled triangles larger than 8px; prefer a short perpendicular tick or a small filled square marker (the deck uses 11px squares on the scales).
- Labels are `<text>` in the same SVG at 20px (`--ink-2`) or `.lab` 26px (ink). Keep labels horizontal. Give every label at least 12px of clearance from a line.
- Registration crosses and hairline grids may appear inside diagrams as structure; nothing decorative.
- Good subjects: flows with three to six steps, a before/after pair, a scale or axis, a stacked layer model, a grid or ladder, a timeline. Bad subjects: anything that restates a list in boxes with no relationship shown.
- A diagram earns its place only when it shows a relationship the text alone does not. If a slide is a clean list of five statements, leave it as a list.

## Speed marks

- Slide 16 shows the doubled-line monogram as the previous mark. Slides 17 to 23 show the seven speed marks as the previous speed-mark system, built on the bar monogram (Kevin, 2026-11-13): each slide's title and caption are in the past tense, and each slide's `.split` carries `data-previous-mark` with a caption that names the previous speed-mark system, the figure `lint:logo` rule 13 reads as labelled. `slides/73-skills-marks.html` holds the marks page's speed capture in the same kind of figure. A speed mark never stands in for the logo: every other slide draws the logo through the `#gt-mark` symbol. Each is the markup of one file under `public/marks` (bar-monogram, bar-monogram-lockup, plate-inverted, double-cut, livery-stack, bar-monogram-dithered, bar-monogram-ascii) pasted into the slide, with an explicit width and height in px on the root that keeps the file's aspect. The files are one color in currentColor, so a mark takes the slide's ink in both themes.
- `pnpm build:marks` regenerates the files from `scripts/build/speed-marks.mjs`. A mark is never redrawn by hand in a slide: when the files change, paste the new markup over the old.

## Slide scoped CSS

If a slide needs a rule that head.html does not have, put a `<style>` element as the first child inside that slide's `<section>` and scope every selector with a unique class you add to the section, for example `<section class="slide s08">` and `.s08 .track { ... }`. Never write unscoped rules.

## Dark mode

- Every slide is checked in both themes. Screenshots used as `<img>` should have a `data-dark` twin where one exists in `shots/`; otherwise they keep a 1px `--hair` border so a light screenshot reads as a plate on the dark ground.
- Canvas dithers redraw per theme automatically.

## What a defect is

Overflow past the sheet or into the margins; text under 15px; a label crossing a line; misaligned columns; a slider marker or chart mark that does not match its value; contradictory numbers between slides; a screenshot that is stretched or cropped through content; unequal gaps in a pair; low contrast in either theme; empty half-slides where the content sits in one column and the other is blank for no reason; sentence-case violations; heading periods; comma-tail headings; metaphors.
