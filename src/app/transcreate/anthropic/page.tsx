import { PAGE_NAMES } from '@/lib/page-names';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';
import { requireUpdated } from '@/lib/updated';

import TranscreateViewer from '../TranscreateViewer';

const route = seoRoute({
  path: '/transcreate/anthropic',
  title: PAGE_NAMES.transcreateAnthropic.name,
  kind: 'page',
  description: 'Two Anthropic launch videos from English to Japanese: each translation with the original above it or alone.',
  crumbs: [{ name: PAGE_NAMES.transcreate.name, path: '/transcreate' }],
  updated: requireUpdated('/transcreate/anthropic'),
});

export const metadata = route.metadata;

/** /transcreate/anthropic: each translation of the Anthropic videos, stacked or alone (TranscreateViewer). */
export default function TranscreateAnthropicPage() {
  return (
    <>
      <JsonLd nodes={route.jsonLd} />
      <TranscreateViewer route='anthropic' updated={requireUpdated('/transcreate/anthropic')} />
    </>
  );
}
