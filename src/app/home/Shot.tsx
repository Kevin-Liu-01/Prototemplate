import { cn } from '@/lib/cn';

import type { Pair } from './cells';

/**
 * A capture in the page's theme: the light and the dark cut stacked in one
 * box, the stylesheet showing the one that matches html[data-theme]. The
 * box carries its aspect ratio, so nothing shifts while the image loads.
 */
export function Shot({ pair, className, eager = false }: { pair: Pair; className?: string; eager?: boolean }) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <span className={cn('hm-shot', className)} aria-hidden='true'>
      <img className='is-light' src={pair.light} alt='' loading={loading} decoding='async' draggable={false} />
      {pair.dark !== pair.light ? (
        <img className='is-dark' src={pair.dark} alt='' loading={loading} decoding='async' draggable={false} />
      ) : null}
    </span>
  );
}
