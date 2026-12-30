import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { preload } from 'react-dom';

import { PAGE_NAMES } from '@/lib/page-names';
import { showsPreviousMark } from '@/lib/previous-mark';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';

import { getCatalog, getStory, storySlugs, type Story } from '../_atlas/content';
import Reader from '../_atlas/Reader';
import { describeStory } from '../_atlas/seo';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return storySlugs().map((slug) => ({ slug }));
}

/**
 * The head of one story. A story that is a General Translation blog post takes the post as
 * its canonical (src/lib/seo/policy.ts, PRESS_POSTS), as /blog/<slug> does.
 */
function storyRoute(story: Story) {
  return seoRoute({
    path: `/atlas/${story.slug}`,
    title: story.title,
    kind: 'post',
    description: describeStory(story),
    crumbs: [{ name: PAGE_NAMES.press.name, path: '/atlas' }],
    published: story.date,
    authors: story.authors,
    // the issue's own share card (public/atlas/og)
    image: { url: `/atlas/og/${story.slug}.png?v=2`, width: 1200, height: 630, type: 'image/png', alt: `${story.title}, Atlas` },
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const story = getStory((await params).slug);
  if (!story) notFound();
  return storyRoute(story).metadata;
}

/** True when a figure of the story, or its light twin, shows the previous mark. */
function storyShowsPreviousMark(story: Story): boolean {
  return story.figures.some((figure) => figure.frames.some((frame) => showsPreviousMark(frame.src)) || Boolean(figure.light && showsPreviousMark(figure.light)));
}

export default async function PressStoryPage({ params }: Params) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();
  if (story.look === 'book') {
    preload('/atlas/fonts/google/newsreader-opsz-wght.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
    if (story.titleInline.some((part) => part.t === 'em'))
      preload('/atlas/fonts/google/newsreader-opsz-wght-italic.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
  const catalog = getCatalog();
  const i = catalog.findIndex((s) => s.slug === slug);
  const after = catalog[(i + 1) % catalog.length];
  const next = after && after.slug !== slug ? { slug: after.slug, title: after.title } : null;
  return (
    <>
      <JsonLd nodes={storyRoute(story).jsonLd} />
      {/* the note stands outside the reader, which mirrors gt-cloud's byte for byte */}
      {storyShowsPreviousMark(story) ? (
        <div data-previous-mark=''>
          <Reader story={story} next={next} />
          <p className='gtp-previous-mark'>Some figures were captured before the logo and show the previous mark.</p>
        </div>
      ) : (
        <Reader story={story} next={next} />
      )}
    </>
  );
}
