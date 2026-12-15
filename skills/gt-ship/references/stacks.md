# Stacks

Detail for section 6 of `gt-ship`, moved out of `SKILL.md` on 2026-10-10 and
2026-12-08 to keep the skill under its size budget.

## Native stacks

Link a chain with the `github/gh-stack` extension from any checkout whose
origin is gt-cloud:

```sh
gh stack link --base main <bottom> <next> <top>    # PR numbers, bottom first
gh stack link <stack-number> <pr>                  # adds a PR to the top of a stack
gh stack merge <stack-number | pr-number>          # merges every PR up to that one, all or nothing
```

Pass PR numbers for PRs that exist: a branch argument is pushed first and
gets a new PR if it has none. A native stack merges atomically, so it needs
no restack between merges. `gh stack merge` asks for confirmation only in an
interactive terminal; from an agent's shell it merges at once, so run it
only when Kevin says to merge (section 5 of the skill).

- **The base is fixed.** A stacked PR's base cannot change, and `link` only
  appends at the top. To insert a PR lower down, run
  `gh stack unstack <stack-number>`, set the bases with `gh pr edit --base`,
  then link the whole chain again; the stack gets a new number. The warning
  `unstack` prints about merged PRs left in the old stack is harmless.
- **Every upper PR reads BLOCKED.** Each PR in a stack shows main's required
  review and CodeQL, so an unreviewed upper PR is BLOCKED with green checks.
- **Name test results by commit.** A stack PR body writes a result as
  "at `<sha>`", never "at this head": every cascade merge moves the head,
  and on 2026-10-30 each push left 5 to 10 bodies stale.
- **Wait for the bot summary.** After a push, edit a body only once its
  `CURSOR_SUMMARY` block names the new head; a body read earlier and written
  back restores the stale summary (#5116, #4707, #5054). If it happens,
  comment `bugbot run`.

## Stacks built by hand

A native stack needs none of this; these steps are for a chain of PRs
linked only by their base branches.

- **Building a chain by hand.** One worktree for the whole stack. For each
  PR, bottom first: list its own commits (`git log --oneline <old base>..<branch>`),
  move them with `git rebase --onto <branch below> <old base point> <branch>`,
  or merge the branch below when the branch holds someone else's commits.
  On a conflict, keep everything the lower PR has and re-apply the upper
  PR's intent; record each conflict in the commit or merge message. Then
  check `git range-diff <old base>..<old head> <new base>..<new head>` and
  that `gh pr diff <n> --name-only` lists only the PR's own files. Push with
  a lease and set the base with `gh pr edit <n> --base <branch below>`.
- **After a squash merge of the bottom** (manual chains). GitHub deletes the
  merged branch and retargets the next PR to main, but that branch still
  holds the old bottom commits and its diff shows them again. Run
  `git rebase --onto origin/main <old bottom head> <branch>` and push with a
  lease. Where a branch has others' commits, merge `origin/main` into it
  instead (conflicts land in files the stack changed; keep the branch's
  version when it is the base's final tree plus additions), then merge it
  down the rest of the stack in order. When main brought a lockfile change,
  run `pnpm install` and build the dependencies before type checking.
