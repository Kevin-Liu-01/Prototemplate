'use client';

import IntlFormatters from '@/components/blog/icu-strings/IntlFormatters';
import ContextVenn from '@/components/blog/icu-strings/ContextVenn';
import NombreCheck from '@/components/blog/icu-strings/NombreCheck';
import IntlMapVenn from '@/components/blog/icu-strings/IntlMapVenn';
import IcuBenchmarks from '@/components/blog/icu-strings/IcuBenchmarks';
import SyntaxCatches from '@/components/blog/icu-strings/SyntaxCatches';
import TranslatorSees from '@/components/blog/icu-strings/TranslatorSees';
import RoundTrip from '@/components/blog/icu-strings/RoundTrip';
import PluralTrace from '@/components/blog/icu-strings/PluralTrace';
import MessageFlow from '@/components/blog/icu-strings/MessageFlow';

import FigurePlate from './FigurePlate';

/** The ICU strings post's figures, each on its plate as the post mounts it. */
export function IntlFormattersPlate() {
  return (
    <FigurePlate tag='<IntlFormatters />' label='Five Intl formatters, each answering one question in three locales'>
      <IntlFormatters />
    </FigurePlate>
  );
}

export function ContextVennPlate() {
  return (
    <FigurePlate tag='<ContextVenn />' label='What a translator needs to know about a price, against what only the app knows'>
      <ContextVenn />
    </FigurePlate>
  );
}

export function NombreCheckPlate() {
  return (
    <FigurePlate tag='<NombreCheck />' label='Eight translations that break their source, and one that passes for each'>
      <NombreCheck />
    </FigurePlate>
  );
}

export function IntlMapVennPlate() {
  return (
    <FigurePlate tag='<IntlMapVenn />' label='What ICU can say against what JavaScript Intl can format'>
      <IntlMapVenn />
    </FigurePlate>
  );
}

export function IcuBenchmarksPlate() {
  return (
    <FigurePlate tag='<IcuBenchmarks />' label='Formatting code size, first page load and server render for eight message formats'>
      <IcuBenchmarks />
    </FigurePlate>
  );
}

export function IcuBenchmarksColumnsPlate() {
  return (
    <FigurePlate tag="<IcuBenchmarks layout='columns' />" label='Formatting code size, first page load and server render for eight message formats'>
      <IcuBenchmarks layout='columns' />
    </FigurePlate>
  );
}

export function SyntaxCatchesPlate() {
  return (
    <FigurePlate tag='<SyntaxCatches />' label='Five mistakes as an ICU string and as a tagged template'>
      <SyntaxCatches />
    </FigurePlate>
  );
}

export function TranslatorSeesPlate() {
  return (
    <FigurePlate tag='<TranslatorSees />' label='A price as an ICU string and as a tagged template, and what the translator sees'>
      <TranslatorSees />
    </FigurePlate>
  );
}

export function RoundTripPlate() {
  return (
    <FigurePlate tag='<RoundTrip />' label='Two messages from tagged template to tree and back to ICU'>
      <RoundTrip />
    </FigurePlate>
  );
}

export function PluralTracePlate() {
  return (
    <FigurePlate tag='<PluralTrace />' label='One plural message traced through the three Intl calls that render it'>
      <PluralTrace />
    </FigurePlate>
  );
}

export function MessageFlowPlate() {
  return (
    <FigurePlate tag='<MessageFlow />' label='A message between the source file, the catalog, the translator and the runtime'>
      <MessageFlow />
    </FigurePlate>
  );
}
