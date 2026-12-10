# Sources

Provenance for `gt-reporting`. The first list is the skill's sources as written on 2026-10-05. The second cites each line added on 2026-10-10 (Prototemplate system v2, lane L3) with its inventory row (the system v2 working folder outside the repository, `inventory/<sweep>.json`, item index) and its date.

## Sources as of 2026-10-05

- Prototemplate: `skills/gt-aesthetic/SKILL.md` section 5; `skills/gt-local-dev/SKILL.md` section 1; `skills/gt-orchestration/SKILL.md` section 8 and `references/handoffs.md`; `skills/gt-ship/SKILL.md` sections 3, 4, 5 and 8, with `references/pr-body.md`, `references/review-loop.md` and `scripts/pr-bots.mjs`; `skills/gt-voice/SKILL.md`; `skills/gt-website/SKILL.md` sections 5 and 8; `skills/prototemplate/SKILL.md` section 10; `docs/handbook/quality-bar.md` and `docs/handbook/decisions.md`.
- gt-cloud: `scripts/deploy-landing.sh`. generaltranslation/content: `.github/CODEOWNERS` and the rulesets on main. Open PR data for generaltranslation/gt-cloud, gt and content, read on 2026-10-05 to test `scripts/pr-slate.mjs`.
- Claude memory notes (gt-cloud project): landing-deploy-failures, pr-screenshots-and-gallery, explorations-stay-local, plain-technical-english, sentence-order-rules, writing-for-strangers, cli-callback-page, docs-redesign-post-part2, redesign-screenshot-harness.
- Kevin's wiki: `skills/productivity/handoff/SKILL.md`, `skills/productivity/human-review/SKILL.md`, `skills/productivity/gws/SKILL.md` and `skills/personal/slack-voice/SKILL.md`.
- Kevin's directives from 2026-07-30 to 2026-10-05 (the mining synthesis, sections D1 to D10 and P3): numbered image notes (07-30); the swap read wrong (08-04); cutting process lines from a recap (08-08); a form filled in (08-10); where is this visible (08-11); stop and give me everything (08-12); the recap weighted to the CEO's asks (08-16); the matcher in one sentence (08-17); the 4673, 4522, 506 order (09-04); the Google Doc tab (09-10); open questions from earlier conversations (09-14); is everything on main (09-15, 09-24); a rule blocking an approval (09-21); PNGs in Downloads (09-21); inline decisions (09-25); the shorter summary and numbered risks (09-28); the PR slate and its Slack version (10-01, 10-02, 10-05); close only what is on main and the 5091 explanation (10-02); a merge into the PR branch (10-03); MP3s to confirm (10-03); the percentage report and the listening and review pages (10-05).

## Added on 2026-10-10

| Line | Where | Source |
| --- | --- | --- |
| A review page is published from a builder and data kept in a tracked folder; six scratch builders were lost | SKILL.md section 1, "Where a review page lives" | the artifacts sweep of 2026-10-10 (inventory artifacts item 19, which lists the lost builders), with items 7, 8 and 9 (the film script review page and the listening page from the Videos session, 2026-10-05 and 2026-10-06; the "show me everything" ledger page, 2026-10-01) |
| The film script page and the listening page belong to the Videos session's film kit | SKILL.md section 1 | inventory artifacts items 7 and 8; the Videos session's reply of 2026-10-10 accepting the film kit (plan message M1) |
| The hub links only design-system Artifacts, from the owning skill, and never a confidential page | SKILL.md section 1 | inventory artifacts item 19 (every General Translation Artifact is organization-only; the site renders skills publicly); plan row N-23 |
| `metadata.owner: P` | frontmatter | system v2 plan section 2.2 (2026-10-10) |
| `scripts/pr-slate.mjs` header: `Requires:` and `Last real run:` | the script | inventory skills item 20 (seven runs, all 2026-10-06); plan section 2.2 bundled-script table |

## Added on 2026-12-08

From the weekly harvest of Kevin's rules, which he approved on 2026-12-08.

- Section 1, the picture label (builder or agent, with or without the fixes he has seen, a baseline from before a fix): Kevin, 2026-11-18, after a frame from an older head was sent as progress; the translation pipeline's memory note `agent-does-it-not-builders`.
- Section 4, the goals and the timeline first: Kevin asked for them three times between 2026-11-19 and 2026-11-23 in the translation pipeline's sessions; recorded by the 2026-11-23 harvest with no memory note.
- Section 4, the two products and the agent's own run first: Kevin, 2026-11-12 ("theres two things: our agent and buildigin/research agent, and then the final package we deploy"), and 2026-11-18 (the work "has to be for building an agent that will just properly do this irl"); the memory notes `two-products` and `agent-does-it-not-builders`.
- Section 6, search before listing a question, and the newer words win: Kevin, 2026-10-31; Claude memory (gt-cloud project) `decisions-already-made`.

## Narrative moved out of SKILL.md on 2026-12-10

The 2026-12-09 prompt audit cut each dated story in SKILL.md to its rule, one clause of reason and the date. The quotes and worked examples behind those lines are kept here, by section. `references/examples.md` holds the longer worked reports.

### Section 1, Show the result

- Where is this visible: Kevin, 2026-08-11: "where is this visiible. start building".

### Section 2, Ship state

- Naming the merge target: Kevin, 2026-10-03: "when u say "merge" u mean into ur pr right".
- A merge that is not live: Kevin, 2026-10-02: "5049 was merged but i cant see it live. whyy?".
- The progress report: on 2026-10-05 "give me a progress/percentage report" got a table with one row per workstream (what it counted, its percentage) and one overall estimate.

### Section 3, The ask ledger

- A re-sent list: Kevin, 2026-10-03: "all the addon requests i addded, recompiled".

### Section 4, The turn close

- Item 1: on 2026-10-02 "make 5091 a lot easier to understannd. wha twas the problem?" got a first line on #5091 itself, then the problem and the fix in two sentences each, before the list of changes.
- Item 6: Kevin answered numbered risks by number on 2026-09-28: "yeah lets do 1., fix 2, anything else?".
- Workflow internals: Kevin cut "got 4213 merged mid-push, spun up follow-up pr 4240" from a recap as unimportant (2026-08-08).
- The shorter summary: Kevin, 2026-09-28: "give me a shorter summary oof your accomplishments and what you need from me".

### Section 5, The PR slate

- Close candidates: Kevin, 2026-10-02: "only delete prs that are already in the codebase".
- Ordering: the chain "4673, then 4522, then 506" (2026-09-04) put the UI PR first, the docs PR before the post, and the content PR last.
- Each repeat simpler: on 2026-10-01 the first answer ran to nine items under two headings. Kevin asked again ("what the heck? why so many prs? give me my list againnn") and got six lines with one action each, then asked for the Slack version (both in `references/examples.md`).

### Section 6, Decision lists

- Inline answers: Kevin, 2026-09-25: "FSP 03 - yes. fsp-04 - no, theyre good".
- Open questions from earlier conversations: Kevin, 2026-09-14: "look through all prev conversations and tell me the open questions you had".
- Questions already answered: Kevin, 2026-10-31: "what are the questions? i told you what we liked already".

### Section 7, Reading Kevin's feedback

- An unfinished part stays hidden: on 2026-08-16 the unfinished sections of the enterprise page were commented out for the merge.
- A misread swap: "swap the boxes" meant switching the words and the diagram box, and the first reading cost a round (2026-08-04).

### Section 8, Explanations, recaps and handover

- Explanations: Kevin, 2026-08-17: "so how does our matcher work in one sentence".
- The recap: Kevin, 2026-08-16: "explain it in 2 sentences then give full list of things i did today one sentence each in my style".
- Stop and start again: Kevin, 2026-08-07: "can we just stop and give me the list of tasks and start again".

### Section 9, Files in Downloads

- Names: the 2026-09-21 delivery was `designing-docs-wireframe-dark.png` and `designing-docs-wireframe-light.png` at 3840 by 2160.
- Audio: Kevin, 2026-10-03: "send me the mp3s and ill confirm".

### Section 10, Rules, forms and shared documents

- The repository rule: on 2026-09-21 a content PR stayed at "review required" because CODEOWNERS named a team handle that did not exist, so a teammate's approval never counted.
- The form: Kevin, 2026-08-10: "no i just want you to fill this out".
