import React from 'react';

import { CODE } from '@/components/blog/figure/figure';

export type Tone = 'accent' | 'red';

const LINE: Record<Tone, string> = {
  accent: 'var(--fig-accent-line)',
  red: 'var(--fig-red)',
};
const FILL: Record<Tone, string> = {
  accent: 'var(--fig-accent-band-strong)',
  red: 'var(--fig-red-band)',
};
const FADE =
  'transition-[background-color,box-shadow,color] duration-300 motion-reduce:transition-none';

/** The cover's boxed token: a 2px ring and a band fill, drawn outside the text so lighting it never moves a glyph. */
export const boxStyle = (
  on: boolean,
  tone: Tone = 'accent'
): React.CSSProperties => ({
  boxShadow: `0 0 0 2px ${on ? LINE[tone] : 'transparent'}`,
  backgroundColor: on ? FILL[tone] : 'transparent',
});

/** A boxed text token's shape: the ring clears the glyphs by a quarter em, padded the same lit or unlit so lighting never moves text. */
export const BOX_CLASS = `rounded-md px-[0.25em] [box-decoration-break:clone] ${FADE}`;

export function Boxed({
  on = true,
  tone = 'accent',
  children,
}: {
  on?: boolean;
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span className={BOX_CLASS} style={boxStyle(on, tone)}>
      {children}
    </span>
  );
}

/** `text` with the first `needle` in it boxed, or plain when there is no needle. */
export function marked(
  text: string,
  needle: string | null | undefined,
  { on = true, tone = 'accent' }: { on?: boolean; tone?: Tone } = {}
) {
  const at = needle ? text.indexOf(needle) : -1;
  if (!needle || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Boxed on={on} tone={tone}>
        {needle}
      </Boxed>
      {text.slice(at + needle.length)}
    </>
  );
}

export type Link = { on: boolean; tone?: Tone };

/** A vertical thread with a 12px square at each end, centred in its cell. */
export function Thread({
  on,
  tone = 'accent',
  className = '',
}: Link & { className?: string }) {
  const color = on ? LINE[tone] : 'var(--fig-hair)';
  return (
    <div aria-hidden='true' className={`relative z-10 h-10 ${className}`}>
      <span
        className={`absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 ${FADE}`}
        style={{ backgroundColor: color }}
      />
      {['top-0 -translate-y-1/2', 'bottom-0 translate-y-1/2'].map((at) => (
        <span
          key={at}
          className={`absolute left-1/2 size-3 -translate-x-1/2 border-2 ${at} ${FADE}`}
          style={{
            borderColor: color,
            backgroundColor: on ? color : 'var(--fig-ground)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * One plate splitting into two, each joined to it by a thread. With `stack`, phones show the three in a column,
 * the second thread running from the left plate to the right one.
 */
export function Fork({
  top,
  left,
  right,
  leftLink,
  rightLink,
  stack = false,
  cols = 'sm:grid-cols-2',
}: {
  top: React.ReactNode;
  left: React.ReactNode;
  right: React.ReactNode;
  leftLink: Link;
  rightLink: Link;
  stack?: boolean;
  /** The two columns from the sm breakpoint, as a literal Tailwind class, shared by the threads and the plates. */
  cols?: string;
}) {
  const two = stack ? cols : `grid-cols-2 ${cols}`;
  return (
    <div>
      {top}
      <div
        className={`${stack ? 'hidden sm:grid' : 'grid'} ${two} gap-x-3 sm:gap-x-6`}
      >
        <Thread {...leftLink} />
        <Thread {...rightLink} />
      </div>
      {stack ? <Thread {...leftLink} className='sm:hidden' /> : null}
      <div className={`grid ${two} gap-x-3 sm:gap-x-6`}>
        {left}
        {stack ? <Thread {...rightLink} className='sm:hidden' /> : null}
        {right}
      </div>
    </div>
  );
}

export type Mark = { needle: string; on: boolean; tone?: Tone };

/** `text` with the first match of each mark's needle boxed, lit while the mark is on. */
export function marks(text: string, list: Mark[]) {
  const found = list
    .map((m) => ({ ...m, at: text.indexOf(m.needle) }))
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const m of found) {
    if (m.at < from) continue;
    out.push(text.slice(from, m.at));
    out.push(
      <Boxed key={m.at} on={m.on} tone={m.tone}>
        {m.needle}
      </Boxed>
    );
    from = m.at + m.needle.length;
  }
  out.push(text.slice(from));
  return out;
}

/** A titled plate of code that keeps its line breaks and wraps long lines. */
export function codeClass(extra = '') {
  return `block px-4 py-3 whitespace-pre-wrap [overflow-wrap:anywhere] ${extra}`;
}

/** A run of a code line; `box` draws the token that the thread joins across plates. */
export type Seg = {
  text: string;
  box?: boolean;
  tone?: 'ink' | 'muted' | 'red' | 'accent';
};
export type CodeLine = { segs: Seg[]; aside?: React.ReactNode; band?: boolean };

const COLOR_FADE =
  'transition-colors duration-300 motion-reduce:transition-none';

const TONE = {
  ink: 'text-(--fig-ink)',
  muted: 'text-(--fig-muted)',
  red: 'text-(--fig-red)',
  accent: 'text-(--fig-accent-line)',
};
/** The centre of code line `line` (0-based) in a titled Panel: its 1px border, 40px title bar, 1px rule and 12px padding. */
export const lineY = (line: number) => `calc(54px + var(--lh) * ${line + 0.5})`;

/** As `lineY` for a CodeBody with a `wide` layout: line `narrow` on a phone and line `wide` from the sm breakpoint, inside Threaded. */
export const lineYs = (narrow: number, wide: number) =>
  `calc(54px + var(--lh) * (${narrow + 0.5} + var(--wide) * ${wide - narrow}))`;

/** Plain text as lines, with the first match of `token` boxed. */
export function codeLines(
  text: string,
  token?: string,
  tone: Seg['tone'] = 'ink'
): CodeLine[] {
  let found = false;
  return text.split('\n').map((l) => {
    const at = token && !found ? l.indexOf(token) : -1;
    if (at < 0) return { segs: [{ text: l || ' ', tone }] };
    found = true;
    return {
      segs: [
        { text: l.slice(0, at), tone },
        { text: token!, tone, box: true },
        { text: l.slice(at + token!.length), tone },
      ],
    };
  });
}

/** The line holding the boxed token, or 0. */
export const boxedLine = (lines: CodeLine[]) =>
  Math.max(
    0,
    lines.findIndex((l) => l.segs.some((s) => s.box))
  );

/** A Panel's code body: one row per line at the figure's code size, never wrapped, the boxed token lit while `lit`; `wide` replaces `lines` from the sm breakpoint. */
export function CodeBody({
  lines,
  wide,
  lit,
  rows,
  lang,
}: {
  lines: CodeLine[];
  wide?: CodeLine[];
  lit: boolean;
  /** Reserve this many lines, so states with fewer lines keep the panel's height. */
  rows?: number;
  lang?: string;
}) {
  return (
    <div
      lang={lang}
      className={`overflow-x-auto px-4 py-3 ${CODE}`}
      style={
        rows ? { minHeight: `calc(var(--lh) * ${rows} + 24px)` } : undefined
      }
    >
      {(wide ? [lines, wide] : [lines]).map((set, k) => (
        <div
          key={k}
          className={wide ? (k ? 'max-sm:hidden' : 'sm:hidden') : undefined}
        >
          {set.map((l, i) => (
            <div
              key={i}
              className={`-mx-4 flex justify-between gap-4 px-4 whitespace-pre ${COLOR_FADE} ${l.band && lit ? 'bg-(--fig-accent-band)' : ''}`}
            >
              <span>
                {l.segs.map((s, j) => (
                  <span
                    key={j}
                    className={`${TONE[s.tone ?? 'ink']} ${s.box ? BOX_CLASS : ''}`}
                    style={
                      s.box
                        ? boxStyle(lit, s.tone === 'red' ? 'red' : 'accent')
                        : undefined
                    }
                  >
                    {s.text}
                  </span>
                ))}
              </span>
              {l.aside}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export type ThreadRow = {
  key: string;
  /** Where the thread may meet this row, as CSS lengths from the row's top; `lineY` gives a code line's centre. */
  marks: string[];
  /** The mark the thread meets now, or null. */
  lit: number | null;
  children: React.ReactNode;
};

/** Rows joined down the left by one thread, with a square and a stub where it meets each row; a state change only recolours it. */
export function Threaded({
  rows,
  on,
  delayStep = 180,
}: {
  rows: ThreadRow[];
  on: boolean;
  delayStep?: number;
}) {
  return (
    <div className='grid [--lh:22px] [--wide:0] sm:[--lh:26px] sm:[--wide:1]'>
      {rows.map((r, i) => {
        const first = i === 0;
        const last = i === rows.length - 1;
        const top = first ? r.marks[0]! : '0px';
        const bottom = last ? r.marks.at(-1)! : null;
        const delay = { transitionDelay: on ? `${i * delayStep}ms` : '0ms' };
        return (
          <div
            key={r.key}
            className={`grid grid-cols-[14px_minmax(0,1fr)] gap-x-2.5 sm:grid-cols-[20px_minmax(0,1fr)] sm:gap-x-3 ${last ? '' : 'pb-5'}`}
          >
            <div aria-hidden='true' className='relative'>
              <span
                className={`absolute left-1/2 w-0.5 -translate-x-1/2 ${COLOR_FADE} ${on ? 'bg-(--fig-accent-line)' : 'bg-(--fig-hair)'}`}
                style={{
                  top,
                  ...(bottom
                    ? { height: `calc(${bottom} - ${top})` }
                    : { bottom: '-1.25rem' }),
                  ...delay,
                }}
              />
              {r.marks.map((y, k) => {
                const hit = on && r.lit === k;
                return (
                  <React.Fragment key={k}>
                    <span
                      className={`absolute left-1/2 h-0.5 w-[calc(50%+10px)] sm:w-[calc(50%+12px)] ${COLOR_FADE} ${hit ? 'bg-(--fig-accent-line)' : 'bg-transparent'}`}
                      style={{ top: `calc(${y} - 1px)`, ...delay }}
                    />
                    <span
                      className={`absolute left-1/2 size-3 -translate-x-1/2 border-2 ${COLOR_FADE} ${hit ? 'border-(--fig-accent-line) bg-(--fig-accent-line)' : 'border-(--fig-hair) bg-(--fig-ground)'}`}
                      style={{ top: `calc(${y} - 6px)`, ...delay }}
                    />
                  </React.Fragment>
                );
              })}
            </div>
            <div className='min-w-0'>{r.children}</div>
          </div>
        );
      })}
    </div>
  );
}
