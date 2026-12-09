import type React from 'react';

import type { BrandMarkProps } from '@/components/blog/fluidvoice/icons/BrandMark';
import CohereLogo from '@/components/blog/fluidvoice/icons/CohereLogo';
import HuggingFaceLogo from '@/components/blog/fluidvoice/icons/HuggingFaceLogo';
import IbmGraniteLogo from '@/components/blog/fluidvoice/icons/IbmGraniteLogo';
import NvidiaLogo from '@/components/blog/fluidvoice/icons/NvidiaLogo';
import QwenLogo from '@/components/blog/fluidvoice/icons/QwenLogo';

import { Github, X } from '@/components/blog/fluidvoice/social';
import { MODEL_CARD } from '@/components/blog/fluidvoice/benchmarks';

import type { AsrModel } from '@/components/blog/fluidvoice/benchmarks';

const ICON = 'size-3.5 shrink-0';

export const MAKER_MARKS = {
  nvidia: NvidiaLogo,
  qwen: QwenLogo,
  ibm: IbmGraniteLogo,
  cohere: CohereLogo,
} satisfies Record<
  NonNullable<AsrModel['maker']>,
  React.ComponentType<BrandMarkProps>
>;

export const githubMark = (
  <Github aria-hidden='true' className={`${ICON} fill-current`} />
);

export const xMark = (
  <X aria-hidden='true' className={`${ICON} fill-current`} />
);

export const MODEL_CARD_LINK = {
  href: MODEL_CARD,
  text: 'huggingface.co/FluidVoice-Labs',
  icon: <HuggingFaceLogo className={ICON} />,
};
