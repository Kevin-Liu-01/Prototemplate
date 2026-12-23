import type { StoryCard } from '../content';
import { DEFAULT_LOCALE } from '../links';
import type { Piece } from './article';
import { BASE } from './print';

const ARTICLES = new Map<string, Promise<Piece[]>>();

export function loadArticle({
  slug,
  bodyLocale,
}: Pick<StoryCard, 'slug' | 'bodyLocale'>): Promise<Piece[]> {
  const url = `${BASE}/issue/${slug}${bodyLocale === DEFAULT_LOCALE ? '' : '/' + bodyLocale}`;
  let article = ARTICLES.get(url);
  if (!article) {
    article = fetch(url)
      .then((response) =>
        response.ok
          ? (response.json() as Promise<Piece[]>)
          : Promise.reject(new Error(`${url}: ${response.status}`))
      )
      .catch((error) => {
        ARTICLES.delete(url);
        throw error;
      });
    ARTICLES.set(url, article);
  }
  return article;
}
