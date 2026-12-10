export type Branch = { locale: string; output: string; input?: string };
export type Formatter = {
  name: string;
  call: string;
  branches: Branch[];
};

const DATE = new Date(Date.UTC(2026, 2, 5));

const words = (locale: string, text: string) =>
  [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)]
    .filter((s) => s.isWordLike)
    .map((s) => s.segment)
    .join(' · ');

/** Every output is what Intl prints when this runs; nothing here is typed by hand. */
export function intlRows(): Formatter[] {
  return [
    {
      name: 'Intl.NumberFormat',
      call: 'format(1234567.891)',
      branches: ['en-US', 'de-DE', 'hi-IN'].map((locale) => ({
        locale,
        output: new Intl.NumberFormat(locale).format(1234567.891),
      })),
    },
    {
      name: 'Intl.PluralRules',
      call: 'select(21)',
      branches: ['en', 'ru', 'ar'].map((locale) => ({
        locale,
        output: new Intl.PluralRules(locale).select(21),
      })),
    },
    {
      name: 'Intl.DateTimeFormat',
      call: "format(new Date('2026-03-05')), { dateStyle: 'medium', timeZone: 'UTC' }",
      branches: ['en-US', 'ja-JP', 'ru-RU'].map((locale) => ({
        locale,
        output: new Intl.DateTimeFormat(locale, {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(DATE),
      })),
    },
    {
      name: 'Intl.Locale',
      call: 'maximize()',
      branches: ['en', 'zh-TW', 'sr'].map((locale) => ({
        locale,
        output: new Intl.Locale(locale).maximize().toString(),
      })),
    },
    {
      name: 'Intl.Segmenter',
      call: "segment(text), { granularity: 'word' }",
      branches: [
        ['ja-JP', '東京都に住んでいます'],
        ['th-TH', 'สวัสดีตอนเช้า'],
        ['zh-CN', '我喜欢学习中文'],
      ].map(([locale, text]) => ({
        locale: locale!,
        input: text,
        output: words(locale!, text!),
      })),
    },
  ];
}
