'use client';

import React, { useRef, useState } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

/**
 * Steps through `count` states on its own while the figure is on screen, and holds on hover,
 * focus, reduced motion and for two intervals after the reader picks a state.
 */
export default function useStepper(
  count: number,
  intervalMs: number,
  initial = 0
) {
  const rootRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(initial);
  const indexRef = useRef(initial);
  const hold = useRef({ hover: false, focus: false, visible: false, last: 0 });

  const go = (next: number, byUser = true) => {
    if (byUser) hold.current.last = Date.now();
    indexRef.current = (next + count) % count;
    setIndex(indexRef.current);
  };

  useMountEffect(() => {
    const state = hold.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        state.visible = !!entry?.isIntersecting;
      },
      { threshold: 0.6 }
    );
    if (rootRef.current) observer.observe(rootRef.current);
    const timer = window.setInterval(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.hidden || !state.visible || state.hover || state.focus)
        return;
      if (Date.now() - state.last < intervalMs * 2) return;
      go(indexRef.current + 1, false);
    }, intervalMs);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  });

  const rootProps = {
    ref: rootRef,
    onPointerEnter: () => {
      hold.current.hover = true;
    },
    onPointerLeave: () => {
      hold.current.hover = false;
    },
    onFocus: () => {
      hold.current.focus = true;
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (event.currentTarget.contains(event.relatedTarget)) return;
      hold.current.focus = false;
    },
  };

  return { index, go, rootProps };
}
