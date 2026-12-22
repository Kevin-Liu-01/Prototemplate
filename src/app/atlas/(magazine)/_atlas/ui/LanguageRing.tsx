'use client';

import Link from 'gt-next/link';
import { useGT, useLocale } from 'gt-next';
import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { ATLAS } from '../links';
import { langLabel, LANGS } from '../stories';

type Props = {
  onPeek: (code: string | null) => void;
  children: ReactNode;
};

/** How long the pointer rests on a code before the globe turns to it, and off the ring before it turns back, in ms. */
const PEEK_MS = 140;
const UNPEEK_MS = 220;

/** The ring's step between languages, in degrees. */
const STEP = 360 / LANGS.length;

const indexOf = (code: string) =>
  Math.max(
    0,
    LANGS.findIndex((l) => l.code === code)
  );

/** The shortest turn, in degrees, that brings the language at `to` to where the one at `from` stands. */
function shortest(from: number, to: number): number {
  return (((((from - to) * STEP) % 360) + 540) % 360) - 180;
}

/* The page's language, as codes round the globe's dial (front-page.css,
   .gtp-ring), each a link to the front page in its language (/es/atlas), so
   the dial's ring has a use: the page's code stands at the dial's right;
   under the pointer, in focus, or on a tap of that code, the others stand
   out round it; a pick opens the front page in its language, and when the
   language changes the ring turns the short way until its code is at the
   right, and the others fold back into the rim. While it is open its hit area runs out to the codes, so the
   pointer can cross from the dial to any of them; resting on a code turns
   the globe to its city (onPeek), after a short wait so a pointer that
   passes over the codes does not spin it; the dial's tick ring turns so a
   long tick points at the pointer. Each code's name is its own
   language's name for itself, for a screen reader. `children` is the globe
   in its dial. */
export default function LanguageRing({ onPeek, children }: Props) {
  const t = useGT();
  /** The page's language. */
  const value = useLocale();
  const dial = useRef<HTMLDivElement>(null);
  const aim = useRef({ turn: 0, frame: 0 });
  // the dial's tick ring turns the short way until a long tick (one every 90 degrees, one at the right at rest) points at
  // the pointer, or back to the chosen language at the right; once a frame at most
  const point = (x?: number, y?: number) => {
    cancelAnimationFrame(aim.current.frame);
    aim.current.frame = requestAnimationFrame(() => {
      const el = dial.current;
      if (!el) return;
      let target = 0;
      if (x !== undefined && y !== undefined) {
        const b = el.getBoundingClientRect();
        target =
          (Math.atan2(y - (b.top + b.height / 2), x - (b.left + b.width / 2)) *
            180) /
          Math.PI;
      }
      aim.current.turn +=
        ((((target - aim.current.turn) % 90) + 135) % 90) - 45;
      el.style.setProperty('--point', `${aim.current.turn.toFixed(1)}deg`);
    });
  };
  const peekTimer = useRef(0);
  const peek = (code: string | null) => {
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(
      () => onPeek(code),
      code ? PEEK_MS : UNPEEK_MS
    );
  };
  // the ring's turn follows the chosen language, however it was chosen, the short way round
  const [ring, setRing] = useState({
    code: value,
    turn: -indexOf(value) * STEP,
  });
  if (ring.code !== value)
    setRing({
      code: value,
      turn: ring.turn + shortest(indexOf(ring.code), indexOf(value)),
    });
  // folded after a pick until the pointer leaves; opened on a touch screen by a tap on the chosen code
  const [shut, setShut] = useState(false);
  const [tapped, setTapped] = useState(false);
  return (
    <div
      ref={dial}
      className='gtp-dial'
      data-open={tapped || undefined}
      data-shut={shut || undefined}
      onPointerMove={(e) => point(e.clientX, e.clientY)}
      onPointerLeave={() => {
        setShut(false);
        peek(null);
        point();
      }}
    >
      {children}
      <nav className='gtp-ring' aria-label={t`Language`}>
        {LANGS.map((l, i) => {
          const on = l.code === value;
          return (
            <Link
              key={l.code}
              href={ATLAS}
              locale={l.code}
              hrefLang={l.code}
              // fetched ahead when the pointer rests on it (onPeek), not as the ring renders
              prefetch={false}
              aria-current={on ? 'page' : undefined}
              aria-label={l.name}
              className='gtp-ring-code'
              data-testid={`atlas-ring-${l.code}`}
              style={
                {
                  '--a': `${i * STEP + ring.turn}deg`,
                  '--k': (i - indexOf(value) + LANGS.length) % LANGS.length,
                } as CSSProperties
              }
              onPointerEnter={() => peek(l.code)}
              onPointerLeave={() => peek(null)}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                if (on) {
                  // the page's own code opens the ring round it on a tap, and links nowhere
                  e.preventDefault();
                  setShut(false);
                  setTapped((t) => !t);
                  return;
                }
                setShut(true);
                setTapped(false);
                window.clearTimeout(peekTimer.current);
                onPeek(null);
              }}
            >
              {langLabel(l.code)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
