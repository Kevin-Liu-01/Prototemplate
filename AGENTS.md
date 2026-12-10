# Prototemplate: the agent guide

General Translation builds localization tools for developers: open-source i18n libraries, a translation platform and the Locadex agent. Prototemplate is Kevin Liu's hub for his General Translation work and the wiki of how he does it. It holds the brand and design canon, the brand deck, the design lab, the curated skills and the handbook, and serves all of it at www.prototemplate.com. The General Translation team's Vercel project serves it, and Kevin's personal Vercel project serves the aliases prototemplate.vercel.app and prototemplate.kevinliu.studio, which redirect every path to www. Both projects deploy this repository's main branch. This file is the entry point for an agent working in this repository, or in another project that imported the hub. It is short on purpose: the skills hold the procedures and the handbook holds the depth.

Kevin's own words, 2026-10-05: "this prototemplate is supposed to be my hub for general translation work, but also i should be able to use it anywhere and build on top of it so it also acts as a wiki / repository of how i do work at GT".

## Read in this order

1. This file.
2. [Operating principles](docs/handbook/operating-principles.md), when the brief and the skill do not cover the case.
3. The skill for the task, from the routing table below. Its Review checklist is the bar for the work.
4. The [quality bar](docs/handbook/quality-bar.md) row for the artifact being shown, before showing Kevin anything or shipping it.
5. [Decisions log](docs/handbook/decisions.md), before changing a standard or when two sources disagree.

## The principles in brief

The [operating principles](docs/handbook/operating-principles.md) hold all eighteen with their sources.

1. Finish everything that was asked. "Continue" resumes every open item and every open lane.
2. Do every step an agent can do, and collect what only Kevin can do (a login, a payment, an approval) into one numbered list.
3. Change only what was asked, keep what he approved, and after he rejects a whole surface restore the exact earlier state.
4. Fix the whole class of a defect, and add the lint or test that keeps it from coming back.
5. Measure the rendered result at the spot Kevin flagged. A page that loads is a proxy check and proves nothing about the look.
6. Show the result before he asks: before and after crops, a running URL, a gallery of takes.
7. Use real content and real assets, sourced and credited. Invent no quotes, numbers or logos.
8. Ship nothing unnecessary, and prefer the free and cheap design.
9. Keep secrets in protected files, and keep private facts off this public repository.
10. Codify what worked as a skill, a document or a lint that any agent can load.
11. Treat a startup gap, a flash on reload and lag on the first interaction as defects, and check the first frame after a cold load and after a reload.
12. "Fully" means every section and capability with real diagrams, visuals and code; on a page that exists, "enhance" keeps the page and adds to it.
13. Keep agent tools vendor-agnostic: skills use only the Agent Skills frontmatter fields, and no script hard-wires one provider.

## Which skill to load

The skills live in `skills/<slug>/SKILL.md`. In this repository they are already linked into `.claude/skills` and `.agents/skills`, so Claude Code, Codex and other Agent Skills loaders find them by name. [skills/README.md](skills/README.md) lists them by area. The Tools column names the pnpm commands for the task, run from this checkout; [docs/TOOLS.md](docs/TOOLS.md), served at /docs/handbook/tools, lists every command and the scripts the skills bundle.

| Task | Skill | Tools |
| --- | --- | --- |
| Writing any text: copy, docs, captions, PRs, posts, Slack | `gt-voice` | `pnpm lint:code` (em dashes, eyebrows and heading periods in code) |
| Ending a turn, reporting state, the PR slate, decision lists | `gt-reporting` | `pnpm check:pages --sheets` (contact sheets) |
| A page, doc, route or build of generaltranslation.com | `gt-website` (with gt-cloud's own `gt-landing`) | `pnpm check:pages --base <url> --pages-module <file>`, `pnpm lint:lines <url>` |
| A landing, pricing, enterprise or careers page | `gt-landing-pages` | `pnpm lint:lines <url>` |
| Anything in this repository | `prototemplate` | `pnpm lint:static`, `pnpm lint:registries`, `pnpm gen:all` |
| Running or debugging a local server, letting Kevin try a build | `gt-local-dev` | `pnpm dev`, `pnpm run doctor` |
| Lag, frame cost, Lighthouse, a heavy shader or canvas | `gt-performance` | `pnpm check:pages` (layout shift per cell) |
| Design taste, polish, a surface Kevin calls bad or busy | `gt-aesthetic` | `pnpm lint:lines:shell`, `pnpm lint:radius`, `pnpm lint:heads` |
| The brand, Katagami Text as the one typeface, marks and third-party logos | `gt-brand` | `pnpm lint:type`, `pnpm build:marks` |
| A slide, the brand deck or any General Translation presentation | `gt-deck` | `pnpm build:deck` |
| Options, directions, variants, converging on a pick | `gt-explorations` | `pnpm capture:pages --direction <slug>` |
| A lint, a gate, a new rule to enforce | `gt-lints` | `pnpm lint:static`, `pnpm lint:all`, `pnpm lint:public` |
| Reviewing a diff or a PR, or code before a gt-cloud push | `gt-code-review` | `git diff <base>...<head> \| node skills/gt-code-review/scripts/scan-diff.mjs` |
| Proving a fix or feature is done | `gt-verify` | `pnpm check:pages`, `pnpm lint:lines <url>` |
| Commits, PRs, review bots, stacks, landing | `gt-ship` | `pnpm build`, `pnpm build:updated --staged`, `pnpm lint:public` |
| Workflows, subagents, briefs, handoffs, resuming after a stop | `gt-orchestration` | `pnpm skills:usage` |
| Animation of any kind | `gt-motion` | `pnpm check:pages` (interactions) |
| A blog or launch graphic | `gt-graphics` | none; the toolchain in `graphics/` (docs/GRAPHICS.md) |
| A product still on a shader ground: changelog, X or blog | `gt-ui-capture` | `pnpm graphics:capture` |
| Dithered fields and artifact pictures | `gt-dither` | `pnpm mood-tone`, `pnpm lint:pictures` |
| A film, trailer, promo or demo GIF | `gt-films` | `pnpm build:motion` |
| A diagram or an isometric drawing | `gt-diagrams` | none |
| UI components and how product UI behaves | `gt-components` | `pnpm lint:code` |
| A product surface (sign-in, onboarding, the dashboard) and reviewing its states | `gt-product-surfaces` | none |

## The handbook

[docs/handbook/](docs/handbook/README.md), also served at /docs/handbook:

- [Operating principles](docs/handbook/operating-principles.md): the standing rules and where each procedure lives.
- [Quality bar](docs/handbook/quality-bar.md): the bar for each kind of artifact and for done.
- [Multi-session playbook](docs/handbook/multi-session-playbook.md): lanes, forks, shared checkouts, collisions, Claude and Codex on one main.
- [Decisions log](docs/handbook/decisions.md): Kevin's dated rulings and what each replaced.
- [Agents on one machine](docs/handbook/shared-machine.md): stopping processes by id, zsh traps, exit-status gates, memory and disk, long commands.
- [Agent workflows](docs/handbook/workflows.md): lane prompts, resuming a run, workflow shapes, refuters, kinds of check, paid model runs.
- [Pull requests and CI](docs/handbook/pull-requests.md): misleading CI signals, review bots, size and crops, parity, git on shared trees.
- [Reviewing with Kevin](docs/handbook/review.md): his review words as measures, one exemplar first, showing results, ship states, the ask ledger.
- [General Translation product and architecture map](docs/handbook/gt-product-map.md): what General Translation sells, the copy that must be exact, the repositories.
- [Glossary](docs/handbook/glossary.md): the working vocabulary and where each term lives.
- [Numbers](docs/handbook/numbers.md): every load-bearing number by area, with its token, its lint and the page that explains it.
- [Traps and fixes](docs/handbook/traps.md): one line per trap, the symptom first, then the fix and the section that explains it.

On the site the handbook is one section of the docs site. It opens with this guide and the operating principles, then three folders: Process (the quality bar, the playbook, the decisions log, and the documents on one machine, workflows, pull requests and review), Reference (the product map, the glossary, the numbers and the traps and fixes) and Canon (BRAND.md, DESIGN.md, the libraries with the build log, the graphics pipeline, the artifact pictures, ARCHITECTURE.md, the ship loop and the tools). Each file has a page under `content/docs/(guide)/handbook/` that shows it through fumadocs-mdx's include tag, so the Markdown file stays the one source. A document added to the handbook or the canon gets its page there, and a page that includes its file one heading at a time (to set a live plate between two sections) lists every heading of the file, or the build fails. The rest of the docs site at /docs explains how the hub works, holds the live component library under /docs/components and records the directions for the blog globe figure.

## House rules

- **Writing.** Plain technical English: complete declarative sentences, no em dashes, no metaphors, no "X, not Y" pairs, no signposts and no eyebrows. Headings are plain nouns in sentence case with no trailing period. In running text the company is General Translation, written out in every sentence: never the letters GT as the name and never the logo inline (`gt-voice`).
- **Type.** Katagami Text is the one typeface (Kevin, 2026-11-09): the name in the logo, display, interface and body, at weight 500 or less, with Geist Mono for code (`gt-brand`). prototemplate.com sets its text in it, self-hosted from `public/fonts/katagami`, read through the type tokens and held by `pnpm lint:type`; the brand deck still sets Inter until its own switch. The name in the lockup is Katagami Text 400 at -0.0496 em, drawn as outlines by `pnpm build:lockup`.
- **Lines.** Every line is drawn once by one owner, in one of three roles (DESIGN.md section 2). `pnpm lint:lines:shell` holds it.
- **Corners.** Rounded controls, square shells: controls and cards at 6px, chips at 4px, and only the shells square (DESIGN.md section 2, Corners). `pnpm lint:radius` holds it.
- **Pages.** Every page with a book head follows one structure (DESIGN.md section 4, The book page). `pnpm lint:heads` holds it.
- **Explorations stay local.** New directions and redesign rounds stay uncommitted or on a branch until Kevin reviews them on localhost and says to land them (`gt-explorations`, `gt-ship` section 8).
- **One session per lane.** Several sessions share this checkout. Work that belongs to another lane goes to that session by name, `motion/` belongs to the Videos session and stays untracked, and nobody runs `git add -A` or `git add .` (`docs/handbook/multi-session-playbook.md`, `prototemplate` section 8).
- **Commits.** Stage explicit paths and commit with a pathspec. Prototemplate commits author as Kevin with his GitHub noreply address and keep the session's `Co-Authored-By:` trailer (`docs/SHIP-LOOP.md` section 6). gt-cloud commits carry the identity the repository's own config sets and no Claude attribution in commits, PR bodies or review replies (Kevin, 2026-11-27); never set that identity globally (`gt-ship` section 2).
- **Landing.** Kevin merges, or says to merge. In this repository nothing reaches main until he has reviewed it on localhost.
- **Privacy.** The repository and the site are public. No keys, tokens, account ids, email addresses, personal details, unannounced plans or business figures go into a file, a capture or a commit (operating principle 18).

## Working in this repository

```bash
pnpm install
pnpm run doctor               # what this machine is missing to run the tools
pnpm dev                      # http://localhost:3005
pnpm exec tsc --noEmit        # 3 to 5 minutes
pnpm lint:static              # every lint and test that needs no server (the lane and CI gate)
pnpm lint:all                 # lint:static, then the live audits against PT_BASE (default 3005)
pnpm check:pages --preset quick --pages <id> # eight devices in dark and 1440x900 in light on the touched pages
```

- Reuse the dev server on 3005 when it is running, and never build in the shared `.next`. The build gate runs in a scratch worktree with `&&` (`gt-ship` section 8).
- The browser lints launch the Chrome for Testing build `playwright-core` installs (`pnpm exec playwright-core install chromium`); `CHROME_PATH` overrides it.
- Generated files change only through their scripts: `pnpm build:skills` (`src/lib/skills.ts`, `skills/README.md`), `pnpm build:updated` (`src/lib/updated.ts`), `pnpm build:deck`, `pnpm build:marks`, `pnpm build:inter`, `pnpm build:thumbs`, `pnpm build:tools` (`docs/TOOLS.md`) and `pnpm build:motion` (`src/lib/motion.ts`). `pnpm gen:all` runs all eight and skips `build:motion` where the motion folder has no `MOTION.md` or `out/` renders. Run `build:motion` by hand only when the Videos session hands a film over (`gt-films` section 11).
- `README.md` maps the routes, `ARCHITECTURE.md` the code, `DESIGN.md` the visual laws and `BRAND.md` the identity.

## Using the hub in another project

README.md's "Import this into another project" section gives the commands. In short:

1. Copy `skills/` and `scripts/skills/install.mjs` to the project's root, then run `node scripts/skills/install.mjs --project . --dry-run` there and again without `--dry-run`. The skills land as relative links in `.claude/skills` and `.agents/skills`, the layout this repository uses.
2. Copy `AGENTS.md`, `BRAND.md`, `DESIGN.md` and `docs/handbook/` beside them, so every link between the skills, the canon and the handbook keeps working, and add a `CLAUDE.md` that imports `AGENTS.md`.
3. Edit the copied `AGENTS.md`: the project's name and purpose, its own commands and ports, its lanes, and its own gates. Keep the principles, the routing table and the house rules that still apply.
4. Read the current canon by its address on the site (www.prototemplate.com/docs/handbook/design, `/docs/handbook`, `/skills/<slug>`), and copy the folders again to take later changes. The docs site's last page, www.prototemplate.com/docs/template, explains how to lift the docs site itself into the project.

## Ending a turn

A turn that changed something ends the way `gt-reporting` section 4 sets out. It always opens with the answer to what Kevin asked and holds a numbered list of what only he can do. What shipped with its exact state, something he can see and the numbered risks come when they apply.
