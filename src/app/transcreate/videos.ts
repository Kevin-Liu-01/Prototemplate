/**
 * The videos the /transcreate pages show, newest first, and the web copies
 * under public/media/transcreate: the nine featured films, each one file that
 * packs its original and its translation; the Transcreate film and the grid of
 * the eight; the four Databricks videos with their grid and each translation
 * alone and stacked; the OpenAI and Anthropic videos, each translation alone
 * and stacked; Ramp Procurement in English, Spanish and Japanese with its grid;
 * and the eight videos of October, each side by side and stacked. Every copy
 * has a .jpg poster of the same name. Pure data, shared by the server pages,
 * the viewer and the sidebar's sections.
 */

export const MEDIA = '/media/transcreate';

/**
 * A film the compare viewer (PairViewer) plays: one file that packs the
 * original above its translation, the two paired by frame index, with a
 * .jpg poster of the same name in the same layout. Every stacked copy on
 * these pages has that layout, so each one opens in the viewer at
 * /transcreate/view/<slug>.
 */
export type PairFilm = {
  slug: string;
  name: string;
  /** the file stem under MEDIA */
  file: string;
  /** the translation's language, as the divider and the sound switch name it */
  language: 'Japanese' | 'Spanish' | 'Chinese';
  /** one picture of the pair */
  panel: { width: number; height: number };
  frames: number;
  fps: number;
  /**
   * the sound: `dub` is 5.1 with the original's stereo in the front pair and
   * the dub's in the surround pair; `original` is the original's stereo; `none` is silent
   */
  sound: 'dub' | 'original' | 'none';
  /** the row the film sits on, where the viewer's back link returns */
  back: string;
};

/**
 * A featured film: Profound's launch film and its Japanese version. The
 * Japanese picture and the dub are the free agent's run of 2026-12-24, with
 * the narrator's voice cloned through ElevenLabs. The poster is frame 552 of
 * the packed picture.
 */
export const PROFOUND: PairFilm & { owner: string; seconds: number } = {
  slug: 'profound',
  name: 'Introducing Profound',
  owner: 'Profound',
  file: 'profound-pair-4',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 2406,
  fps: 30000 / 1001,
  seconds: 80,
  sound: 'dub',
  back: '/transcreate#profound',
};

/**
 * A featured film: Canva's Introducing Canva Offline and its Japanese version. The Japanese picture is
 * the free agent's run of 2026-11-25 with its reruns of 2026-11-26, and the dub is its ElevenLabs pass. The
 * poster is frame 3780 of the packed picture.
 */
export const CANVA: PairFilm & { owner: string; seconds: number } = {
  slug: 'canva-offline',
  name: 'Introducing Canva Offline',
  owner: 'Canva',
  file: 'canva-offline-pair',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 5371,
  fps: 30000 / 1001,
  seconds: 179,
  sound: 'dub',
  back: '/transcreate#canva-offline',
};

/**
 * A featured film: Canva's Introducing the Visual Worksuite and its Japanese version. The Japanese picture
 * is the free agent's run of 2026-11-26 with its reruns of the same day. The film has music and no speech, so the
 * file holds the original's stereo and the film has no dub. The poster is frame 40 of the packed picture.
 */
export const VISUAL: PairFilm & { owner: string; seconds: number } = {
  slug: 'visual-worksuite',
  name: 'Introducing the Visual Worksuite',
  owner: 'Canva',
  file: 'visual-worksuite-pair',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 1737,
  fps: 25,
  seconds: 69,
  sound: 'original',
  back: '/transcreate#visual-worksuite',
};

/**
 * A featured film: Databricks' Automate Data Warehouse Migration with AI, Genie Migrate for Lakehouse, and
 * its Japanese version. The Japanese picture is the free agent's run of 2026-11-27, and the dub is its ElevenLabs
 * pass. The poster is frame 90 of the packed picture.
 */
export const GENIE: PairFilm & { owner: string; seconds: number } = {
  slug: 'genie-migrate',
  name: 'Genie Migrate for Lakehouse',
  owner: 'Databricks',
  file: 'genie-migrate-pair',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 3525,
  fps: 30,
  seconds: 117,
  sound: 'dub',
  back: '/transcreate#genie-migrate',
};

/**
 * A featured film: the Stripe Sessions clip of the eight and its Spanish version. The Spanish picture is the
 * free agent's run of 2026-11-21 and the dub its ElevenLabs pass. The eight keep the clip's Japanese version of
 * October, so the film's original is the eight's Stripe Sessions (`clip`). The poster is frame 240 of the packed
 * picture.
 */
export const STRIPE: PairFilm & { owner: string; seconds: number; clip: string } = {
  slug: 'stripe-sessions-es',
  name: 'Stripe Sessions',
  owner: 'Stripe',
  file: 'stripe-sessions-es-pair',
  language: 'Spanish',
  panel: { width: 1280, height: 720 },
  frames: 720,
  fps: 24000 / 1001,
  seconds: 30,
  sound: 'dub',
  back: '/transcreate#stripe-sessions-es',
  clip: 'stripe-sessions',
};

/**
 * A featured film: Theo's short Everything got hacked and its Japanese version, a vertical film of 720 by 1280
 * a picture. The Japanese picture is the free agent's run of 2026-12-14, the dub is Theo's own voice cloned through
 * ElevenLabs, and fal Sync 3 moves his lips to the dub. The poster is frame 60 of the packed picture.
 */
export const THEO: PairFilm & { owner: string; seconds: number } = {
  slug: 'theo-hacked',
  name: 'Everything got hacked',
  owner: 'Theo',
  file: 'theo-hacked-pair',
  language: 'Japanese',
  panel: { width: 720, height: 1280 },
  frames: 1301,
  fps: 30000 / 1001,
  seconds: 43,
  sound: 'dub',
  back: '/transcreate#theo-hacked',
};

/**
 * A featured film: the Asana clip of the eight and its newest Japanese version. The Japanese picture and the dub are
 * the free agent's run of 2026-12-26, with the narrator's voice cloned through ElevenLabs. The eight keep the clip's
 * Japanese version of October, so the film's original is the eight's Asana (`clip`). The poster is frame 126 of the
 * packed picture.
 */
export const ASANA: PairFilm & { owner: string; seconds: number; clip: string } = {
  slug: 'asana-ja',
  name: 'Asana',
  owner: 'Asana',
  file: 'asana-ja-pair',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 720,
  fps: 24,
  seconds: 30,
  sound: 'dub',
  back: '/transcreate#asana-ja',
  clip: 'asana',
};

/**
 * A featured film: the Linear Agents clip of the eight and its newest Japanese version, the free agent's run of
 * 2026-12-26. The clip has music and no speech, so the file holds the original's stereo and the film has no dub. The
 * eight keep the clip's Japanese version of October (`clip`). The poster is frame 200 of the packed picture.
 */
export const LINEAR: PairFilm & { owner: string; seconds: number; clip: string } = {
  slug: 'linear-agents-ja',
  name: 'Linear Agents',
  owner: 'Linear',
  file: 'linear-agents-ja-pair',
  language: 'Japanese',
  panel: { width: 1280, height: 720 },
  frames: 900,
  fps: 30,
  seconds: 30,
  sound: 'original',
  back: '/transcreate#linear-agents-ja',
  clip: 'linear-agents',
};

/**
 * A featured film: the first 89 seconds of Cognition's Introducing Devin and its Spanish version. The Spanish picture is
 * the free agent's run of 2026-12-27, the dub is Scott Wu's own voice cloned through ElevenLabs, and fal Sync 3 moves his
 * lips to the dub. Both pictures cover a site token that the original's opening shot shows. The poster is frame 140 of
 * the packed picture.
 */
export const DEVIN: PairFilm & { owner: string; seconds: number } = {
  slug: 'devin-intro-es',
  name: 'Introducing Devin',
  owner: 'Cognition',
  file: 'devin-intro-es-pair',
  language: 'Spanish',
  panel: { width: 1280, height: 720 },
  frames: 2140,
  fps: 24000 / 1001,
  seconds: 89,
  sound: 'dub',
  back: '/transcreate#devin-intro-es',
};

/** The featured films in page order, newest run first. */
export const FEATURED: readonly (PairFilm & { owner: string; seconds: number; clip?: string })[] = [DEVIN, ASANA, LINEAR, PROFOUND, THEO, GENIE, VISUAL, CANVA, STRIPE];

/** The featured films whose original is not one of the eight's, each an original of its own. */
const FEATURED_ORIGINALS = FEATURED.filter((film) => !film.clip);

/**
 * The Transcreate film, a draft: its launch clips each play in English and
 * turn to Japanese, with their own sound; 1920 by 1080, 64 seconds.
 */
export const FILM = { slug: 'film', name: 'The Transcreate film', file: 'transcreate-film', width: 1920, height: 1080, seconds: 64 } as const;

/** The grid of all eight: side by side at 2560 by 1440, or as columns at 4096 by 576; 30 seconds, no sound. */
export const GRID = {
  side: { file: 'all-side', width: 2560, height: 1440 },
  columns: { file: 'all-columns', width: 4096, height: 576 },
  seconds: 30,
} as const;

/** A panel of the side-by-side and stacked copies is 1280 wide. */
export const PANEL_WIDTH = 1280;

export type TranscreateVideo = {
  /** the file stem: `<slug>-side`, `<slug>-stacked` */
  slug: string;
  name: string;
  /** the company the original video belongs to */
  owner: string;
  /** the running time in whole seconds */
  seconds: number;
  /** the height of one 1280-wide panel */
  panelHeight: number;
  /** the stacked copy's frame count and frame rate, which the compare viewer steps by */
  frames: number;
  fps: number;
  /** the original video, where its title and address are recorded */
  source?: { title: string; url: string };
};

export const VIDEOS: readonly TranscreateVideo[] = [
  { slug: 'notion', frames: 720, fps: 24000 / 1001, name: 'Notion', owner: 'Notion', seconds: 30, panelHeight: 720 },
  { slug: 'linear-releases', frames: 1800, fps: 60, name: 'Linear Releases', owner: 'Linear', seconds: 30, panelHeight: 640 },
  { slug: 'linear-agents', frames: 900, fps: 30, name: 'Linear Agents', owner: 'Linear', seconds: 30, panelHeight: 720 },
  {
    slug: 'ramp-budgets', frames: 750, fps: 25,
    name: 'Ramp Budgets',
    owner: 'Ramp',
    seconds: 30,
    panelHeight: 720,
    source: { title: 'Introducing Ramp Budgets', url: 'https://www.youtube.com/watch?v=PmhOGrghI5A' },
  },
  { slug: 'asana', frames: 720, fps: 24, name: 'Asana', owner: 'Asana', seconds: 30, panelHeight: 720 },
  {
    slug: 'notion-mail', frames: 720, fps: 24,
    name: 'Notion Mail',
    owner: 'Notion',
    seconds: 30,
    panelHeight: 720,
    source: { title: 'Meet Notion Mail', url: 'https://www.youtube.com/watch?v=54l-1NfXnX8' },
  },
  {
    slug: 'stripe-sessions', frames: 720, fps: 24000 / 1001,
    name: 'Stripe Sessions',
    owner: 'Stripe',
    seconds: 30,
    panelHeight: 720,
    source: { title: 'Stripe Sessions 2024', url: 'https://www.youtube.com/watch?v=KH0_HM6e66w' },
  },
  {
    slug: 'miro-canvas', frames: 876, fps: 30,
    name: 'Miro Canvas',
    owner: 'Miro',
    seconds: 29,
    panelHeight: 720,
    source: { title: 'Canvas 26 in 60 Seconds: Teamwork, AI-mplified', url: 'https://www.youtube.com/watch?v=_-ubUdwsxwY' },
  },
];

/** The languages a Databricks video is translated into, by key. */
export const DATABRICKS_LANGUAGES = { ja: 'Japanese', zh: 'Chinese' } as const;

export type DatabricksKey = keyof typeof DATABRICKS_LANGUAGES;

export type DatabricksVideo = {
  /** the file stem: Japanese is `<slug>-ja` alone and `<slug>-stacked` under the original; another key is `<slug>-<key>` and `<slug>-<key>-stacked` */
  slug: string;
  name: string;
  /** the running time in whole seconds */
  seconds: number;
  /** the stacked copy's frame count and frame rate, which the compare viewer steps by */
  frames: number;
  fps: number;
  /** the translations in page order, each a pair of copies at 1280 by 720 alone and 1280 by 1440 stacked */
  keys: readonly DatabricksKey[];
};

/** The company the Databricks originals belong to. */
export const DATABRICKS_OWNER = 'Databricks';

/**
 * The four Databricks videos, newest first (the grid keeps the order it was rendered in), each translation 1280 by 720 alone and 1280 by 1440 stacked,
 * with the original's sound. How Do You Genie, Agent Memory and Teach AI are in Japanese from the transcreate runs'
 * whole-video checkpoints of 2026-10-27: g27, g16 (its final) and g13 (its final). Databricks is in Japanese and in
 * Chinese from the final delivery of 2026-12-13.
 */
export const DATABRICKS: readonly DatabricksVideo[] = [
  { slug: 'databricks-full', frames: 2403, fps: 30, name: 'Databricks', seconds: 80, keys: ['ja', 'zh'] },
  { slug: 'databricks-how-do-you-genie', frames: 4781, fps: 60000 / 1001, name: 'How Do You Genie', seconds: 80, keys: ['ja'] },
  { slug: 'databricks-agent-memory', frames: 2401, fps: 30, name: 'Agent Memory', seconds: 80, keys: ['ja'] },
  { slug: 'databricks-teach-ai', frames: 3134, fps: 25, name: 'Teach AI', seconds: 125, keys: ['ja'] },
];

/** One Databricks translation: its row and compare-viewer slug and its two files. */
export type DatabricksTranslation = {
  video: DatabricksVideo;
  key: DatabricksKey;
  language: (typeof DATABRICKS_LANGUAGES)[DatabricksKey];
  slug: string;
  /** the row's title: the video's name, with the language when the video has more than one translation */
  title: string;
  /** the translation alone */
  file: string;
  /** the original on top, the translation below */
  stacked: string;
};

/** The Databricks translations in page order. Japanese keeps the video's own slug and its first file names. */
export const DATABRICKS_TRANSLATIONS: readonly DatabricksTranslation[] = DATABRICKS.flatMap((video) =>
  video.keys.map((key) => {
    const slug = key === 'ja' ? video.slug : `${video.slug}-${key}`;
    const language = DATABRICKS_LANGUAGES[key];
    const title = video.keys.length > 1 ? `${video.name}, ${language}` : video.name;
    return { video, key, language, slug, title, file: `${video.slug}-${key}`, stacked: `${slug}-stacked` };
  })
);

/** The grid of the four Databricks videos as columns, English on top and Japanese below: 2560 by 720, 125 seconds, no sound. A shorter video holds its last frame. */
export const DATABRICKS_GRID = { file: 'databricks-grid', width: 2560, height: 720, seconds: 125 } as const;

/** Ramp Procurement: one Ramp video with no sound, each version 1280 by 1280, 15 seconds at 60 fps. Both translations are the free agent's run of 2026-12-24. */
export const RAMP = { slug: 'ramp-procurement', name: 'Ramp Procurement', owner: 'Ramp', seconds: 15, panel: 1280, frames: 923, fps: 60 } as const;

/** The English original, the Spanish version and the Japanese version of Ramp Procurement as columns: 2556 by 852. */
export const RAMP_GRID = { file: 'ramp-procurement-grid', width: 2556, height: 852 } as const;

export type RampVersion = {
  /** the file's suffix: `ramp-procurement-<key>`, and `-<key>-stacked` for a translation */
  key: 'en' | 'es' | 'ja';
  /** the language's name, the version's title and its view's label */
  language: string;
  /** true for a translation, which also plays under the English original */
  translation: boolean;
};

/** Ramp Procurement's three versions in page order. Spanish is Spain's Spanish. */
export const RAMP_VERSIONS: readonly RampVersion[] = [
  { key: 'en', language: 'English', translation: false },
  { key: 'es', language: 'Spanish', translation: true },
  { key: 'ja', language: 'Japanese', translation: true },
];

/** A translation's key, the stem suffix of its copies, and its language's name. */
export const LAB_LANGUAGES = { ja: 'Japanese', es: 'Spanish' } as const;

export type LabKey = keyof typeof LAB_LANGUAGES;

export type LabVideo = {
  /** the file stem: `<slug>-<key>` alone, `<slug>-<key>-stacked` under the original */
  slug: string;
  name: string;
  /** the running time in whole seconds */
  seconds: number;
  /** the copies' frame count and frame rate, which the compare viewer steps by */
  frames: number;
  fps: number;
  /** the translations, each a pair of copies at 1280 by 720 alone and 1280 by 1440 stacked */
  keys: readonly LabKey[];
  /** the original video's title and address */
  source: { title: string; url: string };
};

/** A lab's page: its company and its videos in page order. */
export type Lab = { route: 'openai' | 'anthropic'; owner: string; videos: readonly LabVideo[] };

/**
 * Five OpenAI launch videos with the original's sound. Intelligent UI is in Japanese, from the free agent's run of
 * 2026-12-30. ChatGPT Images 2.6 and GPT-6.1 Terra are each in Japanese,
 * from the free agent's runs of 2026-12-27, and in Spain's Spanish, from gt-cloud's video translation API on
 * 2026-12-10. ChatGPT Work is in Japanese, from the free agent's run of 2026-12-28. Dots for Plus is in Japanese,
 * from a run of 2026-12-10 that Kevin supplied.
 */
export const OPENAI: Lab = {
  route: 'openai',
  owner: 'OpenAI',
  videos: [
    {
      slug: 'openai-intelligent-ui',
      name: 'Intelligent UI',
      seconds: 70,
      frames: 1681,
      fps: 24000 / 1001,
      keys: ['ja'],
      source: { title: 'Introducing GPT-6 in ChatGPT with Intelligent UI', url: 'https://www.youtube.com/watch?v=IsL4dVezs18' },
    },
    {
      slug: 'openai-images-2-6',
      name: 'ChatGPT Images 2.6',
      seconds: 35,
      frames: 1050,
      fps: 30,
      keys: ['ja', 'es'],
      source: { title: 'Introducing ChatGPT Images 2.6', url: 'https://www.youtube.com/watch?v=bJldMYfRvMQ' },
    },
    {
      slug: 'openai-terra',
      name: 'GPT-6.1 Terra',
      seconds: 31,
      frames: 755,
      fps: 24,
      keys: ['ja', 'es'],
      source: { title: 'GPT-6.1 Terra is now in orbit', url: 'https://www.youtube.com/watch?v=tTuk4pGnT0A' },
    },
    {
      slug: 'openai-work-moving',
      name: 'ChatGPT Work',
      seconds: 46,
      frames: 1371,
      fps: 30,
      keys: ['ja'],
      source: { title: 'You can just keep the work moving | ChatGPT Work', url: 'https://www.youtube.com/watch?v=wIf9yMGalPU' },
    },
    {
      slug: 'openai-dots',
      name: 'Dots for Plus',
      seconds: 35,
      frames: 1061,
      fps: 30,
      keys: ['ja'],
      source: { title: 'Dots are now available to Plus users worldwide.', url: 'https://www.youtube.com/watch?v=p-44TsNnK6A' },
    },
  ],
};

/**
 * Two Anthropic launch videos in Japanese with the original's sound. Claude Opus 4.6 comes from gt-cloud's video
 * translation API on 2026-12-10, and Claude Code in Slack from the free agent's run of the same day.
 */
export const ANTHROPIC: Lab = {
  route: 'anthropic',
  owner: 'Anthropic',
  videos: [
    {
      slug: 'anthropic-opus-4-6',
      name: 'Claude Opus 4.6',
      seconds: 39,
      frames: 946,
      fps: 24,
      keys: ['ja'],
      source: { title: 'Introducing Claude Opus 4.6', url: 'https://www.youtube.com/watch?v=dPn3GBI8lII' },
    },
    {
      slug: 'anthropic-claude-code-slack',
      name: 'Claude Code in Slack',
      seconds: 41,
      frames: 1231,
      fps: 30,
      keys: ['ja'],
      source: { title: 'Claude Code in Slack', url: 'https://www.youtube.com/watch?v=XpXImenrSPI' },
    },
  ],
};

/** The two labs in page order. */
export const LABS: readonly Lab[] = [OPENAI, ANTHROPIC];

/** One translation of a lab's video: its row and compare slug `<slug>-<key>`. */
export type LabTranslation = { video: LabVideo; key: LabKey; language: (typeof LAB_LANGUAGES)[LabKey]; slug: string };

/** A lab's translations in page order: each video's translations in its key order. */
export function labTranslations(lab: Lab): readonly LabTranslation[] {
  return lab.videos.flatMap((video) => video.keys.map((key) => ({ video, key, language: LAB_LANGUAGES[key], slug: `${video.slug}-${key}` })));
}

/** The companies the originals belong to, each once, in page order. */
export const OWNERS: readonly string[] = [
  ...new Set([
    ...FEATURED_ORIGINALS.map((film) => film.owner),
    DATABRICKS_OWNER,
    ...LABS.map((lab) => lab.owner),
    RAMP.owner,
    ...VIDEOS.map((video) => video.owner),
  ]),
];

/**
 * Every original on the pages: the six featured films with originals of their own, the eight, the four Databricks
 * videos, Ramp Procurement and the OpenAI and Anthropic videos. The featured Asana, Linear Agents and Stripe Sessions
 * films show the eight's originals and are not counted again.
 */
export const VIDEO_COUNT = FEATURED_ORIGINALS.length + VIDEOS.length + DATABRICKS.length + 1 + LABS.reduce((sum, lab) => sum + lab.videos.length, 0);

/** Every film the compare viewer opens, by its slug: the nine featured films, the eight, the five Databricks translations, the two Ramp translations and each OpenAI and Anthropic translation. */
export const PAIR_FILMS: readonly PairFilm[] = [
  ...FEATURED,
  ...VIDEOS.map((video) => ({
    slug: video.slug,
    name: video.name,
    file: `${video.slug}-stacked`,
    language: 'Japanese' as const,
    panel: { width: PANEL_WIDTH, height: video.panelHeight },
    frames: video.frames,
    fps: video.fps,
    sound: 'original' as const,
    back: `/transcreate/videos#video-${video.slug}`,
  })),
  ...DATABRICKS_TRANSLATIONS.map((t) => ({
    slug: t.slug,
    name: t.video.name,
    file: t.stacked,
    language: t.language,
    panel: { width: PANEL_WIDTH, height: 720 },
    frames: t.video.frames,
    fps: t.video.fps,
    sound: 'original' as const,
    back: `/transcreate/databricks#video-${t.slug}`,
  })),
  ...RAMP_VERSIONS.filter((version) => version.translation).map((version) => ({
    slug: `${RAMP.slug}-${version.key}`,
    name: RAMP.name,
    file: `${RAMP.slug}-${version.key}-stacked`,
    language: version.language as PairFilm['language'],
    panel: { width: RAMP.panel, height: RAMP.panel },
    frames: RAMP.frames,
    fps: RAMP.fps,
    sound: 'none' as const,
    back: `/transcreate/ramp#video-${RAMP.slug}-${version.key}`,
  })),
  ...LABS.flatMap((lab) =>
    labTranslations(lab).map((t) => ({
      slug: t.slug,
      name: t.video.name,
      file: `${t.slug}-stacked`,
      language: t.language,
      panel: { width: PANEL_WIDTH, height: 720 },
      frames: t.video.frames,
      fps: t.video.fps,
      sound: 'original' as const,
      back: `/transcreate/${lab.route}#video-${t.slug}`,
    }))
  ),
];

export function pairFilm(slug: string): PairFilm | undefined {
  return PAIR_FILMS.find((film) => film.slug === slug);
}

/** The compare viewer's address for a film. */
export function pairPath(slug: string): string {
  return `/transcreate/view/${slug}`;
}
