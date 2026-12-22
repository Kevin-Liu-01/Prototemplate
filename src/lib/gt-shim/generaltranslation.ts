/* The generaltranslation functions the Atlas mirror calls, on the platform's Intl. */
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'yi', 'dv', 'ckb', 'sd', 'ug']);

export function getLocaleDirection(locale: string): 'ltr' | 'rtl' {
  return RTL.has(new Intl.Locale(locale).language) ? 'rtl' : 'ltr';
}

export function isSameLanguage(a: string, b: string): boolean {
  return new Intl.Locale(a).language === new Intl.Locale(b).language;
}

export function formatList(list: readonly string[], options: { locales?: string | string[] } & Intl.ListFormatOptions = {}): string {
  const { locales, ...rest } = options;
  return new Intl.ListFormat(locales, { type: 'conjunction', ...rest }).format(list);
}

export function formatDateTime(date: Date | string | number, options: { locales?: string | string[] } & Intl.DateTimeFormatOptions = {}): string {
  const { locales, ...rest } = options;
  return new Intl.DateTimeFormat(locales, rest).format(new Date(date));
}
