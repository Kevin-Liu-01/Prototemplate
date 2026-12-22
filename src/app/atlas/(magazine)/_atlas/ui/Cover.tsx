import type { StoryCard } from '../content';
import { COVERS, FALLBACK_COVER } from '../covers';

function Construction() {
  return (
    <svg
      viewBox='0 0 300 320'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.1'
    >
      <g transform='translate(8 10)'>
        <circle cx='143' cy='160' r='73' strokeDasharray='2 4' />
        <path d='M70 160L0 107.44 52.56 37.36 122.56 89.92Z' fill='#f8bb1f' />
        <path
          d='M122.56 89.92L192.64 -3.52 286.08 66.56 216 160Z'
          fill='#ce341d'
        />
        <path d='M70 160V306H122.56V160Z' fill='#18231f' />
        <path d='M122.56 160V306H216V160Z' fill='#194d78' />
        <path d='M70 160L122.56 89.92 216 160Z' fill='#ffedbe' />
        <path
          d='M70 160L286.08 66.56M0 107.44L216 160M52.56 37.36L70 306M192.64 -3.52L216 306M122.56 0V310'
          strokeWidth='1'
        />
        <path
          d='M70 160L216 306M216 160L70 306M122.56 160V306'
          stroke='#f7e5be'
          strokeWidth='1.4'
        />
        <path d='M115.36 99.52L124.96 106.72 132.16 97.12' />
        <g
          fill='currentColor'
          stroke='none'
          fontFamily='Georgia,serif'
          fontSize='15'
          fontStyle='italic'
        >
          <text x='103' y='55'>
            A
          </text>
          <text x='51' y='174'>
            B
          </text>
          <text x='223' y='174'>
            C
          </text>
          <text x='53' y='302'>
            D
          </text>
          <text x='223' y='302'>
            E
          </text>
        </g>
      </g>
    </svg>
  );
}

function Blueprint() {
  return (
    <svg viewBox='0 0 300 300' fill='none' stroke='currentColor'>
      <path
        strokeDasharray='2 4'
        d='M14 80V246M150 6V148M286 80V246M150 154V298'
      />
      {[141, 97, 53, 9].map((y, i) => (
        <g key={y} transform={`translate(150 ${y}) scale(1 .56) rotate(45)`}>
          <path d='M0 192L192 192 192 0 198 6V198H6Z' fill='#0a1e71' />
          <rect
            width='192'
            height='192'
            fill={i === 3 ? '#f3f1df' : '#1235bd'}
          />
          <g stroke={i === 3 ? '#0b27b2' : '#9eb7ff'}>
            <path d='M14 14H178V178H14Z M14 45H178M53 45V178' strokeWidth='2' />
            {i === 3 ? (
              <>
                <path
                  d='M25 26H62 M122 26H166M67 122H147M67 136H162M67 150H120M25 63H41M25 76H41M25 89H41'
                  strokeWidth='5'
                />
                <rect
                  x='67'
                  y='58'
                  width='97'
                  height='49'
                  fill='#ed572c'
                  stroke='none'
                />
                <circle cx='93' cy='82' r='18' fill='#ffdc56' stroke='none' />
                <path
                  d='M101 100L122 65 145 100Z'
                  stroke='none'
                  fill='#142da2'
                />
              </>
            ) : (
              <path d='M53 45L178 178M178 45 53 178M14 79H53M14 115H53' />
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

function Proof() {
  return (
    <svg viewBox='0 0 300 300' fill='none' stroke='currentColor'>
      <path
        d='M0 29H300M0 119H300M0 251H300M56 0V300M241 0V300'
        strokeWidth='.5'
        opacity='.54'
      />
      <text
        x='134'
        y='251'
        textAnchor='middle'
        fill='currentColor'
        stroke='none'
        fontFamily='Katagami Serif,serif'
        fontSize='310'
        fontWeight='300'
      >
        A
      </text>
      <text
        x='179'
        y='233'
        textAnchor='middle'
        fill='#ff492a'
        stroke='none'
        fontFamily='Katagami Serif,serif'
        fontSize='231'
        fontStyle='italic'
      >
        a
      </text>
      <path
        stroke='#ff5537'
        strokeWidth='3.6'
        strokeLinecap='round'
        d='M227 82C172 65 41 170 96 236S298 202 271 127Q258 87 212 82M17 268L123 262 85 273 238 260M248 83L270 40 274 65'
      />
    </svg>
  );
}

function Fan() {
  return (
    <svg viewBox='0 0 300 300' fill='none' stroke='currentColor'>
      <circle cx='150' cy='150' r='144' strokeDasharray='1 4' strokeWidth='2' />
      {Array.from({ length: 23 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 13 - 53} 150 150)`}
          d='M150 150Q94 120 126 19Q185 38 150 150Z'
          fill={i < 16 ? '#1c1a18' : '#fff0c5'}
          stroke='#ff7127'
          strokeWidth='1.6'
        />
      ))}
      <path d='M150 150L16 207M150 150L40 252' strokeWidth='1.8' />
      <circle cx='150' cy='150' r='13' fill='#ff7127' strokeWidth='3' />
    </svg>
  );
}

type Props = { story: Pick<StoryCard, 'slug' | 'cover'> };

function Artwork({ story }: Props) {
  switch (story.slug) {
    case 'the-nutcracker':
      return (
        <img
          src='/atlas/covers/the-nutcracker.avif'
          alt=''
          fetchPriority='high'
        />
      );
    case 'translating-euclid':
      return (
        <>
          <img src='/atlas/covers/translating-euclid.webp' alt='' />
          <Construction />
        </>
      );
    case 'designing-docs-for-humans':
      return <Blueprint />;
    case 'rewriting-our-docs':
      return <Proof />;
    case 'fuma-nama':
      return <Fan />;
    default:
      return <img src={story.cover} alt='' loading='lazy' />;
  }
}

export default function Cover({ story }: Props) {
  const { board, paper } = COVERS[story.slug] ?? FALLBACK_COVER;
  return (
    <span
      className='gtp-cover'
      data-print={story.slug}
      style={{ backgroundColor: board, color: paper }}
      aria-hidden='true'
    >
      <span className='gtp-art'>
        <Artwork story={story} />
      </span>
    </span>
  );
}
