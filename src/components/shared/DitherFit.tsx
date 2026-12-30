'use client';

import { useRef } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

/** Set beside the `<defs>` of an SVG dither: its sibling patterns print in CSS px, square to the page, whatever the viewBox scale or a parent's rotation. */
export default function DitherFit() {
  const ref = useRef<SVGGElement>(null);
  useMountEffect(() => {
    const scope = ref.current?.parentElement;
    const svg = ref.current?.ownerSVGElement;
    if (!scope || !svg) return;
    const watch = new ResizeObserver(() => {
      if (!svg.clientWidth || !svg.clientHeight) return;
      for (const pattern of scope.querySelectorAll('pattern')) {
        const user = scope.querySelector<SVGGraphicsElement>(`[fill="url(#${pattern.id})"]`);
        // a hair under 1, since Skia rounds a tile up to whole pixels and a tile of 16.000001 would print soft
        const m = user?.getCTM()?.inverse().scale(0.99999);
        if (m) pattern.setAttribute('patternTransform', `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
      }
    });
    watch.observe(svg);
    return () => watch.disconnect();
  });
  return <g ref={ref} />;
}
