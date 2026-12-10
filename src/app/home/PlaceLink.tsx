import Link from 'next/link';
import type { ReactNode } from 'react';

import { isDocumentHref } from '@/lib/document-routes';

/** A link to a place on the site: /deck loads as a document, every other route through the router. */
export function PlaceLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  if (isDocumentHref(href)) {
    return (
      <a className={className} href={href} aria-label={label}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href} prefetch={false} aria-label={label}>
      {children}
    </Link>
  );
}
