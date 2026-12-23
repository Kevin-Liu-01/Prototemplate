'use client';

import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

type Props = {
  text: string;
  /** Every string this slot can show; the box takes the largest, so retyping never moves the layout. */
  sizes?: readonly string[];
  /** Seconds to wait before erasing, so rows can cascade. */
  delay?: number;
  className?: string;
  lang?: string;
};

/**
 * Text that backspaces the old string and types the new one when `text` changes, timed like the home
 * hero's translate window. React renders only the first string; every later string is written here.
 */
export default function Retype({
  text,
  sizes = [text],
  delay = 0,
  className = '',
  lang,
}: Props) {
  const node = useRef<HTMLSpanElement>(null);
  const shown = useRef(text);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [first] = useState(text);

  useGSAP(
    () => {
      const el = node.current;
      if (!el || shown.current === text) return;
      const write = (s: string) => {
        el.textContent = s;
        shown.current = s;
      };
      timeline.current?.kill();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        write(text);
        return;
      }
      const from = Array.from(shown.current);
      const to = Array.from(text);
      const dial = { n: from.length };
      timeline.current = gsap
        .timeline({ delay, onComplete: () => write(text) })
        .to(dial, {
          n: 0,
          duration: gsap.utils.clamp(0.055, 0.099, from.length * 0.0088),
          ease: 'power1.in',
          onUpdate: () => write(from.slice(0, Math.round(dial.n)).join('')),
        })
        .to(
          dial,
          {
            n: to.length,
            duration: gsap.utils.clamp(0.11, 0.198, to.length * 0.0121),
            ease: 'none',
            onUpdate: () => write(to.slice(0, Math.round(dial.n)).join('')),
          },
          '>+0.015'
        );
    },
    { dependencies: [text] }
  );

  return (
    <span className={`inline-grid ${className}`}>
      {sizes.map((s, i) => (
        <span key={i} aria-hidden className='invisible [grid-area:1/1]'>
          {s}
        </span>
      ))}
      <span
        ref={node}
        lang={lang}
        dir='auto'
        className='justify-self-start [grid-area:1/1]'
      >
        {first}
      </span>
    </span>
  );
}
