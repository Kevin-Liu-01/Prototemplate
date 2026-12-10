/** Read from results/bench-grid.json of generaltranslation/gt#2896 (run of 2026-11-23T21:39:19.458Z): 1,000 messages, one locale, medians. Written by make-bench.mjs; do not edit by hand. */
export const BENCH = {
  app: [
    {
      id: 'tree',
      runtimeGzip: 2515,
      firstLoadMs: 2.1,
      serverPerMs: 46700,
    },
    {
      id: 'icu',
      runtimeGzip: 9568,
      firstLoadMs: 3.85,
      serverPerMs: 13300,
    },
    {
      id: 'icu-fjs',
      runtimeGzip: 9926,
      firstLoadMs: 5.665,
      serverPerMs: 18170,
    },
    {
      id: 'fjs-ast',
      runtimeGzip: 2519,
      firstLoadMs: 3.535,
      serverPerMs: 23410,
    },
    {
      id: 'lingui',
      runtimeGzip: 2399,
      firstLoadMs: 2.885,
      serverPerMs: 10840,
    },
    {
      id: 'minify',
      runtimeGzip: 756,
      firstLoadMs: 1.955,
      serverPerMs: 50300,
    },
    {
      id: 'paraglide',
      runtimeGzip: 1938,
      firstLoadMs: 10.44,
      serverPerMs: 27450,
    },
    {
      id: 'intlayer',
      runtimeGzip: 5976,
      firstLoadMs: 5.855,
      serverPerMs: 4721,
    },
  ],
  rich: [
    {
      id: 'tree',
      runtimeGzip: 2515,
      firstLoadMs: 4.295,
      serverPerMs: 2306,
    },
    {
      id: 'icu',
      runtimeGzip: 9568,
      firstLoadMs: 7.46,
      serverPerMs: 591.1,
    },
    {
      id: 'icu-fjs',
      runtimeGzip: 9926,
      firstLoadMs: 9.93,
      serverPerMs: 1712,
    },
    {
      id: 'fjs-ast',
      runtimeGzip: 2519,
      firstLoadMs: 6.61,
      serverPerMs: 1949,
    },
    {
      id: 'lingui',
      runtimeGzip: 2399,
      firstLoadMs: 5.1,
      serverPerMs: 1344,
    },
    {
      id: 'minify',
      runtimeGzip: 756,
      firstLoadMs: 4.07,
      serverPerMs: 2311,
    },
    {
      id: 'paraglide',
      runtimeGzip: 1991,
      firstLoadMs: 16.83,
      serverPerMs: 565.5,
    },
    {
      id: 'intlayer',
      runtimeGzip: 6097,
      firstLoadMs: 13.86,
      serverPerMs: 1562,
    },
  ],
} as const;

/** The app mix at one locale and every catalog size in the run: medians per format, in the order of `sizes`. */
export const SERIES = {
  sizes: [
    10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000,
    3000, 5000, 7000, 10000,
  ],
  serverPerMs: {
    tree: [
      82530, 95780, 77000, 29510, 34020, 36270, 40450, 47290, 52890, 51840,
      47390, 46560, 46700, 44270, 45370, 43910, 42750, 42350, 40750,
    ],
    icu: [
      16820, 22600, 19940, 9866, 10610, 11300, 13210, 13780, 14930, 14650,
      13740, 13810, 13300, 12980, 12840, 12600, 11970, 11270, 10750,
    ],
    'icu-fjs': [
      33970, 35260, 30900, 15960, 18970, 20140, 21340, 19050, 19700, 19750,
      18200, 18640, 18170, 17620, 16750, 17230, 16650, 15700, 15890,
    ],
    'fjs-ast': [
      46160, 49490, 43480, 19400, 23850, 26390, 28910, 25750, 27040, 26320,
      24280, 24860, 23410, 23720, 22690, 21460, 20840, 19530, 19870,
    ],
    lingui: [
      15290, 15370, 14550, 9589, 9716, 10020, 10370, 11670, 11930, 11670, 11130,
      10950, 10840, 10560, 10430, 9778, 9262, 9450, 9038,
    ],
    minify: [
      105300, 114800, 95930, 27950, 33880, 38110, 43050, 49380, 56980, 56430,
      50260, 49480, 50300, 47080, 48470, 46490, 45710, 44420, 42990,
    ],
    paraglide: [
      54660, 51060, 48340, 22800, 27150, 28820, 29050, 22790, 23230, 25480,
      28260, 28310, 27450, 27360, 26240, 16880, 10670, 14480, 14590,
    ],
    intlayer: [
      5490, 5492, 5093, 5109, 5021, 5029, 5085, 4905, 4941, 4851, 4760, 4781,
      4721, 4724, 4696, 4642, 4489, 4540, 4443,
    ],
  },
  firstLoadMs: {
    tree: [
      0.735, 0.715, 0.75, 1.26, 1.365, 1.31, 1.72, 1.38, 1.775, 1.69, 1.775,
      1.91, 2.1, 2.275, 2.805, 3.045, 4.265, 5.45, 6.94,
    ],
    icu: [
      1.57, 1.61, 1.62, 2.58, 2.83, 3.23, 3.295, 3.115, 3.105, 3.245, 3.37,
      3.37, 3.85, 3.88, 3.99, 4.525, 5.535, 6.645, 8.155,
    ],
    'icu-fjs': [
      2.445, 2.535, 2.77, 3.955, 4.685, 4.925, 5.35, 4.955, 5.16, 5.34, 5.41,
      5.655, 5.665, 5.965, 6.12, 6.645, 7.675, 8.675, 10.05,
    ],
    'fjs-ast': [
      1.575, 1.415, 1.665, 1.98, 2.44, 2.4, 2.73, 2.725, 2.76, 2.91, 3.23,
      3.195, 3.535, 4.01, 4.57, 5.175, 7.145, 9.035, 11.6,
    ],
    lingui: [
      1.15, 1.315, 1.34, 1.95, 1.94, 2.32, 2.205, 2.3, 2.425, 2.44, 2.455, 2.66,
      2.885, 3.175, 3.445, 4.075, 5.08, 6.66, 8.195,
    ],
    minify: [
      0.73, 0.77, 0.84, 0.99, 1.33, 1.43, 1.485, 1.375, 1.415, 1.48, 1.575, 1.8,
      1.955, 2.255, 2.515, 2.88, 3.845, 5.15, 6.98,
    ],
    paraglide: [
      2.72, 2.605, 2.83, 3.72, 3.595, 3.865, 3.975, 4.655, 5.07, 5.39, 6.895,
      8.33, 10.44, 14.03, 17.52, 25.38, 41.63, 58, 85.98,
    ],
    intlayer: [
      2.04, 2.07, 2.095, 2.64, 2.91, 2.99, 3.165, 3.535, 3.33, 3.72, 4.635,
      4.91, 5.855, 6.53, 9.075, 10.67, 14.61, 18.44, 22.8,
    ],
  },
} as const;
