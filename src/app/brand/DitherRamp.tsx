'use client';

import { useRef } from 'react';

import { ditherToCanvas } from '@/lib/dither';
import { useMountEffect } from '@/lib/use-mount-effect';

/** The house screen from empty to full across its box, in the box's own color. */
export default function DitherRamp() {
  const ref = useRef<HTMLCanvasElement>(null);
  useMountEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const watch = new ResizeObserver(() => {
      ditherToCanvas(canvas, (u) => u, { ink: getComputedStyle(canvas).color, paper: 'transparent' });
    });
    watch.observe(canvas);
    return () => watch.disconnect();
  });
  return <canvas aria-hidden ref={ref} />;
}
