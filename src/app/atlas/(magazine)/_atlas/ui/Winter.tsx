'use client';

import { useRef } from 'react';
import { useMountEffect } from '../hooks';

const bulbs = [
  [13.85, 18.33],
  [20.0, 15.0],
  [26.92, 19.67],
  [33.85, 15.83],
  [40.77, 21.67],
  [47.69, 15.67],
  [54.62, 22.5],
  [60.77, 16.67],
  [66.92, 28.33],
  [73.08, 20.0],
  [77.69, 37.5],
  [83.85, 22.5],
  [87.31, 50.83],
  [92.31, 41.67],
  [89.62, 66.67],
  [91.92, 78.33],
] as const;

export default function Winter() {
  const snow = useRef<HTMLCanvasElement>(null);
  useMountEffect(() => {
    const canvas = snow.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const flakes = Array.from({ length: 45 }, () => ({
      x: Math.random() - 0.5,
      y: Math.random(),
      z: 0.4 + 1.35 * Math.random(),
      phase: Math.random() * 6.28,
    }));
    let visible = false;
    let frame = 0;
    let last = 0;
    const paint = (now: number) => {
      last = now;
      const { width, height } = canvas;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fffdf5';
      for (const { x, y, z, phase } of flakes) {
        const depth = z + 0.12 * Math.sin(phase + t * 0.6);
        const dx = (x + 0.025 * Math.sin(t * 0.7 + phase)) / depth + 0.5;
        const dy = ((y + (t * 0.063) / depth) % 1) * 1.04 - 0.02;
        ctx.globalAlpha = 0.23 + 0.26 * Math.sin(phase + t * 0.3) ** 2;
        ctx.beginPath();
        ctx.arc(dx * width, dy * height, 0.94 / depth, 0, 2 * Math.PI);
        ctx.fill();
      }
    };
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last >= 1000 / 24) paint(now);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !motion.matches)
        frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    const resize = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const box = entry.contentRect;
      const ratio = Math.min(1, 1400 / Math.max(1, box.width));
      const width = Math.round(box.width * ratio);
      const height = Math.round(box.height * ratio);
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      if (visible && !document.hidden && !motion.matches)
        paint(performance.now());
    });
    resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  });
  return (
    <div className='gtp-winter' aria-hidden='true'>
      <div className='gtp-bough'>
        <i />
        <img
          src='/atlas/winter/bough.avif'
          width={1300}
          height={600}
          alt=''
          fetchPriority='high'
        />
        {bulbs.map(([x, y], i) => (
          <b
            key={x}
            style={{
              left: x + '%',
              top: y + '%',
              animationDelay: -i * 0.71 + 's',
            }}
          />
        ))}
      </div>
      <canvas className='gtp-snow' ref={snow} />
    </div>
  );
}
