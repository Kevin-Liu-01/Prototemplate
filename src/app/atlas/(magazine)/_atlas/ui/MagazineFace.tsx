import type { StoryCard } from '../content';
import { COVERS, FALLBACK_COVER } from '../covers';
import { darkStock, pad } from '../riffle/print';
import { coverTitle, type Lang } from '../stories';
import Cover from './Cover';
import Winter from './Winter';

type Props = {
  story: Pick<StoryCard, 'slug' | 'cover' | 'n'>;
  title: string;
  lang: Pick<Lang, 'code' | 'dir'>;
};

export default function MagazineFace({ story, title, lang }: Props) {
  const { prefix, name } = coverTitle(story.slug, title, lang.code);
  const spec = COVERS[story.slug] ?? FALLBACK_COVER;
  return (
    <>
      <div
        className='gtp-mag-page'
        data-story={story.slug}
        style={{ color: spec.paper }}
        data-stock={darkStock(spec.board) ? 'dark' : 'light'}
      >
        <Cover story={story} />
        <div className='gtp-cover-head'>
          <span>Atlas</span>
          <b>N° {pad(story.n)}</b>
        </div>
        <div className='gtp-cover-title' lang={lang.code} dir={lang.dir}>
          {prefix ? (
            <>
              {prefix}
              <em>{name}</em>
            </>
          ) : (
            name
          )}
        </div>
      </div>
      {story.slug === 'the-nutcracker' ? <Winter /> : null}
    </>
  );
}
