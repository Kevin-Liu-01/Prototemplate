/* @generaltranslation/locales' getLocaleDisplayName on the platform's Intl: the language in its own words, with the region code where the locale names one (English (GB)). */
export function getLocaleDisplayName(locale: string): string {
  const { language, region } = new Intl.Locale(locale);
  const name = new Intl.DisplayNames([locale], { type: 'language' }).of(language) ?? locale;
  const named = region ? `${name} (${region})` : name;
  return named.charAt(0).toUpperCase() + named.slice(1);
}
