# Skills

The curated skills of Prototemplate, Kevin Liu's hub for General Translation work. Each folder holds a `SKILL.md` in the Agent Skills format (frontmatter `name` and `description`, a `metadata` block with the title, the areas and the last update, then the body), with its references and scripts beside it, so Claude Code, Codex and other agents load it as it is.

- To use them in another project, copy this folder to its root and `scripts/skills/install.mjs` to the same path there, and run `node scripts/skills/install.mjs --project . --dry-run`, then the same command without `--dry-run`. README.md (Skills, and Import this into another project) gives every flag and the other way, linking from a checkout of this repository.
- Several skills name the handbook (`docs/handbook/`), `AGENTS.md`, `BRAND.md` and `DESIGN.md`. Copy them beside the skills, so the links between them keep working.
- The site shows each skill with its files and its install line at prototemplate.com/skills, and `/skills/index.json` lists the set for an agent.

## Voice

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-voice`](gt-voice/SKILL.md) | Voice and the humanizer | Kevin's plain technical English. |  |

## Website

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-website`](gt-website/SKILL.md) | General Translation website | generaltranslation.com in gt-cloud's apps/landing. |  |
| [`prototemplate`](prototemplate/SKILL.md) | Working in Prototemplate | How Prototemplate works. | Components |
| [`gt-performance`](gt-performance/SKILL.md) | Performance without visual loss | Fast surfaces with no visual change. | Landing pages, Motion |

## Landing pages

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-landing-pages`](gt-landing-pages/SKILL.md) | Landing page grammar | Landing page grammar. | Aesthetic |

## Aesthetic

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-aesthetic`](gt-aesthetic/SKILL.md) | Taste and the review standard | Kevin's design taste and review loop. | Website, Landing pages, Components |
| [`gt-brand`](gt-brand/SKILL.md) | Brand and Katagami Text | The brand's name, colors, Katagami Text, marks and avoid list. |  |
| [`gt-deck`](gt-deck/SKILL.md) | Brand deck | The brand deck in deck/. | Graphics |
| [`gt-explorations`](gt-explorations/SKILL.md) | Exploration rounds and convergence | Design rounds from research to Kevin's pick. | Website, Landing pages, Graphics |

## Lints

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-lints`](gt-lints/SKILL.md) | Lints and gates | Every lint and gate, and how to fix one. |  |
| [`gt-code-review`](gt-code-review/SKILL.md) | Code review | Code review for gt-cloud and its pipelines. | Workflow |

## Motion

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-motion`](gt-motion/SKILL.md) | Motion rules | Motion rules for the web and films. | Landing pages, Videos, Diagrams |

## Graphics

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-graphics`](gt-graphics/SKILL.md) | Blog and brand graphics | Blog and brand graphics from graphics/. |  |
| [`gt-ui-capture`](gt-ui-capture/SKILL.md) | UI captures on Glyphfield grounds | Product stills on Glyphfield grounds. |  |
| [`gt-dither`](gt-dither/SKILL.md) | Dither and artifact pictures | The 1-bit dither material and mood pictures. | Aesthetic |

## Videos

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-films`](gt-films/SKILL.md) | Making a film | Films made with HyperFrames in motion/. | Motion |

## Diagrams

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-diagrams`](gt-diagrams/SKILL.md) | Drawing diagrams | Diagrams and isometric figures. | Isometry |

## Components

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-components`](gt-components/SKILL.md) | Components to reuse | Components to reuse in gt-cloud and Prototemplate. | Landing pages, Website |
| [`gt-product-surfaces`](gt-product-surfaces/SKILL.md) | Product surfaces | Sign-in, onboarding, dashboard and billing, mapped to their skills. | Aesthetic, Workflow |

## Workflow

| Skill | Title | What it is | Also in |
| --- | --- | --- | --- |
| [`gt-local-dev`](gt-local-dev/SKILL.md) | Review servers and local environments | Local review servers and their ports. | Website |
| [`gt-verify`](gt-verify/SKILL.md) | Proving work is done | Proving work is done before saying so. | Lints, Website, Aesthetic, Motion |
| [`gt-ship`](gt-ship/SKILL.md) | Branches, PRs and landing | Worktrees, commits, PRs, review bots and deploys. | Lints |
| [`gt-reporting`](gt-reporting/SKILL.md) | Reporting to Kevin | Reporting results and decisions to Kevin. | Voice |
| [`gt-orchestration`](gt-orchestration/SKILL.md) | Running agent fleets and long autonomous runs | Agent fleets and long runs. |  |

This index is written by `pnpm build:skills` from each skill's frontmatter, and `pnpm lint:skills` fails while it is stale. To change a row, edit the skill's `SKILL.md` and run the script. The contract a skill follows is in [`prototemplate`](prototemplate/SKILL.md) section 10.
