/* @generaltranslation/locales' getLocaleFlagCountryCode on the platform's Intl: the locale's region, lowercase, where it is a country. */
export function getLocaleFlagCountryCode(locale: string): string | undefined {
  try {
    const region = new Intl.Locale(locale).maximize().region?.toLowerCase() ?? '';
    return /^[a-z]{2}$/.test(region) ? region : undefined;
  } catch {
    return undefined;
  }
}
