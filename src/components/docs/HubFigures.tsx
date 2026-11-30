import Link from 'next/link';

import { getSurface, isExternalSurface } from '@/lib/surfaces';
import type { Surface } from '@/lib/surfaces';

type CapturedSurface = Surface & { shot: string; shotDark: string };

/** Throws at build time when an id has no surface or no pair of captures, so a renamed route fails the page instead of drawing an empty card. */
function captured(id: string): CapturedSurface {
  const row = getSurface(id);
  if (!row?.shot || !row.shotDark) throw new Error(`HubFigures: no surface with light and dark captures for "${id}"`);
  return { ...row, shot: row.shot, shotDark: row.shotDark };
}

function Card({ row }: { row: CapturedSurface }) {
  const body = (
    <>
      <span className='docs-hub-shot'>
        <img className='docs-hub-light' src={row.shot} alt='' width={640} height={360} loading='lazy' decoding='async' />
        <img className='docs-hub-dark' src={row.shotDark} alt='' width={640} height={360} loading='lazy' decoding='async' />
      </span>
      <span className='docs-hub-name'>{row.name}</span>
      <span className='docs-hub-path'>{row.host}</span>
      <span className='docs-hub-desc'>{row.desc}</span>
    </>
  );
  if (isExternalSurface(row)) {
    return (
      <a href={row.href} className='docs-hub-card' data-card=''>
        {body}
      </a>
    );
  }
  return (
    <Link href={row.href} className='docs-hub-card' data-card=''>
      {body}
    </Link>
  );
}

/**
 * Route captures for a docs page, read from the surface registry
 * (src/lib/surfaces.ts): each card shows the page's first fold in the
 * reader's theme, its name, its address and the registry's description.
 */
export default function HubFigures({ ids }: { ids: readonly string[] }) {
  return (
    <div className='docs-hub not-prose'>
      {ids.map((id) => (
        <Card key={id} row={captured(id)} />
      ))}
    </div>
  );
}
