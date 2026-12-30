# Prototemplate, Kevin's hub for General Translation work

Prototemplate is Kevin Liu's hub and working wiki for how General
Translation work is done. General Translation is the localization
platform for developers. The repository holds the brand book, the brand
directives, the design lab with its directions and sites, the docs site,
the curated skills, the handbook with the canon, the mark explorations, the
blog graphics and the films, and serves all of it as live pages in one
viewer. The skills under `skills/` install into any other project with one
command, and [`AGENTS.md`](./AGENTS.md) and the handbook copy in beside them
(see Import this into another project below), so an agent working in
another repository reads the same rules, and a new project can start from
this one and build on it. An agent starts at [`AGENTS.md`](./AGENTS.md).

Every direction is a built page that runs live. The Dossier
(`/d/singularity-dossier`) is the site concept Kevin called complete on
2026-08-06 and the direction the shipped site grew from. The brand has
moved past it since then (Kevin, 2026-10-06), and since 2026-10-07 the
Dossier is no longer the reference for the brand or the site. Signal and
Orbit are the two earlier site concepts, each keeping its own hero and
the sections the Dossier retired; `/d/production` is the site that
shipped at generaltranslation.com, rebuilt page for page.
Its Shipped section also carries the dashboard's sign-in and onboarding
system, which lives under `src/components/plate` with its state console
(`/d/production/signin`, `/onboarding`, `/consent`, `/device`, `/cli`;
`?state=<id>` opens any state).

## What is here

The site is served at https://www.prototemplate.com (the General
Translation team's Vercel project; the apex domain redirects to www).
https://prototemplate.vercel.app and https://prototemplate.kevinliu.studio
(both from Kevin's personal Vercel project) redirect every path to the same
path on www, from the host redirects in `next.config.ts`.

- `/`: the home page, one ruled column parted by hatch spacers: the nameplate, the opener with the funnel from 38 built to 1 shipped, the index of every section with a pane that shows the capture of the row in view, then the walk through the redesign (the presentation, what shipped, the three sites, the anatomy wall of the flagship cut into section tiles), the eight laws the build settled, every direction and the archive. The directions also read one live exhibit at a time or as a grid of captures
- `/brand`: the brand book, the identity canon in fourteen sections
- `/docs`: the docs site, in the fumadocs notebook layout generaltranslation.com/docs runs, outside the viewer shell, in five tabs: the Guide (what Prototemplate is, getting started and the handbook under `/docs/handbook`), Components (the live component library under `/docs/components`: every instrument mounted with controls for its props, its import path and its reduced-motion still, and the blog globe figure with all three rounds of its four directions live), Craft (`/docs/craft`, the numbers and traps behind the design rules), Engineering (`/docs/engineering`, the browser and build traps) and Internals (how the hub is built; `/docs/template` explains how to lift the docs site into another project). Each page has a Markdown twin at its address plus `.md`
- `/deck`: the General Translation brand deck, 81 slides in its own viewer
- `/skills`: the curated skills, one page per skill with its SKILL.md, its files and its install line, and the raw files at `/skills/<slug>/SKILL.md`
- `/docs/handbook`: how Kevin runs General Translation work, one section of the docs site: the operating principles, the quality bar, the multi-session playbook, the product map, the glossary and the decisions log, then the canon (the agent guide, `BRAND.md`, `DESIGN.md`, `ARCHITECTURE.md`, the ship loop, the tools, the libraries with the build log, the graphics pipeline and the artifact pictures), one page per document (`/docs/handbook/<slug>`) showing the repository file, and a Markdown twin at each address plus `.md`; `/handbook` and `/handbook/<slug>` answer 308 with these pages
- `/components`: every component the hub keeps: the ones the docs Components section documents, grouped as it groups them, each running live with its controls beside its source file and a link to its docs section, then the reusable components no docs page covers yet, listed by export and file
- `/marks`: the mark explorations, every candidate drawn in one color, with the shortlist led by the logo and its state on hover, on sign-in and while loading, Oval globe, axis behind
- `/marks/graticule`: the best graticule marks, then the progression of the marks that led to the logo and to its state, then every graticule mark of `/marks`, each cut from the lines of a wireframe globe, then the logo's hovers and loader and two animations in which only those lines move (Language globe turn and Mark to globe), then the globe rows with the name at its lockup size, then every variation of the globe by study, newest first
- `/marks/loading`: the logo while a page loads. The finished loader runs live first (`GtLogoMotion`, Meridian, then G), then the hovers, how the motion is built from `scripts/build/logo-motion.json`, the checks in `pnpm test:marks`, reduced motion, the loader on the `/compare` panes, and before and after sheets of the fix.
- `/marks/ascii`: the header as a terminal draws it, the globe and the name on one grid of round dots (`pnpm build:ascii-header`), as SVG, PNG and plain text, with its downloads
- `/marks/gimbal`: the logo built as a gimbal. `GimbalMetal` runs live first: drag it to turn it, and press it to bring it into the logo through a sweep of light, a field of glyphs, a trace or a dither. Then the gimbal in 20 lines of text (`GimbalAscii`, `pnpm build:gimbal-ascii`), with its plain and ANSI text and the module a terminal runs under `public/ascii`. Then the metal gimbal's films (`pnpm build:gimbal-films`), as built, plain with the light sweep, and plain with the glyph ending, then that glyph film drawn flat as a line drawing, in the round dots of the ASCII header and in typed characters. Each comes with its downloads.
- `/marks/armillary`: the logo read as an armillary sphere. The armillary loader and the ASCII loader run live first (`GtLogoArmillary`, `GtLogoAscii`), then the armillary sphere and its versions as GIFs on ink and on paper (`pnpm build:armillary-gif`): the ring turn, the nested rings, on one sphere and round a still T, the globe of three rings and the globe with its rings parted. Last, the armillary on the header's grid of round dots (`pnpm build:ascii-armillary`). Each comes with its downloads.
- `/blog`: the General Translation blog as published, every post and the changelog of releases, with their sources under `content/`
- `/graphics`: every illustration of the series, by area, with what it shows and the glyphfield export it sits on, made with the toolchain in `graphics/`; then the covers and figures of the other posts on the blog
- `/raise`: the media of the funding announcement on the viewer shell, in the format of `/motion`: the finals first (every deliverable once, its shipped cut in the frame and its other cuts folded), then the cuts they replaced under History, the rounds and the method. Each round has a page at `/raise/<round>` with an account of how Kevin directed it and every file it made, and `/raise/method` gives how the media was made. The words and media are read from the Blob store that `scripts/locked/sync.mjs` fills from the raise folder (`src/lib/raise.ts`), and the pages rebuild from it every five minutes
- `/socials`: General Translation's social work in one place: a picture maker that lays one headline out in every post, card, story and banner size and saves the PNGs, the skills that own the rules for posts on X and LinkedIn, what earns attention on X (from Eliot's "The Mechanics of Attention"), the Series A launch media with each X and LinkedIn cut and the earlier social media in the repository, and the metadata standards (post media sizes, banners, the link card's tags, each post's record); read from `src/lib/socials.ts`
- `/ideas`: what each General Translation surface took its ideas from, grouped by surface: the readiness pages with Reflex's readiness score and the three artwork versions, Atlas with Stripe Press and the magazine's captures, the brand with its visual references, the site redesign and the docs; read from `src/lib/ideas.ts`
- `/motion`: every film on the motion roster with its length and status, the research package of each film in the translation series (`/motion/<slug>`), and the contact sheet and script of each published cut; generated from `motion/` by `pnpm build:motion`, which publishes a film's credits, sheet and script only for the cut `public/motion/published.json` pins and lists a newer cut as in review
- `/compare`: two directions side by side in scroll-synced frames
- `/d/dashboard`: Dashboard v1, a clickable prototype of the dashboard redesign on invented data: the enterprise, organization and project switcher, Workspaces, Projects, Overview, Locadex, Context, Connections and the 404
- `/atlas`: Atlas, the magazine; each story is an issue with its own cover, and `/atlas/<slug>` sets it as a magazine feature with its own art and colors. `/atlas/shelf` keeps the direction before it, each story a book read in its own look
- `/atlas/notes`: Magazine, in the Knowledge group: the notes on Atlas, why we publish long writing as a magazine, and the looks a story is set in so far
- `/present`: the presenter, a full-screen walkthrough of the redesign with the first 16 prototypes live
- `/archive`: the retired directions, each kept as a full-page capture with the commit that last held its code
- `/llms.txt`, `/llms-full.txt` and `/AGENTS.md`: the site for agents, generated from the registries at build time
- `/sign-in`: one access key field that opens the locked areas (`LOCKED` in `src/lib/seo/policy.ts`) for 30 days. A signed-out request for a locked page comes here, a signed-out request for a locked file answers 401, and a locked area stays out of the sitemap, the agent files and the search

## Run it

```bash
git clone --filter=blob:none https://github.com/Kevin-Liu-01/Prototemplate.git
cd Prototemplate
pnpm install
pnpm run doctor                       # lists what this machine is missing, with the command that fixes each
git config core.hooksPath .githooks   # the pre-push hook runs pnpm lint:public; it needs PT_DENYLIST, or PT_PUBLIC_NO_DENYLIST=1 without a private list
pnpm dev                              # http://localhost:3005
```

- `--filter=blob:none` makes a blobless clone. The history holds large
  reference captures, and a blobless clone downloads an old file's
  contents only when a command reads it. A full clone works too.
- `pnpm run doctor` reads Node at the `.nvmrc` major, pnpm at
  `package.json`'s `packageManager`, the installed packages, the Chrome
  for Testing build the browser tools launch
  (`pnpm exec playwright-core install chromium`, or `CHROME_PATH`), and
  Python 3 with `requirements.txt`. ffmpeg and the HyperFrames CLI are
  optional; only the films need them. Write `pnpm run doctor`: a bare
  `pnpm doctor` runs pnpm's own command.
- The pre-push hook runs `pnpm lint:public` and stops the push on any
  finding: a key shape, a machine path or, with `PT_DENYLIST` set to the
  private term list, a denylist term.
  Then it runs `pnpm lint:logo --pixels`, which stops the push on a
  picture or film frame that shows the previous mark (the doubled-line
  monogram) unless `scripts/lint/logo.json` lists it as history.
- To load the skills in your agents, run `pnpm skills:install --user`
  (your agent home) or `pnpm skills:install --project <dir>` (one
  project); Skills below has the details.
- [`docs/TOOLS.md`](./docs/TOOLS.md) (`/docs/handbook/tools`) lists every command.

## Read first

| doc | what it holds |
| --- | --- |
| [`/docs`](https://www.prototemplate.com/docs) | the docs site in five tabs: the Guide with the handbook, the live component library with the blog globe figure, Craft, Engineering, and Internals from how the hub is built to using the docs as a template; the source is `content/docs/`, one folder per tab |
| [`AGENTS.md`](./AGENTS.md) | the entry point for an agent: the read order, the principles in brief, which skill to load for a task, the house rules, and how to use the hub in another project (`CLAUDE.md` imports it); the live version is `/docs/handbook/agents` |
| [`docs/handbook/`](./docs/handbook/README.md) | how Kevin runs General Translation work: the operating principles, the quality bar, the multi-session playbook, the product map, the glossary and the decisions log; the live version is `/docs/handbook`, which also serves every document below |
| [`BRAND.md`](./BRAND.md) | the identity canon: the name, the idea, the character and voice, the mark, color, type, language as material, and the context |
| [`DESIGN.md`](./DESIGN.md) | the visual canon: the four-color system, the line law, rails/grounds/seams, the doubled line, iso, the 1-bit language, moving type, motion discipline, the mobile type ladder, the svh/dvh law, the two read lines |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | the code map: directions registry, the toolchain SSOT + fork rescoping, the component inventory |
| [`docs/SHIP-LOOP.md`](./docs/SHIP-LOOP.md) | the verify/ship procedure every round runs (line audit, page check, ratchets, tsc, captures, the gated push to main) |
| [`docs/TOOLS.md`](./docs/TOOLS.md) | every pnpm command and the scripts the skills bundle, written by `pnpm build:tools`; the live version is `/docs/handbook/tools` |
| [`docs/archive/`](./docs/archive/README.md) | finished round specs kept as design history |
| [`docs/LIBRARIES.md`](./docs/LIBRARIES.md) | the library index; the live version is `/docs/handbook/libraries`, where the build log follows it with every library running |
| [`public/media/`](./public/media/README.md) | finished artwork made with the system: the Open Source announcement reel, the X banner, two blog films and five partnership globes, shown live in `/brand`, and the three translation series films, which play on `/motion` |
| [`docs/GRAPHICS.md`](./docs/GRAPHICS.md) | the graphics pipeline: how the blog illustrations are captured, composed, rendered, clipped and handed to a post; the live version is `/docs/handbook/graphics`, and the set is `/graphics` |
| [`graphics/`](./graphics/README.md) | the toolchain itself: the generator, the renderer, the exports, the captures and the recordings |

## Skills

The skills under `skills/` record how Kevin does General Translation work:
the rules, the tokens, the commands, the files, the traps and the review
standard for each area of it. Each is a folder in the standard SKILL.md
format (frontmatter `name` and `description`, a `metadata` block with the
title, the areas and the last update, then the body), with its references
and scripts beside it, so Claude Code, Codex and other agents load it as
it is. `/skills` lists them by area, each skill's page shows its body, its
files and its install line, and `/skills/<slug>/SKILL.md` serves the raw
file (`/skills/index.json` lists the whole set for an agent).
[`skills/README.md`](./skills/README.md) indexes the folder by area for a
reader on GitHub or in an imported copy; `pnpm build:skills` writes it.

| area | skill | folder | also in |
| --- | --- | --- | --- |
| Voice | Voice and the humanizer | [`gt-voice`](./skills/gt-voice/SKILL.md) |  |
| Website | General Translation website | [`gt-website`](./skills/gt-website/SKILL.md) |  |
| Website | Working in Prototemplate | [`prototemplate`](./skills/prototemplate/SKILL.md) | Components |
| Website | Performance without visual loss | [`gt-performance`](./skills/gt-performance/SKILL.md) | Landing pages, Motion |
| Landing pages | Landing page grammar | [`gt-landing-pages`](./skills/gt-landing-pages/SKILL.md) | Aesthetic |
| Aesthetic | Taste and the review standard | [`gt-aesthetic`](./skills/gt-aesthetic/SKILL.md) | Website, Landing pages, Components |
| Aesthetic | Brand and Katagami Text | [`gt-brand`](./skills/gt-brand/SKILL.md) |  |
| Aesthetic | Brand deck | [`gt-deck`](./skills/gt-deck/SKILL.md) | Graphics |
| Aesthetic | Exploration rounds and convergence | [`gt-explorations`](./skills/gt-explorations/SKILL.md) | Website, Landing pages, Graphics |
| Lints | Lints and gates | [`gt-lints`](./skills/gt-lints/SKILL.md) |  |
| Lints | Code review | [`gt-code-review`](./skills/gt-code-review/SKILL.md) | Workflow |
| Motion | Motion rules | [`gt-motion`](./skills/gt-motion/SKILL.md) | Landing pages, Videos, Diagrams |
| Graphics | Blog and brand graphics | [`gt-graphics`](./skills/gt-graphics/SKILL.md) |  |
| Graphics | UI captures on Glyphfield grounds | [`gt-ui-capture`](./skills/gt-ui-capture/SKILL.md) |  |
| Graphics | Dither and artifact pictures | [`gt-dither`](./skills/gt-dither/SKILL.md) | Aesthetic |
| Videos | Making a film | [`gt-films`](./skills/gt-films/SKILL.md) | Motion |
| Diagrams | Drawing diagrams | [`gt-diagrams`](./skills/gt-diagrams/SKILL.md) | Isometry |
| Components | Components to reuse | [`gt-components`](./skills/gt-components/SKILL.md) | Landing pages, Website |
| Components | Product surfaces | [`gt-product-surfaces`](./skills/gt-product-surfaces/SKILL.md) | Aesthetic, Workflow |
| Workflow | Review servers and local environments | [`gt-local-dev`](./skills/gt-local-dev/SKILL.md) | Website |
| Workflow | Proving work is done | [`gt-verify`](./skills/gt-verify/SKILL.md) | Lints, Website, Aesthetic, Motion |
| Workflow | Branches, PRs and landing | [`gt-ship`](./skills/gt-ship/SKILL.md) | Lints |
| Workflow | Reporting to Kevin | [`gt-reporting`](./skills/gt-reporting/SKILL.md) | Voice |
| Workflow | Running agent fleets and long autonomous runs | [`gt-orchestration`](./skills/gt-orchestration/SKILL.md) |  |

Install them into any project from a checkout of this repository. The
script needs Node and nothing else:

```bash
pnpm skills:install --list                               # the set
pnpm skills:install --project ~/code/app --dry-run       # every step, nothing written
pnpm skills:install --project ~/code/app                 # link all of them
pnpm skills:install gt-voice gt-brand --project ~/code/app --copy   # vendor two
```

- `--project <dir>` writes `<dir>/.claude/skills/<slug>` and
  `<dir>/.agents/skills/<slug>`; `--agents claude,agents,codex` adds
  `.codex/skills`. `--user` writes the same folders under the home
  directory, and `--into <dir>` writes one folder of your choice.
- The default is a link to the canonical folder, so a `git pull` here
  updates every project that links it. Inside this repository the links
  are relative, which is how the committed `.claude/skills` and
  `.agents/skills` links are made (`--project .`). In a repository that
  teammates clone, use `--copy`; the script says so when git tracks the
  target. To keep links out of another repository's history, list each
  one in that checkout's `.git/info/exclude`; Kevin's gt-cloud checkout
  loads the skills this way (decisions log, 2026-10-10).
- The script never writes into another git repository through a linked
  folder. On Kevin's machine `~/.claude/skills` and `~/.agents/skills` are
  links into his wiki's runtime list, so `--user` refuses there and says
  why; `--into` names a folder when that write is wanted.
- It replaces only its own entries (a link to this checkout, or a folder
  whose SKILL.md says `origin: prototemplate`). It skips anything else with
  the same name, and `--force` moves that entry aside, never deleting it.
  `--uninstall` removes its own entries and nothing else.

How the set relates to the other skills Kevin uses:

- Kevin's wiki holds his general skills (the humanizer, kevin-voice,
  agent-browser, create-graphics, the HyperFrames skills) and projects
  them into `~/.claude/skills` and `~/.agents/skills`. The skills here are
  the General Translation layer on top of them: each names the wiki
  skills it builds on, and no slug here exists in the wiki, so an install
  never shadows one. Prototemplate work never edits the wiki.
- gt-cloud's own `.agents/skills` (gt-landing, gt-ui, gt-dashboard,
  glyphfield, code-comments) stay authoritative for gt-cloud's code maps.
  A skill here points to them and copies none of their file maps.

To change or add a skill, edit `skills/<slug>/SKILL.md` and run
`pnpm build:skills`, which validates every skill against the contract and
regenerates `src/lib/skills.ts` for the site and `skills/README.md`;
`pnpm lint:skills` fails while either is stale or a skill breaks the
contract. The contract and the steps for a new skill are in
[`skills/prototemplate`](./skills/prototemplate/SKILL.md).

## Import this into another project

The hub is built to be copied into another repository so that project's
agents work the General Translation way. What travels: the skills with their installer,
`AGENTS.md`, the handbook, and the two canon files the skills cite
(`BRAND.md`, `DESIGN.md`). Copied into the same places, every relative
link between them keeps working. From a checkout of this repository:

```bash
# 1. the skills and their installer, at the project root as they sit here
cp -R skills ~/code/app/skills
mkdir -p ~/code/app/scripts/skills && cp scripts/skills/install.mjs ~/code/app/scripts/skills/

# 2. the agent guide, the canon the skills cite, and the handbook
cp AGENTS.md BRAND.md DESIGN.md ~/code/app/
mkdir -p ~/code/app/docs && cp -R docs/handbook ~/code/app/docs/handbook

# 3. link the skills where agents look for them (see every step first),
#    and point Claude Code at AGENTS.md
cd ~/code/app
node scripts/skills/install.mjs --project . --dry-run
node scripts/skills/install.mjs --project .
printf '# CLAUDE.md\n\n@AGENTS.md\n' > CLAUDE.md
```

- Step 3 writes relative links from `.claude/skills` and `.agents/skills`
  to the copied `skills/`, the layout this repository commits, so they work
  for everyone who clones the project.
- On your own machine you can skip the copy and link every project to this
  checkout instead: `pnpm skills:install --project ~/code/app`
  from here, so a `git pull` here updates them all. The handbook's links to
  `skills/` then resolve only on the site and on GitHub.
- If the project already has an `AGENTS.md` or a `CLAUDE.md`, merge the
  sections in by hand and keep the project's own.
- Then edit the copied `AGENTS.md` for the new project: its name and what it
  is, its own commands, ports and gates in "Working in this repository", its
  session lanes, and any house rule that does not apply there (the line law
  and the radius law hold for General Translation surfaces). Keep the read order, the
  principles and the routing table.
- A few handbook links name files that stay here (`ARCHITECTURE.md`,
  `LICENSE`, `docs/ARTIFACT-PICTURES.md`). Read them on the site or on
  GitHub. To take later changes, copy the folders again; to read the
  current canon without copying, use its address on the site
  (www.prototemplate.com/docs/handbook/design, `/docs/handbook/brand`,
  `/docs/handbook`, `/skills/<slug>`).
- The page check and the line audit run against any site from this
  checkout: `pnpm check:pages --base <url> --pages-module <file>` and
  `node scripts/lint/lines.mjs <url>` (the `prototemplate` skill, "Using the
  hub from another project"). They launch the Chrome for Testing build
  playwright-core installs (`pnpm exec playwright-core install chromium`),
  or `CHROME_PATH`.
- The license still applies to what you copy: the code, the writing, the
  brand and the designs are copyright General Translation, Inc. (License
  below).

## The one-paragraph tour

Every page runs on the laws: hairlines drawn exactly once
(`scripts/lint/lines.mjs` fails the round otherwise; `pnpm check:pages`,
`scripts/check/pagecheck/`, reads every page on phones, tablets and desktops in
both themes and reports what did not hold), four absolute colors
plus one spectral accent per page, dark mode as a pure token remap, and one
mobile type ladder (`DESIGN.md` §12). `src/app/d/toolchain` is the
single source of truth the fork directions import and re-skin by root-class
rescoping; `src/components/viewer` holds the viewer shell the site's own
routes run on; `src/lib` holds the registries and the visual engines;
`src/components/shared` holds the instruments. `src/lib/directions.ts`
registers every direction, and the index, the presenter and the sitemap
all follow it. `src/app/home/` holds the home page's article.

## License

Prototemplate is public so that anyone can read it, but it is not open
source. The code, the writing, the brand and the designs are copyright
General Translation, Inc., all rights reserved, and no reuse is granted
without written permission. Third-party fonts, icons, photographs and
adapted skills keep their own licenses. See [LICENSE](./LICENSE).
