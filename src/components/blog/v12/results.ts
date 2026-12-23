/** Medians from General Translation's v11 (11.4.27) against v12 (12.0.0-samsara.23) benchmarks, with the compiler on, December 2026. */

export type Unit = 'kB' | 'MB' | 'ms' | 's';

export type Result = {
  id: string;
  what: string;
  /** The headline, such as "29% smaller". */
  big: string;
  says: string;
  v11: number;
  v12: number;
  unit: Unit;
  /** What the result needs turned on; absent for default results. */
  needs?: 'segment' | 'split';
};

export type Group = {
  id: string;
  title: string;
  results: readonly Result[];
};

export const DEFAULT_GROUPS: readonly Group[] = [
  {
    id: 'components',
    title: 'Component rendering',
    results: [
      {
        id: 'components-server',
        what: 'On the server',
        big: '2.8× faster',
        says: '500 translated <T> components render in 0.48 ms instead of 1.32 ms.',
        v11: 1.32,
        v12: 0.48,
        unit: 'ms',
      },
      {
        id: 'components-browser',
        what: 'In the browser',
        big: '2.0× faster',
        says: 'The same 500 components render in 0.86 ms instead of 1.70 ms.',
        v11: 1.7,
        v12: 0.86,
        unit: 'ms',
      },
    ],
  },
  {
    id: 'strings',
    title: 'String rendering',
    results: [
      {
        id: 'strings-server',
        what: 'On the server',
        big: '14.6× faster',
        says: '1,000 translated useGT() strings render in 0.22 ms instead of 3.25 ms.',
        v11: 3.25,
        v12: 0.22,
        unit: 'ms',
      },
      {
        id: 'strings-browser',
        what: 'In the browser',
        big: '6.7× faster',
        says: 'The same 1,000 strings render in 0.47 ms instead of 3.10 ms, and 7.2× faster on a 4× slower CPU.',
        v11: 3.1,
        v12: 0.47,
        unit: 'ms',
      },
    ],
  },
  {
    id: 'code',
    title: 'Less code',
    results: [
      {
        id: 'next',
        what: 'Next.js app',
        big: '38% smaller',
        says: '34.8 kB of first-load library JavaScript instead of 56.5 kB (gzip).',
        v11: 56.5,
        v12: 34.8,
        unit: 'kB',
      },
      {
        id: 'vite',
        what: 'Vite React app',
        big: '30% smaller',
        says: '24.6 kB of first-load library JavaScript instead of 35.3 kB (brotli).',
        v11: 35.3,
        v12: 24.6,
        unit: 'kB',
      },
    ],
  },
  {
    id: 'load',
    title: 'Page load',
    results: [
      {
        id: 'memory',
        what: 'GT runtime memory overhead',
        big: '46% less',
        says: 'In a 1,000-row app, GT adds 3.15 MB of browser heap instead of 5.84 MB above plain React.',
        v11: 5.84,
        v12: 3.15,
        unit: 'MB',
      },
      {
        id: 'blocking',
        what: 'Blocking time',
        big: '3.4× less',
        says: 'A 1,000-row app blocks the main thread for 75.5 ms instead of 256.5 ms on a 4× slower CPU.',
        v11: 256.5,
        v12: 75.5,
        unit: 'ms',
      },
    ],
  },
];

export const OPT_IN_GROUPS: readonly Group[] = [
  {
    id: 'split',
    title: 'Split translations',
    results: [
      {
        id: 'spa-visit',
        what: 'Single-page app first visit',
        big: '13× smaller',
        says: 'With 50,000 strings, a translated first visit downloads 122 kB instead of 1.5 MB.',
        v11: 1543,
        v12: 121.7,
        unit: 'kB',
        needs: 'split',
      },
    ],
  },
  {
    id: 'segment',
    title: 'Next.js Segmentation',
    results: [
      {
        id: 'next-page',
        what: 'Next.js page size',
        big: '2.1× smaller',
        says: 'In a 15,000-string app, auto-split HTML is 227 kB instead of 467 kB gzip (40 kB manual).',
        v11: 467.5,
        v12: 226.9,
        unit: 'kB',
        needs: 'segment',
      },
      {
        id: 'next-response',
        what: 'Next.js response time',
        big: '2.0× faster',
        says: 'In the same 15,000-string app, auto splitting cuts response time from 92.6 ms to 45.8 ms (12.8 ms manual).',
        v11: 92.6,
        v12: 45.8,
        unit: 'ms',
        needs: 'segment',
      },
    ],
  },
];

/** Decimals shown for a measured value: none for a whole number, two under 10, one from 10. */
export const decimals = (v: number) =>
  Number.isInteger(v) ? 0 : v < 10 ? 2 : 1;
