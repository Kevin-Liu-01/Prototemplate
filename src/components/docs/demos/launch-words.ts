import type { EveryWord } from '@/components/shared/EverySentence';

/* the dossier hero's own headline set (src/app/d/singularity-dossier/sections/HomeHero.tsx) */
export const WORDS: Record<string, EveryWord> = {
  en: { text: 'Launch in every language', lang: 'en' },
  ja: { text: 'あらゆる言語でローンチ', lang: 'ja' },
  de: { text: 'In jeder Sprache launchen', lang: 'de' },
  ko: { text: '모든 언어로 출시하세요', lang: 'ko' },
  zh: { text: '用每一种语言发布', lang: 'zh' },
  hi: { text: 'हर भाषा में लॉन्च करें', lang: 'hi' },
  ru: { text: 'Запускайтесь на всех языках', lang: 'ru' },
};

export const ORDER = ['en', 'ja', 'de', 'ko', 'zh', 'hi', 'ru'] as const;
export type Loc = (typeof ORDER)[number];
