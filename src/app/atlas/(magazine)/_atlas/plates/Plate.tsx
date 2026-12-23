'use client';

import { T, useGT, Var } from 'gt-next';
import { memo, useState } from 'react';

import type { MarkdownInline as InlineNode } from '@generaltranslation/ui/lib/markdown-inline-text';

import type { PlateFigure } from '../content';
import type { LiveKind } from '../stories';
import StopSlider, { type Stop } from '../ui/StopSlider';
import FrameView from './FrameView';
import {
  CornersDemo,
  GlobeDemo,
  HitListDemo,
  ThemeWipe,
  TocDemo,
  VersionsDemo,
} from './Live';
import { pad } from '../riffle/print';

export const LIVE_CAPTION: Record<LiveKind, string> = {
  toc: 'The table of contents rebuilt in this page.',
  corners:
    'The docs controls at each corner radius on the slider. The redesign removed the pill.',
  hitlist: 'The hit list as a checklist.',
  globe:
    'The title of this essay in nine languages. The globe turns to a city where each one is spoken.',
  wipe: 'The same picture in the dark theme and the light theme.',
  stops: '',
  clerk:
    'The Fumadocs table of contents rebuilt in this page. The thumb shows only where the line runs, so it follows the line into the nested headings.',
};

type Props = {
  figure: PlateFigure;
  hitItems: InlineNode[][];
  active: boolean;
  /** Mount the media; plates far from the reader stay empty until reached. */
  mounted: boolean;
  /** Set in the text on a narrow page, where every plate shows and `active` only picks the one that plays. */
  inline?: boolean;
};

/* A figure on the stage: the media, and under it the figure's number, the
   caption of the view shown and, when the figure has more than one recorded
   frame, a slider across them. A live demo shows alone. */
export default memo(function Plate({
  figure,
  hitItems,
  active,
  mounted,
  inline = false,
}: Props) {
  const t = useGT();
  const frames = figure.frames;
  // a live figure shows alone, with no switch to its still picture
  const stops: Stop[] = figure.live
    ? [{ value: 'live', label: t`Live` }]
    : frames.map((frame, i) => ({
        value: String(i),
        label:
          frames.length > 1
            ? pad(i + 1)
            : frame.video
              ? t`Recording`
              : t`Picture`,
      }));
  const [stop, setStop] = useState(stops[0]?.value ?? '0');
  const shown = stop === 'live' ? null : frames[Number(stop)];
  const caption =
    stop === 'live' && figure.live
      ? LIVE_CAPTION[figure.live]
      : (shown?.alt ?? '');
  // on the stage only the active plate shows, so the rest take no focus and reach no screen reader
  const hidden = !inline && !active;

  return (
    <section
      className='gtp-plate'
      data-on={active}
      aria-hidden={hidden}
      inert={hidden}
      aria-label={t`Figure ${{ n: figure.n }}`}
    >
      <div className='gtp-plate-media'>
        {mounted
          ? stops.map((s) => (
              <div
                key={s.value}
                className='gtp-plate-view'
                hidden={s.value !== stop}
              >
                {s.value === 'live' && figure.live ? (
                  <LiveView
                    kind={figure.live}
                    figure={figure}
                    hitItems={hitItems}
                  />
                ) : (
                  <FrameView
                    frame={frames[Number(s.value)]!}
                    active={active && s.value === stop}
                    eager={active}
                  />
                )}
              </div>
            ))
          : null}
      </div>
      <footer className='gtp-plate-foot'>
        <span className='gtp-mono gtp-plate-n'>
          <T>
            Fig. <Var>{pad(figure.n)}</Var>
          </T>
        </span>
        <p className='gtp-plate-caption'>{caption}</p>
        {stops.length > 1 ? (
          <StopSlider
            stops={stops}
            value={stop}
            onChange={setStop}
            label={t`Figure ${{ n: figure.n }} views`}
            tone='stage'
            className='gtp-plate-stops'
          />
        ) : null}
      </footer>
    </section>
  );
});

function LiveView({
  kind,
  figure,
  hitItems,
}: {
  kind: LiveKind;
  figure: PlateFigure;
  hitItems: InlineNode[][];
}) {
  switch (kind) {
    case 'toc':
    case 'clerk':
      return figure.toc ? (
        <TocDemo rows={figure.toc} start={kind === 'clerk' ? 9 : 4} />
      ) : null;
    case 'corners':
      return <CornersDemo />;
    case 'hitlist':
      return <HitListDemo items={hitItems} />;
    case 'globe':
      return <GlobeDemo />;
    case 'stops':
      return <VersionsDemo />;
    case 'wipe': {
      const dark = figure.frames[0];
      return dark && figure.light ? (
        <ThemeWipe dark={dark.src} light={figure.light} alt={dark.alt} />
      ) : null;
    }
    default:
      return null;
  }
}
