'use client';

import { useState } from 'react';
import { useGT } from 'gt-next';

export type ScorePosition = 'hidden' | 'stage' | 'inline' | 'dock';

export function isOnStage(position: ScorePosition | null) {
  return position === 'stage' || position === 'hidden';
}

type Props = {
  /** Where the player is, or is moving to. */
  position: ScorePosition;
  /** The layout it shows, which follows `position` once its words have faded. */
  look: ScorePosition;
};

export default function Listen({ position, look }: Props) {
  const t = useGT();
  const [view, setView] = useState<'player' | 'library' | 'minimized'>(
    'player'
  );
  const [loaded, setLoaded] = useState(false);
  const docked = look === 'dock';
  if (!docked && view !== 'player') setView('player');
  const minimized = view === 'minimized';
  const library = view === 'library';
  const title = t`The Nutcracker on Spotify`;

  const mode = docked ? view : look;

  return (
    <div
      className='gtp-score-sheet'
      data-view={mode}
      data-turning={isOnStage(position) === isOnStage(look) ? undefined : ''}
    >
      <aside
        className='gtp-listen'
        data-testid='atlas-listen'
        data-loaded={loaded}
        data-view={mode}
        data-featured={isOnStage(look) ? '' : undefined}
        inert={position === 'hidden'}
        aria-label={title}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && library) setView('player');
        }}
      >
        <div className='gtp-listen-bar'>
          <a
            className='gtp-listen-heading'
            href='https://open.spotify.com/album/4PTxH7B8DKELGUWFgMDtYb'
            target='_blank'
            rel='noreferrer'
            aria-label={title}
            inert={minimized}
          >
            {!minimized && <MusicMark />}
            <i>{t`The Nutcracker`}</i>
            <span>
              {t`Op. 71`}
              {!docked && (
                <svg
                  aria-hidden='true'
                  width='12'
                  height='12'
                  viewBox='0 0 12 12'
                >
                  <path
                    d='M2 10l8-8M3 2h7v7'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.2'
                  />
                </svg>
              )}
            </span>
          </a>
          {docked && !minimized && (
            <button
              type='button'
              className='gtp-listen-library'
              aria-controls='atlas-score'
              aria-expanded={library}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setView(library ? 'player' : 'library');
              }}
            >
              {t`Library`}
              <svg width='12' height='12' aria-hidden='true'>
                <path
                  d='m1.5 4 4.5 4.5L10.5 4'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.4'
                />
              </svg>
            </button>
          )}
          {docked && (
            <button
              type='button'
              className='gtp-listen-toggle'
              aria-label={
                minimized ? t`Open music player` : t`Minimize music player`
              }
              aria-expanded={!minimized}
              aria-controls='atlas-score'
              onClick={() => setView(minimized ? 'player' : 'minimized')}
            >
              {minimized ? (
                <MusicMark />
              ) : (
                <svg width='16' height='16' aria-hidden='true'>
                  <path d='M1 8h14' stroke='currentColor' strokeWidth='1.5' />
                </svg>
              )}
            </button>
          )}
        </div>
        <div className='gtp-listen-card'>
          <iframe
            onLoad={() => setLoaded(true)}
            id='atlas-score'
            src='https://open.spotify.com/embed/album/4PTxH7B8DKELGUWFgMDtYb?theme=0'
            title={title}
            allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
            inert={minimized}
          />
        </div>
      </aside>
    </div>
  );
}

function MusicMark() {
  return (
    <svg
      className='gtp-listen-notes'
      viewBox='0 0 44 36'
      fill='currentColor'
      aria-hidden='true'
    >
      <path d='M16 24V10l13-4v15h-1.5V10L17.5 13v11z' />
      <ellipse
        cx='14'
        cy='24'
        rx='3.8'
        ry='2.6'
        transform='rotate(-27 14 24)'
      />
      <ellipse
        cx='25.5'
        cy='21'
        rx='3.8'
        ry='2.6'
        transform='rotate(-27 25.5 21)'
      />
      {[false, true].map((reverse) => (
        <g
          key={String(reverse)}
          transform={reverse ? 'translate(44 0) scale(-1 1)' : undefined}
        >
          <path
            d='M6 12Q2 28 19 32'
            fill='none'
            stroke='currentColor'
            strokeWidth='.85'
          />
          <path d='M6 15Q5 10 10 7Q10 12 6 15M6 21Q1 18 2 13Q6 16 6 21M6 21Q6 16 11 14Q10 18 6 21M10 27Q4 27 2 22Q7 23 10 27M16 31Q10 33 7 30Q11 29 16 31' />
        </g>
      ))}
      <path d='M22 28q0 3 3 4-3 0-3 4 0-4-3-4 3-1 3-4' />
    </svg>
  );
}
