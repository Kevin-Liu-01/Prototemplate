import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

/** A figure's selected item. A touch tap's selection clears on the next page scroll; any other change drops that pending clear. Spread `pointer` on the element, since iOS Safari reports a tap's click as a plain mouse event. */
export function useTapSelection<T>() {
  const [selected, setSelected] = useState<T | null>(null);
  const armed = useRef<(() => void) | null>(null);
  const pointer = useRef('');

  const disarm = () => {
    if (armed.current) window.removeEventListener('scroll', armed.current);
    armed.current = null;
  };
  const select = (next: T | null) => {
    disarm();
    setSelected(next);
  };
  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      pointer.current = e.pointerType;
    },
    onPointerCancel: () => {
      pointer.current = '';
    },
  };
  const tap = (next: T | null) => {
    select(next);
    const touch = pointer.current === 'touch';
    pointer.current = '';
    if (!touch || next === null) return;
    const clear = () => {
      armed.current = null;
      setSelected(null);
    };
    armed.current = clear;
    window.addEventListener('scroll', clear, { once: true, passive: true });
  };
  useMountEffect(() => disarm);

  return [selected, select, tap, handlers] as const;
}
