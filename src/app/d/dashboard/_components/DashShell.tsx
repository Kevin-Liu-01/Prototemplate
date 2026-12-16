'use client';

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { isDesk } from '../_lib/routes';
import { useMatch } from '../_lib/useMatch';
import AskBar from './AskBar';
import MobileBar from './MobileBar';
import Sidebar from './Sidebar';
import SidebarField from './SidebarField';

const SIDE_WIDTH = 248;
const ANSWER_MS = 2400;

/** The sidebar on the ground, the page flat beside it behind one hairline and scrolling inside itself on wide screens, and the ask bar over the page except on Locadex's desk, which takes the full width. */
export default function DashShell({ children }: { children: ReactNode }) {
  const desk = isDesk(useMatch().view);
  const [working, setWorking] = useState(false);
  const answer = useRef(0);
  const onSend = () => {
    window.clearTimeout(answer.current);
    setWorking(true);
    answer.current = window.setTimeout(() => setWorking(false), ANSWER_MS);
  };

  return (
    <div
      style={{ '--side-w': `${SIDE_WIDTH}px` } as CSSProperties}
      className='dash-root dash-shell gt-motion min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[var(--side-w)_minmax(0,1fr)] lg:overflow-hidden'
    >
      <SidebarField working={working} />
      <aside className='sticky top-0 z-10 hidden h-dvh lg:block'>
        <Sidebar />
      </aside>
      <div className='relative isolate min-w-0'>
        <div className='bg-background min-h-dvh lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-(--hair-soft) lg:[scrollbar-gutter:stable]'>
          <MobileBar />
          <main
            className={
              desk
                ? 'w-full px-5 pt-8 pb-10 sm:px-8 lg:pt-14'
                : 'mx-auto w-full max-w-[1040px] px-5 pt-8 pb-32 sm:px-8 lg:px-12 lg:pt-14'
            }
          >
            {children}
          </main>
        </div>
      </div>
      {desk ? null : <AskBar sideWidth={SIDE_WIDTH} onSend={onSend} />}
    </div>
  );
}
