'use client';

import { DropdownMenu } from 'radix-ui';

import { WORKSPACE } from '../_lib/workspace';
import { MENU, MENU_ITEM, MENU_SEPARATOR } from './controls';

const SITE_LINKS = [
  { href: 'https://generaltranslation.com', label: 'Home' },
  { href: 'https://generaltranslation.com/docs', label: 'Docs' },
  { href: 'https://generaltranslation.com/blog', label: 'Blog' },
  { href: 'https://generaltranslation.com/contact', label: 'Contact us' },
];

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** The account row on the foot card and its menu; the prototype's account, language and sign-out rows go nowhere. */
export default function UserMenu() {
  const { user } = WORKSPACE;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className='gt-press focus-visible:ring-ring flex h-10 w-full items-center gap-2.5 rounded-md px-2 text-left transition-colors duration-(--dur-fast) ease-out outline-none hover:bg-(--plate-hover) focus-visible:ring-2 data-[state=open]:bg-(--plate-active)'
        aria-label='Account menu'
      >
        <span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-(--plate-active) text-[11px] font-medium'>
          {initialsOf(user.name)}
        </span>
        <span className='min-w-0 flex-1 truncate text-[14px]'>{user.name}</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content side='top' align='start' sideOffset={6} className={`${MENU} w-60`}>
          <DropdownMenu.Label className='px-2 py-1.5'>
            <span className='block truncate text-[14px]'>{user.name}</span>
            <span className='text-(--titanium) block truncate text-[12px]'>{user.email}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className={MENU_SEPARATOR} />
          <DropdownMenu.Item className={MENU_ITEM}>Account</DropdownMenu.Item>
          <DropdownMenu.Item className={MENU_ITEM}>Language</DropdownMenu.Item>
          <DropdownMenu.Separator className={MENU_SEPARATOR} />
          {SITE_LINKS.map((link) => (
            <DropdownMenu.Item key={link.href} asChild className={MENU_ITEM}>
              <a href={link.href} target='_blank' rel='noreferrer'>
                {link.label}
              </a>
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Separator className={MENU_SEPARATOR} />
          <DropdownMenu.Item className={MENU_ITEM}>Sign out</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
