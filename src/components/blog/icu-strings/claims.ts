import { BENCH } from '@/components/blog/icu-strings/bench';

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

/** The post's three benchmark claims, computed from the app-like mix, each with the rows its figure state draws. */
export const CLAIMS = {
  code: {
    metric: 'runtimeGzip',
    rows: rows('runtimeGzip', ['icu-fjs', 'icu', 'tree']),
    less: 1 - value('tree', 'runtimeGzip') / value('icu', 'runtimeGzip'),
    savedKb:
      (value('icu', 'runtimeGzip') - value('tree', 'runtimeGzip')) / 1000,
  },
  server: {
    metric: 'serverPerMs',
    rows: rows('serverPerMs', ['tree', 'icu', 'intlayer']),
    times: value('tree', 'serverPerMs') / value('icu', 'serverPerMs'),
    timesIntlayer:
      value('tree', 'serverPerMs') / value('intlayer', 'serverPerMs'),
  },
  firstLoad: {
    metric: 'firstLoadMs',
    rows: rows('firstLoadMs', ['icu-fjs', 'icu', 'tree']),
    less: 1 - value('tree', 'firstLoadMs') / value('icu', 'firstLoadMs'),
    timesFormatJs:
      value('icu-fjs', 'firstLoadMs') / value('tree', 'firstLoadMs'),
  },
} as const;
