/**
 * The 404's artifact pictures: apps/dashboard-start/src/lib/philology.ts,
 * limited to the grids public/brand/mood holds (the Rosetta Stone, the
 * proto-cuneiform tablet and Karahisari's calligraphy). Focus and credits
 * are the source's.
 */
export type Artifact = {
  name: 'rosetta' | 'tablet' | 'calligraphy';
  focusX: number;
  title: string;
  credit: string;
};

export const ARTIFACTS: readonly Artifact[] = [
  {
    name: 'rosetta',
    focusX: 0,
    title: 'The Rosetta Stone',
    credit: 'Photograph: Hans Hillewaert, CC BY-SA 4.0',
  },
  {
    name: 'tablet',
    focusX: 0.5,
    title: 'Proto-Cuneiform Tablet',
    credit: 'Sumer, about 3100 BCE, The Met, public domain',
  },
  {
    name: 'calligraphy',
    focusX: 0.6,
    title: "Karahisari's Calligraphy",
    credit: 'Ahmed Karahisari, 16th century, public domain',
  },
];

/** The same artifact for the same path on every visit, and different ones across paths. */
export function artifactFor(key: string): Artifact {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return ARTIFACTS[Math.abs(hash) % ARTIFACTS.length] ?? ARTIFACTS[0]!;
}
