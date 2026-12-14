# The PR body

Detail for section 4 of `gt-ship`: the body's shape, the screenshots, where
the images live and how to rewrite a body without losing the bot blocks.
Every command runs from a gt-cloud checkout or worktree (`$GT_CLOUD`).

## Shape

Kevin reviews from the PR page and from the running app, and reviewers read
the first three lines. On #5007 he asked to "make this pr page much much
easier to read and show the images" (2026-09-28), and on 2026-11-28 he asked
for titles and bodies that are "not verbose and super super digestible", in
standard simple technical English. The form follows the team's own PRs
(#6197, #6200 and #6210) and holds for every gt-cloud PR and for new PRs in
Kevin's own repositories.

The title is `type(scope): summary` (section 3 of the skill) in 72
characters or fewer. It states one idea: a title that needs "and" or a comma
names two PRs. The summary starts with a plain verb (add, move, fix, remove,
split, bill, check) and uses words a new teammate knows, with no internal
names, round numbers or review codes.

The body runs to about 40 lines and 2,500 characters, not counting the bots'
blocks, in this order. A section with nothing to say is left out.

1. **Stack line**, only above the bottom of a stack: `Stacked on #N. Merge
   that first.`
2. `## Summary`: two to four sentences on what the PR does and why. gt-cloud's
   `pr-desc` skill sets the same standard: outcome first, no line-by-line
   narration, file names only when a reviewer should look at them.
3. `## Changes`: at most six bullets, one change each.
4. `## Screenshots`, for a change a user can see: the before and after crops
   of each changed surface, one bold caption line per pair (below).
5. `## Review order`: only when the diff passes 1,000 lines, at most five
   files in reading order.
6. `## Testing`: the commands that ran and their counts, in two to four
   lines.
7. `## Notes`: at most four bullets: the base PR and the merge order, known
   gaps, the dependency behind a lockfile change, the parity record of an
   onboarding or auth change (section 7 of the skill), and the decisions
   that wait on Kevin, each marked "Kevin to confirm".
8. **The bot blocks**, untouched, at the end.

Write it to `gt-voice`: short sentences in plain technical English with one
claim each, no em or en dashes, no marketing words and no headings that end
in a period. Leave out review history, round sections, finding codes (P1,
Q20, M9), session or agent names, commit hashes, and the commits, branches
or PRs of another repository (`gt-code-review` rule C6). A long design
explanation moves into the package README or the code docs, or goes when
nothing needs it. `gt-voice` also holds the casing and footer rules for
Kevin's PR text.

Before posting, count the title's characters and the body's lines and
characters without the bots' blocks, then read the body as a reviewer who
has never seen the stack.

A stacked PR body in this shape, with the facts of #4815:

```markdown
Stacked on #5054. Merge that first.

## Summary
Docs pages paid for a marketing 404 page, 746 kb of fonts and a sidebar
that prefetched every visible row on load. This PR removes those three
costs and changes nothing else.

## Changes
- ...

## Testing
- ...
```

## Screenshots

- **From the first push.** The `## Screenshots` section goes in with the
  first push and is refreshed after every visible change: "add the screenshots of this to the pr the whole time"
  (Kevin, 2026-09-25).
- **Crops.** Full-page captures in a two-column table render as strips
  nobody can read. Crop to the changed elements: their bounding boxes plus
  24 px of padding, 420 to 900 CSS px wide and at most 620 tall. Use the
  same clip for production (or main) and the branch so the pair lines up.
- **Layout.** One bold caption line per pair, then
  `| Before (main) | After (this branch) |` for crops up to 640 px wide.
  Wider crops stack full width, the before above the after.
- **Coverage.** Both themes where the change has a theme. Phone widths
  (390, 360) next to 1440 when the change touches layout.
- **Captions** state what the reader should see, with numbers where they
  help ("464 by 44 controls, the same column as the steps"). Add a one-line
  note under a caption when something in the after shot is out of the PR's
  scope (a control that keeps its Lucide icon in an icon PR).
- **Many states at once** (a review of every sign-in state, a run of
  viewports) go on one contact sheet:
  `python3 $PROTOTEMPLATE/skills/gt-ship/scripts/contact-sheet.py <out.png> 3 480 "label=file.png" ...`.
- **Capture tool.** `playwright-core` driven from a script, at
  `deviceScaleFactor` 2 for anything with 1 px lines. The in-app browser
  pane pauses requestAnimationFrame, so shader and dither canvases come out
  blank there. The capture recipes are in `gt-graphics`
  (references/capture.md).

## Where the images live

The images go on the `pr-assets` branch of gt-cloud, an orphan branch with
no app code, under `screenshots/pr-<n>/`. Nothing is committed to the PR
branch. The body links each file as

```
https://github.com/generaltranslation/gt-cloud/blob/pr-assets/screenshots/pr-<n>/<file>.png?raw=true
```

The repository is private; these `?raw=true` blob links render in the PR body
for any signed-in member.

Older PRs used one `screenshots/pr-<n>` branch per PR. Vercel builds every
pushed branch, and an orphan branch has no `apps/landing`, so each push of
images posts an instant failed landing build ("Root Directory apps/landing
does not exist"). That failure is expected. One shared `pr-assets` branch
keeps it to one branch name.

Add files without touching the worktree's index or checkout.
`scripts/pr-assets.sh` runs these steps and prints the links:

```sh
sh $PROTOTEMPLATE/skills/gt-ship/scripts/pr-assets.sh --repo generaltranslation/gt-cloud --pr 5200 <scratch>/shots/*.png
sh $PROTOTEMPLATE/skills/gt-ship/scripts/pr-assets.sh --repo generaltranslation/gt-cloud --pr 5200 --sub round3 <files>
```

It requires `--repo`, refuses a Prototemplate repository (Vercel builds
every branch pushed there, so an orphan branch fails a build on each push)
and has `--dry-run`. By hand, a private index file holds the new tree:

```sh
N=5200                                   # the PR number
SHOTS=<scratch>/shots                    # the PNGs to upload
git fetch origin pr-assets
parent=$(git rev-parse origin/pr-assets)
export GIT_INDEX_FILE=<scratch>/pr-assets.index
rm -f "$GIT_INDEX_FILE"
git read-tree "$parent"
for f in "$SHOTS"/*.png; do
  blob=$(git hash-object -w "$f")
  git update-index --add --cacheinfo "100644,${blob},screenshots/pr-${N}/$(basename "$f")"
done
tree=$(git write-tree)
commit=$(git commit-tree "$tree" -p "$parent" -m "screenshots: pr-${N} <what changed>")
unset GIT_INDEX_FILE
git push origin "${commit}:refs/heads/pr-assets"
```

In zsh, brace the variable in the refspec: `$commit:refs/...` reads `:r` as
a modifier and pushes the wrong name. A later round of the same PR goes in a
subfolder (`screenshots/pr-<n>/round3/`) or under new file names, so the
images an older body revision links stay valid.

## Rewriting the body

Three bots write into the body itself, each inside its own markers:

- Devin: `<!-- devin-review-badge-begin -->` to `<!-- devin-review-badge-end -->`
- Cursor Bugbot: `<!-- CURSOR_SUMMARY -->` to `<!-- /CURSOR_SUMMARY -->`
- Greptile: `<!-- greptile_comment -->` to `<!-- /greptile_comment -->`
  (holds `Confidence Score: N/5` and `Last reviewed commit`)

Replace only the human part above the first of these bot markers. A body
can carry markers of its own above them (`<!-- screenshots-begin -->` and
`<!-- screenshots-end -->` around a screenshots section, on #5133), and
those belong to the human part:

```sh
gh pr view N --json body --jq .body > <scratch>/body-N.md
# edit the part above the first bot marker, keep the rest byte for byte
gh pr edit N --body-file <scratch>/body-N.md
```

Run the read, the edit and the post as one `&&` chain, into a file named for
this round (`body-N-r3.md`), and stop when the read comes back empty. On
2026-12-10 a TLS timeout skipped the edit, and the next line posted the last
round's body file with its stale bot block.

When the section has its own markers, `scripts/patch-body.py` replaces only
the text between them (or puts the marked block above `## Verification` or
the first bot block when the body has none) and writes the body back:

```sh
python3 $PROTOTEMPLATE/skills/gt-ship/scripts/patch-body.py --repo generaltranslation/gt-cloud --pr N --section <scratch>/shots.md --dry-run
```

Drop `--dry-run` to write it. `--name parity` targets
`<!-- parity-begin -->` and `<!-- parity-end -->` instead.

Never pass a body through `--body "<text>"` built in the shell, and never
write it from a heredoc on the same `&&` chain as a commit message: zsh feeds
heredocs in operator order and once put a script into a pushed commit
message (#4689).

Cursor Bugbot writes its summary by rewriting the whole body from the copy
it read before it started, so an edit that lands while it works is lost. A
read-back right after posting passes, and a minute later the bot's write
puts the old human part back: on #6298 an edit was reverted this way twice
on 2026-11-29.
After a push, post a body edit, wait for Bugbot's next summary edit, then
compare the live human part with the local file and post again if they
differ. If the Cursor block names an old commit, comment `bugbot run`.

## Sources

- gt-cloud: .agents/skills/pr-desc/SKILL.md.
- gt-cloud PRs #5021 (crops per surface on pr-assets), #5095 (crops per
  width and locale), #5007 (the rewrite Kevin asked for), #4815 (the
  stacked body above), #5133 (a screenshots section between its own
  markers), read 2026-10-05.
- Claude memory: pr-screenshots-and-gallery.md, pr-bot-review-loop.md,
  pr-stacks-2026-10.md, landing-deploy-failures.md, zsh-shell-traps.md.
- Kevin, 2026-09-25 (screenshots the whole time); Kevin, 2026-09-28 (the
  readable PR page); Kevin, 2026-11-28, the PR style for gt-cloud and his
  own repositories ("make sure our pr templates and titles are not verbose
  and super super digestible and use standard simple technical english"),
  written up that day as the coordinator's PR-STYLE-1128 and recorded in
  the translation pipeline's memory note `pr-style-1128`.
- The Bugbot race: the translation pipeline's memory note `bugbot-body-race`
  (#6298, 2026-11-29).
- The three scripts (added 2026-10-10): `references/sources.md`.
