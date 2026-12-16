'use client';

import { useSearchParams } from 'next/navigation';
import { createContext, useContext, type ReactNode } from 'react';

import { NO_SEARCH, type SearchLike } from './routes';

const SearchContext = createContext<SearchLike>(NO_SEARCH);

/** The address's query, or none while the page is prerendered. */
export function useDashSearch(): SearchLike {
  return useContext(SearchContext);
}

/** Hands the address's query to the shell and the page; the layout renders it under Suspense, so a prerender draws the page with no query. */
export function SearchReader({ children }: { children: ReactNode }) {
  const search = useSearchParams();
  return <SearchContext.Provider value={search}>{children}</SearchContext.Provider>;
}
