'use client';

import Link from 'next/link';

import PlateGroup from '@/components/motion/PlateGroup';

export type ViewTab = { key: string; label: string; href: string };

/** URL-backed views as a segmented control; the white chip slides to the one open. */
export default function ViewNav({ tabs, activeKey }: { tabs: ViewTab[]; activeKey: string }) {
  return (
    <PlateGroup
      activeKey={activeKey}
      data-tone='raised'
      role='navigation'
      className='no-scrollbar flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-md bg-(--group) p-1 ring-1 ring-(--group-ring) ring-inset'
    >
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          scroll={false}
          data-plate-key={tab.key}
          aria-current={tab.key === activeKey ? 'page' : undefined}
          className='gt-press text-(--ink-2) hover:text-foreground aria-[current=page]:text-foreground focus-visible:ring-ring flex h-8 shrink-0 items-center rounded-md px-4 text-[14px] transition-colors duration-(--dur-fast) ease-out outline-none focus-visible:ring-2'
        >
          {tab.label}
        </Link>
      ))}
    </PlateGroup>
  );
}
