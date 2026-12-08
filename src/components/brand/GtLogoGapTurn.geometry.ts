/* Written by pnpm build:logo-gap-turn (scripts/build/logo-gap-turn.mjs) from src/lib/logo-construction.json and the logo's rest path. Do not edit by hand. */

/**
 * The gap turn loader's drawing, in the logo's 256 unit square, y down.
 * Each line is an ellipse, x = cx + rx cos(t + phase), y = cy + ry sin(t +
 * phase), t in degrees clockwise on screen. `arcs` are the stretches that
 * move, `cuts` the gaps beside the crossings that stay; each end of
 * either is a face through the t where its outer edge (`out`, away from
 * the ellipse's centre), its centre line (`mid`) and its inner edge
 * (`in`) end. The logo is the arcs at rest less the cuts.
 * `bar` is the bar, from just under the meridian into the ring. `stem`
 * is the stem: its sides, the gap its cut leaves each side of the
 * latitude, the rows where the logo's cut starts and ends, and its end in
 * the ring. `lap` is in seconds. `stagger` is the staggered loader's
 * timing: its rest, each line's turn, and how long the meridian's turn
 * starts before the latitude's lands.
 */
export const GT_LOGO_GAP_TURN = {
  weight: 13.2021,
  lap: { rest: 0.4, turn: 2.4 },
  stagger: { rest: 0.2, turn: 2, overlap: 0.3 },
  lines: {
  meridian: {
    cx: 127.746,
    cy: 127.5756,
    rx: 51.2808,
    ry: 96.2566,
    phase: -90,
    arcs: [
      { from: { out: 124.9503, mid: 128.1523, in: 131.4876 }, to: { out: 415.6521, mid: 412.4843, in: 409.1008 } },
    ],
    cuts: [
      { from: { out: 55.6521, mid: 52.4843, in: 49.1008 }, to: { out: 60.2216, mid: 57.3509, in: 54.3823 } },
      { from: { out: 120.395, mid: 123.3101, in: 126.3358 }, to: { out: 124.9503, mid: 128.1523, in: 131.4876 } },
    ],
  },
  latitude: {
    cx: 127.1509,
    cy: 127.9993,
    rx: 96.2524,
    ry: 51.1104,
    phase: 180,
    arcs: [
      { from: { out: 180, mid: 180, in: 180 }, to: { out: 496.6415, mid: 496.4831, in: 496.2997 } },
    ],
    cuts: [
      { from: { out: 55.8325, mid: 52.7848, in: 49.4991 }, to: { out: 59.967, mid: 57.1307, in: 54.1958 } },
      { from: { out: 299.8407, mid: 302.702, in: 305.6603 }, to: { out: 304.2018, mid: 307.2101, in: 310.4841 } },
    ],
  },
  },
  bar: 'M81.6786 121.399H225.099V135.2398H127.4772V135.1359H81.6786Z',
  stem: { left: 120.5472, right: 134.4073, gap: 5.9612, top: 166.5419, bottom: 191.6664, end: 225.099 },
} as const;
