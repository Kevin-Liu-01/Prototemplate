import React from 'react';

import CopyButton from '@/components/blog/figure/CopyButton';

/** One highlighted run of a code line: its text and its color, as Shiki's codeToTokens gives it (gt-cloud keeps the type in CodeDeckMorph). */
export type CodeToken = { text: string; color?: string };

/** Code type for every figure: 13px on phones so diff lines fit, 15px from the sm breakpoint. */
export const CODE =
  'font-mono text-[13px] leading-[22px] sm:text-[15px] sm:leading-[26px]';

/** Inline padding for figure content; on phones it matches the prose gutter plus the rail's 1px border. */
export const FIG_X = 'px-[calc(var(--blog-gutter,12px)+1px)] sm:px-10';

// The figures keep the article graphics' dark palette in both site themes; a post may set its own accent through `palette`.
const PALETTE = {
  '--fig-ground': '#070707',
  '--fig-ink': '#f2f2f0',
  '--fig-muted': '#a1a1aa',
  '--fig-hair': '#3f3f46',
  '--fig-panel': '#0d0d0f',
  '--fig-head': '#121215',
  '--fig-accent': '#0078ff',
  '--fig-accent-line': '#60a5fa',
  '--fig-accent-band': 'rgba(0, 120, 255, 0.16)',
  '--fig-accent-band-strong': 'rgba(0, 120, 255, 0.34)',
  '--fig-hover': 'rgba(242, 242, 240, 0.07)',
  '--fig-red': '#f0524f',
  '--fig-red-band': 'rgba(240, 82, 79, 0.18)',
  '--fig-gutter': '#71717a',
  '--font-mono': 'var(--pt-mono)',
} as React.CSSProperties;

type GroundProps = {
  ground: string;
  label: string;
  testId: string;
  children: React.ReactNode;
  /** A strip under the figure, off the ground, for its data source. */
  source?: React.ReactNode;
  /** Overrides for the palette's `--fig-*` values, such as a post's own accent. */
  palette?: React.CSSProperties;
  /** Draws `ground` at this many CSS px per image pixel, placed at `groundAt`, without the dimming wash. */
  cell?: number;
  groundAt?: React.CSSProperties['backgroundPosition'];
  ref?: React.Ref<HTMLElement>;
} & Omit<React.HTMLAttributes<HTMLElement>, 'children'>;

/** A dithered ground at `ground` (a public path), dimmed, with the live figure on top. */
export function Ground({
  ground,
  label,
  testId,
  children,
  source,
  palette,
  cell,
  groundAt = 'center',
  ...rest
}: GroundProps) {
  return (
    <figure
      {...rest}
      aria-label={label}
      data-testid={testId}
      className={`not-prose relative my-8 overflow-hidden rounded-md bg-(--fig-ground) text-(--fig-ink) max-sm:mx-[calc(50%-50vw)] max-sm:rounded-none [&_.font-mono]:[font-feature-settings:'liga'_0,'calt'_0]`}
      style={{ ...PALETTE, ...palette }}
    >
      <div
        aria-hidden='true'
        className={`absolute inset-0 [image-rendering:pixelated] ${cell ? 'bg-no-repeat' : 'bg-cover'}`}
        style={{
          backgroundImage: cell
            ? `image-set(url(${ground}) ${1 / cell}x)`
            : `url(${ground})`,
          backgroundPosition: groundAt,
        }}
      />
      {cell ? null : (
        <div
          aria-hidden='true'
          className='absolute inset-0 bg-(--fig-ground)/64'
        />
      )}
      <div className={`relative py-8 sm:py-12 ${FIG_X}`}>{children}</div>
      {source}
    </figure>
  );
}

/** One of several states stacked in one grid cell; a hidden state leaves at once and takes no clicks, selection or screen reader focus. */
export function stacked(active: boolean, rise = false): React.CSSProperties {
  return {
    opacity: active ? 1 : 0,
    visibility: active ? 'visible' : 'hidden',
    translate: rise ? (active ? '0 0' : '0 6px') : undefined,
    transitionDuration: active ? undefined : '0ms',
  };
}

/** The name over an unboxed block of code, such as a file path, on the code's line height. */
export const LABEL =
  'font-mono text-[13px] leading-[22px] text-(--fig-muted) sm:text-[14px] sm:leading-[26px]';

/** Pair with `enter`: opacity and a short rise, which composite reliably in WebKit, where an animated clip-path leaves text unpainted. */
export const ENTER =
  'transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none';

/** Brings the active state's block in after `delayMs`, and hides it at once when the state leaves. */
export function enter(active: boolean, delayMs = 0): React.CSSProperties {
  return {
    opacity: active ? 1 : 0,
    translate: active ? '0 0' : '0 6px',
    transitionDuration: active ? undefined : '0ms',
    transitionDelay: active ? `${delayMs}ms` : '0ms',
  };
}

export const codeText = (lines: CodeToken[][]) =>
  lines.map((line) => line.map((t) => t.text).join('')).join('\n');

export function Panel({
  title,
  copy,
  className = '',
  children,
}: {
  title?: React.ReactNode;
  copy?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden rounded-md border border-(--fig-hair) bg-(--fig-panel) ${className}`}
    >
      {title ? (
        <div className='flex h-10 items-center gap-3 border-b border-(--fig-hair) bg-(--fig-head) px-4 font-mono text-[14px] text-(--fig-muted)'>
          {title}
          {copy === undefined ? null : (
            <CopyButton
              value={copy}
              className='-mr-1.5 ml-auto text-(--fig-muted) hover:bg-(--fig-ink)/10 hover:text-(--fig-ink)'
            />
          )}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** A code line that soft-wraps with a hanging indent, so a wrapped row reads as the line it continues. */
export function WrappedLine({ line }: { line: CodeToken[] }) {
  const hang =
    (line
      .map((t) => t.text)
      .join('')
      .match(/^ */)?.[0].length ?? 0) + 2;
  return (
    <span
      className='min-w-0 [overflow-wrap:anywhere] whitespace-pre-wrap'
      style={{ paddingLeft: `${hang}ch`, textIndent: `-${hang}ch` }}
    >
      <Tokens line={line} />
    </span>
  );
}

export function Tokens({ line }: { line: CodeToken[] }) {
  return (
    <>
      {line.map((token, i) => (
        <span key={i} style={{ color: token.color }}>
          {token.text}
        </span>
      ))}
    </>
  );
}

/** The figure's data source, linked, for Ground's `source` strip. */
export function Source({
  label,
  links,
}: {
  label: string;
  links: { href: string; text: string; icon?: React.ReactNode }[];
}) {
  return (
    <div
      className={`relative flex flex-wrap gap-x-3 gap-y-1 border-t border-(--fig-hair) bg-(--fig-ground) py-3 font-mono text-[12px] text-(--fig-muted) sm:text-[13px] ${FIG_X}`}
    >
      <span>{label}</span>
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target='_blank'
          rel='noreferrer'
          className='inline-flex items-center gap-1.5 underline decoration-(--fig-hair) underline-offset-4 hover:text-(--fig-ink) hover:decoration-(--fig-muted)'
        >
          {link.icon}
          {link.text}
        </a>
      ))}
    </div>
  );
}

/** The longest common subsequence of two glyph lists as pairs, index in `b` to index in `a`, for a morph that keeps the glyphs both share (gt-cloud keeps it in CodeDeckMorph). */
export function commonPairs(a: string[], b: string[]): Map<number, number> {
  const dp = Array.from({ length: a.length + 1 }, () =>
    Array.from({ length: b.length + 1 }, () => 0)
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i]![j] =
        a[i] === b[j]
          ? dp[i + 1]![j + 1]! + 1
          : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  const pairs = new Map<number, number>();
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) pairs.set(j++, i++);
    else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}

/**
 * A percentage for an inline style, rounded to four places. The browser
 * keeps six significant digits of a style attribute, so a longer float
 * written on the server reads back differently on the client and React
 * reports a hydration mismatch (Prototemplate's copy only).
 */
export const pct = (n: number) => `${Math.round(n * 1e4) / 1e4}%`;
