/** Every figure here is copied from the Fluid Speech Pro model card (Hugging Face, November 2026). */
export const MODEL_CARD =
  'https://huggingface.co/FluidVoice-Labs/fluid-speech-pro';

export const FLUID = 'Fluid Speech Pro';

export const TEST_SETS = [
  'AMI',
  'Earnings-22',
  'GigaSpeech',
  'SPGISpeech',
  'URGENT 2024',
  'Monsoon',
  'VoxPopuli',
] as const;

/** The card marks Fluid Speech Pro's SPGISpeech score as run in clean mode, which matches that set's edited references. */
export const CLEAN_MODE = { model: FLUID, set: 'SPGISpeech' } as const;

export type AsrModel = {
  name: string;
  /** The name without its maker, for labels set beside a point. */
  short: string;
  /** The maker whose mark sits beside the name, when thesvg.org has one. */
  maker?: 'nvidia' | 'qwen' | 'ibm' | 'cohere';
  /** Billions of parameters. */
  params: number;
  /** Average word error rate over the leaderboard's seven public and two private test sets. */
  average: number;
  /** Word error rate on each of `TEST_SETS`, in order. */
  sets: readonly number[];
};

export const OPEN_ASR: readonly AsrModel[] = [
  {
    name: 'Musci-ASR',
    short: 'Musci-ASR',
    params: 2,
    average: 5.7,
    sets: [6.53, 5.83, 6.41, 1.86, 10.49, 3.44, 1.47],
  },
  {
    name: FLUID,
    short: 'Fluid Speech Pro',
    params: 0.63,
    average: 6.06,
    sets: [7.55, 5.42, 7.51, 2.31, 9.83, 3.71, 1.7],
  },
  {
    name: 'NVIDIA Nemotron 3.5 Transcribe',
    short: 'Nemotron 3.5',
    maker: 'nvidia',
    params: 30,
    average: 6.13,
    sets: [7.78, 5.25, 7.18, 1.91, 10.94, 3.63, 1.89],
  },
  {
    name: 'Qwen3-ASR',
    short: 'Qwen3-ASR',
    maker: 'qwen',
    params: 1.7,
    average: 6.15,
    sets: [8.31, 5.84, 7.22, 2.57, 9.93, 3.5, 2.85],
  },
  {
    name: 'IBM Granite Speech 5.0',
    short: 'Granite Speech 5.0',
    maker: 'ibm',
    params: 2,
    average: 6.68,
    sets: [6.96, 6.22, 8.14, 3.36, 10.22, 3.94, 3.52],
  },
  {
    name: 'Cohere Transcribe',
    short: 'Cohere Transcribe',
    maker: 'cohere',
    params: 2,
    average: 6.72,
    sets: [7.02, 7.88, 7.88, 2.74, 9.5, 3.44, 5.38],
  },
  {
    name: 'NVIDIA Parakeet TDT 0.6B v2',
    short: 'Parakeet v2',
    maker: 'nvidia',
    params: 0.6,
    average: 6.93,
    sets: [9.09, 6.76, 8.15, 1.94, 11.42, 3.89, 3.78],
  },
  {
    name: 'NVIDIA Parakeet TDT 0.6B v3',
    short: 'Parakeet v3',
    maker: 'nvidia',
    params: 0.6,
    average: 7.04,
    sets: [9.42, 5.85, 7.99, 3.63, 11.52, 4.14, 3.05],
  },
  {
    name: 'Fermion Research Phonon-2',
    short: 'Phonon-2',
    params: 0.6,
    average: 7.86,
    sets: [9.32, 6.96, 8.35, 3.7, 14.9, 4.91, 2.46],
  },
];

/** Word error rate for Parakeet TDT 0.6B v3 and Fluid Speech Pro, with the card's percent fewer errors. */
export type LanguageScores = readonly [
  parakeet: number,
  fluid: number,
  fewer: number,
];

/** Scores keyed by language code, in the card's row order. */
export type LanguageTable = Readonly<Record<string, LanguageScores>>;

export const FLEURS: LanguageTable = {
  et: [13.28, 9.51, 28],
  lv: [21.76, 16.39, 25],
  it: [2.48, 1.91, 23],
  lt: [21.04, 16.21, 23],
  mt: [19.23, 15.05, 22],
  hu: [13.58, 10.65, 22],
  sk: [9.18, 7.2, 22],
  fi: [11.19, 8.82, 21],
  cs: [11.06, 8.83, 20],
  pt: [4.47, 3.57, 20],
  sl: [22.48, 17.97, 20],
  uk: [5.95, 4.77, 20],
  el: [21.16, 17.1, 19],
  ro: [11.38, 9.28, 18],
  es: [3.22, 2.66, 17],
  sv: [13.39, 11.1, 17],
  pl: [6.84, 5.7, 17],
  de: [4.18, 3.52, 16],
  da: [17.2, 14.57, 15],
  bg: [11.94, 10.19, 15],
  hr: [11.4, 9.73, 15],
  nl: [6.39, 5.51, 14],
  ru: [4.92, 4.35, 12],
  fr: [4.75, 4.65, 2],
};

/** The card's own FLEURS average. */
export const FLEURS_AVERAGE: LanguageScores = [11.35, 9.13, 20];
