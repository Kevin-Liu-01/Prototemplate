import type { CodeToken } from '@/components/blog/figure/figure';
import type { Finding } from '@/components/blog/paraglide/TracingStepsLive';

import data from './tokens.json';

/**
 * The highlighted code the four Paraglide JS figures draw, written by
 * scripts/build/blog-figures.mjs (pnpm build:blog-figures) from the sources
 * gt-cloud's server wrappers highlight while the post renders.
 */
type Lines = CodeToken[][];

export const TOKENS = data as unknown as {
  callSite: { before: Lines; after: Lines; changed: number };
  contextWindow: { file: string; radius: number; code: Lines; calls: { line: number; id: string; entry: Lines }[] };
  orderSenses: { json: Lines; uses: CodeToken[][] };
  tracingSteps: { steps: { file: string; found: Record<number, Finding>; lines: Lines }[] };
};
