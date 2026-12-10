# The generaltranslation.com releases

`devlog/en-US/` holds the 55 releases of generaltranslation.com/devlog, a
mirror of gt-cloud's `apps/landing/publications/devlog/en-US`. The posts
are in `../blog/` and the author records in `../authors/`, mirrors of the
`blog/en-US` and `authors` folders beside it; `/blog` and the production
mirror's article page (`/d/production/blog/<slug>`) read the same files.

`pnpm sync:copies` reports what changed upstream and
`pnpm sync:copies --write` copies it; `scripts/lint/copies.json` records
each mirror's source commit and hash. The content is licensed CC BY 4.0 by
General Translation, Inc.
