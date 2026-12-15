import { BookOpen, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';

const STATUS_URL = 'https://gt-status.com';
const LINK =
  'gt-press flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] text-(--ink-2) outline-none transition-colors duration-(--dur-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';

function FootLink({
  href,
  label,
  iconOnly = false,
  children,
}: {
  href: string;
  label: string;
  iconOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target='_blank'
      rel='noreferrer'
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={LINK}
    >
      {children}
      {iconOnly ? null : <span className='truncate'>{label}</span>}
    </a>
  );
}

/** Docs, a line to the team, and service status: one quiet row on the foot card. The prototype reads no status page, so the dot is calm. */
export default function SidebarLinks() {
  return (
    <div className='flex items-center gap-px p-1'>
      <FootLink href='https://generaltranslation.com/docs' label='Docs'>
        <BookOpen aria-hidden className='size-3.5 shrink-0' />
      </FootLink>
      <FootLink href='https://generaltranslation.com/contact' label='Talk to us'>
        <MessageCircle aria-hidden className='size-3.5 shrink-0' />
      </FootLink>
      <span className='flex-1' />
      <FootLink href={STATUS_URL} label='All systems operational' iconOnly>
        <span className='grid size-3.5 shrink-0 place-items-center'>
          <span className='bg-status-success size-1.5 rounded-full' />
        </span>
      </FootLink>
    </div>
  );
}
