'use client';

import type { FocusEvent, PointerEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

/**
 * The index's one moving part: the pane beside the list shows the row the
 * reader points at, tabs to, or scrolls past the read line, 40 percent down
 * the stage. Rows carry what the pane needs as data attributes, so the rows
 * stay server markup; a row names either a capture (its light and dark
 * files) or one of the figures the server rendered into the pane. The pane
 * keeps its box, so a swap never moves the page. The pane comes first in
 * the document, so the first copy of each figure's hatch pattern is the one
 * that paints. On a narrow stage the pane is clipped away and the observer
 * does nothing.
 */

type Preview = { id: string; name: string; line: string; light?: string; dark?: string };

function read(el: HTMLElement): Preview {
  const d = el.dataset;
  return { id: d.pv ?? '', name: d.pvName ?? '', line: d.pvLine ?? '', light: d.pvLight, dark: d.pvDark };
}

export function IndexPane({ first, figures, children }: { first: Preview; figures: ReactNode; children: ReactNode }) {
  const [cur, setCur] = useState<Preview>(first);
  const body = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLElement>(null);

  const show = (row: HTMLElement) => setCur((prev) => (prev.id === row.dataset.pv ? prev : read(row)));

  const pick = (target: EventTarget) => {
    if (!(target instanceof Element)) return;
    const row = target.closest<HTMLElement>('[data-pv]');
    if (row) show(row);
  };

  useMountEffect(() => {
    const el = body.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if ((pane.current?.offsetWidth ?? 0) < 2) return;
        const hit = entries.filter((e) => e.isIntersecting).pop();
        if (hit) show(hit.target as HTMLElement);
      },
      { root: el.closest('.pt-scroll'), rootMargin: '-40% 0px -59% 0px' },
    );
    for (const row of el.querySelectorAll<HTMLElement>('.hm-list [data-pv]')) io.observe(row);
    return () => io.disconnect();
  });

  return (
    <div
      ref={body}
      className='hm-body'
      onPointerOver={(e: PointerEvent) => pick(e.target)}
      onFocus={(e: FocusEvent) => pick(e.target)}
    >
      <aside ref={pane} className='hm-pane' aria-hidden='true'>
        <div className='hm-pane-in'>
          <div className='hm-pane-view' data-cur={cur.id} data-kind={cur.light ? 'shot' : 'fig'}>
            {cur.light ? (
              /* keyed by the file, so a slow image never sits under the next row's name */
              <span key={cur.light} className='hm-shot hm-pane-shot'>
                <img className='is-light' src={cur.light} alt='' decoding='async' />
                {cur.dark && cur.dark !== cur.light ? <img className='is-dark' src={cur.dark} alt='' decoding='async' /> : null}
              </span>
            ) : null}
            <div className='hm-pane-figs'>{figures}</div>
          </div>
          <p className='hm-pane-name'>{cur.name}</p>
          <p className='hm-pane-line'>{cur.line}</p>
        </div>
      </aside>
      <div className='hm-list'>{children}</div>
    </div>
  );
}
