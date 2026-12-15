'use client';

import { useRef } from 'react';

import { createDitherLoop, type DitherLoopHandle } from '@/components/plate/lib/dither';
import { loadPictureTone, pictureField } from '@/components/plate/lib/picture-field';
import { useMountEffect } from '@/lib/use-mount-effect';

/** packages/ui's PictureField: a still artifact picture screened at one CSS px per cell in the element's text colour; the caller sets size, colour and opacity. */
export default function PictureField({
  src,
  focusX = 0.5,
  focusY = 0.5,
  className,
}: {
  src: string;
  focusX?: number;
  focusY?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useMountEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let loop: DitherLoopHandle | null = null;
    const ink = () => getComputedStyle(canvas).color;
    const themes = new MutationObserver(() => {
      loop?.setOptions({ ink: ink() });
      loop?.render();
    });
    let resize: ResizeObserver | null = null;
    void loadPictureTone(src).then((tone) => {
      if (disposed) return;
      const fit = () => {
        const rect = canvas.getBoundingClientRect();
        return pictureField(tone, {
          placement: { kind: 'cover', focusX, focusY },
          canvasWidth: rect.width || 1,
          canvasHeight: rect.height || 1,
        });
      };
      const drawn = createDitherLoop(canvas, fit(), {
        scale: 1,
        ink: ink(),
        paper: 'transparent',
        gamma: 1,
        bias: 0,
        observeResize: false,
      });
      drawn.stop();
      loop = drawn;
      resize = new ResizeObserver(() => {
        drawn.setField(fit());
        drawn.render();
      });
      resize.observe(canvas);
      themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    });
    return () => {
      disposed = true;
      themes.disconnect();
      resize?.disconnect();
      loop?.destroy();
    };
  });
  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
