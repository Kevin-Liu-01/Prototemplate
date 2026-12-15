import {
  ArrowUpTrayIcon,
  BookOpenIcon,
  BuildingOffice2Icon,
  CheckBadgeIcon,
  CodeBracketIcon,
  Cog6ToothIcon,
  CreditCardIcon,
  FolderIcon,
  HomeIcon,
  LanguageIcon,
  LinkIcon,
  UsersIcon,
} from '@heroicons/react/24/solid';
import type { ComponentType, SVGProps } from 'react';

import type { PageIcon } from '../_lib/routes';
import LocadexMark from './LocadexMark';

/** packages/ui/src/lib/conceptIcons.ts: the one icon each product concept takes. */
const ICONS: Record<PageIcon, ComponentType<SVGProps<SVGSVGElement>>> = {
  organizations: BuildingOffice2Icon,
  members: UsersIcon,
  billing: CreditCardIcon,
  settings: Cog6ToothIcon,
  projects: FolderIcon,
  locadex: LocadexMark,
  context: BookOpenIcon,
  connections: LinkIcon,
  developers: CodeBracketIcon,
  overview: HomeIcon,
  translate: ArrowUpTrayIcon,
  translations: LanguageIcon,
  reviews: CheckBadgeIcon,
};

export default function PageGlyph({ icon }: { icon: PageIcon }) {
  const Glyph = ICONS[icon];
  return <Glyph aria-hidden className='size-4 shrink-0' />;
}
