import { BENCH, SERIES } from '@/components/blog/icu-strings/bench';

type Row = (typeof BENCH)['app'][number];
export type FormatId = Row['id'];
export type Metric = 'runtimeGzip' | 'serverPerMs' | 'firstLoadMs';

/** Each format by the library that ships it; gt is General Translation's open-source library. */
export const NAMES: Record<FormatId, string> = {
  tree: 'gt, message tree',
  icu: 'gt, ICU string',
  'icu-fjs': 'FormatJS',
  'fjs-ast': 'FormatJS, precompiled',
  lingui: 'Lingui',
  minify: 'next-intl',
  paraglide: 'Paraglide JS',
  intlayer: 'Intlayer',
};

const value = (id: FormatId, metric: Metric) =>
  BENCH.app.find((r) => r.id === id)![metric];

const rows = (metric: Metric, ids: FormatId[]) =>
  ids.map((id) => ({ id, value: value(id, metric) }));

const OTHERS = BENCH.app.map((r) => r.id).filter((id) => id !== 'tree');
/** How much better the message tree must be, at every size, for a library to count as beaten. */
const MARGIN = 1.05;

/** Every library the message tree beats by at least MARGIN on `metric`, slowest or largest first, then the tree. */
function beaten(metric: Metric, higherIsBetter: boolean) {
  const ratio = (ours: number, theirs: number) =>
    higherIsBetter ? ours / theirs : theirs / ours;
  const ids =
    metric === 'runtimeGzip'
      ? OTHERS.filter(
          (id) => ratio(value('tree', metric), value(id, metric)) >= MARGIN
        )
      : OTHERS.filter((id) =>
          SERIES[metric].tree.every(
            (ours, i) => ratio(ours, SERIES[metric][id][i]!) >= MARGIN
          )
        );
  const order = [...ids].sort((a, b) =>
    higherIsBetter
      ? value(a, metric) - value(b, metric)
      : value(b, metric) - value(a, metric)
  );
  return [...order, 'tree'] as FormatId[];
}

/** One line per format: the medians at each of SERIES.sizes. */
export type Line = { id: FormatId; values: readonly number[] };
const lines = (metric: 'serverPerMs' | 'firstLoadMs', ids: FormatId[]) =>
  ids.map((id): Line => ({ id, values: SERIES[metric][id] }));

/** The catalog size the post's numbers are read at. */
export const AT = 1000;
export const SIZES = SERIES.sizes;

/** The post's three benchmark claims, computed from the app-like mix, each with the rows its figure state draws. */
export const CLAIMS = {
  code: {
    metric: 'runtimeGzip',
    rows: rows('runtimeGzip', beaten('runtimeGzip', false)),
    less: 1 - value('tree', 'runtimeGzip') / value('icu', 'runtimeGzip'),
    savedKb:
      (value('icu', 'runtimeGzip') - value('tree', 'runtimeGzip')) / 1000,
  },
  server: {
    metric: 'serverPerMs',
    lines: lines('serverPerMs', beaten('serverPerMs', true)),
    rows: rows('serverPerMs', beaten('serverPerMs', true)),
    times: value('tree', 'serverPerMs') / value('icu', 'serverPerMs'),
    timesIntlayer:
      value('tree', 'serverPerMs') / value('intlayer', 'serverPerMs'),
  },
  firstLoad: {
    metric: 'firstLoadMs',
    lines: lines('firstLoadMs', beaten('firstLoadMs', false)),
    rows: rows('firstLoadMs', beaten('firstLoadMs', false)),
    less: 1 - value('tree', 'firstLoadMs') / value('icu', 'firstLoadMs'),
    timesFormatJs:
      value('icu-fjs', 'firstLoadMs') / value('tree', 'firstLoadMs'),
  },
} as const;
