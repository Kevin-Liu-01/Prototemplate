import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { PAGE_NAMES } from '@/lib/page-names';
import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';
import { requireUpdated } from '@/lib/updated';

import {
  GLYPH_FILES,
  LINE_FILES,
  LINE_LOGO_FILES,
  DOTS_FILES,
  CHARS_FILES,
  METAL_FILES,
  PLAIN_FILES,
  TEXT_FILES,
} from './content';
import GimbalViewer from './GimbalViewer';

const route = seoRoute({
  path: '/marks/gimbal',
  title: PAGE_NAMES.gimbal.name,
  kind: 'page',
  description: 'The General Translation logo built as a gimbal: a live gimbal to turn and press, the gimbal in 20 lines of text, and its films in metal, line, dots and type.',
  crumbs: [{ name: PAGE_NAMES.marks.name, path: '/marks' }],
  updated: requireUpdated('/marks/gimbal'),
});

export const metadata = route.metadata;

/* a literal folder, so the bundler traces this one folder and not all of public (content.ts FILES names the same path) */
const DIR = join(process.cwd(), 'public/marks/gimbal');
/* the text files' folder, written by pnpm build:gimbal-ascii */
const TEXT = join(process.cwd(), 'public/ascii');
/* the films' length, from the numbers they are drawn from */
const SECONDS: number = JSON.parse(readFileSync(join(process.cwd(), 'scripts/build/armillary.json'), 'utf8')).metal.seconds;
const sized = <T extends { file: string }>(files: readonly T[], dir = DIR) => files.map((f) => ({ ...f, bytes: statSync(join(dir, f.file)).size }));

/**
 * /marks/gimbal: the gimbal live, its 20 lines of text, its films and how
 * they are built. The server reads each file's size and the films' length,
 * so the client loads none of them.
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
        textFiles={sized(TEXT_FILES, TEXT)}
        seconds={SECONDS}
      />
    </>
  );
}
