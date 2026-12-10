import { PAGE_NAMES } from '@/lib/page-names';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';
import { requireUpdated } from '@/lib/updated';

import TranscreateViewer from '../TranscreateViewer';

const route = seoRoute({
  path: '/transcreate/openai',
  title: PAGE_NAMES.transcreateOpenai.name,
  kind: 'page',
  description: 'Three OpenAI launch videos from English to Japanese and Spanish: each translation with the original above it or alone.',
  crumbs: [{ name: PAGE_NAMES.transcreate.name, path: '/transcreate' }],
  updated: requireUpdated('/transcreate/openai'),
});

export const metadata = route.metadata;

/** /transcreate/openai: each translation of the OpenAI videos, stacked or alone (TranscreateViewer). */
export default function TranscreateOpenaiPage() {
  return (
    <>
      <JsonLd nodes={route.jsonLd} />
      <TranscreateViewer route='openai' updated={requireUpdated('/transcreate/openai')} />
    </>
  );
}
