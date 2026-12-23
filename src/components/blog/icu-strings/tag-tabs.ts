import { useGT } from 'gt-next';

import { TAG_EXAMPLES } from '@/components/blog/icu-strings/tag-examples';

/** The tab labels of TagSplit and MessageParts, in TAG_EXAMPLES order, so example N is the same message in both figures. */
export function useTagTabs() {
  const t = useGT();
  const labels: Record<(typeof TAG_EXAMPLES)[number]['id'], string> = {
    plain: t`Text`,
    variable: t`Variable`,
    currency: t`Currency`,
    date: t`Date`,
    plural: t`Plural`,
    nested: t`Nested`,
  };
  return TAG_EXAMPLES.map((e) => labels[e.id]);
}
