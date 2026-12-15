'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { Dialog } from 'radix-ui';
import { useState } from 'react';

import GtLogoMotion from '@/components/brand/GtLogoMotion';

import { BASE } from '../_lib/routes';
import Sidebar from './Sidebar';

/** Below lg the sidebar folds into a sheet behind this bar. */
export default function MobileBar() {
  const [open, setOpen] = useState(false);
  return (
    <div className='bg-background/85 sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-(--hair-soft) px-3 backdrop-blur-xl backdrop-saturate-150 lg:hidden'>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger
          aria-label='Open navigation'
          className='gt-press text-(--ink-2) hover:text-foreground focus-visible:ring-ring flex size-11 items-center justify-center rounded-md outline-none hover:bg-(--plate-hover) focus-visible:ring-2'
        >
          <Menu className='size-5' />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className='dash-scrim fixed inset-0 z-50 bg-[rgb(7_7_7_/_0.4)]' />
          <Dialog.Content className='dash-root gt-motion dash-sheet fixed inset-y-0 left-0 z-50 w-72 bg-(--canvas) outline-none'>
            <Dialog.Title className='sr-only'>Navigation</Dialog.Title>
            <Dialog.Description className='sr-only'>The dashboard&apos;s pages</Dialog.Description>
            <Sidebar onNavigate={() => setOpen(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Link href={BASE} aria-label='General Translation' className='gt-press flex items-center gap-2 rounded-md'>
        <GtLogoMotion mode='hover' size={22} />
        <span aria-hidden className='text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap'>General Translation</span>
      </Link>
    </div>
  );
}
