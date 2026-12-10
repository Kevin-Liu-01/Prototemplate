import { LAWS } from '@/app/home/laws';
import { PLACES } from '@/app/home/places';

/** The index plate's rows, read from the registries the home page reads so the plate's counts match the pages. */
export const HOME_INDEX_PLACES = PLACES.filter((place) => ['brand', 'marks', 'deck', 'docs'].includes(place.id));

export const HOME_INDEX_LAWS = LAWS.slice(0, 3);
