'use client';

import CuelumeCues from '@/components/blog/cuelume/CuelumeCues';
import CuelumeHearing from '@/components/blog/cuelume/CuelumeHearing';
import CuelumeOvertones from '@/components/blog/cuelume/CuelumeOvertones';
import CuelumeRepeats from '@/components/blog/cuelume/CuelumeRepeats';
import CuelumeSine from '@/components/blog/cuelume/CuelumeSine';
import CuelumeStrike from '@/components/blog/cuelume/CuelumeStrike';
import CuelumeThemes from '@/components/blog/cuelume/CuelumeThemes';

import FigurePlate from './FigurePlate';

/** The Daniel White post's seven Cuelume figures, each on its plate; every row that plays a sound plays it through the cuelume package. */
export function CuelumeCuesPlate() {
  return (
    <FigurePlate tag='<CuelumeCues />' label='Cuelume’s fourteen cues, each beside its loudness over its own length'>
      <CuelumeCues />
    </FigurePlate>
  );
}

export function CuelumeHearingPlate() {
  return (
    <FigurePlate tag='<CuelumeHearing />' label='Sight at 1x against hearing at 20x to 100x'>
      <CuelumeHearing />
    </FigurePlate>
  );
}

export function CuelumeStrikePlate() {
  return (
    <FigurePlate tag='<CuelumeStrike />' label='The first 12 ms of the success cue on one scale, one lane per part'>
      <CuelumeStrike />
    </FigurePlate>
  );
}

export function CuelumeSinePlate() {
  return (
    <FigurePlate tag='<CuelumeSine />' label='A sine, a square, and a sawtooth at the tap cue’s pitch beside their frequencies'>
      <CuelumeSine />
    </FigurePlate>
  );
}

export function CuelumeOvertonesPlate() {
  return (
    <FigurePlate tag='<CuelumeOvertones />' label='The ready cue’s glass note and its two overtones as bands over half a second'>
      <CuelumeOvertones />
    </FigurePlate>
  );
}

export function CuelumeRepeatsPlate() {
  return (
    <FigurePlate tag='<CuelumeRepeats />' label='Eight plays of tap, each struck a little harder or softer, over eight of success'>
      <CuelumeRepeats />
    </FigurePlate>
  );
}

export function CuelumeThemesPlate() {
  return (
    <FigurePlate tag='<CuelumeThemes />' label='The tap cue in Cuelume’s four themes over the same 0.2 seconds'>
      <CuelumeThemes />
    </FigurePlate>
  );
}
