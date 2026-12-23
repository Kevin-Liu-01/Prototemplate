import type { CHECKS } from '@/components/blog/icu-strings/examples';

export type CheckId = (typeof CHECKS)[number]['id'];

/** The part of each check's messages the rule is about, boxed on each plate: in the source, the refused translation and the accepted one; null where it is missing. */
export const RULE_PART: Record<
  CheckId,
  { source: string | null; translation: string | null; fix: string | null }
> = {
  'renamed-variable': {
    source: '{name}',
    translation: '{nombre}',
    fix: '{name}',
  },
  'fr-missing-many': {
    source: null,
    translation: null,
    fix: 'many {# de fichiers}',
  },
  'count-in-words': {
    source: 'one {One file}',
    translation: 'one {Один файл}',
    fix: 'one {# файл}',
  },
  'dropped-exact': {
    source: '=0 {No files}',
    translation: null,
    fix: '=0 {Aucun fichier}',
  },
  'translated-keys': {
    source: 'male {He} female {She}',
    translation: 'masculino {Él} femenino {Ella}',
    fix: 'male {Él} female {Ella}',
  },
  'changed-style': {
    source: '{d, date, short}',
    translation: '{d, date, long}',
    fix: '{d, date, short}',
  },
  'moved-into-one-branch': {
    source: '{n, plural, one {# item} other {# items}}',
    translation: 'other {für sie}',
    fix: 'other {{n, plural, one {# Artikel} other {# Artikel}} für sie}',
  },
  'count-out-of-tag': {
    source: '<b>{n, plural, one {# item} other {# items}}</b>',
    translation: '# <b>Artikel</b>',
    fix: '<b># Artikel</b>',
  },
};
