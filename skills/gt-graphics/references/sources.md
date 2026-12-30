# Sources

Where every line of `SKILL.md` and the files beside it comes from. Each line added after 2026-10-06 names its memory, transcript or inventory row and its date.

## Sources of the skill as written through 2026-10-06

- Prototemplate: `docs/GRAPHICS.md` (What a visual is, Sizing, The files, Procedure, Capturing, Backgrounds, Clips, Handing off to a post, Where it went wrong); served at `/docs/graphics`.
- Prototemplate: `graphics/README.md`; `graphics/build/gen-lib.js` (`SHOTS`, `BG`, `MIN_TEXT`, `PAD`, the primitives, `CSS`, `CENTER_SCRIPT`, `stage`); `graphics/build/gen-visuals.js` (`N`, `O`, `add`, `ASSIGN`, `BG_WASH`, the covers); `graphics/build/audit.js`; `graphics/build/render.sh`; `graphics/build/export-blog.py`; `graphics/build/composite-videos.sh`; `graphics/build/capture-sidebar.sh`; `graphics/build/sheet.py`; `graphics/serve/server.js`; `graphics/glyph/gfboot.sh`, `gfexport.sh`, `gfsurvey.sh`.
- Prototemplate: `src/lib/blog-image-sizes.ts`, `next.config.ts` (`images.deviceSizes`, `qualities`), `src/lib/graphics.ts`, `src/app/brand/page.tsx` (`GLOBES`), `src/app/brand/brand-sections.ts`, `src/lib/dither.ts` (`globe`), `public/media/README.md`, `content/blog/designing-docs-for-humans.mdx`.
- Prototemplate: `motion/stills/partnership-globe/render.mjs` (local, untracked, owned by the Videos session).
- Prototemplate, absorbed by this skill: `.agents/skills/blog-graphics-pipeline`, `docs-source-capture`, `glyphfield-headless-export`, `stop-motion-ui-capture` and `gt-docs-visual-tokens` (written 2026-09-18 in 3d87326; the pipeline revised the same day in 70380de and the tokens on 2026-09-21 in c18a362).
- gt-cloud (origin/main, 2026-10-05): `.agents/skills/glyphfield/SKILL.md` and `references/source-map.md`; `apps/landing/src/lib/studio-field.ts`; `apps/landing/src/components/blog/BlogPostCover.tsx` (webp covers at quality 95), `imageSizes.ts`; `scripts/deploy-landing.sh` (content main on every deploy).
- wiki: `skills/engineering/create-graphics/SKILL.md`.
- Session notes: blog-graphics-pipeline-traps (2026-09-18 to 2026-09-24), gt-motion-films (partnership globes, 2026-10-01 to 2026-10-02), docs-redesign-post-part2 (the screenshot cookies, 2026-09-09), fuma-blog-pipeline (the merge order, verified 2026-09-14), explorations-stay-local, session-lanes-prototemplate.
- Where this skill and `docs/GRAPHICS.md` differ, the skill follows the code and gt-cloud main: the set is thirty-three visuals and eight covers and cards (the doc says thirty-six), the GIF is 1400 wide (its Clips section says 1600), the ground is drawn pixelated (its trap table says smooth), the fit never scales up (its table says sparse compositions zoom to fill), webp covers are served at quality 95 (it says 90), and the gt-cloud pull request merges before the content one (it says content first). `graphics/README.md` writes `pnpm graphics:export -- --covers`, which fails under pnpm 11.
- Kevin, 2026-09-14 (review explorations on localhost first); Kevin, 2026-10-01 (the partnership globes); Kevin, 2026-10-02 (show the glyph globes without the logo); Kevin, 2026-10-03 (dedicated pages for graphics and motion); Kevin, 2026-10-05 (no readable text on artifact pictures).

## Lines added on 2026-10-10 (system v2, lane L4)

- "Store listings": Kevin's memory note `locadex-listing-images` (2026-10-09, written in the Videos session: the Marketplace specs verified that day, Kevin's credit and type rules). Inventory `memories.json` row "locadex-listing-images", plan row N-10. The harness, the add-on's markup and the open naming question stay out (plan section 3.3).
- "Maps": Kevin's memory note `world-language-map` (Kevin, 2026-10-02 and 2026-10-03, the language-first design of the world map). Inventory `memories.json` row "world-language-map", plan row N-12. The policy table, the decision list and the round log stay in the memory note.
- "Traps and fixes" moved to `references/traps.md` and the still artwork detail to `references/still-artwork.md`, unchanged, with summaries left in `SKILL.md`, to keep the body under the 24,000-byte budget (plan section 2.2).

## Added 2026-10-31

- "The hand-off to a post": Prototemplate's `content/blog/` held six posts on 2026-10-31 (`daniel-white`, `designing-docs-for-humans`, `fuma-nama`, `rewriting-our-docs`, `supporting-open-source-software`, `supporting-slash-companies`), so the line names no count. The same stale count was fixed on the SEO docs page in 077cf34e and in gt-website's `references/blog.md` in 20eb1e8b (2026-10-31).

## Added 2026-11-25

- `references/social-media.md` and its pointer in "The hand-off to a post": the Series A launch media in funding-graphics `social/` (`tools/render_compare.sh` for the 16:9 and 4:5 cuts, `posts.py` for the alt text), the LinkedIn banner notes of 2026-11-10 (sizes, the photo and phone safe zones), `public/media/README.md` (the X banner at 1500 by 500), `src/lib/seo/route.ts` and `src/lib/seo/card-url.ts` (the tags and the 1200 by 630 card), and gt-website `references/blog.md` (`ogImages`). The picture rules (shipped first, the logo only, Katagami Text, undithered faces, no decorative dots, the names that stay out) are Kevin's launch rules, relayed by the launch-social session on 2026-11-25. The platform limits stay in the wiki's `social-draft`, which took the lessons of Eliot's "The Mechanics of Attention" (2026-11-19) on the same day.

## Added 2026-11-26

- The 9:16 row for the X video feed and its line in `references/social-media.md`: Maran's notes on X's ranking after its change of 2026-11-25 (x.com/TheMaran/status/2125596121754173810), which name vertical 9:16 clips of 15 to 60 seconds with the hook in the first one or two seconds as the video feed's best format, and say square and 16:9 video still play in the main feed. Kevin sent the post on 2026-11-26 through the Graphics session. The platform side of the rule is in the wiki's `social-draft`.

## Added 2026-12-02

- "Grounds" and the related skills line point to gt-ui-capture, built from Kevin's directive of 2026-11-09 to make capy-style captures on Glyphfield grounds and rebuilt on Glyphfield's `design.capture` on 2026-12-02 (`skills/gt-ui-capture/references/sources.md`).

## Added 2026-12-08

- "What a visual is", the stand-in company line: Kevin's rule of 2026-11-26 that a placeholder company in a picture carries a descriptive name and never an invented brand, collected in the weekly harvest of his rules and approved on 2026-12-08.
- "Sizing for the blog column", the font line: `graphics/fonts/KatagamiText.woff2` read as version 1.700 and `public/fonts/katagami/KatagamiText.woff2` as 1.910 with fontTools on 2026-12-08, both with cap height 1490 and x-height 1062.

## Added 2026-12-29

- "Safe areas" and "The picture maker" in `references/social-media.md`: `src/lib/social-sizes.ts` and `src/app/socials/PictureMaker.tsx`, built on 2026-12-29. The banner numbers restate the LinkedIn notes of 2026-11-10 above.
