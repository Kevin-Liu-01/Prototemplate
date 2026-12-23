import { OPTION_GROUPS } from '@/components/blog/icu-strings/option-map';

/** The parts of an ICU message that are syntax rather than an `Intl` option. */
const SYNTAX = [
  'text',
  '{variable}',
  'plural',
  'select',
  'selectordinal',
  'branch keys',
  'offset',
  '#',
  '<tags>',
] as const;

/** Each side's groups: what a translator decides and what a developer decides, by helper. */
export const SIDES = {
  meaning: [
    { name: 'message', items: SYNTAX },
    ...OPTION_GROUPS.map((g) => ({ name: g.name, items: g.tree })),
  ],
  formatting: OPTION_GROUPS.map((g) => ({ name: g.name, items: g.formats })),
} as const;
