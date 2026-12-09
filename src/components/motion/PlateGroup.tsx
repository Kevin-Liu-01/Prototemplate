'use client';

import {
  useRef,
  type ComponentPropsWithoutRef,
  type PointerEvent,
} from 'react';

import {
  EASE_MOVE,
  EASE_OUT,
  MS,
  play,
  plateTravelMs,
  springEasing,
} from '@/lib/chrome-motion';
import { cn } from '@/lib/cn';

type PlateGroupProps = ComponentPropsWithoutRef<'div'> & {
  /** `data-plate-key` of the row the active plate sits on; the row marks itself with `aria-current="page"`. */
  activeKey: string | null;
  /** `fill` covers the row, `underline` draws a 2px bar under it. */
  shape?: 'fill' | 'underline';
};

type Rect = { top: number; left: number; width: number; height: number };

const PLATE_SETTLE = springEasing(MS.move);
const UNDERLINE_PX = 2;
const LEAD_PX = 4;

function rowOf(group: HTMLElement, target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const row = target.closest<HTMLElement>('[data-plate-key]');
  return row && group.contains(row) ? row : null;
}

function rectWithin(group: HTMLElement, row: Element, shape: string): Rect {
  const outer = group.getBoundingClientRect();
  const inner = row.getBoundingClientRect();
  const rect = {
    top: inner.top - outer.top,
    left: inner.left - outer.left,
    width: inner.width,
    height: inner.height,
  };
  return shape === 'underline'
    ? {
        ...rect,
        top: rect.top + rect.height - UNDERLINE_PX,
        height: UNDERLINE_PX,
      }
    : rect;
}

function clipOf(group: HTMLElement, rect: Rect, radius: string): string {
  const outer = group.getBoundingClientRect();
  const right = outer.width - rect.left - rect.width;
  const bottom = outer.height - rect.top - rect.height;
  return `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round ${radius})`;
}

/**
 * Rows that share one hover plate and one active plate, after the General Translation Captions
 * dock: the hover plate settles on a spring when it first shows, then travels
 * between rows; the active plate slides when `activeKey` changes.
 */
export default function PlateGroup({
  activeKey,
  shape = 'fill',
  className,
  children,
  onPointerOver,
  onPointerLeave,
  ...props
}: PlateGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HTMLSpanElement>(null);
  const hoverRow = useRef<Element | null>(null);
  const hoverRect = useRef<Rect | null>(null);
  const lastPointerY = useRef(0);
  const activeRect = useRef<Rect | null>(null);
  const activePlate = useRef<HTMLSpanElement | null>(null);
  const slide = useRef<Animation | null>(null);
  const radius = shape === 'underline' ? '1px' : '6px';

  const showHover = (row: HTMLElement, pointerY: number) => {
    const group = groupRef.current;
    const plate = hoverRef.current;
    if (!group || !plate || row === hoverRow.current) return;
    const rect = rectWithin(group, row, 'fill');
    const to = clipOf(group, rect, '6px');
    const last = hoverRect.current;
    hoverRow.current = row;
    hoverRect.current = rect;

    if (!last) {
      const lead = pointerY >= lastPointerY.current ? -LEAD_PX : LEAD_PX;
      plate.style.clipPath = to;
      plate.style.transformOrigin = `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`;
      plate.style.opacity = '1';
      play(
        plate,
        [
          { opacity: 0.7, transform: `translateY(${lead}px) scale(0.94)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: MS.move, easing: PLATE_SETTLE }
      );
      return;
    }

    const from = getComputedStyle(plate).clipPath;
    plate.style.clipPath = to;
    play(plate, [{ clipPath: from }, { clipPath: to }], {
      duration: plateTravelMs(rect.top - last.top + rect.left - last.left),
      easing: EASE_OUT,
    });
  };

  const hideHover = () => {
    const plate = hoverRef.current;
    hoverRow.current = null;
    hoverRect.current = null;
    if (plate) plate.style.opacity = '0';
  };

  const handlePointerOver = (event: PointerEvent<HTMLDivElement>) => {
    onPointerOver?.(event);
    const group = groupRef.current;
    if (!group || event.pointerType === 'touch') return;
    const row = rowOf(group, event.target);
    if (row && row.getAttribute('aria-current') !== 'page') {
      showHover(row, event.clientY);
    } else if (row) {
      hideHover();
    }
    lastPointerY.current = event.clientY;
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    hideHover();
  };

  // Keyed by activeKey, so a new plate element marks the commit that moves the active row.
  const slideActive = (plate: HTMLSpanElement | null) => {
    const group = groupRef.current;
    if (!plate || !group || plate === activePlate.current) return;
    activePlate.current = plate;
    const row = activeKey
      ? group.querySelector(`[data-plate-key="${CSS.escape(activeKey)}"]`)
      : null;
    const last = activeRect.current;
    activeRect.current = row ? rectWithin(group, row, shape) : null;
    const next = activeRect.current;
    if (!last || !next) return;
    if (hoverRow.current === row) hideHover();

    const animation = play(
      plate,
      [
        { opacity: 1, clipPath: clipOf(group, last, radius) },
        { opacity: 1, clipPath: clipOf(group, next, radius) },
      ],
      {
        duration: plateTravelMs(next.top - last.top + next.left - last.left),
        easing: EASE_MOVE,
      }
    );
    if (!animation) return;
    slide.current = animation;
    group.dataset.sliding = '';
    const settle = () => {
      if (slide.current === animation) delete group.dataset.sliding;
    };
    animation.addEventListener('finish', settle);
    animation.addEventListener('cancel', settle);
  };

  return (
    <div
      ref={groupRef}
      data-plate-group=''
      data-shape={shape}
      className={cn('relative isolate', className)}
      onPointerOver={handlePointerOver}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      <span
        ref={hoverRef}
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 bg-(--plate-hover) opacity-0 transition-opacity duration-100 ease-out'
      />
      <span
        key={activeKey ?? ''}
        ref={slideActive}
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 opacity-0',
          shape === 'underline' ? 'bg-current' : 'bg-(--plate-active)'
        )}
      />
      {children}
    </div>
  );
}
