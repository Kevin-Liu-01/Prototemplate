import type { CSSProperties } from 'react';

/** The ICU strings post's rose accent: #d4807f for marks and #ecaeac for text and lines on the dark ground; errors turn orange so they never read as the accent. */
export const ICU_PALETTE = {
  '--fig-accent': '#d4807f',
  '--fig-accent-line': '#ecaeac',
  '--fig-accent-band': 'rgba(212, 128, 127, 0.16)',
  '--fig-accent-band-strong': 'rgba(212, 128, 127, 0.34)',
  '--fig-red': '#f08a24',
  '--fig-red-band': 'rgba(240, 138, 36, 0.18)',
} as CSSProperties;
