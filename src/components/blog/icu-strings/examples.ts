/** Exact outputs of @generaltranslation/icu@1.0.0-samsara.8, run 2026-12-09 on the post's examples (precompute.ts in the figure notes); do not edit by hand. */
export const CHECKS = [
  {
    id: 'renamed-variable',
    label: 'Variables',
    mayNot: 'rename, add, or drop a variable',
    locale: 'es',
    source: '{name} sent you a file',
    translation: '{nombre} te envió un archivo',
    fix: 'Has recibido un archivo de {name}',
    verdict:
      '"nombre" does not exist in the source; "name" is missing from the translation.',
    samples: [
      {
        values: {
          name: 'Ada',
        },
        broken: null,
        brokenError: 'The ICU message variable "nombre" was not provided.',
        fixed: 'Has recibido un archivo de Ada',
      },
    ],
  },
  {
    id: 'fr-missing-many',
    label: 'Plurals',
    mayNot: 'leave out a plural category its locale needs, or invent one',
    locale: 'fr',
    source: '{n, plural, one {# file} other {# files}}',
    translation: '{n, plural, one {# fichier} other {# fichiers}}',
    fix: '{n, plural, one {# fichier} many {# de fichiers} other {# fichiers}}',
    verdict: '"n" is missing the plural branch many, which fr needs.',
    samples: [
      {
        values: {
          n: 1,
        },
        broken: '1 fichier',
        brokenError: null,
        fixed: '1 fichier',
      },
      {
        values: {
          n: 1000,
        },
        broken: '1 000 fichiers',
        brokenError: null,
        fixed: '1 000 fichiers',
      },
      {
        values: {
          n: 1000000,
        },
        broken: '1 000 000 fichiers',
        brokenError: null,
        fixed: '1 000 000 de fichiers',
      },
    ],
  },
  {
    id: 'count-in-words',
    label: 'Count',
    mayNot:
      'write the count in words in a category its locale uses for more than one number',
    locale: 'ru',
    source: '{count, plural, one {One file} other {# files}}',
    translation:
      '{count, plural, one {Один файл} few {# файла} many {# файлов} other {# файла}}',
    fix: '{count, plural, one {# файл} few {# файла} many {# файлов} other {# файла}}',
    verdict:
      '"count" is not shown in the plural branch one, which ru uses for 1, 21, 31, 41, …, as it is in the source.',
    samples: [
      {
        values: {
          count: 1,
        },
        broken: 'Один файл',
        brokenError: null,
        fixed: '1 файл',
      },
      {
        values: {
          count: 21,
        },
        broken: 'Один файл',
        brokenError: null,
        fixed: '21 файл',
      },
      {
        values: {
          count: 3,
        },
        broken: '3 файла',
        brokenError: null,
        fixed: '3 файла',
      },
    ],
  },
  {
    id: 'dropped-exact',
    label: 'Exact',
    mayNot: 'drop an exact branch such as `=0`',
    locale: 'fr',
    source: '{n, plural, =0 {No files} one {# file} other {# files}}',
    translation:
      '{n, plural, one {# fichier} many {# de fichiers} other {# fichiers}}',
    fix: '{n, plural, =0 {Aucun fichier} one {# fichier} many {# de fichiers} other {# fichiers}}',
    verdict: '"n" is missing the exact branch =0, which the source has.',
    samples: [
      {
        values: {
          n: 0,
        },
        broken: '0 fichier',
        brokenError: null,
        fixed: 'Aucun fichier',
      },
    ],
  },
  {
    id: 'translated-keys',
    label: 'Select',
    mayNot: 'translate a select key',
    locale: 'es',
    source: '{g, select, male {He} female {She} other {They}}',
    translation: '{g, select, masculino {Él} femenino {Ella} other {Elle}}',
    fix: '{g, select, male {Él} female {Ella} other {Elle}}',
    verdict:
      '"g" is missing the select branch male; "g" is missing the select branch female; "g" has the select branch masculino, which the source does not; "g" has the select branch femenino, which the source does not.',
    samples: [
      {
        values: {
          g: 'female',
        },
        broken: 'Elle',
        brokenError: null,
        fixed: 'Ella',
      },
    ],
  },
  {
    id: 'changed-style',
    label: 'Styles',
    mayNot: 'change a style or a skeleton',
    locale: 'de',
    source: 'Due {d, date, short}',
    translation: 'Fällig {d, date, long}',
    fix: 'Fällig {d, date, short}',
    verdict:
      '"d" uses {d, date, long}, which the source does not; "d" is missing {d, date, short}.',
    samples: [
      {
        values: {
          d: '2024-03-05T12:00:00Z',
        },
        broken: 'Fällig 5. März 2024',
        brokenError: null,
        fixed: 'Fällig 05.03.24',
      },
    ],
  },
  {
    id: 'moved-into-one-branch',
    label: 'Placement',
    mayNot: 'show a variable to some readers and not to others',
    locale: 'de',
    source:
      '{n, plural, one {# item} other {# items}} for {g, select, male {him} other {them}}',
    translation:
      '{g, select, male {{n, plural, one {# Artikel} other {# Artikel}} für ihn} other {für sie}}',
    fix: '{g, select, male {{n, plural, one {# Artikel} other {# Artikel}} für ihn} other {{n, plural, one {# Artikel} other {# Artikel}} für sie}}',
    verdict: '"n" is not shown when g is other, as it is in the source.',
    samples: [
      {
        values: {
          n: 3,
          g: 'male',
        },
        broken: '3 Artikel für ihn',
        brokenError: null,
        fixed: '3 Artikel für ihn',
      },
      {
        values: {
          n: 3,
          g: 'female',
        },
        broken: 'für sie',
        brokenError: null,
        fixed: '3 Artikel für sie',
      },
    ],
  },
  {
    id: 'count-out-of-tag',
    label: 'Tags',
    mayNot: 'take a variable, or the `#` of a plural, out of its tag',
    locale: 'de',
    source: '<b>{n, plural, one {# item} other {# items}}</b>',
    translation: '{n, plural, one {# <b>Artikel</b>} other {# <b>Artikel</b>}}',
    fix: '{n, plural, one {<b># Artikel</b>} other {<b># Artikel</b>}}',
    verdict: '"n" is not inside <b>, as it is in the source.',
    samples: [
      {
        values: {
          n: 3,
        },
        broken: '3 <b>Artikel</b>',
        brokenError: null,
        fixed: '<b>3 Artikel</b>',
      },
    ],
  },
] as const;

export const TRANSLATOR_SEES = {
  icu: 'Total: {price, number, ::currency/USD .00}',
  tree: ['Total: ', ['price', 'number', 'currency']],
  formats: {
    price: {
      currency: 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    },
  },
  treeIcu: 'Total: {price, number, currency}',
} as const;

export const ROUND_TRIP = {
  bracesIcu: "Use '{curly braces}' here",
  bracesTree: 'Use {curly braces} here',
  bracesBack: "Use '{curly braces}' here",
  /** The post's Inbox plural as @generaltranslation/icu 12.0.0-samsara.20 compiles it and prints it back; do not edit by hand. */
  plural: {
    tree: [
      'You have ',
      [
        'count',
        'plural',
        {
          one: [0, ' new message'],
          other: [0, ' new messages'],
        },
      ],
    ],
    back: 'You have {count,plural,one{# new message} other{# new messages}}',
  },
  /** Exact outputs of @generaltranslation/icu and generaltranslation 12.0.0-samsara.20, run 2026-12-14; do not edit by hand. */
  price: {
    tree: ['Total: ', ['price', 'number', 'currency']],
    key: { USD: 'd0a156bbfb4a8267', EUR: 'd0a156bbfb4a8267' },
  },
  date: {
    tree: [
      'See you ',
      [
        'when',
        'date',
        { hour: 'numeric', timeZoneName: 'short', weekday: 'long' },
      ],
    ],
    back: {
      icu: 'See you {when, date, ::EEEEjz}',
      formats: { when: { timeZone: 'America/New_York' } },
    },
  },
} as const;
