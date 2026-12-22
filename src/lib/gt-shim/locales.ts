/* The locales gt-cloud builds Atlas in (apps/atlas/gt.config.json), the
   default first. The language ring lists them all; Prototemplate renders
   the default only. */
export const DEFAULT_LOCALE = 'en-US';
export const LOCALES: readonly string[] = [DEFAULT_LOCALE, 'es', 'fr', 'zh', 'ja', 'it', 'ru', 'en-GB'];
