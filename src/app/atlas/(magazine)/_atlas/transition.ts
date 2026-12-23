/* The shelf and reader share a page transition (parts.css). Navigation
   starts under the outgoing snapshot, and landed() releases it when the
   next page can paint. */

import { prefersReducedMotion } from './motion';

type Navigate = (href: string) => void;

let arrive: (() => void) | null = null;

/** A slow cover must not hold up navigation indefinitely. */
const WAIT_MS = 700;

function canTransition(): boolean {
  return (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    !prefersReducedMotion()
  );
}

export function move(navigate: Navigate, href: string): void {
  if (!canTransition()) {
    navigate(href);
    return;
  }
  const html = document.documentElement;
  html.dataset.gtpVt = '';
  let finish: () => void;
  const ready = new Promise<void>((resolve) => {
    finish = resolve;
    arrive = resolve;
  });
  const timer = window.setTimeout(() => finish(), WAIT_MS);
  const transition = document.startViewTransition(() => {
    navigate(href);
    return ready;
  });
  void transition.finished.finally(() => {
    window.clearTimeout(timer);
    if (arrive !== finish) return;
    delete html.dataset.gtpVt;
    arrive = null;
  });
}

/** Keep the outgoing page in place until the cover can paint, within the navigation deadline. */
export function landed(): void {
  const finish = arrive;
  if (!finish) return;
  const cover = document.querySelector<HTMLImageElement>('.gtp-article-image');
  if (cover) void cover.decode().then(finish, finish);
  else finish();
}

/** A plain left click: the kind a transition may take over; a modified click opens a tab as usual. */
export function plainClick(e: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
