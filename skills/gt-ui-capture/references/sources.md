# Sources

Where every line of `SKILL.md` comes from. Each line names its file, transcript or directive and its date.

## Written 2026-11-09

- Kevin, 2026-11-09, in the session that built this skill: "we should make this for captures based onn capy and add it to prototemplate on top of glyphfield and add it to glyphfield too", with capy's own explanation of its pipeline pasted: the ui-capture skill sets a surface from the fixture app at 16:9 on a Paper shader; capy-ui-screenshots keeps the renderer and per-image presets in `references/shaders.json`; capy-changelog builds on both; the shaders come from `@paper-design/shaders-react` in headless Chrome because Paper's export draws shader nodes black; most stills use GrainGradient in a purple grain, and some MeshGradient, Warp or Dithering in the capy-site palette.
- The same brief: Glyphfield owns the renderer and was briefed that day to add a 16:9 capture on any material, named presets and a Browser API action or HTTP route that returns the PNG; Prototemplate adds no second renderer; captures are made the way `graphics/shots/hi/` is made.
- Prototemplate, read: `skills/gt-graphics/SKILL.md` (capture densities 3 to 5, the 1440 by 900 viewport, crops at 1.2x or more when read, webp at quality 95); `skills/gt-dither/references/glyphfield.md`; `BRAND.md` and `skills/gt-brand/SKILL.md` (the four colors and the accent with its lift); `skills/gt-local-dev/SKILL.md` (the landing on 3001).
- Measured on 2026-11-09 against a gt-cloud landing dev server: the read-floor failure of a full section at 1.05x, the sub-pixel region offsets, the nav's child escaping `visibility: hidden`, the cookie banner with no stable selector, and the light hero caught mid-type without reduced motion.

## Rebuilt 2026-12-02 on design.capture

- Kevin, 2026-12-02: "Yes, rebuild it", answering the proposal to rebuild ui-capture on Glyphfield's `design.capture` and rebase it onto main. The first version (Prototemplate `ui-capture-v1`, e3c6c6b5) drove the studio's project source and composited in Pillow; it never reached main.
- Glyphfield main e43bef2 (Kevin, 2026-11-09), "frame UI captures at 16:9 on a shader ground": `src/lib/uiCapture.ts` (`UI_CAPTURE_PRESETS`, `UI_CAPTURE_LIMITS`, `UI_CAPTURE_DEFAULTS`, the accepted request fields and numeric settings, `uiCaptureBox`, the dark-ground edge, the palette mapped to colorA to colorC), `content/docs/studio/design-lab/captures.mdx` and `skills/glyphfield-export/SKILL.md` (the Browser API recipe, the data URL input, the chunked read-back and the checks on the export).
- glyphfield.com, checked 2026-12-02: `design.capture` and `design.capture.presets` answer once the Design Lab is open; the studio object has `activate` and no `selectTool`; `design.capture` refuses a call while another artboard operation runs.
- Measured in this session on 2026-12-02 against generaltranslation.com: the four named images framed by Glyphfield at 3840 by 2160 in 3 to 5 seconds each; Paper Dithering's sphere under the capture and its fixed grey base; the paper grain at brightness 1.1 and 1.25.
