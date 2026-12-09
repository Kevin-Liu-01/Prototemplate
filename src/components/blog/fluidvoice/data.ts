export const REPO = 'altic-dev/FluidVoice';

/** Read from the curve star-history.com draws for the repository on 2026-12-02; GitHub no longer lists its stargazers. */
export const STAR_SAMPLES: [date: string, stars: number][] = [
  ['2025-09-21', 16],
  ['2025-09-22', 33],
  ['2025-10-18', 196],
  ['2025-11-13', 234],
  ['2025-12-09', 578],
  ['2026-01-03', 744],
  ['2026-01-29', 900],
  ['2026-02-24', 1173],
  ['2026-03-20', 1470],
  ['2026-04-15', 1822],
  ['2026-05-10', 2082],
  ['2026-06-05', 2279],
  ['2026-06-30', 4993],
  ['2026-07-26', 8786],
  ['2026-08-21', 10660],
  ['2026-09-15', 11460],
  ['2026-10-11', 11957],
  ['2026-11-06', 12837],
  ['2026-12-02', 13420],
];

/** Release dates from the repository's GitHub releases; Fluid Speech Pro from its launch post on X. */
export const RELEASES: [label: string, date: string][] = [
  ['v1.1', '2025-09-22'],
  ['v1.5.0', '2025-11-30'],
  ['v1.6.0', '2026-06-22'],
  ['Windows 0.0.1', '2026-07-08'],
  ['Fluid Speech Pro', '2026-11-14'],
];

export const LAUNCH_POST =
  'https://x.com/FluidVoiceApp/status/2121710572152787427';

/** The custom cleanup styles example on fluidvoice.com, quoted as the site shows it. */
export const CLEANUP = {
  source: 'https://fluidvoice.com/#features',
  filler: 'uh yeah',
  heard: 'tell them three works',
  styles: [
    ['Slack', 'Sounds good, 3 works!'],
    ['Mail', 'Thanks, 3 pm works for me.'],
    ['Notes', '• Confirmed: 3 pm'],
  ],
} as const;

export type CleanupApp = (typeof CLEANUP.styles)[number][0];

/** Discussion #673 in altic-dev/FluidVoice, read through the GitHub API on 2026-12-02. */
export const DISCUSSION = {
  url: 'https://github.com/altic-dev/FluidVoice/discussions/673',
  number: 673,
  title: 'THANK YOU !!',
  date: '2026-07-21',
  upvotes: 2,
  lead: 'It is hands down the best dictation tool I have tried',
  more: [
    'the one that I actually keep using',
    'used with full respect for privacy thanks to being open-source',
  ],
} as const;
