import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { PAGE_NAMES } from '@/lib/page-names';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';
import { requireUpdated } from '@/lib/updated';

import ArmillaryViewer from './ArmillaryViewer';
import { ARMILLARY_FILES, ASCII_ARMILLARY_FILES, GLOBE_FILES, NESTED_FILES, PARTED_FILES, RINGS_FILES, SPHERE_FILES, STILL_FILES } from './content';

const route = seoRoute({
  path: '/marks/armillary',
  title: PAGE_NAMES.armillary.name,
  kind: 'page',
  description: 'The General Translation logo read as an armillary sphere: the armillary and ASCII loaders live, and the armillary laps as GIFs on ink and on paper.',
  crumbs: [{ name: PAGE_NAMES.marks.name, path: '/marks' }],
  updated: requireUpdated('/marks/armillary'),
});

export const metadata = route.metadata;

/* a literal folder, so the bundler traces this one folder and not all of public (content.ts FILES names the same path) */
const DIR = join(process.cwd(), 'public/marks/armillary');
/* the armillary's laps, one a version, from the numbers its GIFs are drawn from */
const LAPS: number[] = Object.values(JSON.parse(readFileSync(join(process.cwd(), 'scripts/build/armillary.json'), 'utf8')).versions as Record<string, { lap: { seconds: number } }>).map((v) => v.lap.seconds);
const sized = <T extends { file: string }>(files: readonly T[]) => files.map((f) => ({ ...f, bytes: statSync(join(DIR, f.file)).size }));

/**
 * /marks/armillary: the armillary and ASCII loaders live, the armillary laps as GIFs and how they are built. The server reads each file's
 * size and the armillary's laps, so the client loads none of them.
 */
export default function ArmillaryPage() {
  return (
    <>
      <JsonLd nodes={route.jsonLd} />
      <ArmillaryViewer
        updated={requireUpdated('/marks/armillary')}
        armillaryFiles={sized(ARMILLARY_FILES)}
        ringsFiles={sized(RINGS_FILES)}
        nestedFiles={sized(NESTED_FILES)}
        sphereFiles={sized(SPHERE_FILES)}
        stillFiles={sized(STILL_FILES)}
        globeFiles={sized(GLOBE_FILES)}
        partedFiles={sized(PARTED_FILES)}
        asciiArmillaryFiles={sized(ASCII_ARMILLARY_FILES)}
        laps={{ min: Math.min(...LAPS), max: Math.max(...LAPS) }}
      />
    </>
  );
}
