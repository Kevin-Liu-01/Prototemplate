# Sources

Provenance for `gt-orchestration`. The first list is the skill's sources as written on 2026-10-07. The second list cites each line added on 2026-10-10 (Prototemplate system v2, lane L3) with its memory note, transcript or inventory row and its date. Inventory rows are in the system v2 working folder kept outside the repository (`inventory/<sweep>.json`, item index).

## Sources as of 2026-10-07

- Prototemplate: `docs/archive/DESIGN_STANDARD.md` section 8; `skills/gt-ship/SKILL.md` sections 1, 2, 3 and 8; `skills/gt-aesthetic/SKILL.md` section 1 and "Rules of the loop"; `skills/gt-films/SKILL.md` (the judge and section 9); `skills/prototemplate/SKILL.md` section 10; all read 2026-10-05.
- gt-cloud Workflow scripts from Claude Code sessions, read 2026-10-05: `gt-color-template-sweep` (2026-08-06), `review-pr-4887-inter-only` (2026-09-19), `signin-field-design` and `signin-field-build` (2026-09-29), `managed-org-atomic` (2026-10-02), `verify-5091-alias` (2026-10-03), and the round files `CONTEXT.md` to `CONTEXT9.md` (2026-09-28 to 2026-09-30).
- Handoffs Kevin pasted to agents: the gt-cloud landing and dashboard stack (2026-08-11, written to the wiki `handoff` template), and three from personal projects whose method only is kept (2026-07-30, 2026-09-11, 2026-10-02). Two task chips: the gt-landing skill refresh (2026-09-15) and the flaky Temporal test (2026-10-02).
- Claude memory (gt-cloud project): workflow-lane-relay-trap.md, redesign-v0-verdict.md, turboslide-ship-two-lessons.md, turboslide-pipeline-cost-rules.md, scratch-worktree-disk.md, session-lanes-prototemplate.md, blog-graphics-pipeline-traps.md, signin-field-transition.md.
- Kevin's wiki (github.com/Kevin-Liu-01/Kevin-Wiki): skills/productivity/handoff, skills/productivity/loopy, skills/productivity/agent-iteration-loop, skills/engineering/improve. The harness's `workflow-authoring` skill (resume, dead agents, worktree isolation).
- The 2026-10-05 mining round's synthesis of Kevin's messages from 2026-07-20 to 2026-10-05: A1, A9, B1 to B7, C5 and H7.
- Kevin's directives: full specs from the strongest model (2026-07-21); all waves (2026-07-24); the hours-long prompt and research first (2026-07-28); handoff inputs (2026-07-29); the named bar (2026-07-30); the end state (2026-08-01); no new spawns (2026-08-06); all updates (2026-09-09); git preview costs (2026-09-15); fast and linear (2026-09-21); Do this task here (2026-10-02); the capped campaign, timeouts and codifying prompts (2026-10-05).

Quotes moved out of SKILL.md on 2026-10-10, with their dates:

- The orchestration prompt (2026-07-28): "your goal here is just to set up the prompt that will go for hours building this and spinning up subagents that evaluate".
- Research first (2026-07-28): "read through our entire wiki and x bookmarks to learn lessons about design".
- The end state (2026-08-01): "scope out and imagine the end state ... and then build that out fully".
- Timeouts (2026-10-05): "why do we have timeout failrues, fix this and continnue until its done" (kept in `references/campaigns.md`).
- Section 4's examples and numbers moved to `references/convergence.md` unchanged; section 8's list of parts is in `references/handoffs.md`.

## Added on 2026-10-10

| Line | Where | Source |
| --- | --- | --- |
| The reboot: what it empties, what survives, keep durable state outside the scratchpad | SKILL.md section 6, `references/harness-traps.md` | memory scratch-wiped-on-reboot (gt-cloud project, 2026-10-07); inventory memories item 2 |
| Resume with byte-identical `args`; new information only through one unfinished agent's prompt | SKILL.md section 6 step 3, `references/harness-traps.md` | memory scratch-wiped-on-reboot (2026-10-07); a research project's memory note of 2026-10-09 (inventory memories item 83) |
| No pattern kills; exact PIDs only | `references/harness-traps.md` | memory never-pkill-patterns (claude-of-tanks project, 2026-10-01 incident, written 2026-10-02); inventory memories item 4 |
| Background tasks stop at two hours; detach long chains; poll with a milestone loop; resumable runners | `references/harness-traps.md` | memory long-chains-run-detached (claude-of-tanks project, 2026-10-05, updated 2026-10-08); inventory memories item 4 |
| Lane Bash rules: no `rm`, edits apart from deletions, git network calls alone under an alarm, background and redirect long work | `references/harness-traps.md` | memory subagent-bash-never-blocks (claude-of-tanks project, 2026-10-08); inventory memories item 4 |
| The relay trap, cross-referenced | `references/harness-traps.md` | memory workflow-lane-relay-trap (gt-cloud project, 2026-10-01); inventory memories item 30 |
| The guard line and its text | SKILL.md section 6, `references/harness-traps.md`, `examples/research.js` | a workflow script in transcript b96145a9 (2026-10-09); inventory labs item 7 |
| The resume file (`RESUME.md`) | SKILL.md section 6, `references/handoffs.md` | memory resume-2026-10-09 (gt-cloud project, 2026-10-10) and a research project's memory note (2026-10-09); inventory memories items 83 and 85 |
| A project may lift its spend caps on Kevin's explicit order, keeps a runaway-loop stop, logs and reports every dollar | SKILL.md section 7, `references/campaigns.md`, `references/harness-traps.md` | Kevin's order of 2026-10-08 for one research project, recorded in a gt-cloud project memory note (inventory memories item 83, skills item 21); written as a generic rule per the owning session's reply of 2026-10-10 |
| `scripts/replay-edits.py` and its test | SKILL.md section 6 | `recover.py` of the July 2026 redesign harness (gt-cloud worktree `apps/redesign/docs/harness`, 2026-07-29); the 2026-09 lost-work audit (memory lost-work-audit-2026-09); system v2 plan item C1. First real run 2026-10-10: the exploration charter rebuilt from transcript 6fd2c510 |
| Write shape | `references/workflow-shapes.md`, `examples/write.js` | workflow scripts `seo-pages-research-spec` (transcript 3e8b26b4, 2026-10-09) and `docs-part2-rewrite-kevin-voice` (transcript 85703a0f, 2026-09-09) |
| Probe shape and the INTENDED list | `references/workflow-shapes.md`, `examples/probe.js` | workflow script `routing-adversarial-probe` (transcript 85703a0f, 2026-08-20); inventory docs item 1 |
| Investigate shape | `references/workflow-shapes.md` | workflow script `docs-perf-deep-dive` (transcript 85703a0f, 2026-09-14); inventory docs item 1 |
| Research shape, adversarial fact and license checks | `references/workflow-shapes.md`, `examples/research.js` | a research workflow script (transcript b96145a9, 2026-10-05); the `/world` scripts `gt-world-map-simplify-and-facts` and `gt-world-artifacts-research` (transcript bd16123d, 2026-10-02 and 2026-10-03); inventory labs item 21 |
| Package shape and the clean-checkout gate | `references/workflow-shapes.md` | the `/world` scripts `gt-world-map-package-prs`, `gt-world-map-fix-and-repackage` and `gt-world-map-chrome-pin` (transcript bd16123d, 2026-10-03 to 2026-10-05); inventory labs item 21 |
| Library PR gauntlet, customer-free | `references/workflow-shapes.md` | workflow script `gauntlet-gt-middleware-stack` (transcript 85703a0f, 2026-09-09); inventory docs item 15 |
| Critic loop example | `examples/critic-loop.js` | workflow script `founder-batch-final` (transcript 0472faa4, 2026-07-30) |
| `metadata.owner: P` | frontmatter | system v2 plan section 2.2 (2026-10-10) |

## Added on 2026-11-02

| Line | Where | Source |
| --- | --- | --- |
| The session lanes by date after the 2026-10-05 map: Glyphfield (2026-10-13), the component cleanup session for Prototemplate docs work (2026-10-21), the Website session (2026-10-21), films on `/motion` and still artwork on `/graphics`. The 2026-10-03 ruling stays quoted in `gt-ship` section 1 and `prototemplate` section 8 only | SKILL.md section 2 and the list of references, `references/session-lanes.md` | memory session-lanes-prototemplate (gt-cloud project; its rulings of 2026-10-13 and 2026-10-21, the note as of 2026-10-30) and memory website-main-thread (2026-10-21) |

## Added on 2026-12-08

From the weekly harvest of Kevin's rules, which he approved on 2026-12-08.

- Section 1, "The lead plans first", and `references/campaigns.md`, "An agent built to run alone": Kevin, 2026-11-20 ("i think this is much better in having the agent comprehensively plan and then decide how to use subagents, tools, etc"), 2026-11-18 (the run slot and the agent's own run as the proof) and 2026-11-12 (the two products); the translation pipeline's memory notes `agent-plans-first`, `agent-does-it-not-builders` and `two-products`.
- Section 3, "Kevin's standing answers": Kevin, 2026-10-31, when answers he had given were listed again as open; Claude memory (gt-cloud project) `decisions-already-made`.

## Narrative moved out of SKILL.md on 2026-12-10

The 2026-12-09 prompt audit cut each dated story in SKILL.md to its rule, one clause of reason and the date. The narrative and the quotes behind those lines are kept here, by section.

### Section 1, Fan out or stay linear

- Separable work: one agent per file group in the token sweep `gt-color-template-sweep` (2026-08-06), five lenses over the diff of #4887 (`review-pr-4887-inter-only`, 2026-09-19) and two build lanes against one spec (`signin-field-build`, 2026-09-29).
- A small linear task: Kevin, 2026-09-21: "why are you using a bunch of subagents? this should be fast and linear".
- One exemplar first: on 2026-08-04 seven landing sections fanned out on an unconfirmed reading of the Figma mocks, and Kevin kept one of them (memory redesign-v0-verdict).
- No new spawns: Kevin, 2026-08-06: "let them finish, but onc etheyre done, theyre done, commit and push, and no new spawns".
- The spec: Kevin, 2026-07-21, wants the strongest available model "for the planning and writing out full specs".

### Section 2, Lanes and ownership

- The relay trap: on 2026-09-30 a lane built nothing and verified an unrelated title instead (memory workflow-lane-relay-trap), and on 2026-10-02 the `managed-org-atomic` workflow for a task chip built nothing for the same reason.
- Ports: one round gave its lanes 4461 to 4465, the integrator 4468 and the verifier 4469.
- Lane reports: the 2026-08-06 color sweep (`gt-color-template-sweep`) told its lanes to leave any value they could not classify and report it.

### Section 3, The brief

- Task chips: on 2026-10-02 a chip came from one Temporal integration test failing intermittently on four branches in one day (the worked chip in `references/briefs.md`).

### Section 5, Long autonomous runs

- The orchestration prompt: Kevin asked for it for the first General Translation site redesign round (2026-07-28); his words are in the 2026-10-10 list above.
- The cheapest, most wanted phase first: on 2026-07-29 a run of about 45 agents put its blind judge first, because the previous run had died on usage credits before its judge ran.

### Section 6, Keep going and resume

- Every wave: Kevin, 2026-07-24: "keep going until all waves are done". Kevin, 2026-09-09: "can we just do all of our updates? why are you holding back".
- Dead agents: on 2026-07-29 three lanes died on one session limit, and one had already written a complete diagnosis.
- State on disk: the scratchpad and dev servers dying at the date change is recorded in memory blog-graphics-pipeline-traps, and the 2026-09-28 sign-in spec was kept in memory signin-field-transition.
- The guard line: on 2026-10-09 a "status report" message reached running agents, and the workflow ended early with reports in place of work.

### Section 7, Paid model campaigns and heartbeats

- The proposal: Kevin, 2026-10-05: "Run the 96-run comparison, capped at $25" (the full proposal is in `references/campaigns.md`).

### Section 8, Handoffs

- The receiver's first reply: the 2026-08-11 handoff told the receiver "Start with independent review findings and a recommendation." (`references/handoffs.md`).

### Section 9, Closing a round

- Codify what worked: Kevin, 2026-10-05: "create docs and skills for audio creation and generation, what prompts worked and how u structured it".
