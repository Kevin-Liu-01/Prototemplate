'use client';

import { useRef, useState } from 'react';

import { tokenize } from '@/app/d/toolchain/sections/code';
import GlyphMorph from '@/components/shared/GlyphMorph';
import { useLayoutWork } from '@/lib/use-layout-work';

import { Choice, Toggle } from './controls';
import { useReducedMotion } from './hooks';
import Plate from './Plate';

const CODE = [
  `// Wrap JSX in <T> to translate it
<T>
  <p>Hello, world!</p>
</T>`,
  `// Put dynamic values in <Var>
<T>
  <p>Hello, <Var>{name}</Var>!</p>
</T>`,
  `// Format numbers with <Num>
<T>
  <p>You have <Num>{count}</Num> messages.</p>
</T>`,
  `// Translate plain strings with useGT
const gt = useGT();
<p>{gt('Hello, world!')}</p>`,
] as const;

/* Hindi is shaped, so it fades whole instead of splitting into glyphs. */
const WORDS = [
  { text: 'Settings', lang: 'en' },
  { text: 'Einstellungen', lang: 'de' },
  { text: 'Paramètres', lang: 'fr' },
  { text: 'Configuración', lang: 'es' },
  { text: 'Настройки', lang: 'ru' },
  { text: '設定', lang: 'ja' },
  { text: 'सेटिंग्स', lang: 'hi' },
] as const;

const BEAT_MS = 3200;

type Mode = 'code' | 'words';

function CodeSample({ code }: { code: string }) {
  return (
    <pre className='dmo-gm-code'>
      {code.split('\n').map((line, i) => (
        <div data-morph-lane={line.startsWith('//') ? 'comment' : undefined} key={i}>
          {tokenize(line).map((token, j) => (
            <span className={`dmo-gm-${token.k}`} key={j}>
              {token.v}
            </span>
          ))}
          {line.length === 0 ? ' ' : null}
        </div>
      ))}
    </pre>
  );
}

function Clock({ on, onBeat }: { on: boolean; onBeat: () => void }) {
  const box = useRef<HTMLSpanElement>(null);
  const beat = useRef(onBeat);
  beat.current = onBeat;
  useLayoutWork(
    () => {
      const el = box.current;
      if (!on || !el) return;
      let visible = true;
      const timer = window.setInterval(() => {
        if (visible && !document.hidden) beat.current();
      }, BEAT_MS);
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
      });
      io.observe(el);
      return () => {
        window.clearInterval(timer);
        io.disconnect();
      };
    },
    { dependencies: [on], revertOnUpdate: true },
  );
  return <span aria-hidden className='dmo-gm-clock' ref={box} />;
}

/**
 * GlyphMorph, live: one code block or one word changes into the next
 * character by character. Shared characters slide to their new place, the
 * rest fade out where they stood and fade in where they land, and the
 * settled text is the real text at full ink. The host owns the clock.
 */
export default function GlyphMorphDemo() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>('code');
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const count = mode === 'code' ? CODE.length : WORDS.length;
  const word = WORDS[index % WORDS.length] ?? WORDS[0];

  return (
    <Plate
      controls={
        <>
          <Choice
            label='Text'
            options={[
              { value: 'code', label: 'Code' },
              { value: 'words', label: 'Words' },
            ]}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setIndex(0);
            }}
          />
          <Choice
            label='Step'
            options={Array.from({ length: count }, (_, i) => ({
              value: String(i),
              label: mode === 'code' ? String(i + 1).padStart(2, '0') : (WORDS[i]?.lang ?? ''),
            }))}
            value={String(index % count)}
            onChange={(next) => {
              setAuto(false);
              setIndex(Number(next));
            }}
          />
          <Toggle
            disabled={reduced}
            label='Auto'
            pressed={auto && !reduced}
            title='Advance one step every 3.2 seconds'
            onChange={setAuto}
          />
        </>
      }
      height={250}
      label='A code sample and a translated word that change into the next one character by character'
      lazy
      moves
      phoneHeight={250}
      stageClassName='dmo-gm'
      tag='<GlyphMorph value={step} />'
    >
      <Clock on={auto && !reduced} onBeat={() => setIndex((i) => (i + 1) % count)} />
      {mode === 'code' ? (
        <GlyphMorph className='dmo-gm-card' value={`code-${index % count}`}>
          <CodeSample code={CODE[index % count] ?? CODE[0]} />
        </GlyphMorph>
      ) : (
        <GlyphMorph className='dmo-gm-word' value={`word-${index % count}`}>
          <span lang={word.lang}>{word.text}</span>
        </GlyphMorph>
      )}
    </Plate>
  );
}
