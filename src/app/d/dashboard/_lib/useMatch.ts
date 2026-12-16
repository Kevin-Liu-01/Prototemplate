'use client';

import { usePathname } from 'next/navigation';

import { scopeOf, type Match } from './routes';
import { useDashSearch } from './search';

/** The scope, sidebar row and view the current address and its query name. */
export function useMatch(): Match {
  return scopeOf(usePathname(), useDashSearch());
}
