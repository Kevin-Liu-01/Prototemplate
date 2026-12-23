import fs from 'node:fs';
import path from 'node:path';

export type AtlasCard = { title: string; summary: string };

/**
 * Titles and summaries of the stories only Atlas publishes, from
 * `publications/atlas/<locale>/cards.json`; an entry with no translation is in
 * the default locale.
 */
export function readAtlasCards(
  publications: string,
  locale: string,
  defaultLocale: string
): Map<string, AtlasCard> {
  const read = (language: string): [string, AtlasCard][] => {
    const file = path.join(publications, 'atlas', language, 'cards.json');
    if (language !== defaultLocale && !fs.existsSync(file)) return [];
    return Object.entries<AtlasCard>(JSON.parse(fs.readFileSync(file, 'utf8')));
  };
  return new Map([
    ...read(defaultLocale),
    ...(locale === defaultLocale ? [] : read(locale)),
  ]);
}
