# Sources

Where every rule, number and script in `gt-ship` comes from. This list moved
out of `SKILL.md` on 2026-10-10 to keep the skill under its size budget;
`SKILL.md` keeps a `## Sources` section that points here.

## Through 2026-10-06

- gt-cloud at origin/main e17fce499 (2026-10-05):
  .agents/skills/pr-desc/SKILL.md; .github/workflows/pr-policy.yml,
  ci.yml and check-planning-files.yml; scripts/check-plan-files.mjs and
  plan-file-detector.mjs; package.json (`lint`); .github/CODEOWNERS;
  APPROVAL_POLICY.md.
- gt-cloud on GitHub, read 2026-10-05: the rulesets "Protect Main",
  "Require Review (with bypass)", "CI: Require tests to pass" and "Disable
  Force Pushes"; repository settings (squash merges only with the PR title
  as subject, branches deleted on merge); the `pr-assets` branch; PRs
  #4703, #4707, #4815, #5021, #5029, #5054, #5063, #5095 and #5133 (bodies,
  commit authors, check runs); the `github/gh-stack` v0.2.0 help for `link`
  and `merge`.
- Prototemplate: docs/SHIP-LOOP.md (sections 1 to 4 and 7); ARCHITECTURE.md
  ("The mirror"); package.json (`build`, `lint:all`, `check:pages`);
  scripts/lint/lines.mjs and scripts/check/pagecheck/pagecheck.mjs (the 3005
  default); public/fonts/google/README.md; GitHub deployments of
  Kevin-Liu-01/Prototemplate, `vercel inspect` of the team deployment and
  www.prototemplate.com, read 2026-10-05.
- Kevin's wiki (`~/repos/Kevin-Wiki`, live copy `~/repos/Kevin-Wiki-v3`):
  skills/productivity/agent-iteration-loop/SKILL.md.
- Claude memory (gt-cloud project): pr-size-discipline.md,
  pr-bot-review-loop.md, pr-screenshots-and-gallery.md,
  gt-commit-identity.md, pr-stacks-2026-10.md, onboarding-parity-rule.md,
  explorations-stay-local.md, prototemplate-deploy-policy.md,
  ship-loop-hard-gates.md, scratch-worktree-disk.md,
  session-lanes-prototemplate.md, lost-work-audit-2026-09.md,
  signin-field-transition.md, prototemplate-plate-port.md,
  landing-deploy-failures.md, zsh-shell-traps.md.
- Kevin's directives: commit on approval (2026-08-02); grouping and the
  feature-flag rule (2026-09-03); the work identity (2026-08-26);
  explorations stay local (2026-09-14); one approval without the trailer (#4795, 2026-09-11);
  screenshots in the PR the whole time (2026-09-25); the readable PR page
  (#5007, 2026-09-28); the size of #5063 (2026-10-01 and 2026-10-02);
  onboarding parity (2026-10-02); one session per lane (2026-10-03);
  stacks and the native stack feature (2026-10-05).

## Added 2026-10-10 (system v2, lane L2)

- `scripts/patch-body.py` and `scripts/contact-sheet.py`: copies of
  `patch-body.py` and `sheet.py` from the onboarding PR tooling, which the
  New Onboarding and Dashboard session called stable on 2026-10-10.
  Evidence: system-v2 inventory `onboarding.json` row 10 ("PR body
  screenshot tooling": patch-body 7 runs 2026-09-25 to 09-29 in the blog
  Lottie figure session, sheet.py 36 runs there and 10 in the New
  Onboarding and Dashboard session, the last on 2026-10-10). Changed on
  copy: `--repo` is required with no default slug, the payload goes to a
  temporary file, `--body-file` and `--dry-run` work offline, and the label
  font is Pillow's built-in one unless `--font` names a file.
- `scripts/pr-assets.sh`: the private-index upload in
  `references/pr-body.md` as one script (the same row: the plumbing ran 56
  times), with `--repo` required and Prototemplate refused, as the plan's
  item C3 asks.
- Section 3, "Always simplify": Claude memory `always-simplify` (Kevin,
  2026-10-06, #5191); inventory `memories.json` row "always-simplify", the
  one-line cross-reference it asks for in this skill.
- Section 8 and `references/prototemplate.md`, "Which Vercel account":
  Claude memory `vercel-billing-scope-personal-team` (Kevin, 2026-09-14),
  the scope rule only; inventory `memories.json` row of the same name.
- `references/beyond-the-pr.md` section 6, "Line survival": Claude memory
  `lost-work-audit-2026-09` (2026-09-08); inventory `docs.json` row 14.
- `references/beyond-the-pr.md` section 14, "Cutting a release from a
  stack": Claude memory `signin-field-transition` (the release cut recipe,
  2026-09-30, and the release hygiene of 2026-10-01); inventory
  `memories.json` row "signin-field-transition".
- `references/prototemplate.md` and `references/stacks.md`: text moved from
  `SKILL.md` unchanged in substance, except that the personal Vercel
  project is described instead of named.
- `metadata.owner: P` and the `Last real run` lines of `pr-bots.mjs` and
  `pr-size.mjs`: the plan's skill and script tables (2026-10-10).

## Added 2026-11-02

- Section 2, "Identity": Claude memory `gt-commit-identity` (the noreply
  default and the private address never used, Kevin, 2026-10-30: "commits
  are commits. it is what it is, just dont do it in future"; the content
  submodule's own config, and its commit command with both `-c` flags).
  Kevin's wiki `wiki/meta/agent-operations-hub.md`, Foundational Rule 5
  (2026-10-30). The local configs of gt-cloud, the content repository and
  the submodule were read on 2026-11-02; the submodule sets no name and no
  address, and the global name is not "Kevin Liu".
- Section 1, "No stash": Claude memory `no-stash-in-worktrees`, which moved
  to Kevin's wiki `wiki/meta/mac-agent-operations.md` on 2026-10-30; the
  line links the wiki page and copies only the rule.
- Section 1, "Prototemplate ownership", the pointer to `gt-orchestration`
  `references/session-lanes.md`: that file holds the lane changes after
  2026-10-05 (Claude memory `session-lanes-prototemplate`, 2026-11-02).
- The paths paragraph, the sentence on Kevin's wiki: the form
  `gt-explorations` uses (2026-11-02).

## Added 2026-12-08

From the weekly harvest of Kevin's rules, approved by Kevin on 2026-12-08.

- Section 2, "Identity": Claude memory (gt-cloud project) `gt-commit-identity`,
  updated 2026-12-04 after reading gt-cloud's local config (the GitHub
  noreply address; older captions commits carry the work address, and
  both are allowed).
- Section 2, "No Claude attribution in gt-cloud": Kevin, 2026-11-27, asked
  whether to keep the Claude co-author line in gt-cloud: "no claude co
  authors". The translation pipeline's memory notes
  `gtcloud-no-claude-coauthor` and `gtcloud-no-claude-coauthors` (commits,
  PR bodies and review replies; the trailer stays in Prototemplate and the
  pipeline repositories; no force push; the squash message drops the
  lines). The rulesets fact was read on 2026-10-05, and #4795
  (2026-09-11) is where Kevin first stripped the trailer.
- Section 3, the title limits, and section 4, the body: Kevin, 2026-11-28
  ("make sure our pr templates and titles are not verbose and super super
  digestible and use standard simple technical english"), and the PR style
  written from it that day (`references/pr-body.md`).
- Section 4, "Bugbot rewrites the whole body", which replaces section 6's
  shorter line: the memory note `bugbot-body-race` (#6298, 2026-11-29).
- Section 5, "Review before every push": Kevin, 2026-11-27 ("are you
  running our code review skills on all our prs and stacks ... you better
  be"); the memory notes `production-grade-before-push` and
  `question-the-approach`.
- Section 5, "Greptile" after every push: Kevin, 2026-12-02 ("it helps to
  ping @greptile from me on the prs after you make pushes on the prs and
  keep going until there are no more"); the memory note
  `greptile-after-push`.
- Section 6, "Native stacks": the commands moved to `references/stacks.md`
  to keep the skill under its byte budget.
- `references/beyond-the-pr.md` section 2, deploy before testing: Kevin,
  2026-10-16, and the memory note `deploy-before-testing`.
