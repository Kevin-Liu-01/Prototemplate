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
          <ellipse key={r} pathLength='1' rx={r} ry='497' />
        ))}
        <path pathLength='1' d='M-1100 0H1100M0 -830V830' />
        <ellipse pathLength='1' rx='813' ry='188' />
        <ellipse pathLength='1' rx='875' ry='213' />
        <circle pathLength='1' r='520' />
        <circle className='gtp-degrees' r='511' />
      </g>
    </svg>
  );
}
