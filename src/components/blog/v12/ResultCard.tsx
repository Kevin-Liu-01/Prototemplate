'use client';

import React, { useRef, useState } from 'react';
import {
  ArrowDownTrayIcon,
  ClockIcon,
  CpuChipIcon,
  CubeIcon,
  DocumentIcon,
  ServerIcon,
  WindowIcon,
} from '@heroicons/react/16/solid';
import { T, useLocale } from 'gt-next';

import { useMountEffect } from '@/lib/use-mount-effect';

import { DITHER_MUTED } from '@/components/blog/figure/dither';
import { decimals } from '@/components/blog/v12/results';

import type { Result } from '@/components/blog/v12/results';

const GROW =
  'transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

/** True once `ref`'s element has scrolled into view; it stays true. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useMountEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -25% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });
  return { ref, seen };
}

const ICONS: Record<string, typeof CubeIcon> = {
  'strings-server': ServerIcon,
  'strings-browser': WindowIcon,
  'components-server': ServerIcon,
  'components-browser': WindowIcon,
  next: CubeIcon,
  vite: CubeIcon,
  blocking: ClockIcon,
  memory: CpuChipIcon,
  'next-page': DocumentIcon,
  'next-response': ClockIcon,
  'spa-visit': ArrowDownTrayIcon,
};

const ENTER =
  'motion-safe:animate-[v12-grow_0.6s_cubic-bezier(0.22,1,0.36,1)_both]';

const CODE = 'font-mono text-[13px] text-(--fig-accent-line)';

function Needs({ needs }: { needs: NonNullable<Result['needs']> }) {
  return (
    <div className='text-[13px] leading-snug sm:text-[14px]'>
      {needs === 'segment' ? (
        <T>
          Needs <code className={CODE}>gt extract</code> +{' '}
          <code className={CODE}>withTranslationChunks</code> (or manual{' '}
          <code className={CODE}>GTSegment</code>)
        </T>
      ) : (
        <T>
          Needs experimental split translations with{' '}
          <code className={CODE}>minifyHashes</code>
        </T>
      )}
    </div>
  );
}

/** One result: what was measured, the headline in the accent, one sentence, and v11 against v12 bars on one scale. */
export default function ResultCard({
  result,
  seen,
  delayMs = 0,
  wide = false,
  enter = false,
  rule = true,
}: {
  result: Result;
  seen: boolean;
  delayMs?: number;
  /** Text and bars side by side from the sm breakpoint, for a card alone in its row. */
  wide?: boolean;
  /** Bars grow from zero when the card mounts, as when a tab opens it. */
  enter?: boolean;
  /** A hairline above the card; off where the figure already draws one above it. */
  rule?: boolean;
}) {
  const locale = useLocale();
  const Icon = ICONS[result.id];
  const show = (v: number) =>
    `${new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals(v),
      maximumFractionDigits: decimals(v),
    }).format(v)} ${result.unit}`;
  const rows = [
    { id: 'v11', value: result.v11 },
    { id: 'v12', value: result.v12 },
  ];
  return (
    <div
      data-testid={`v12-result-${result.id}`}
      className={`gap-x-8 gap-y-3 ${rule ? 'border-t border-(--fig-hair) pt-4' : ''} ${wide ? 'grid sm:grid-cols-2' : 'flex flex-col'}`}
    >
      <div className='flex flex-col gap-3'>
        <div className='flex items-center gap-2 text-[15px] font-medium sm:text-[16px]'>
          {Icon ? (
            <Icon
              aria-hidden='true'
              className='size-4 shrink-0 text-(--fig-muted)'
            />
          ) : null}
          {result.what}
        </div>
        <div className='text-[36px] leading-none font-medium tracking-[-0.03em] text-(--fig-accent-line) tabular-nums sm:text-[40px]'>
          {result.big}
        </div>
        <div className='text-[14px] leading-snug sm:text-[15px]'>
          {result.says}
        </div>
        {result.needs ? <Needs needs={result.needs} /> : null}
      </div>
      <div role='list' className='mt-auto grid gap-1.5 pt-2'>
        {rows.map((row, i) => {
          const ours = row.id === 'v12';
          return (
            <div
              role='listitem'
              key={row.id}
              className='grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-2 text-[13px]'
            >
              <span className={ours ? 'text-(--fig-accent-line)' : ''}>
                {row.id}
              </span>
              <span className='flex min-w-0 items-center gap-2'>
                <span
                  className={`block h-2.5 shrink-0 [image-rendering:pixelated] ${GROW} ${enter ? ENTER : ''} ${ours ? 'bg-(--fig-accent)' : ''}`}
                  style={{
                    width: seen
                      ? `calc((100% - 6rem) * ${row.value / result.v11})`
                      : '0%',
                    minWidth: seen ? 2 : 0,
                    backgroundImage: ours ? undefined : DITHER_MUTED,
                    backgroundSize: '8px 8px',
                    transitionDelay: `${delayMs + i * 120}ms`,
                    animationDelay: `${delayMs + i * 120}ms`,
                  }}
                />
                <span
                  className={`font-mono whitespace-nowrap tabular-nums ${ours ? 'text-(--fig-ink)' : ''}`}
                >
                  {show(row.value)}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
