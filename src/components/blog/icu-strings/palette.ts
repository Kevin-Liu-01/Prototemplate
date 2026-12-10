import type { CSSProperties } from 'react';

/** The ICU strings post's rose accent: #f0728c for marks and #ffa8b8 for text and lines on the dark ground; errors turn orange so they never read as the accent. */
export const ICU_PALETTE = {
  '--fig-accent': '#f0728c',
  '--fig-accent-line': '#ffa8b8',
  '--fig-accent-band': 'rgba(240, 114, 140, 0.16)',
  '--fig-accent-band-strong': 'rgba(240, 114, 140, 0.34)',
  '--fig-red': '#f08a24',
  '--fig-red-band': 'rgba(240, 138, 36, 0.18)',
} as CSSProperties;
