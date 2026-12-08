'use client';

import { useRef, useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';

import { LOGO } from '@/lib/logo';
import { onReducedMotionChange, prefersReducedMotion } from '@/lib/reduced-motion';
import { DEFAULT_THEME, onThemeChange, readTheme } from '@/lib/theme';
import { useLayoutWork } from '@/lib/use-layout-work';

import { createGimbalMetal, GROUND, INK } from './gimbal-metal';
import type { GimbalApproach, GimbalEnding, GimbalHandle, GimbalRings, GimbalState, GimbalStyle, GimbalTheme } from './gimbal-metal';

import './GimbalMetal.css';

export type GimbalMetalProps = {
  /** the ending a click runs once the gimbal rests on the logo: the light sweep, the glyphs, a hairline that traces the logo and thickens
      into it, or the metal dithered to ink cell by cell; none holds the logo the rings settle into; alternate takes the light sweep and the
      glyphs in turn */
  ending?: GimbalEnding;
  /** how the rings settle into the logo: together, as the films, or in turn, the frame ring first and the G inside it after a rest */
  approach?: GimbalApproach;
  /** set to bring it into the logo (true) or back to 3D (false) from whatever it is doing, at the speed on screen; a click still turns it
      either way, and onStateChange reports where it heads */
  logo?: boolean;
  /** the ground and the metal's finish; auto follows the page's html[data-theme] */
  theme?: GimbalTheme | 'auto';
  /** the rings turn by themselves at rest; false leaves them still until a hover or a drag */
  autoplay?: boolean;
  /** how fast the rings turn at rest, 1 being the films' idle turn */
  speed?: number;
  /** plain: the rings and the T alone, with a softer shine; full: the frame engraved with its degree scale and the axles between the parted rings */
  rings?: GimbalRings;
  /** how it is drawn. metal: lit and finished, as the films; line: a flat drawing of the mark's own strokes in the logo's ink; ascii: the header's round dots, one to a cell, the glyph ending's glyphs in their cells; chars: the same cells as typed characters on the ASCII loader's ramp, in Katagami Mono */
  variant?: GimbalStyle;
  /** the largest width in CSS pixels; it fills its container up to this */
  size?: number;
  /** what the gimbal is, for assistive technology */
  label?: string;
  /** called as it moves between its states, with the ending it runs */
  onStateChange?: (state: GimbalState, ending: Exclude<GimbalEnding, 'alternate'>) => void;
  className?: string;
};

/** the view the films frame the logo in at rest, in the logo's 256 unit square */
const STILL_VIEW = '-0.6 -0.6 257.2 257.2';

/**
 * The logo as the metal gimbal of the films on /marks/gimbal, drawn live:
 * the same solids, finishes, light and easing, from the same code
 * (src/lib/gimbal). At rest its rings turn slowly, parted, seen from three
 * quarters, and a hover speeds them a little. A drag turns it, and it eases
 * back when let go. A click or a tap, or Enter or Space, brings it into the
 * logo: each ring settles from wherever it stands with no step in its
 * speed, the rings close, the camera comes face on, and an ending turns the
 * metal into the flat logo, a sweep of light or a field of glyphs from the
 * glyph field's eight scripts. `variant` draws the same gimbal, on the same
 * motion, as a flat line drawing in the logo's ink or in the round dots of
 * the dot-matrix header. Another click runs it back to 3D. A click or
 * `logo` in the middle of a move turns it round from the pose on screen,
 * each part at its own speed, so it never jumps. Under
 * reduced motion it is the flat logo, still. It draws only while on screen
 * and releases its WebGL context when it unmounts.
 */
export default function GimbalMetal({ ending = 'alternate', approach = 'together', logo, theme = 'auto', autoplay = true, speed = 1, rings = 'plain', variant = 'metal', size = 560, label = 'The General Translation logo as a metal gimbal. Press to turn it into the logo, and again to bring it back.', onStateChange, className }: GimbalMetalProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<GimbalHandle | null>(null);
  const report = useRef(onStateChange);
  report.current = onStateChange;
  const reduced = useSyncExternalStore(onReducedMotionChange, prefersReducedMotion, () => false);
  const page = useSyncExternalStore(onThemeChange, readTheme, () => DEFAULT_THEME);
  const ground: GimbalTheme = theme === 'auto' ? (page === 'light' ? 'light' : 'dark') : theme;
  const options = { ending, approach, rings, style: variant, theme: ground, autoplay, speed };
  const latest = useRef(options);
  latest.current = options;

  useLayoutWork(
    () => {
      const el = canvas.current;
      if (reduced || !el) return;
      const handle = createGimbalMetal(el, { ...latest.current, onState: (s, e) => report.current?.(s, e) });
      engine.current = handle;
      return () => {
        handle.destroy();
        engine.current = null;
      };
    },
    { dependencies: [reduced] },
  );

  useLayoutWork(
    () => {
      engine.current?.set({ ending, approach, rings, style: variant, theme: ground, autoplay, speed });
    },
    { dependencies: [ending, approach, rings, variant, ground, autoplay, speed] },
  );

  useLayoutWork(
    () => {
      if (logo !== undefined) engine.current?.aim(logo);
    },
    { dependencies: [logo] },
  );

  const style = { '--gimbal-size': `${size}px`, '--gimbal-ground': GROUND[ground] } as CSSProperties;
  if (reduced)
    return (
      <svg className={['gt-gimbal', className].filter(Boolean).join(' ')} style={style} viewBox={STILL_VIEW} role='img' aria-label='The General Translation logo'>
        <rect x='-0.6' y='-0.6' width='257.2' height='257.2' fill={GROUND[ground]} />
        <path d={LOGO.d} fill={INK[ground]} fillRule='nonzero' />
      </svg>
    );
  return <canvas ref={canvas} className={['gt-gimbal', className].filter(Boolean).join(' ')} style={style} role='button' tabIndex={0} aria-label={label} />;
}
