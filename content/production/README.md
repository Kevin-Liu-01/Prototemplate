# The generaltranslation.com posts

The MDX source of every post on generaltranslation.com/blog, read by the
production mirror's article page (`/d/production/blog/<slug>`, through
`src/app/d/production/sections/blog-post-source.ts`).

- `blog/en-US/`: nine of the ten posts. The tenth stays out of this public
  repository.
- `devlog/en-US/`: the 55 releases.

Source: the public repository
https://github.com/generaltranslation/content. Copied byte for byte on
2026-10-15 at commit befd13c1fbd2158e382a21f298e5c9a1bb59ac37 (2026-10-09),
the commit gt-cloud pins as the `apps/landing/content` submodule. The live
deploy checks out content main's tip instead
(`scripts/deploy-landing.sh` in gt-cloud), so on 2026-10-26 the two release
files content #598 changed (`gt-node_v0_2_0.mdx` and
`gt-tanstack-start_v0_1_0.mdx`) were copied again at
3ad3a5316dce7a257b48cbb9ac55bc98a488395a, and every other file matched that
commit. On 2026-10-30 the blog posts were brought to content main at
333efa3b9aa2ebb68a2ff2aacf69b8d5f99221f3: content #700 changed
`fuma-nama.mdx` and `supporting-open-source-software.mdx`, and content #702
added `daniel-white.mdx`. On 2026-11-10 the posts were brought to content
main at bc2f97167c5b30aa5e2a85b208eab782ab39d62e: content #740 spells out
the company name in `designing-docs-for-humans.mdx`,
`supporting-open-source-software.mdx` and `supporting-slash-companies.mdx`,
and content #741 updates the Slash partnership copy; every release file
matched that commit.

On 2026-12-03 gt-cloud #6469 moved the posts, the releases and the author
records out of the content submodule into gt-cloud's
`apps/landing/publications/{blog,devlog,authors}`, which is now the source.
On 2026-12-09 every file was compared with gt-cloud origin/main at
27e2f03e16: the 55 releases match byte for byte; the seven blog posts
already here take the new cover stamps (the covers re-rendered with a 2px
dither in #6036 and the partner covers of #6071 and #6102), the
`graphicsBy` credit of #6458 and, in `daniel-white.mdx`, the live figures
of #6456 in place of the carousel images; and `fluidvoice.mdx` (#6457) and
`paraglide-js-context.mdx` (#6174, dated November 23 by #6535) were added.
`scripts/lint/copies.json` holds each file's sha256. The content is
licensed CC BY 4.0 by General Translation, Inc.

A re-sync copies the folders from gt-cloud's `apps/landing/publications`
and records the new hashes.
`content/blog`, which `/blog` renders, holds the same six posts with the
same text; its image stamps are newer, for the redrawn covers, so
copies.json lists those files as forks until content main carries the same
stamps.
