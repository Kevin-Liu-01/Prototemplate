# Social media

`SKILL.md` points here for the pictures and films General Translation posts on X and LinkedIn, and for the card a link unfurls into. The platform limits (image and GIF sizes, how many images a post holds) belong to the wiki's `social-draft` skill, the post copy to `gt-voice` (`references/launch-posts.md`), and the live check of a card after a deploy to `gt-verify`. Prototemplate's `/socials` page shows the skills, the media and these standards together.

## What gets rendered

| Post media | X | LinkedIn |
| --- | --- | --- |
| Still | 16:9, 3840 by 2160 PNG master | 4:5, 2160 by 2700 PNG master |
| Film or clip | 16:9, 1920 by 1080 MP4 | 4:5, 1080 by 1350 MP4 |
| Clip for the X video feed | 9:16, 1080 by 1920 MP4, 15 to 60 seconds | not used |
| GIF | 1400 wide, posted alone | not used: LinkedIn shows a GIF as a still |
| Profile banner | 1500 by 500, with a 3000 by 1000 master | 1584 by 396, with a 3168 by 792 master |

- Each X picture has a LinkedIn twin cut at 4:5 from the same composition, named with `-li` (`logo-rounds.png` and `logo-rounds-li.png`). The Series A launch rendered both from one script (funding-graphics `social/tools/render_compare.sh`).
- A film is H.264 with AAC audio and the moov atom at the front (`-movflags +faststart`). The first frame carries the point, since both feeds autoplay muted.
- A demo, breakdown or case study meant for X's video feed gets a vertical 9:16 cut beside its 16:9 one, with the hook in its first one or two seconds. The 16:9 cut still plays in the main feed.
- The web copies Prototemplate serves sit in `public/media/socials/`: webp stills at quality 90, and films re-encoded at CRF 23 to 24 with a poster frame beside each (`<name>-film.mp4`, `<name>-poster.jpg`).
- A LinkedIn banner keeps its type and marks clear of the profile photo (from x 440 in banner pixels) and of the phone crop (x 132 to 1452).

## Safe areas

Type and marks stay inside the safe area; a picture may run to the edge. `src/lib/social-sizes.ts` holds these numbers.

| Size | Safe area | What cuts the rest |
| --- | --- | --- |
| X, 1920 by 1080 | 1728 by 888 from (96, 96) | a margin only |
| LinkedIn, 1080 by 1350 | 936 by 1206 from (72, 72) | Instagram's 3:4 grid, 34 a side |
| Square, 1080 by 1080 | 810 by 936 from (135, 72) | Instagram's 3:4 grid, 135 a side |
| Link card, 1200 by 630 | 1080 by 510 from (60, 60) | a 2:1 card, 15 at the top and bottom |
| Story, 1080 by 1920 | 900 by 1220 from (60, 250) | the header, the caption and reply bar, the side buttons |
| X banner, 1500 by 500 | 1000 by 388 from (440, 56) | the phone crop and the profile photo |
| LinkedIn banner, 1584 by 396 | 1012 by 316 from (440, 40) | the phone crop and the profile photo |

## The picture maker

`/socials` opens with a picture maker (`src/app/socials/PictureMaker.tsx`): one headline and detail laid out in all seven sizes, with a dither ground or one of the site's pictures, an optional partner logo in one ink and the safe areas drawn on request. It saves each size as a PNG at twice the pixels above. Use it for a plain announcement; a picture that compares, explains or shows the product is composed by hand.

## What a social picture shows

- **Shipped first.** A comparison puts the shipped version first and largest, with the rounds before it smaller beside or below, each labelled with its name and date ("Shipped, Nov 9", then "Poster B, Nov 3").
- **The logo.** Social pictures carry the logo only. The retired monogram appears only as history, inside a labelled earlier round.
- **Type.** Type set on a social picture (labels, posters, banners, cards) is Katagami Text. A crop of a product page keeps the page's own type.
- **Faces.** A photo of people is never dithered. The team photo goes out as the undithered original.
- **Labels.** A label is plain text. No decorative dot or bullet sits beside it.
- **Names.** A caption or alt text never names Ramp or Sierra (their cuts stay private) and never names the design agency. Nothing mentions an unannounced raise.
- **Alt text.** Every picture has alt text that names what it shows, including the label of each tile, shipped version first.

## The card a link unfurls into

A page's card is the OpenGraph and X metadata in its head plus one image.

| Field | Standard |
| --- | --- |
| Card image | 1200 by 630 (1.91:1) PNG at least; a blog post's card is 2400 by 1260, in a dark and a light version (the export table in `SKILL.md`) |
| Tags | `og:title`, `og:description`, `og:url` (the canonical address), `og:type`, `og:site_name`, `og:image` with its width, height and alt, `twitter:card` set to `summary_large_image`, `twitter:site` and `twitter:creator` |
| Description | 50 to 160 characters, no em dash and no exclamation mark (`pnpm lint:seo`, rule S3) |
| Prototemplate | `seoRoute()` in `src/lib/seo/route.ts` writes every tag above from the route's title and description, and draws the card itself (`src/lib/seo/card.tsx`) unless the route passes its own `image`; `card: false` leaves a private page unfurling as text |
| Blog post | the frontmatter's `ogImages` names the card; without it the post falls back to `images`, then to the generated `/api/og` card (gt-website `references/blog.md`) |

X and LinkedIn cache a card by its address, so a changed card ships under a new `?v=` stamp (the stamp rule is gt-website's, and the live check after a deploy is gt-verify's).

## Sources

Cited in `references/sources.md` under "Added 2026-11-25".
