'use client';

import { usePathname } from 'next/navigation';

import { scopeOf, type Match } from './routes';

/** The scope, sidebar row and view the current address names. */
export function useMatch(): Match {
  return scopeOf(usePathname());
}
