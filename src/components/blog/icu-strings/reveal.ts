import type { CSSProperties } from 'react';

/** Fades a part of the active state in after `delayMs`, and out at once when the state leaves. */
export function reveal(active: boolean, delayMs: number): CSSProperties {
  return {
    opacity: active ? 1 : 0,
    transitionDelay: active ? `${delayMs}ms` : '0ms',
  };
}
