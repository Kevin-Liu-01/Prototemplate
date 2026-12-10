# Sources

Provenance for `gt-explorations`. The first list is the skill's sources as written on 2026-10-05. The second cites each line added or moved on 2026-10-10 (Prototemplate system v2, lane L3) with its transcript, memory note or inventory row (the system v2 working folder outside the repository, `inventory/<sweep>.json`, item index) and its date.

## Sources as of 2026-10-05

- Prototemplate: `src/lib/directions.ts`, `archive.ts`, `marks.ts` and `studio-field.ts`; `src/components/shared/FieldEffectsMenu.tsx` and `HeroFieldSwitcher.tsx`; `src/app/craft/BayerDemo.tsx`; `src/app/GalleryViewer.tsx`; `src/app/directions/sections.ts` and `DirectionViewer.tsx`; `src/app/compare/`; `src/app/present/` (`directions.ts`, `viewer/reviewStore.ts`, `viewer/Scoreboard.tsx`); `src/app/craft/CraftArticle.tsx`; `ARCHITECTURE.md` ("The direction registry", "The SSOT rule", "The gallery pipeline"); `docs/research/STORYBOARD.md`, `inspo.md`, `teardown-measured.md`, `teardown-oxc.md`, `teardown-viteplus.md`, `feature-inventory.md`, `MODULES_PLAN.md`, `ITERATION_SPEC.md` and `DESIGN_STANDARD.md`; `docs/reference-shots/` and `docs/composites/` (both removed 2026-12-10); `scripts/check/gallery-shoot.mjs` and `scripts/check/capture-pages.mjs`; `skills/prototemplate/references/adding.md`; `skills/gt-aesthetic/SKILL.md`; `skills/gt-orchestration/SKILL.md` section 4; `skills/gt-local-dev/SKILL.md` section 1; `skills/gt-ship/SKILL.md` sections 1 and 8; `skills/gt-films/SKILL.md`. Commits fee151f, 1d3bd12, db06905, 156ca85, e80aea8, b6a7eba and 2d6f32b (the deco rounds, 2026-09-14), 127960d (2026-08-25) and c064945 (2026-09-08). All read 2026-10-05 on `speed-marks` at 2a8453c.
- gt-cloud: commit `1db410568` (the variants flatten, 2026-08-12) and `VARIANTS-PLAN.md` in its parent; `tools/module-review` on the branch `redesign/diagram-standard` (commit ab9beeb2e).
- Kevin's wiki: `wiki/design/README.md`, `ui-library-ranking.md`, `component-library-sources.md` and `x-bookmarks-design-ui.md`; `wiki/tools/fieldtheory.md`; `skills/engineering/design-engineering-polish/references/signature-first-exploration.md`.
- Claude memory notes: deco-exploration-round, explorations-stay-local, variants-program-state, redesign-fork-architecture, redesign-presenter-app, redesign-v0-verdict.
- Kevin's dated directives: 2026-07-28 (twenty samples, his sources, one place to switch); 2026-07-29 (the keepers, picks by number, versions 0 and 11, text first, module-by-module review, the teardown); 2026-07-30 (the bar and the critic); 2026-07-31 (the renumber, the shader credit); 2026-08-04 (exemplar first, the sibling variants); 2026-08-05 (the shader survey, the Bayer pick, the hover menu); 2026-08-11 and 08-12 (restart, keep the screenshotted parts, the variants program and its copy floor, remove the variation system); 2026-08-13 (the palette switcher); 2026-09-01 (the docs references); 2026-09-04 (nine identical frames); 2026-09-07 (whole-page screenshots); 2026-09-12 and 10-01 (product research); 2026-09-14 and 09-15 (the deco rounds and landing them); 2026-09-18 (a post's media); 2026-09-30 (a redesign is visibly new); 2026-10-03 (an archived film element); 2026-10-05 (audio takes in an HTML page).

## Added on 2026-10-10

| Line | Where | Source |
| --- | --- | --- |
| The round charter: its six parts, the deco example, keep it outside the scratchpad | SKILL.md section 1, `references/charter.md` | the deco round charter written by subagent `agent-a530d12e31601a6eb` of workflow `wf_eae68d82-3ff` in transcript 6fd2c510 (2026-09-14, 18:05 to 18:07 UTC: one Write and seven Edits), rebuilt with `gt-orchestration/scripts/replay-edits.py` on 2026-10-10; the generic form follows inventory landing item "Exploration round charter" and plan row N-4 |
| The charter drove deco rounds two to four, and seven directions landed at b6a7eba | `references/charter.md` | inventory landing item "Exploration round charter"; commit b6a7eba (2026-09-15) |
| Section 3 detail moved to `references/registry.md`, section 4 detail to `references/comparing.md`, unchanged | references | the 2026-10-05 text of SKILL.md sections 3 and 4 |
| `metadata.owner: P` | frontmatter | system v2 plan section 2.2 (2026-10-10) |
| `scripts/distinct-set.mjs` header: `Requires:` and `Last real run:` | the script | inventory skills item 8 (seven runs, all 2026-10-06); plan section 2.2 bundled-script table |

## Added on 2026-10-28

| Line | Where | Source |
| --- | --- | --- |
| The last round's decision and feedback quoted at the start of the next round, each option naming the note it answers | SKILL.md section 1 ("The charter") and the review checklist, `references/charter.md` part G.1 | Kevin's request of 2026-10-28 to write these rules into the skills; the notes behind them are private and stay out of the repository |
| The feedback on a round as one numbered document, each note marked essential or preference with its reason | `references/charter.md` part G.2 | the same request; the ask ledger in `gt-reporting` section 3 |
| Each direction names a tension (a pair of values from `gt-brand` section 2) and a one-word focus | SKILL.md section 1 ("The charter"), `references/charter.md` part G.3 | the same request; the values and registers in `gt-brand` section 2 |

## Changed on 2026-12-10

The 2026-12-09 prompt audit cut each dated story in SKILL.md to its rule, one clause of reason and the date, moved the narrative to `references/rounds.md` ("Details behind SKILL.md") and Kevin's words to the list below, and cut the review checklist to the two items a command checks. The checklist's line on the last round's feedback (every note answered or listed as open) moved into SKILL.md section 1 ("The charter"), beside the 2026-10-28 rule above.

## Kevin's words behind each rule

Quoted as he wrote them, by the SKILL.md section whose rule they set.

- Section 1, Kevin's sources: "read the x posts and ingest artifacts using fieldtheory and see the pictures to see what i want" (2026-07-28); "look through tweet and watch its media to learn abotu the feature it adds" (2026-09-18).
- Section 1, the reference sites: "first we need to delve deep into what makes the vite plus and oxlint websites tick" (2026-07-29).
- Section 1, text first: "create pages of text and then text describing diagrams u would build" (2026-07-29).
- Section 2, rules for a set: "for those new 10 i see they followed our old onees vvery closely. they need to be COMPLETELY NEW" (2026-09-14); "you are still responsible for self starting other non-terminal-hero version !" (2026-08-04); "they all looks the same bro 9 / 10 are the same" (2026-09-04).
- Section 4, one place to switch: "give me one place to switch between all of these" (2026-07-28).
- Section 5, picking and forking: version 1 had "the best layout direction" (2026-07-29); "make these into next apps and begin iterating off of these" (2026-07-29); "i like 01 bayer dither the most, give a bunch ofoptions based off of this ins tead" (2026-08-05).
- Section 6, after a rejection: "these diagrams are so bad. i literally want you to restart these lol" (2026-08-11); "my screenshotted ones are the most important to keep" (2026-08-12).
- Section 7, remove the losers: "get rid of the variation system, the first ones of each are teh ones we'll go with more likely" (2026-08-12, on the gt-cloud variants).
- Section 7, archive before overwriting: "bring back the isometric view that transitions into more in the designing docs film, no need to replace anything" (2026-10-03).
- Section 7, landing: "wait what theyre on main? they shouldnt be pushed i should be revieiwing them loclaly" (2026-09-14); "commit and push oriignn main, we can put this on live prototemplate now" (2026-09-15).
