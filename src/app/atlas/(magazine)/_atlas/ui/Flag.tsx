/* A locale's flag, from the flag-icons set gt-cloud's LocaleFlag uses,
   printed matte: square, a hair desaturated, with a thin inner edge so a
   white field holds its shape on the paper. */

import { getLocaleFlagCountryCode } from '@generaltranslation/locales/utils/flag.js';

/** The flag of a locale's region (en-GB flies the British flag, es the Spanish), as LocaleFlag picks it; none where the
    region is not a country. */
export default function Flag({
  locale,
  size = 18,
}: {
  locale: string;
  size?: number;
}) {
  const country = getLocaleFlagCountryCode(locale);
  if (!country) return null;
  return (
    <span
      className='gtp-flag'
      style={{ width: size, height: Math.round(size * 0.75) }}
      aria-hidden='true'
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a 1 KB SVG, drawn at its own size */}
      <img
        src={`/atlas/flags/${country}.svg`}
        alt=''
        width={size}
        height={Math.round(size * 0.75)}
        // lazy, so React does not preload every flag in the page's head
        loading='lazy'
      />
    </span>
  );
}
