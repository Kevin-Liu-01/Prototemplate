import { useLocale } from 'gt-next';
import { getLocaleDirection } from 'generaltranslation';
import Image from 'next/image';
import { memo, useState } from 'react';

import type { StoryCard } from '../content';
import MagazineFace from './MagazineFace';

export default memo(function ArticleImage({ story }: { story: StoryCard }) {
  const code = useLocale();
  const [image, setImage] = useState<'loading' | 'ready' | 'failed'>('loading');
  if (story.look !== 'book' || image === 'failed') {
    return (
      <div className='gtp-reader-cover' aria-hidden='true'>
        <MagazineFace
          story={story}
          title={story.title}
          lang={{ code, dir: getLocaleDirection(code) }}
        />
      </div>
    );
  }
  if (!story.cover) return null;
  return (
    <Image
      className='gtp-article-image'
      src={story.cover}
      data-loaded={image === 'ready'}
      onLoad={() => setImage('ready')}
      onError={() => setImage('failed')}
      alt=''
      fill
      sizes='(min-width: 900px) 44vw, 100vw'
      quality={85}
      loading='eager'
      fetchPriority='high'
    />
  );
});
