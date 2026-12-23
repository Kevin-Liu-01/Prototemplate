'use client';

import IntlFormatters from '@/components/blog/icu-strings/IntlFormatters';
import IcuIntlVenn from '@/components/blog/icu-strings/IcuIntlVenn';
import TagSplit from '@/components/blog/icu-strings/TagSplit';
import MessageParts from '@/components/blog/icu-strings/MessageParts';
import MeaningSplit from '@/components/blog/icu-strings/MeaningSplit';
import ContextVenn from '@/components/blog/icu-strings/ContextVenn';
import NombreCheck from '@/components/blog/icu-strings/NombreCheck';
import IcuBenchmarks from '@/components/blog/icu-strings/IcuBenchmarks';
import SyntaxCatches from '@/components/blog/icu-strings/SyntaxCatches';
import RoundTrip from '@/components/blog/icu-strings/RoundTrip';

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

export function IcuIntlVennPlate() {
  return (
    <FigurePlate tag='<IcuIntlVenn />' label='What an ICU message can ask for against what JavaScript Intl can produce'>
      <IcuIntlVenn />
    </FigurePlate>
  );
}

export function TagSplitPlate() {
  return (
    <FigurePlate tag='<TagSplit />' label='Tagged templates and what a tag function receives for each'>
      <TagSplit />
    </FigurePlate>
  );
}

export function MessagePartsPlate() {
  return (
    <FigurePlate tag='<MessageParts />' label='The tree and the formats each tagged template becomes'>
      <MessageParts />
    </FigurePlate>
  );
}

export function MeaningSplitPlate() {
  return (
    <FigurePlate tag='<MeaningSplit />' label='Every part of a message, split between the translator and the developer'>
      <MeaningSplit />
    </FigurePlate>
  );
}

export function IcuBenchmarksPlate() {
  return (
    <FigurePlate tag='<IcuBenchmarks />' label='Formatting code size, browser render and server render for eight message formats'>
      <IcuBenchmarks />
    </FigurePlate>
  );
}

export function IcuBenchmarksColumnsPlate() {
  return (
    <FigurePlate tag="<IcuBenchmarks layout='columns' />" label='Formatting code size, browser render and server render for eight message formats'>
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

export function RoundTripPlate() {
  return (
    <FigurePlate tag='<RoundTrip />' label='Two messages from tagged template to tree and back to ICU'>
      <RoundTrip />
    </FigurePlate>
  );
}
