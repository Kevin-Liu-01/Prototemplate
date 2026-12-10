#!/usr/bin/env python3
"""Cut the rsms InterVariable roman to the Latin subset the presenter loads, and the two static Latin TTF instances the social card route draws with (pnpm build:inter; needs fonttools and brotli)."""
import pathlib, sys

# --help prints the docstring before fontTools is needed
if {'--help', '-h'} & set(sys.argv[1:]):
    print(__doc__)
    sys.exit(0)

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
FONTS = ROOT / 'public' / 'fonts'
OUT = FONTS / 'inter'

# The one subset a page loads: src/app/present/fonts.ts sets the rsms
# specimen on the Details slide in it. It keeps all OpenType features and both
# axes (opsz, wght), and carries the symbols drawn beside latin text (the
# arrows, the command key, check, play, star, bullet, approx, less and greater
# or equal).
LATIN = ('U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, '
         'U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD, '
         'U+2190-2199, U+2248, U+2264-2265, U+2318, U+25B6, U+25CF, U+2605, U+2713')

# The social card route (src/app/og/route.tsx) renders through next/og, whose
# renderer reads TTF, OTF and WOFF but not WOFF2, and applies no variable axes
# and no font-feature-settings. So the route gets two static instances of the
# same roman file, cut to the latin subset: the display face for the title and
# the labels, and the text face for the description and the footer. Neither
# face takes a stylistic alternate: the hub's headings set no feature tags
# (--pt-ff-display is normal), so the card's title draws the double-storey a
# and Inter's default digits as the page heading does. A face that needs one lists
# its tags below, and the cut points the cmap at the alternate glyphs, since
# the renderer would not apply the features.
CARD_DIR = ROOT / 'src' / 'app' / 'og'
CARD_FACES = [
    # (file, wght, opsz, cmap features)
    ('Inter-Display-500.ttf', 500, 32, ()),
    ('Inter-Text-400.ttf', 400, 28, ()),
]
# the code points a face's cmap features may remap: a and the ten digits
CARD_REMAP = [0x61] + list(range(0x30, 0x3A))


def parse(ranges):
    out = set()
    for part in ranges.split(','):
        lo, _, hi = part.strip()[2:].partition('-')
        out.update(range(int(lo, 16), int(hi or lo, 16) + 1))
    return out


def write_subset(src, dest, points):
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.flavor = 'woff2'
    opts.notdef_outline = True
    opts.name_IDs = ['*']
    opts.name_languages = ['*']
    opts.name_legacy = True
    # without glyph names (a format 3 post table) Chrome on macOS rasterizes
    # every glyph a shade differently from the full file
    opts.glyph_names = True
    font = subset.load_font(str(src), opts)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=points)
    sub.subset(font)
    subset.save_font(font, str(dest), opts)


def feature_mapping(font, tag):
    """The single substitutions a GSUB feature makes, glyph name to glyph name."""
    gsub = font['GSUB'].table
    mapping = {}
    for record in gsub.FeatureList.FeatureRecord:
        if record.FeatureTag != tag:
            continue
        for index in record.Feature.LookupListIndex:
            lookup = gsub.LookupList.Lookup[index]
            for table in lookup.SubTable:
                if lookup.LookupType == 7:
                    table = table.ExtSubTable
                mapping.update(getattr(table, 'mapping', None) or {})
    if not mapping:
        raise SystemExit(f'{tag}: the font has no single substitutions for this feature')
    return mapping


def cut_card_faces(latin):
    """Writes the static card instances into src/app/og; byte-identical on every run."""
    from fontTools.varLib import instancer

    CARD_DIR.mkdir(exist_ok=True)
    for name, wght, opsz, features in CARD_FACES:
        font = TTFont(FONTS / 'InterVariable.woff2', recalcTimestamp=False)
        font = instancer.instantiateVariableFont(font, {'wght': wght, 'opsz': opsz})
        font.flavor = None
        for tag in features:
            mapping = feature_mapping(font, tag)
            for table in font['cmap'].tables:
                if not table.isUnicode():
                    continue
                for point in CARD_REMAP:
                    glyph = table.cmap.get(point)
                    if glyph in mapping:
                        table.cmap[point] = mapping[glyph]
        opts = subset.Options()
        opts.layout_features = ['kern']
        opts.hinting = False
        opts.notdef_outline = True
        opts.name_IDs = ['*']
        opts.name_languages = ['*']
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=latin)
        sub.subset(font)
        font.recalcTimestamp = False
        dest = CARD_DIR / name
        font.save(str(dest))
        print(f'{dest.relative_to(ROOT)}: wght {wght}, opsz {opsz}, {len(latin)} code points, {dest.stat().st_size} bytes')


def main():
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob('*.woff2'):
        old.unlink()
    src = FONTS / 'InterVariable.woff2'
    points = parse(LATIN) & set(TTFont(src).getBestCmap())
    dest = OUT / 'InterVariable-latin.woff2'
    write_subset(src, dest, points)
    print(f'{dest.relative_to(ROOT)}: {len(points)} code points, {dest.stat().st_size} bytes')
    cut_card_faces(points)


if __name__ == '__main__':
    main()
