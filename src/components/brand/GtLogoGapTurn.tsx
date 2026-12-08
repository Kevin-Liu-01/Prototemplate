'use client';

import { useId, useRef } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

import { gapTurnAt, gapTurnCuts, gapTurnFrame, gapTurnLap } from './GtLogoGapTurn.frame';
import { GT_LOGO_GAP_TURN as T } from './GtLogoGapTurn.geometry';
import { GT_LOGO_MOTION as G } from './GtLogoMotion.geometry';
import { subscribeLogoClock, whileVisible } from './logo-clock';

import './GtLogoMotion.css';
import './GtLogoGapTurn.css';

/**
 * The logo as a globe whose lines turn in their own planes, a loader for a
 * stage of 32 px or more. The meridian and the latitude stay on their own
 * ellipses; once a lap their arcs slide one full turn along them through
 * the logo's gaps at the crossings, which stay, so each line keeps the ink
 * it draws and only its open gaps travel (GtLogoGapTurn.frame.ts). The
 * ring, the bar and the stem never move, and the stem's cut opens only
 * where the latitude is drawn across it. Staggered, the latitude makes
 * its turn and the meridian starts its own just before the latitude lands.
 *
 * Its rest frame is the logo's own path, so a server render, a page without
 * script, reduced motion and the rest beat all show the still logo, and the
 * moving layers at rest match it to within antialiasing. It draws with
 * script on the shared clock (logo-clock.ts), writes three path attributes a
 * frame, and stops out of view. A sibling of GtLogoArmillary, kept beside it
 * for comparison.
 */
export type GtLogoGapTurnProps = {
  /** the drawn box's width and height in CSS pixels, 32 to 256 */
  size?: number;
  /** the loader's text for assistive technology */
  label?: string;
  /** the lines take their turns one after the other, the latitude's then the meridian's, on the geometry's `stagger` timing */
  stagger?: boolean;
  /** draws the frame this many seconds into the lap and does not animate */
  at?: number;
  className?: string;
};

const CUTS = gapTurnCuts(T);
const S = T.stem;
/** rows of the stem drawn whole on either side of the stretch the latitude's cut can reach */
const PATCH_TOP = S.top - 9;
const PATCH_BOTTOM = S.bottom + 9;
const SQUARE = { maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: '256', height: '256' } as const;

export default function GtLogoGapTurn({ size = 56, label = 'Loading', stagger = false, at, className }: GtLogoGapTurnProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const first = at === undefined ? { moving: false, ...gapTurnAt(T, 0) } : gapTurnFrame(T, at, stagger);

  const rootRef = useRef<HTMLSpanElement>(null);
  const meridianRef = useRef<SVGPathElement>(null);
  const latitudeRef = useRef<SVGPathElement>(null);
  const cutRef = useRef<SVGPathElement>(null);

  useMountEffect(() => {
    const root = rootRef.current;
    if (at !== undefined || !root) return;
    const lap = gapTurnLap(T, stagger);
    const live = { t: 0, last: -1, moving: false };
    const draw = (t: number) => {
      const frame = gapTurnFrame(T, t, stagger);
      if (frame.moving) {
        meridianRef.current?.setAttribute('d', frame.meridian);
        latitudeRef.current?.setAttribute('d', frame.latitude);
        cutRef.current?.setAttribute('d', frame.stemCut);
      }
      if (frame.moving !== live.moving) {
        live.moving = frame.moving;
        if (frame.moving) root.setAttribute('data-moving', '');
        else root.removeAttribute('data-moving');
      }
    };
    const tick = (now: number) => {
      const dt = live.last < 0 ? 0 : Math.min(0.1, now - live.last);
      live.last = now;
      live.t = (live.t + dt) % lap;
      draw(live.t);
    };
    return whileVisible(root, () => {
      live.last = -1;
      const stop = subscribeLogoClock(tick);
      return () => {
        stop();
        /* out of view or reduced: back to the still logo, which the next lap starts from */
        live.t = 0;
        draw(0);
      };
    });
  });

  const root = className ? `gt-logo-motion gt-logo-gap-turn ${className}` : 'gt-logo-motion gt-logo-gap-turn';
  const stemWidth = S.right - S.left;
  return (
    <span ref={rootRef} className={root} role='status' aria-live='polite' data-moving={first.moving ? '' : undefined}>
      <svg viewBox={G.viewBox} width={size} height={size} fill='currentColor' aria-hidden='true' focusable='false'>
        <defs>
          <path id={id('logo')} fillRule={G.rest.fillRule} d={G.rest.d} />
          {/* the fillets where the bar meets the stem, cut from the logo itself */}
          <clipPath id={id('fillets')}>
            <rect x={S.left - 12.5} y='134.5' width='13' height='13' />
            <rect x={S.right - 0.5} y='134.5' width='13' height='13' />
          </clipPath>
          {/* the stem is cut by the latitude widened by the logo's gap, wherever the latitude is drawn */}
          <mask id={id('stem')} {...SQUARE}>
            <rect width='256' height='256' fill='#fff' />
            <path ref={cutRef} d={first.stemCut} fill='#000' />
          </mask>
          {/* the logo's gaps beside the crossings, which stay while the arcs slide through them */}
          <mask id={id('meridian-cuts')} {...SQUARE}>
            <rect width='256' height='256' fill='#fff' />
            <path d={CUTS.meridian} fill='#000' />
          </mask>
          <mask id={id('latitude-cuts')} {...SQUARE}>
            <rect width='256' height='256' fill='#fff' />
            <path d={CUTS.latitude} fill='#000' />
          </mask>
        </defs>
        <path className='gt-logo-gap-turn-rest' fillRule={G.rest.fillRule} d={G.rest.d} />
        <g className='gt-logo-motion-move gt-logo-gap-turn-move'>
          <path fillRule='evenodd' d={G.ring.d} />
          <path d={T.bar} />
          <use href={`#${id('logo')}`} clipPath={`url(#${id('fillets')})`} />
          <rect x={S.left} y='128' width={stemWidth} height={PATCH_TOP + 1 - 128} />
          <rect x={S.left} y={PATCH_TOP} width={stemWidth} height={PATCH_BOTTOM - PATCH_TOP} mask={`url(#${id('stem')})`} />
          <rect x={S.left} y={PATCH_BOTTOM - 1} width={stemWidth} height={S.end - PATCH_BOTTOM + 1} />
          <path ref={meridianRef} d={first.meridian} mask={`url(#${id('meridian-cuts')})`} />
          <path ref={latitudeRef} d={first.latitude} mask={`url(#${id('latitude-cuts')})`} />
        </g>
      </svg>
      <span className='gt-logo-motion-label'>{label}</span>
    </span>
  );
}
