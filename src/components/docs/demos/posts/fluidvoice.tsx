'use client';

import AccuracyVsSize from '@/components/blog/fluidvoice/AccuracyVsSize';
import CleanupStyles from '@/components/blog/fluidvoice/CleanupStyles';
import CommunityNote from '@/components/blog/fluidvoice/CommunityNote';
import FleursLanguages from '@/components/blog/fluidvoice/FleursLanguages';
import LeaderboardRank from '@/components/blog/fluidvoice/LeaderboardRank';
import StarHistory from '@/components/blog/fluidvoice/StarHistory';

import FigurePlate from './FigurePlate';

/** The FluidVoice post's six figures, each on its plate with the data the post passes. */
export function StarHistoryPlate() {
  return (
    <FigurePlate tag='<StarHistory />' label='FluidVoice GitHub stars from its first release, with its releases marked'>
      <StarHistory />
    </FigurePlate>
  );
}

export function LeaderboardRankPlate() {
  return (
    <FigurePlate tag='<LeaderboardRank />' label='The open models on the Open ASR Leaderboard ranked by word error rate'>
      <LeaderboardRank />
    </FigurePlate>
  );
}

export function AccuracyVsSizePlate() {
  return (
    <FigurePlate tag='<AccuracyVsSize />' label='Average word error rate against parameter count for the open models'>
      <AccuracyVsSize />
    </FigurePlate>
  );
}

export function FleursLanguagesPlate() {
  return (
    <FigurePlate tag='<FleursLanguages />' label='Word error rate on FLEURS in 24 languages'>
      <FleursLanguages />
    </FigurePlate>
  );
}

export function CleanupStylesPlate() {
  return (
    <FigurePlate tag='<CleanupStyles />' label='One dictated phrase cleaned up in a different style for each app'>
      <CleanupStyles />
    </FigurePlate>
  );
}

export function CommunityNotePlate() {
  return (
    <FigurePlate tag='<CommunityNote />' label='A thank-you note from a FluidVoice user, set as a pull quote'>
      <CommunityNote />
    </FigurePlate>
  );
}
