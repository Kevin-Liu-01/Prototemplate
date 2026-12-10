export const INTL_LOCALES = [
  'en-US',
  'de-DE',
  'ru-RU',
  'ar-EG',
  'hi-IN',
  'ja-JP',
] as const;
export type IntlLocale = (typeof INTL_LOCALES)[number];

export type IntlCall = {
  name: string;
  call: string;
  /** The output in each locale, and the input where it changes with the locale. */
  outputs: Record<IntlLocale, { output: string; input?: string }>;
};

const DATE = new Date(Date.UTC(2026, 2, 5));

// One sentence, "I live in Tokyo", for the word segmenter in each locale.
const SENTENCE: Record<IntlLocale, string> = {
  'en-US': 'I live in Tokyo',
  'de-DE': 'Ich wohne in Tokio',
  'ru-RU': 'Я живу в Токио',
  'ar-EG': 'أعيش في طوكيو',
  'hi-IN': 'मैं टोक्यो में रहता हूँ',
  'ja-JP': '東京都に住んでいます',
};

const each = (fn: (locale: IntlLocale) => { output: string; input?: string }) =>
  Object.fromEntries(
    INTL_LOCALES.map((locale) => [locale, fn(locale)])
  ) as IntlCall['outputs'];

/** Every output is what Intl prints when this runs; nothing here is typed by hand. */
export function intlByLocale(): IntlCall[] {
  return [
    {
      name: 'Intl.NumberFormat',
      call: 'format(1234567.891)',
      outputs: each((l) => ({
        output: new Intl.NumberFormat(l).format(1234567.891),
      })),
    },
    {
      name: 'Intl.PluralRules',
      call: 'select(21)',
      outputs: each((l) => ({ output: new Intl.PluralRules(l).select(21) })),
    },
    {
      name: 'Intl.DateTimeFormat',
      call: "format(new Date('2026-03-05')), { dateStyle: 'long', timeZone: 'UTC' }",
      outputs: each((l) => ({
        output: new Intl.DateTimeFormat(l, {
          dateStyle: 'long',
          timeZone: 'UTC',
        }).format(DATE),
      })),
    },
    {
      name: 'Intl.Locale',
      call: 'maximize()',
      outputs: each((l) => ({
        output: new Intl.Locale(l).maximize().toString(),
      })),
    },
    {
      name: 'Intl.Segmenter',
      call: "segment(text), { granularity: 'word' }",
      outputs: each((l) => ({
        input: SENTENCE[l],
        output: [
          ...new Intl.Segmenter(l, { granularity: 'word' }).segment(
            SENTENCE[l]
          ),
        ]
          .filter((s) => s.isWordLike)
          .map((s) => s.segment)
          .join(' · '),
      })),
    },
  ];
}
