'use client';

import { usePathname } from 'next/navigation';

import { useMountEffect } from '@/lib/use-mount-effect';

// Writes scrollTop because SidebarMotion turns viewport.scroll() into a no-op on desktop.
export default function SidebarActiveScroll() {
  const pathname = usePathname();
  // The key re-runs the effect on each navigation because the docs layout does not remount between pages.
  return <ScrollActiveIntoView key={pathname} />;
}

function ScrollActiveIntoView() {
  useMountEffect(() => {
    // Defer a frame so the new page's active link is committed.
    const raf = requestAnimationFrame(() => {
      const active = document.querySelector<HTMLElement>(
        '#nd-sidebar [data-active="true"]'
      );
      if (!active) return;

      const viewport = active.closest<HTMLElement>(
        '[data-radix-scroll-area-viewport]'
      );
      // A collapsed or mobile sidebar has no laid-out viewport.
      if (!viewport || viewport.offsetParent === null) return;

      const itemRect = active.getBoundingClientRect();
      const viewRect = viewport.getBoundingClientRect();

      if (itemRect.top < viewRect.top || itemRect.bottom > viewRect.bottom) {
        viewport.scrollTop +=
          itemRect.top - viewRect.top - (viewRect.height - itemRect.height) / 2;
      }
    });

    return () => cancelAnimationFrame(raf);
  });

  return null;
}
