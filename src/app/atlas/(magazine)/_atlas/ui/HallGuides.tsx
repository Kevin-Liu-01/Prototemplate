const meridians = [95, 188, 273, 349, 411, 458, 487, 497];

export default function HallGuides() {
  return (
    <svg
      className='gtp-guides'
      viewBox='0 0 1440 900'
      fill='none'
      aria-hidden='true'
      preserveAspectRatio='xMidYMid slice'
    >
      <g transform='translate(735 483) rotate(-24)'>
        {meridians.map((r) => (
          <ellipse key={r} rx={r} ry='497' />
        ))}
        <path d='M-1100 0H1100M0 -830V830' />
        <ellipse rx='813' ry='188' />
        <ellipse rx='875' ry='213' />
        <circle r='520' />
        <circle className='gtp-degrees' r='511' />
      </g>
    </svg>
  );
}
