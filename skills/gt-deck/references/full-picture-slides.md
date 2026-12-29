# Openers, mood slides and the closing slide

The deck has three kinds of full-picture slide: eight section openers, ten mood slides and the closing slide. Each one is a picture across the whole sheet. A mood slide has one solid plate of text over it, and an opener has its heading. The record of every picture (source, license, crop, settings, rejected candidates and round history) is `deck/shots/OPENERS.md`; read its entry before changing a picture.

## How the viewer shows them

- The picture sits at `inset: -57px; z-index: -1` on a 1600 by 900 box, so it runs under the rails and rules to the sheet's edge.
- In slide mode the viewer also paints it across the whole stage area at object-fit cover through the `.backdrop` layer (`syncBackdrop()` in `deck/parts/tail.html`). The sheet goes transparent and edgeless, and the slide's own copy of the picture is hidden, so the two crops never show together. The grid, the book and the thumbnails show the sheet as usual. Kevin asked for this in round nine: "when we have our full picture slides make it full width and height (object cover) and have the title and the why its here".
- The opener and mood styles are in `deck/parts/head.html`. A slide file adds none.

## Section openers

Markup, from `01-opener-brand.html`:

```html
<!-- opener: brand -->
<section class="slide opener s-sign">
  <canvas class="mood-img" data-relief="shots/relief/brand.webp" data-pool="0.30 -0.08 2.2" data-clear="0 0 0 0" role="img" aria-label="The cuneiform sign eme, the Sumerian word for tongue and language, cut in stone"></canvas>
  <div class="in"><h1>Brand</h1></div>
</section>
```

- An opener holds its `<h1>` and no other text (Kevin, 2026-12-29: "for the title slides keep only the headers"). The heading is the section's name, and SECTIONS in `deck/parts/tail.html` carries the same string.
- The picture is one word for language or writing, in one script, carved in stone. Three of them run a shader behind the word and Prototemplate shows a shader alone (Kevin, 2026-12-29: "make some title slides have the shadders in back like before", then "make their backgrounds the cool shaders too"). `deck/shots/OPENERS.md` lists both.
- A shader opener names `flow`, `smoke`, `fire` or `metal` in `data-shader` and its heading's box in `data-head` (x, y, width and height on the sheet). `deck/parts/shaders.js` draws it and keeps the box clear. Smoke and fire keep their own color in both themes, so their heading and frame marks are white.
- `data-relief` names a map in `deck/shots/relief/`. It holds the direction and the depth of the surface. The engine in `deck/parts/tail.html` lights it, screens it with the 8 by 8 Bayer matrix and moves the light on the slide that is on stage.
- `data-pool` places the light: its x, its y and its reach. `data-clear` names a rectangle that stays empty. On the stage a word keeps the sheet's place and size in any window. The cover's wall has `data-bleed`, so it fills a wide window.
- Keep the word clear of the heading. The heading sits in the lower left.
- To add or change a word, edit `deck/relief/scenes.mjs`, run `node deck/relief/raster.mjs <name>` and `python deck/relief/bake.py <name>`, then record the map with `node scripts/lint/logo.mjs --record`.
- `scripts/build/deck.mjs` copies the maps as they are, because a lossy copy changes the light.

## Mood slides

Markup, from `06-mood-earth.html`:

```html
<!-- mood earth -->
<section class="slide mood s-mood s-mood-earth">
  <canvas class="mood-img" data-tone="shots/tone/mood-earth.jpg" role="img" aria-label="NASA's Blue Marble, the Earth with the Western Hemisphere in daylight"></canvas>
  <div class="in">
    <div class="mood-plate">
      <div class="big title">The Blue Marble</div>
      <div class="credit">Image: NASA, Reto Stöckli, 2007, public domain</div>
    </div>
  </div>
</section>
```

- A mood picture is an artifact picture. It follows `docs/ARTIFACT-PICTURES.md`: a continuous-tone gray grid under `deck/shots/tone/mood-<name>.jpg`, cut by `pnpm mood-tone` from the original source and recorded in `deck/shots/tone/manifest.json`, and screened live by the engine in `deck/parts/tail.html` at 1 CSS px cells. One grid serves both themes; the theme changes only `--mood-ink` and `--mood-opacity`.
- The slide shows the picture on a `<canvas>`. A bitmap `<img>` or a pre-screened `mood-*` file in `deck/shots` fails `scripts/lint/pictures.mjs`. A grid or its manifest entry is never edited by hand; the lint checks the grid against its entry, and only `pnpm mood-tone <sources dir> --check` proves the grid came from its recipe.
- The plate sits in the lower right: `max-width: 560px` on the content box, padding 22px 26px 20px, so it spans about x 851 to 1463. It holds the picture's title as `.big.title` at 44px with line-height 1.08 and the credit at 15px in titanium.
- The title is in sentence case ("A proto-cuneiform tablet"). It is the slide's title in the slide list and in DECK_SLIDES.
- The credit starts with a label that names the medium: Image, Photograph, Print, Map, Engraving or Calligraphy, then the author, the date where known, and the license. The plate must have a `<div class="credit">`; the lint checks it.
- Placement: a mood slide follows a dense content slide, and at least one content slide separates it from the next opener, so the deck alternates opener, content, mood, content, opener. Two full-picture slides never sit next to each other.
- Picture rules from the standard: no plain English prose on the picture (Kevin, 2026-10-05: "never distract with text on the artifacts"); writing is allowed only as the artistic subject (inscriptions, calligraphy, other scripts, engraved chart lettering). Sources are public domain or Creative Commons, cut from the original scan, never from a screened or resized copy. No recognizable public figure and no other designer's poster.
- Retired picture names never return: `dictionary`, `johnson`, `oed-volumes`, `oxford`, `oed`. Removing the Design system and Documentation mood slides on 2026-10-05 took the deck from 95 to 93 slides.
- Two mood pictures are share-alike (CC BY-SA): the Rosetta Stone and the Devanagari page. Their credit lines are required.

### Adding a mood picture

1. Cut the grid first. The gt-dither skill and `docs/ARTIFACT-PICTURES.md` ("Adding a picture") hold the steps: the object and its license, the `SOURCES` entry, the recipe in `DECK` in `scripts/media/mood-tone/mood-tone.mjs`, and `pnpm mood-tone <sources dir> --preview <dir>`. If no crop puts a scene inside its window, the picture does not meet the standard.
2. Copy an existing mood slide to `deck/slides/NN-mood-<name>.html` and change the canvas, the aria-label, the title and the credit.
3. Add the picture's entry to the mood table in `deck/shots/OPENERS.md`, update the registries in SKILL.md section 12, and run `node skills/gt-deck/scripts/check-deck.mjs`, `pnpm build:deck` and `pnpm lint:pictures`.

## The closing slide

`95-closing.html` uses the opener's markup with an extra `.s-closing` class. It holds the heading and the Japanese word for words. It is not a section start, so SECTIONS does not list it.

## Sources

- Prototemplate: `deck/shots/OPENERS.md`, `deck/DECK-GRAMMAR.md` (full-picture slides), `docs/ARTIFACT-PICTURES.md`, `scripts/media/mood-tone/README.md`, `deck/slides/01-opener-brand.html`, `deck/slides/06-mood-earth.html`, `deck/slides/95-closing.html`, `deck/parts/tail.html` (`syncBackdrop`, the mood engine).
- Kevin's directives: round seven, 2026-09-09 (shader openers return, photographs become mood slides); round nine, 2026-09-09 (full-picture slides fill the stage and say why they are there); round ten, 2026-09-09 (openers on better images); 2026-12-28 and 2026-12-29 (dithered writing, headings only on title slides); 2026-10-05 (no plain English prose on artifact pictures).
