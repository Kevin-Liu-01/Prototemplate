'use client';

import { useRef } from 'react';

import { createStudioField } from '@/lib/studio-field';
import { useMountEffect } from '@/lib/use-mount-effect';

function FieldCanvas({ working }: { working: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useMountEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // One CSS px per cell keeps the screen crisp.
    const field = createStudioField(canvas, {
      preset: 'bayer8',
      dpr: 1,
      speed: working ? 1.8 : 0.2,
      params: working ? { brightness: 1.25 } : {},
    });
    return field ? () => field.destroy() : undefined;
  });
  return <canvas ref={canvasRef} aria-hidden className='brand-field sidebar-field [image-rendering:pixelated]' />;
}

/** The house dither along the sidebar's foot: it drifts while idle and runs while Locadex answers. */
export default function SidebarField({ working }: { working: boolean }) {
  return (
    <div
      aria-hidden
      data-working={working ? '' : undefined}
      className='brand-field-host pointer-events-none fixed inset-x-0 bottom-0 z-0 hidden h-32 lg:block'
    >
      {/* A new canvas per state, because the engine takes its speed when it is created. */}
      <FieldCanvas key={working ? 'working' : 'idle'} working={working} />
    </div>
  );
}
