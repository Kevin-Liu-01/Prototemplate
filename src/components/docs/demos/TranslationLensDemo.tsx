'use client';

import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import { createTranslationLens, type TranslationLens } from '@/lib/translation-lens';
import { useLayoutWork } from '@/lib/use-layout-work';

import { Choice } from './controls';
import { useBox, useFrameLoop } from './dither-lab/hooks';
import { readToken, useReducedMotion, useTheme } from './hooks';
import { ORDER, WORDS, type Loc } from './launch-words';
import Plate from './Plate';

type Target = Exclude<Loc, 'en'>;
const TARGETS = ORDER.filter((loc): loc is Target => loc !== 'en');

/** Seconds the glass takes from one side of the stage to the other. */
const PASS = 7;

type StageProps = { target: Target; onPass: () => void };

function LensStage({ target, onPass }: StageProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const box = useBox();
  const canvas = useRef<HTMLCanvasElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const lens = useRef<TranslationLens | null>(null);
  const at = useRef({ x: -1, y: -1 });
  /* where the reader holds the glass, or null while it crosses on its own */
  const held = useRef<{ x: number; y: number } | null>(null);
  const pass = useRef({ dir: 1, last: 0 });
  const radius = Math.round(Math.min(104, box.w * 0.17));

  useLayoutWork(
    () => {
      const el = canvas.current;
      const text = line.current;
      if (!el || !text || radius < 20) return;
      const next = createTranslationLens(el, radius);
      if (!next) return;
      let live = true;
      const word = WORDS[target] ?? { text: '', lang: target };
      const { fontFamily, fontSize } = getComputedStyle(text);
      const dress = () => {
        if (!live) return;
        const stage = el.getBoundingClientRect();
        const rect = text.getBoundingClientRect();
        next.resize(stage.width, stage.height);
        next.setColors({ ink: readToken(el, '--dmo-accent', 'rgb(47, 92, 224)'), paper: readToken(el, '--dmo-ground', 'rgb(255, 255, 255)') });
        next.setLine({
          text: word.text,
          rtl: word.rtl,
          family: fontFamily,
          centre: { x: rect.left - stage.left + rect.width / 2, y: rect.top - stage.top + rect.height / 2 },
          width: rect.width,
          size: parseFloat(fontSize),
        });
        if (at.current.x < 0) at.current = { x: box.w * 0.34, y: box.h / 2 };
        next.draw(at.current.x, at.current.y);
        lens.current = next;
      };
      void document.fonts.load(`500 40px ${fontFamily}`, word.text).then(dress, dress);
      return () => {
        live = false;
      };
    },
    { dependencies: [box.w, box.h, radius, target, theme], revertOnUpdate: true }
  );

  useFrameLoop(
    box.el,
    (now) => {
      const dt = Math.min(0.05, (now - pass.current.last) / 1000);
      pass.current.last = now;
      const p = at.current;
      if (held.current) {
        const ease = 1 - Math.exp(-dt * 14);
        p.x += (held.current.x - p.x) * ease;
        p.y += (held.current.y - p.y) * ease;
      } else {
        const out = radius * 1.4;
        p.x += pass.current.dir * dt * ((box.w + 2 * out) / PASS);
        p.y += (box.h / 2 - p.y) * (1 - Math.exp(-dt * 3));
        /* off the stage the language can change without being seen */
        if ((pass.current.dir > 0 && p.x > box.w + out) || (pass.current.dir < 0 && p.x < -out)) {
          pass.current.dir *= -1;
          onPass();
        }
      }
      lens.current?.draw(p.x, p.y);
    },
    true,
    60
  );

  const hold = (x: number, y: number) => {
    held.current = { x: Math.min(box.w, Math.max(0, x)), y: Math.min(box.h, Math.max(0, y)) };
    if (reduced) {
      at.current = { ...held.current };
      lens.current?.draw(at.current.x, at.current.y);
    }
  };

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    hold(event.clientX - rect.left, event.clientY - rect.top);
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const dx = event.key === 'ArrowRight' ? 16 : event.key === 'ArrowLeft' ? -16 : 0;
    const dy = event.key === 'ArrowDown' ? 16 : event.key === 'ArrowUp' ? -16 : 0;
    if (!dx && !dy) return;
    event.preventDefault();
    const from = held.current ?? at.current;
    hold(from.x + dx, from.y + dy);
  };

  return (
    <div
      aria-label='Lens. Move the pointer over the line, or use the arrow keys.'
      className='dmo-lens'
      ref={box.ref}
      role='application'
      tabIndex={0}
      onBlur={() => (held.current = null)}
      onKeyDown={onKey}
      onPointerDown={onPointer}
      onPointerLeave={() => (held.current = null)}
      onPointerMove={onPointer}
    >
      <p ref={line}>{WORDS.en?.text}</p>
      <canvas aria-hidden='true' className='dmo-fill' ref={canvas} />
    </div>
  );
}

/**
 * One line of real text with a glass that crosses it: inside the glass the
 * line is in another language, and each crossing brings the next one. The
 * pointer or the arrow keys take the glass, and it goes back to crossing
 * when they let go.
 */
export default function TranslationLensDemo() {
  const [target, setTarget] = useState<Target>('ja');
  const [touring, setTouring] = useState(true);
  return (
    <Plate
      controls={
        <Choice
          label='Language'
          options={TARGETS.map((loc) => ({ value: loc, label: loc }))}
          value={target}
          onChange={(next) => {
            setTouring(false);
            setTarget(next);
          }}
        />
      }
      height={300}
      label='A line of text and a lens that shows it in another language'
      lazy
      moves
      phoneHeight={200}
      tag='createTranslationLens(canvas, radius)'
    >
      <LensStage
        target={target}
        onPass={() => {
          if (touring) setTarget((now) => TARGETS[(TARGETS.indexOf(now) + 1) % TARGETS.length] ?? now);
        }}
      />
    </Plate>
  );
}
