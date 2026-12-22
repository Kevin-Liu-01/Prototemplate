import { useLocale } from 'gt-next';
import { getLocaleDirection } from 'generaltranslation';
import Image from 'next/image';
import type { StoryCard } from '../content';
import MagazineFace from './MagazineFace';

export default function ArticleImage({ story }: { story: StoryCard }) {
  const code = useLocale();
  if (story.look !== 'book') {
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
      alt=''
      fill
      sizes='(min-width: 1250px) 44vw, 100vw'
      quality={85}
      loading='eager'
      fetchPriority='high'
    />
  );
}
