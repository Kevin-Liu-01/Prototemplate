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
