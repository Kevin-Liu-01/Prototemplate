/* Written by pnpm build:logo-gap-turn (scripts/build/logo-gap-turn.mjs) from src/lib/logo-construction.json and the logo's rest path. Do not edit by hand. */

/**
 * The gap turn loader's drawing, in the logo's 256 unit square, y down.
 * Each line is an ellipse, x = cx + rx cos(t + phase), y = cy + ry sin(t +
 * phase), t in degrees clockwise on screen. `arcs` are the stretches the
 * logo draws, each end a face through the t where its outer edge (`out`,
 * away from the ellipse's centre), its centre line (`mid`) and its inner
 * edge (`in`) end.
 * `bar` is the bar, from just under the meridian into the ring. `stem`
 * is the stem: its sides, the gap its cut leaves each side of the
 * latitude, the rows where the logo's cut starts and ends, and its end in
 * the ring. `lap` is in seconds.
 */
export const GT_LOGO_GAP_TURN = {
  weight: 13.2021,
  lap: { rest: 0.5, turn: 3 },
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
  },
  latitude: {
    cx: 127.1509,
    cy: 127.9993,
    rx: 96.2524,
    ry: 51.1104,
    phase: 180,
    arcs: [
      { from: { out: 59.967, mid: 57.1307, in: 54.1958 }, to: { out: 136.6415, mid: 136.4831, in: 136.2997 } },
      { from: { out: 180, mid: 180, in: 180 }, to: { out: 299.8407, mid: 302.702, in: 305.6603 } },
      { from: { out: 304.2018, mid: 307.2101, in: 310.4841 }, to: { out: 415.8325, mid: 412.7848, in: 409.4991 } },
    ],
  },
  },
  bar: 'M81.6786 121.399H225.099V135.2398H127.4772V135.1359H81.6786Z',
  stem: { left: 120.5472, right: 134.4073, gap: 5.9612, top: 166.5419, bottom: 191.6664, end: 225.099 },
} as const;
