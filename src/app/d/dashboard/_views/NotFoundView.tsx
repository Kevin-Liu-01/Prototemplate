'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { artifactFor } from '../_lib/philology';
import { BASE } from '../_lib/routes';
import PictureField from '../_components/PictureField';

/** A URL that names nothing this user can open, beside an artifact from the history of writing. */
export default function NotFoundView() {
  const pathname = usePathname();
  const artifact = artifactFor(pathname);
  return (
    <div className='grid grid-cols-[minmax(0,1fr)] gap-10 pt-4 lg:min-h-[calc(100dvh-220px)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'>
      <div className='max-w-prose'>
        <h1 className='text-[30px] leading-[1.15] font-medium tracking-[-0.03em]'>Page not found</h1>
        <p className='text-(--ink-2) mt-3 text-[15px]'>
          It may have moved, or you may not have access to it.{' '}
          <Link href={BASE} className='text-foreground underline underline-offset-4'>
            Go to your workspaces
          </Link>
        </p>
      </div>
      <figure className='flex h-[56vh] min-h-0 flex-col gap-2 lg:h-auto'>
        <PictureField
          key={artifact.name}
          src={`/brand/mood/mood-${artifact.name}.jpg`}
          focusX={artifact.focusX}
          className='text-foreground min-h-0 w-full flex-1 opacity-70 [image-rendering:pixelated] dark:opacity-[0.62]'
        />
        <figcaption className='text-(--titanium) flex items-baseline justify-between gap-3 text-[11px] leading-4'>
          <span className='text-(--ink-2) truncate'>{artifact.title}</span>
          <span className='truncate italic'>{artifact.credit}</span>
        </figcaption>
      </figure>
    </div>
  );
}
