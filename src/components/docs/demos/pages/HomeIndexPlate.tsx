import { LAWS } from '@/app/home/laws';
import { PLACES } from '@/app/home/places';

import { HomeIndexDemo } from './lazy';

/**
 * The server half of the index plate: reads the hub's places from the
 * registries the home page reads, so the plate's counts match the pages,
 * and hands the client plate plain rows and three of the laws.
 */
export function HomeIndexPlate() {
  const places = PLACES.filter((place) => ['brand', 'marks', 'deck', 'docs'].includes(place.id));
  return <HomeIndexDemo places={places} laws={LAWS.slice(0, 3)} />;
}
