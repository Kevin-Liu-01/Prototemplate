# Openers and artifact slides

Two kinds of full-sheet picture sit in the deck: eight section openers with the closing slide, and ten artifact slides. Kevin asked for both on 2026-12-28 and 2026-12-29: the deck's pictures are dithered writing, a title slide holds its heading and nothing else, and some title slides have a shader behind the word.

## Openers

Eight openers show one word for language or writing, in one script, carved into stone. Three of them run a shader behind the word, and Prototemplate shows a shader alone. `deck/relief/scenes.mjs` draws the words, `deck/relief/raster.mjs` rasterizes them, and `deck/relief/bake.py` writes a relief map to `deck/shots/relief/`. A map holds the surface direction and the depth. The light in `deck/parts/tail.html` moves across the map and prints it through the 8 by 8 Bayer screen. On ink only the cuts take light. On paper only the shadows take ink.

| Section | Slide | Map | Word |
| --- | --- | --- | --- |
| Brand | `01-opener-brand` | `brand.webp` | eme, the Sumerian sign for tongue and language |
| Design system | `24-opener-design-system` | `design-system.webp` | the hieroglyph of a scribe's kit, the Egyptian word for writing |
| Website | `40-opener-website` | `website.webp` | the character for language in Chinese and Japanese |
| Documentation | `51-opener-documentation` | `documentation.webp` | the Hindi word for language |
| Blog | `56-opener-blog` | `blog.webp` | the Arabic word for language |
| Developer experience | `66-opener-developer-experience` | `developer-experience.webp` | the Korean word for speech |
| Status | `89-opener-status` | `status.webp` | the Hebrew word for language |
| Closing | `95-closing` | `closing.webp` | the Japanese word for words |

`wall.webp` is a wall of 36 letters. The cover and the Dither slide show it. To change a word, edit `scenes.mjs`, then run `node deck/relief/raster.mjs <name>` and `python deck/relief/bake.py <name>` (numpy, Pillow and scipy).

### Shader openers

`deck/parts/shaders.js` draws these four live. The canvas names its shader in `data-shader` and the heading's box in `data-head`, and the shader stays clear of that box. With `data-relief` on the same canvas the shader runs behind the carved word (Kevin, 2026-12-29: "make their backgrounds the cool shaders too"): the lines fade out before the word, and smoke and fire darken inside its cut. On smoke and fire the word is white in both themes.

| Section | Slide | Shader | What it draws |
| --- | --- | --- | --- |
| Design system | `24-opener-design-system` | `flow` | the doubled line of the Chroma Flow direction, in ink dots, parting around the heading |
| Blog | `56-opener-blog` | `smoke` | gem smoke, white on General Translation blue in both themes |
| Developer experience | `66-opener-developer-experience` | `fire` | gem smoke, orange and yellow on black in both themes |
| Prototemplate | `70-opener-prototemplate` | `metal` | a liquid metal diamond, in ink dots |

Gem smoke and liquid metal are adapted from Paper Shaders 0.0.78, Copyright 2026 Paper, Apache-2.0.

## Artifact slides

Each artifact slide shows one real object with its name and its credit. `docs/ARTIFACT-PICTURES.md` holds the rules. The grids are in `deck/shots/tone/`.

| Slide | Picture | Object and credit |
| --- | --- | --- |
| `06-mood-earth` | `mood-earth.jpg` | The Blue Marble. NASA, Reto Stockli, 2007, public domain |
| `10-mood-rosetta` | `mood-rosetta.jpg` | The Rosetta Stone. Photograph by Hans Hillewaert, CC BY-SA 4.0 |
| `14-mood-tablet` | `lit/carved-tablet.webp` | A proto-cuneiform tablet, Sumer, about 3100 BC. The Metropolitan Museum of Art, public domain |
| `32-mood-calligraphy` | `mood-calligraphy.jpg` | A calligraphy exercise by Ahmed Karahisari, 16th century, public domain |
| `46-mood-papyrus` | `mood-papyrus.jpg` | The Book of the Dead of Nauny, Thebes, about 1050 BC. The Metropolitan Museum of Art, public domain |
| `59-mood-devanagari` | `mood-devanagari.jpg` | A Prashna Upanishad manuscript. Photograph by Ms Sarah Welch, CC BY-SA 4.0 |
| `64-mood-hangul` | `mood-hangul.jpg` | The Hunminjeongeum Haerye, 1446. Kansong Art Museum, public domain |
| `68-mood-kana` | `mood-kana.jpg` | Poems from the Gosen Wakashu. The Metropolitan Museum of Art, public domain |
| `80-mood-scroll` | `mood-scroll.jpg` | The Wu River poem by Mi Fu, about 1095. The Metropolitan Museum of Art, public domain |
| `91-mood-codex` | `mood-codex.jpg` | The Dresden Codex. Saxon State and University Library Dresden, public domain |

The Scripts slide shows six crops from `deck/shots/lit/`: tablet, papyrus, scroll, kana, tibetan and hangul. `deck/relief/mask.py` cuts them, and cuts `carved-tablet.webp`, which holds the tablet's tone and its outline so the light reaches the clay and not the ground.

## The light

- Every dot is 2 CSS px (Kevin, 2026-12-29: "make our dithers 2px"). A thumbnail shows the slide's own dots shrunk.
- The slide on stage moves its light. Thumbnails, the grid, the book and every copy under reduced motion hold the light at rest.
- One WebGL context draws every lit canvas and a second one draws the shader openers. Without WebGL an artifact slide shows its still dither, and a smoke or fire opener shows its plain color.
- An opener holds its `<h1>` and no other text.
