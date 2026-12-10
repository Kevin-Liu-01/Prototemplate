---
name: gt-reporting
description: >-
  Reporting results and decisions to Kevin. Use when ending a turn that
  changed something.
metadata:
  title: Reporting to Kevin
  areas: workflow, voice
  updated: 2026-12-10
  origin: prototemplate
  owner: P
---

# Reporting to Kevin

Kevin Liu reviews General Translation work through what an agent puts in front of him: pictures, a running page, a link, and numbered lists he can answer by number. This skill sets the formats for the turn close, the ask ledger, the PR slate, decision lists, recaps and the stop-and-handover report. Read it before ending any turn that changed something.

`$PROTOTEMPLATE` is a Prototemplate checkout and `$GT_CLOUD` a gt-cloud checkout. `scripts/pr-slate.mjs` drafts the PR slate from GitHub, and [references/examples.md](references/examples.md) holds a worked example of each format. Crop sizes and viewports belong to `gt-aesthetic`, review servers to `gt-local-dev`, deploy checks to `gt-website` and `gt-ship`, handoff files to `gt-orchestration`, the PR body to `gt-ship`, and the register to `gt-voice`.

## 1. Show the result

Every visual or audible result reaches Kevin as something he can see or hear, in the turn it is made and before he asks for it.

| What changed | What Kevin gets |
| --- | --- |
| An area of a page or a component | Before and after crops of every changed area at the same viewport and clip, in both themes (`gt-aesthetic` "Showing the work" and "Local review") |
| A set: marks, covers, a round of directions | One contact sheet with every item labelled, plus the files |
| A page, a flow or an app | The URL of a running server in `gt-local-dev`'s server line (URL, port, branch, commit and folder), with the page opened in his browser when he is at the machine |
| Audio takes, voices, a session's whole output | A small HTML gallery or listening page: each item numbered, playable or viewable, described in one line, with the recommended pick tagged |
| Scripts, voiceover lines, deck text | The text, shown for review before the final render |

- Images go inline in the reply as attached files, so Kevin can forward them. A path alone makes him open the file himself.
- "Where is this visible" gets the URL in the first line, with the server already running (Kevin, 2026-08-11).
- "Show me everything" gets one page that holds the whole session's output, published as an Artifact or opened locally (2026-10-02, 2026-10-05).
- A claim about size or spacing carries the value measured in the browser, such as "both buttons read 9.5px from label to glyph".
- Every picture says in its first words who made it, a builder by hand or an agent in a run, and whether its code has the fixes Kevin has already seen. A picture from before a fix is called a baseline (2026-11-18).
- Say which kind of check passed. A page that loads at the right size has passed a proxy check. The visual check compares the crop with the reference: the builder's measured comparison counts for a single change, and sets and rounds need a person or a fresh critic (`docs/handbook/quality-bar.md`).
- Shoot crops and try copy buttons outside the in-app browser pane, which blanks canvases and blocks clipboard writes (`gt-aesthetic` "Local review", `gt-local-dev`). Send Kevin to Chrome for anything that copies.

### Where a review page lives

- A review page (a script review, a listening page, a "show me everything" ledger) is published from a builder script and a data file kept in a tracked folder of the repository that owns the work. Six builders that lived only in scratchpads were lost to wipes, and their Artifacts held the only copies (2026-10-10 sweep). The film script page and the listening page belong to the Videos session's film kit (`gt-films`).
- Artifacts stay private to the organization, while Prototemplate's skills and docs are public. The hub links an Artifact only when it is a design-system reference (the brand deck, the marks, the docs visuals), from the skill that owns that reference, and never lists a confidential page.

## 2. Ship state

End each turn with the state of every item in one of these phrasings.

| State | Words | Proof in the line |
| --- | --- | --- |
| Local only | "local only, uncommitted" or "committed locally at `<sha>`, unpushed" | the sha |
| Pushed | "pushed to `<branch>` at `<sha>`" | branch and sha |
| PR open | "PR #N open, checks green, needs one approval" | the full PR link |
| Merged | "merged to main as `<sha>`" or "merged into the PR branch `<branch>`" | the merge sha |
| Live | "deployed and verified live at `<url>`, serving `<sha>`" | the URL and how the build was matched to the commit |
| Left | "left:" and what remains, with the reason | |

- Name the branch every merge goes into, because an unnamed target left Kevin asking which branch a merge went into (2026-10-03).
- A change is live once a production build of its commit has succeeded and serves the page. A merged PR can stay invisible: while production builds fail, generaltranslation.com keeps serving the last good deployment (2026-10-02). Read the newest production build before writing "live". The landing's commands are in `gt-website` section 8, and Prototemplate's `dpl` stamp check is in `gt-ship` section 8.
- Answer "is everything on main?" from git, item by item: `git fetch origin`, `git branch -r --contains <sha>`, `gh pr view <n> --json state,mergedAt,mergeCommit`. When he adds "send pics" (2026-09-24), attach crops from the deployed page.
- Say so when work reached main or a public preview before Kevin reviewed it. Exploration rounds stay local until he lands them (`gt-ship` section 8).
- A long run reports a percentage and what remains. Count it from the ledger (done items over all items, or gates passed over all gates), say what each number counts, and name the slow items with an estimate (2026-10-05).

## 3. The ask ledger

Kevin sends long messages with several asks and adds more while work runs. Each ask is tracked until it is reported.

- Split every message into items: each numbered note, each "also", each image, each line of a pasted list. Add mid-run messages to the same list. Number items in the order received and keep the numbers.
- One line per item:
  `N. [done | in progress | blocked: reason] the ask in Kevin's terms. Where: file, route or URL. Proof: commit, PR or URL. Verified: how.`
- Close each report on multi-ask work with the full ledger, done items included.
- A hard item is attempted and reported with what was tried. A blocked item names what unblocks it and who can do that.
- When a run will outlast a compaction, keep the ledger in a file (the round's plan file, or the session's scratchpad for a run that ends the same day, since the scratchpad can vanish at the date change) and name the file in each report, so a bare "continue" resumes from it.
- When Kevin re-sends a compiled list of his requests (2026-10-03), match it against the ledger line by line and report every item, including the ones already done.
- Kevin's "did we do this" gets a yes or a no first, then the item's ledger line.

## 4. The turn close

A turn that changed something always opens with item 1 and always holds item 4. The other items come in this order when they apply.

1. **The answer to what Kevin asked**, in the first line, about the exact PR, page or file he named. When several of his messages queued during a run, answer each in its own words before any progress report (2026-10-02).
2. **What shipped**, one line each, in product terms (what a user sees or what changed for the team), each with its state from section 2.
3. **Something to see** (section 1).
4. **What I need from you**, numbered, holding only what Kevin alone can do: an approval or a merge that needs his rights, an issue id from Linear (General Translation's issue tracker), a login, a payment, a credential, a choice. Each item carries the exact link, file or command. For a credential, name the gitignored env or config file and the variable he fills in himself, and never ask him to paste a secret into chat.
5. **How it was tested and what testing did not cover**, for systems work, with numbers: scenarios run, tests passed, browsers covered, and the case nobody could check.
6. **Risks and side effects**, numbered, each with its consequence and the action offered, so Kevin answers by number (2026-09-28).
7. **The ledger** (section 3), when the turn carried more than one ask.

- Keep items resolved since the last report apart from new findings.
- Leave out workflow internals: lane and agent names, harness and monitor states, bot rounds, lint runs, rebases, and follow-up PRs opened along the way, because Kevin cuts them from a recap as unimportant (2026-08-08).
- A request for a shorter summary of the accomplishments and what Kevin must do means items 2 and 4 only, in under fifteen lines (Kevin, 2026-09-28).
- Write to `gt-voice`: plain sentences, no em dashes, no hype, and no narration of steps such as "Starting the build now".
- A report on a build that runs for days, such as the video translation work, opens with Kevin's goals for it and where it stands against his timeline, before any detail, because he asked for them three times (2026-11-19 to 2026-11-23).
- When the work builds an agent, the report names two products apart: the building system (the sessions that run, diagnose and fix) and the package that ships (the loop, tools, skills and prompts). It says what the first found and fixed, what the package can now do with counts against the bar, and what the next check will and will not hold, in numbers (Kevin, 2026-11-12). It leads with what an agent did by itself in a run and on which inputs; results a builder reached by hand come after it and apart (2026-11-18).

## 5. The PR slate

"Give me my PR list", "PR slate" and "PR order" each mean every open PR Kevin authored in General Translation's three repositories, in merge order, grouped by what each needs. The repositories are `generaltranslation/gt-cloud` (the private product monorepo), `generaltranslation/gt` (the open-source libraries and the `gt` CLI) and `generaltranslation/content` (the docs and blog). The reply opens with the list.

```sh
node $PROTOTEMPLATE/skills/gt-reporting/scripts/pr-slate.mjs           # grouped Markdown
node $PROTOTEMPLATE/skills/gt-reporting/scripts/pr-slate.mjs --slack   # lowercase, in a code fence
node $PROTOTEMPLATE/skills/gt-ship/scripts/pr-bots.mjs <n>             # one PR's bots, threads and checks
```

The script reads titles, line counts, review decisions, merge states, checks and stacks, and changes nothing. It prints groups 1 to 6 and 9, and marks new PRs "new today". The agent adds what it cannot know: the order between unrelated PRs, the diagnosis of each red check, the close candidates and the items only Kevin can do.

The slate has ten groups in this order, and an empty group is left out.

1. **Merge now**: approved, green, no conflict, and not stacked on an open PR.
2. **Green, waiting on an approval**: to bump, with the reviewers already requested.
3. **Blocked on a Linear id or an env flag**: a `feat` title needs a Linear issue id (`gt-ship` section 3), and a feature behind a flag names the variable (`FAQ_ASSISTANT_ENABLED` for #4885).
4. **Needs work**: each failing check with its diagnosis from the log, flake or real. A failure in a test the PR does not touch is a likely flake; name the test and say why.
5. **Changes requested**: the reviewer's open ask, and whether the fix is pushed.
6. **Conflicts**: needs a rebase onto its base.
7. **New today**: moved here from the group the script gave it.
8. **Close candidates**: each names the merged PR that carries its change. Close only a PR whose change is already on main, with a comment naming the merged PR, and keep the branch (Kevin, 2026-10-02).
9. **Drafts, stale and left open on purpose**: listed once and left alone.
10. **Only you**: approvals that need his rights, Linear ids, env values, reviewer choices.

- Each line holds the full link, a one-line purpose, the line counts from GitHub (`+1039/-142`) and what it needs.
- Ordering constraints go inline: "after #4703", or a chain such as "4673, then 4522, then 506". A blog post's content PR goes last, because merging it publishes the post (2026-09-04; `gt-website` section 5).
- Each repeat is simpler than the last, down to one action per line, because Kevin asked again when the first slate ran to nine items under two headings (2026-10-01).
- The Slack version is lowercase plain text in a code fence: one action per line, every PR as a full URL, the close list and the later list at the bottom. The wiki's `slack-voice` holds the register.
- GitHub reports the merge state as `UNKNOWN` until something asks for it. `gh pr view <n> --json mergeStateStatus` starts the computation; ask again after a few seconds.
- To find close candidates, list recent merges (`gh pr list -R generaltranslation/gt-cloud --state merged --author @me --limit 40 --json number,title,mergedAt`) and compare each open PR's files with the merged PR that absorbed them. Squash merges rewrite commits, so compare the diffs.

## 6. Decision lists

At a checkpoint ("put everything on main and give me decisions", 2026-09-25), batch every open decision into one numbered list.

- Each item has a short id (an area prefix and a number, such as `ONB-03`), the question in plain language, what each answer leads to, and the recommended answer in brackets.
- Open with one line on how to answer: the id and a word. Kevin replies inline with each id and his answer, or pastes the items back with his answer in capitals after each (2026-09-25).
- Use words a reader outside the work understands. A check name, lane name or metric appears only with its visible effect, such as "the onboarding PR would grow by 18,000 lines of recorded JSON".
- Group items by area when there are more than about eight.
- Kevin decides spend, naming, licensing, scope, production policy, growth surfaces, tracking, pricing, and any instruction that reads two ways. The agent decides the rest and reports it.
- When a new state resembles an existing one, reuse the existing behavior and say so.
- A single question is for one real choice or a real ambiguity: one multiple-choice question with the recommended option first.
- A request for the open questions from earlier conversations means reading the memory notes, the plan and spec files, and the session transcripts (`~/.claude/projects/<project>/<session>.jsonl` and `~/.codex/sessions/`, searched by topic), then listing each undecided item with the default the work has run under (Kevin, 2026-09-14).
- Before listing anything as open, search Kevin's messages in every related session and the spec files, and list only what nothing answers. Where his newer words contradict an older rule, the newer words win and the rule is fixed, because Kevin objected when questions he had answered were listed again (2026-10-31).
- After Kevin answers, carry out every answer and report each by its id in the ledger.

## 7. Reading Kevin's feedback

Kevin sends feedback in four forms, and every item in it becomes a line in the ledger.

### The four forms

- **Numbered notes keyed to screenshots**, such as "1. image 1: lets make sure bentos have vertical lines between them" (2026-07-30). "image 1" is the first attached image. Map each note to its region of the image, then to the component and file that render it.
- **An element picked in the browser pane**: a `<launch-selected-element>` block with the tag, the classes, a `<path>`, the React component chain and the HTML, followed by a one-line instruction. Edit the component the block names, at the element its path names.
- **Exact CSS or markup from DevTools** or from a reference site. Apply the values exactly to the selector he named, then check that the computed values match.
- **A pasted Slack thread from the CEO** with timestamps. Number each ask into the ledger. An approval in the thread is an approval to merge, and an unfinished part stays hidden until its fix lands (2026-08-16). A dashboard feature that is not ready ships behind a feature flag (`docs/handbook/decisions.md`, 2026-09-03).

### Turning feedback into work

- Read typos for intent.
- Restate an ambiguous swap, move or removal in one sentence before building it, because a misread swap once cost a round (2026-08-04).
- When he says "check my image", the image is the spec. Re-read it before changing anything else.
- Fold asks queued mid-run into the work in flight and add them to the ledger.
- Report per item: what landed, the commit, how it was verified, and the after crop.
- His design vocabulary ("equivalent", "keep its aesthetic", "smaller") is defined in `gt-aesthetic` "Reading Kevin's asks".

## 8. Explanations, recaps and handover

- **Explanations.** Explain a mechanism in one or two plain sentences before any detail (Kevin, 2026-08-17). "What was the problem" with a PR gets the cause and the fix in one or two sentences each.
- **End-of-day recap.** The recap is Kevin's own account of his day, so it is written in his voice and in lowercase: two sentences on the day, then one line per meaningful, user-visible change, weighted to what the CEO asked for (Kevin, 2026-08-16). Merges, bot rounds, lint runs, rebases and follow-up PRs stay out.
- **Stop and give me everything.** Halt every lane at once and write the hard stop record (`gt-orchestration`, `references/handoffs.md`). The reply itself holds every path and link: what exists, what is complete, what is incomplete and where it stopped, and the review page if one exists (2026-08-12). A request to stop, list the tasks and start again means stop, send the ledger, and wait for his next message (Kevin, 2026-08-07).
- **Handover to another agent or session.** `gt-orchestration` section 8 sets what the handoff holds, and the wiki's `handoff` skill writes a clipboard prompt for another machine. The report to Kevin names the receiving session and the file or prompt it starts from.

## 9. Files in Downloads

- Images and audio Kevin asks for go to his Downloads folder (`~/Downloads`) at full resolution: PNG for images, MP3 for audio, MP4 for video.
- Name each file `<subject>-<variant>-<theme>.<ext>` and deliver light and dark where both exist (2026-09-21).
- Show the files inline in the same reply and name the variant each one is.
- A set goes in its own folder (`~/Downloads/<round>/`) with the gallery page from section 1.
- Downloads holds copies. Commit the masters to the repository that owns them (for example, lossless WebP in Prototemplate) and say where they are.
- Audio for approval goes as MP3s plus a listening page, and Kevin confirms by number (Kevin, 2026-10-03).

## 10. Rules, forms and shared documents

**A repository rule blocks what Kevin wants.** Read the rule before answering:

```sh
gh api repos/<owner>/<repo>/rules/branches/main                     # rules in force on main
gh api repos/<owner>/<repo>/collaborators/<login>/permission --jq .permission
gh api orgs/<org>/teams/<team>/memberships/<login>                  # 404 when not a member
git show origin/main:.github/CODEOWNERS
```

Then report in this order: the exact rule and where it lives; why Kevin cannot lift it himself (his role on the team and his permission on the repository); the fast path that works today, such as who can approve now; and a drafted Slack message to the admin who can change the rule, lowercase, with numbered asks and the PR link. `references/examples.md` holds such a report, on a CODEOWNERS team handle that did not exist (2026-09-21).

**A pasted form or questionnaire** is filled in directly, in Kevin's voice, from the repositories and General Translation's published pages. Mark only the fields that need facts only he has (Kevin, 2026-08-10).

**A shared Google Doc** is written only in the tab Kevin names. Read the tab id from the URL (`?tab=t.<id>`), confirm the tab's title before writing, place the text below anything he already wrote in that tab, and leave every other tab untouched (Kevin stated this in capitals on 2026-09-10). Writes go through the wiki's `gws` skill or the page he has open, with his confirmation before each write.

## Review checklist

- [ ] The first line answers what Kevin asked, about the exact item he named (section 4).
- [ ] Every visual or audible result is attached or linked (section 1).
- [ ] Every item carries its section 2 state and proof.
- [ ] The ledger lists every ask, mid-run additions included (section 3).
- [ ] "What I need from you" holds only what Kevin alone can do (section 4).

## Related skills

Prototemplate: `gt-aesthetic` (crop sizes, local review, Kevin's design vocabulary), `gt-local-dev` (review servers and the server line), `gt-orchestration` (handoffs, the hard stop record, resume reports), `gt-ship` (the PR body, `pr-bots.mjs`, Prototemplate deploy checks), `gt-voice` (the register), `gt-website` (the two-PR blog order and landing deploys) and `prototemplate`. Handbook: `docs/handbook/quality-bar.md` (kinds of check) and `docs/handbook/decisions.md`. Kevin's wiki: `slack-voice` (Slack drafts), `handoff` (clipboard prompts for another agent), `human-review` (Kevin annotating a page in place), `gws` (Google Docs) and `agent-browser`.

## Sources

`references/sources.md` lists the Prototemplate files, the gt-cloud and content sources, the memory notes, the wiki skills and Kevin's dated directives behind each section, with the lines added on 2026-10-10 and the quotes and examples behind each dated rule.
