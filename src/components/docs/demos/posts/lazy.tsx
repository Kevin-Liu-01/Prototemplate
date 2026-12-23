'use client';

import dynamic from 'next/dynamic';

/**
 * The Blog figures pages' plates as the MDX imports them: each post's
 * figures in their own chunk, so the figures' code, their data and the
 * cuelume package load only on the page that renders them. The server
 * still renders each plate (the pattern of ../lazy.tsx). The fallback
 * shows only during a client navigation, at about the plate's height.
 */
function slot(height: number) {
  function PlateSlot() {
    return <div aria-hidden='true' style={{ height, margin: '24px 0 12px' }} />;
  }
  return PlateSlot;
}

export const StarHistoryPlate = dynamic(() => import('./fluidvoice').then((m) => m.StarHistoryPlate), { loading: slot(640) });
export const LeaderboardRankPlate = dynamic(() => import('./fluidvoice').then((m) => m.LeaderboardRankPlate), { loading: slot(760) });
export const AccuracyVsSizePlate = dynamic(() => import('./fluidvoice').then((m) => m.AccuracyVsSizePlate), { loading: slot(640) });
export const FleursLanguagesPlate = dynamic(() => import('./fluidvoice').then((m) => m.FleursLanguagesPlate), { loading: slot(900) });
export const CleanupStylesPlate = dynamic(() => import('./fluidvoice').then((m) => m.CleanupStylesPlate), { loading: slot(480) });
export const CommunityNotePlate = dynamic(() => import('./fluidvoice').then((m) => m.CommunityNotePlate), { loading: slot(480) });
export const CallSiteDiffPlate = dynamic(() => import('./paraglide').then((m) => m.CallSiteDiffPlate), { loading: slot(420) });
export const ContextWindowPlate = dynamic(() => import('./paraglide').then((m) => m.ContextWindowPlate), { loading: slot(760) });
export const OrderSensesPlate = dynamic(() => import('./paraglide').then((m) => m.OrderSensesPlate), { loading: slot(420) });
export const TracingStepsPlate = dynamic(() => import('./paraglide').then((m) => m.TracingStepsPlate), { loading: slot(480) });
export const CuelumeCuesPlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeCuesPlate), { loading: slot(760) });
export const CuelumeHearingPlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeHearingPlate), { loading: slot(480) });
export const CuelumeStrikePlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeStrikePlate), { loading: slot(520) });
export const CuelumeSinePlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeSinePlate), { loading: slot(520) });
export const CuelumeOvertonesPlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeOvertonesPlate), { loading: slot(520) });
export const CuelumeRepeatsPlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeRepeatsPlate), { loading: slot(560) });
export const CuelumeThemesPlate = dynamic(() => import('./cuelume').then((m) => m.CuelumeThemesPlate), { loading: slot(520) });
export const TweetDemo = dynamic(() => import('./TweetDemo'), { loading: slot(560) });
export const FigureShellDemo = dynamic(() => import('./FigureShellDemo'), { loading: slot(460) });
export const IntlFormattersPlate = dynamic(() => import('./icu-strings').then((m) => m.IntlFormattersPlate), { loading: slot(900) });
export const ContextVennPlate = dynamic(() => import('./icu-strings').then((m) => m.ContextVennPlate), { loading: slot(760) });
export const NombreCheckPlate = dynamic(() => import('./icu-strings').then((m) => m.NombreCheckPlate), { loading: slot(1700) });
export const IcuIntlVennPlate = dynamic(() => import('./icu-strings').then((m) => m.IcuIntlVennPlate), { loading: slot(640) });
export const TagSplitPlate = dynamic(() => import('./icu-strings').then((m) => m.TagSplitPlate), { loading: slot(760) });
export const MessagePartsPlate = dynamic(() => import('./icu-strings').then((m) => m.MessagePartsPlate), { loading: slot(760) });
export const MeaningSplitPlate = dynamic(() => import('./icu-strings').then((m) => m.MeaningSplitPlate), { loading: slot(760) });
export const DefaultResultsPlate = dynamic(() => import('./v12').then((m) => m.DefaultResultsPlate), { loading: slot(900) });
export const OptInResultsPlate = dynamic(() => import('./v12').then((m) => m.OptInResultsPlate), { loading: slot(900) });
export const IcuBenchmarksPlate = dynamic(() => import('./icu-strings').then((m) => m.IcuBenchmarksPlate), { loading: slot(1100) });
export const IcuBenchmarksColumnsPlate = dynamic(() => import('./icu-strings').then((m) => m.IcuBenchmarksColumnsPlate), { loading: slot(1100) });
export const SyntaxCatchesPlate = dynamic(() => import('./icu-strings').then((m) => m.SyntaxCatchesPlate), { loading: slot(1000) });
export const RoundTripPlate = dynamic(() => import('./icu-strings').then((m) => m.RoundTripPlate), { loading: slot(620) });
