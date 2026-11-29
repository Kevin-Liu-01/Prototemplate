import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { PAGE_NAMES } from '@/lib/page-names';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';
import { requireUpdated } from '@/lib/updated';

import {
  ARMILLARY_FILES,
  ASCII_ARMILLARY_FILES,
  GIMBAL_FILES,
  GLOBE_FILES,
  GLYPH_FILES,
  LINE_FILES,
  LINE_LOGO_FILES,
  DOTS_FILES,
  CHARS_FILES,
  METAL_FILES,
  PARTED_FILES,
  PLAIN_FILES,
  RINGS_FILES,
  SPHERE_FILES,
  STILL_FILES,
} from './content';
import GimbalViewer from './GimbalViewer';

const route = seoRoute({
  path: '/marks/gimbal',
  title: PAGE_NAMES.gimbal.name,
  kind: 'page',
  description: 'The General Translation logo as a gimbal: a live gimbal to turn and press, its films in metal, line, dots and ASCII, and the armillary laps as GIFs.',
  crumbs: [{ name: PAGE_NAMES.marks.name, path: '/marks' }],
  updated: requireUpdated('/marks/gimbal'),
});

export const metadata = route.metadata;

/* a literal folder, so the bundler traces this one folder and not all of public (content.ts FILES names the same path) */
const DIR = join(process.cwd(), 'public/marks/gimbal');
/* the armillary's laps, one a version, from the numbers its GIFs are drawn from */
const LAPS: number[] = Object.values(JSON.parse(readFileSync(join(process.cwd(), 'scripts/build/armillary.json'), 'utf8')).versions as Record<string, { lap: { seconds: number } }>).map((v) => v.lap.seconds);
const sized = <T extends { file: string }>(files: readonly T[]) => files.map((f) => ({ ...f, bytes: statSync(join(DIR, f.file)).size }));

/**
 * /marks/gimbal: the gimbal live, its films in metal, the armillary and
 * gimbal GIFs and how they are built. The server reads each file's size and
 * the armillary's laps, so the client loads none of them.
 */
export default function GimbalPage() {
  return (
    <>
      <JsonLd nodes={route.jsonLd} />
      <GimbalViewer
        updated={requireUpdated('/marks/gimbal')}
        metalFiles={sized(METAL_FILES)}
        plainFiles={sized(PLAIN_FILES)}
        glyphFiles={sized(GLYPH_FILES)}
        lineFiles={sized(LINE_FILES)}
        lineLogoFiles={sized(LINE_LOGO_FILES)}
        dotsFiles={sized(DOTS_FILES)}
        charsFiles={sized(CHARS_FILES)}
        armillaryFiles={sized(ARMILLARY_FILES)}
        ringsFiles={sized(RINGS_FILES)}
        gimbalFiles={sized(GIMBAL_FILES)}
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
