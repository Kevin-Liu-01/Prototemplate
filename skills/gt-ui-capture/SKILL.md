---
name: gt-ui-capture
description: >-
  Product stills on Glyphfield grounds. Use when making a changelog, X or blog still from a surface.
metadata:
  title: UI captures on Glyphfield grounds
  areas: graphics
  updated: 2026-12-02
  origin: prototemplate
  owner: P
---

# UI captures on Glyphfield grounds

`pnpm graphics:capture` captures a General Translation surface (a URL or a dev-server route, a selector or a clip, light or dark) and has Glyphfield set it at 16:9 on a shader ground as a 3840 by 2160 still. Named grounds and named images live in one file, `graphics/capture/presets.json`, the way capy keeps its per-image shader presets in `references/shaders.json`. Paths are relative to a Prototemplate checkout (`$PROTOTEMPLATE`).

capy's pipeline is the model (Kevin, 2026-11-09): its ui-capture skill captures a surface from its fixture app and sets it at 16:9 on a Paper shader, and its changelog skill builds on it so every image shares the same backgrounds. capy renders the shaders with `@paper-design/shaders-react` in headless Chrome because Paper's own export draws shader nodes black. Glyphfield draws the same Paper shaders with the package, so that trap does not apply. Glyphfield owns the ground and the frame through its `design.capture` action, and Prototemplate owns the capture and the presets.

## The command

Run from the repository root. Each run writes `graphics/build/out/capture/<name>.png` (3840 by 2160), `<name>.webp` (quality 95, the blog export format) and `<name>.shot.png` (the raw capture). The folder is ignored by git.

```bash
pnpm graphics:capture landing-locadex-card              # one named image
pnpm graphics:capture --all                             # every named image
pnpm graphics:capture --url /en-US --selector '#locadex .tc-card' --ground ink-grain --name locadex
pnpm graphics:capture --url https://generaltranslation.com/en-US --clip 300,120,560,360 --theme light --ground paper-grain
pnpm graphics:capture --list                            # grounds and images
pnpm graphics:capture --grounds                         # each ground alone, and a contact sheet
```

- Relative URLs resolve against `--base`, then `UICAP_BASE`, then `http://localhost:3001`, the gt-cloud landing's default port (`gt-local-dev`). Check which server answers before relying on a port. The public site works as a base for surfaces it already ships.
- `--theme`, `--ground` and `--padding` override a named image for one run.
- The command exits 1 when a page fails, a selector matches nothing, a region leaves the viewport, Glyphfield refuses the request, the still is not 3840 by 2160, the ground comes back flat, or a capture that must be read sits under the read floor. It prints the capture density, the scale on the stage and the smallest text it found in the region.
- Requirements: `agent-browser` on the PATH, Python 3 with Pillow (`requirements.txt`), and network access to Glyphfield and the surface.

## Presets

`presets.json` holds three objects. `defaults` applies to every image. `grounds` names each ground. `images` names each still. A new set of stills adds its images here, so a rerun after a product change rebuilds the whole set at the same framing.

A ground is what `design.capture` accepts for its shader:

| Field | Meaning |
| --- | --- |
| `why` | One sentence on what the ground is for; `--list` prints it. |
| `material` | A Glyphfield material id from `/api/materials`, such as `paper-grain-gradient`, `paper-mesh-gradient`, `paper-warp` or `paper-dithering-warp`. |
| `palette` | Three `#RRGGBB` colors. The first is the ground's base. |
| `settings` | Numeric shader settings only: `amplitude`, `brightness`, `centerX`, `centerY`, `density`, `detail`, `frequency`, `grain`, `rotationX`, `rotationY`, `rotationZ`, `speed` and `strength`. |

Grounds take the General Translation inks (gt-brand): ink `#070707`, raised ink `#101010`, titanium `#8a8f98`, paper `#ffffff` and `#f2f2f0`, the accent `#2f5ce0` on paper and its lift `#86a8ff` on ink. Glyphfield's `purple-grain` is capy's ground and its `brand-*` presets read the studio's active identity, so presets.json names its own palettes instead. The set on 2026-12-02 is `ink-grain` (the default), `ink-mesh`, `ink-warp`, `ink-dither` and `paper-grain`.

An image names its source, its ground and any field that differs from the defaults:

| Field | Default | Meaning |
| --- | --- | --- |
| `url` | none | A full URL or a route on the base. |
| `selector` or `clip` | the viewport | A CSS selector, or `[x, y, w, h]` in CSS px. |
| `theme` | `dark` | `dark` or `light`, set through `agent-browser set media`. |
| `viewport` | `[1440, 900]` | The CSS viewport, as in gt-graphics captures. |
| `padding` | `0.1` | The inset on every side as a share of the height, 0 to 0.3. The capture fits inside it at its own aspect, centered. |
| `radius` | `8` | The corner in stage px, sent to Glyphfield at 2.4 artboard px each. |
| `shadow` | `true` | Glyphfield's soft shadow. On a dark ground Glyphfield also draws a faint light edge. |
| `read` | `true` | Whether the reader must read the capture's text; see the read floor. |
| `hide`, `hideFixed`, `reducedMotion` | `["nextjs-portal"]`, `true`, `true` | What is removed before the shot. |
| `settle`, `eval` | `1500`, none | Milliseconds to wait after load, and JS to run first (open a menu, pick a tab). |

## Glyphfield frames the still

`graphics/capture/glyphfield.py` is the adapter, and `frame(shot, ground, ...)` is its one entry point. It opens glyphfield.com/studio (`GLYPHFIELD_URL` overrides it) on the Design Lab in its own agent-browser session, `uicap-glyph`, sends the capture as a base64 data URL to `design.capture` with the ground, `width: 3840`, the padding, the radius and the shadow, waits for the shader to draw, runs `design.export`, and reads the PNG back as chunked base64. A still takes 3 to 5 seconds in Glyphfield.

- The contract is Glyphfield's `src/lib/uiCapture.ts` and its captures page (www.glyphfield.com/docs/studio/design-lab/captures). `design.capture` refuses unknown fields, a height, an unknown material and malformed colors, so presets.json carries only what it accepts, and `pnpm test:capture` checks every ground against that list.
- The docs name `studio.selectTool('material')`; the deployed studio on 2026-12-02 had no `selectTool`, so the adapter clicks the Design Lab button when it is missing and waits until the active tool is `material`.
- The studio refuses a capture while another artboard operation runs ("Wait for the current artboard operation to finish"); the adapter retries for up to 15 seconds.
- `capture.py` checks the still Glyphfield returns: 3840 by 2160, and a ground band above the capture that varies, since a shader that failed to draw leaves one flat color.

## Capturing

The capture follows gt-graphics (Capture): agent-browser at a 1440 by 900 viewport and a device pixel ratio of 3 to 5.

1. The command opens the page at 3x, measures the region, works out where Glyphfield will set it (the same box as Glyphfield's `uiCaptureBox`), and computes the density that lands one capture pixel on one output pixel. When that is more than 3 it reopens at that density, up to 5, and notes any capture still enlarged past its pixels.
2. A selector is scrolled to the centre of the viewport when it fits, or to the top when it is taller. A region that leaves the viewport fails; raise the viewport height or use a clip.
3. Every fixed or sticky element outside the region (the site nav, cookie banners, toasts) is set to opacity 0, and so is each selector in `hide`. Opacity is used because a child with its own `visibility` would escape a hidden parent.
4. The page runs with `prefers-reduced-motion`, so an animated demo shows its designed still (gt-motion) and is never caught mid-type. Set `reducedMotion: false` only for a state that exists solely in motion, and then set `settle` to land on it.
5. The pointer is parked at the viewport's bottom-right corner, away from hover states.

## The read floor

A capture whose text the reader must read sits at 1.2x or more on the 1600 by 900 stage, the gt-graphics rule for crops. The command fails such an image below the floor and says how. A whole section or page shown as a picture sets `"read": false`. The fix for a failure is a narrower region or less padding: on the blog column a 1600px stage shows at about 0.44x, so a full 1102px landing section at 1.06x carries its 14px text at about 6.5 CSS px, while a 528px card at 1.9x carries it at about 12.

## Building on it

Every General Translation image made from a product surface comes through this command, so the set shares one family of grounds.

- **Changelog and launch images.** Add one image per entry under a shared prefix (`changelog-2026-12-<slug>`), on one ground per release, and keep each region to the feature that shipped.
- **X images.** The 16:9 still is the in-feed size. Use the ink grounds for dark and `paper-grain` for light; the header banner is a different crop and stays with gt-graphics still artwork.
- **Blog stills.** A capture alone on a ground is a still; a visual with labels and leaders stays in gt-graphics' `gen-visuals.js`. Exports go through `export-blog.py` and the hand-off in gt-graphics.
- **Light and dark pairs.** Give the pair the same region and padding and a ground of each tone (`ink-grain` with `paper-grain`), so a theme switch moves nothing.

## Traps

- Paper Dithering's default material draws a sphere in the middle of the artboard, where the capture covers it; `paper-dithering-warp` fills the field.
- Paper Dithering keeps a grey base (204, 204, 204) whatever palette it gets, so there is no paper dither ground; light stills use `paper-grain`.
- A grain gradient on paper reads grey at its default brightness; `brightness: 1.1` brings the base to white without washing out the accent, and 1.25 washes it out.
- `agent-browser eval` returns sub-pixel rectangles (y = -0.16 after a scroll); the region check allows 1px.
- `graphics/build/out/` is ignored, so finished stills that ship are copied to their destination (`public/static/blogs`, `public/media`) by the step that ships them.

## Review checklist

- [ ] The still came from `pnpm graphics:capture` with a named image in `presets.json`, and a rerun reproduces it.
- [ ] The ground is a named ground in the General Translation inks, never capy's purple, a `brand-*` preset or a hand-made gradient.
- [ ] The capture is a real surface from a current build, with no nav, cookie banner, toast or dev overlay in it.
- [ ] Text the reader must read sits at 1.2x or more, and `"read": false` marks only surfaces shown whole.
- [ ] The run printed no enlargement note, or the region was narrowed until it did not.
- [ ] Light and dark versions share region, padding and framing.
- [ ] The contact sheet was read at thumbnail size and each still with small type at 1:1.
- [ ] `pnpm test:capture` passes after any change to the command, the adapter or the presets.

Related skills: in this set, gt-graphics (captures, grounds, sizing and the hand-off to a post), gt-dither (General Translation material and Glyphfield as its source), gt-brand (the inks), gt-motion (reduced motion as a designed still), gt-local-dev (which server is on which port), gt-explorations (new stills stay local until Kevin reviews them). Glyphfield's own `glyphfield-export` skill holds the studio side of `design.capture`. Wiki skills: agent-browser.

## Sources

`references/sources.md` gives the provenance of every line, with dates.
