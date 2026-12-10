# The generaltranslation.com posts

The MDX source of every post on generaltranslation.com/blog, copied byte for
byte from gt-cloud's `apps/landing/publications/{blog,devlog}/en-US`.

- `../blog/`: nine of the ten posts. `/blog` renders them in the hub's book
  grammar, and the production mirror's article page
  (`/d/production/blog/<slug>`, through
  `src/app/d/production/sections/blog-post-source.ts`) renders the same
  files as live does. The tenth stays out of this public repository.
- `devlog/en-US/`: the 55 releases.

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

On 2026-12-10 the hub's own fork of the posts in `content/blog` was retired:
the nine posts there are now the byte-for-byte copy of gt-cloud origin/main
09e84a4119 (no blog change since 27e2f03e16), and this folder's `blog/`
copy was removed, so both routes read one file per post.
