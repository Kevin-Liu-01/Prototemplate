import BrandMark, { type BrandMarkProps } from './BrandMark';

// From thesvg.org's `cohere` file (MIT); the mark is Cohere's trademark.

const PARTS: [d: string, fill: string][] = [
  [
    'M24.3 44.7c2 0 6-.1 11.6-2.4 6.5-2.7 19.3-7.5 28.6-12.5 6.5-3.5 9.3-8.1 9.3-14.3C73.8 7 66.9 0 58.3 0h-36C10 0 0 10 0 22.3s9.4 22.4 24.3 22.4z',
    '#39594D',
  ],
  [
    'M30.4 60c0-6 3.6-11.5 9.2-13.8l11.3-4.7C62.4 36.8 75 45.2 75 57.6 75 67.2 67.2 75 57.6 75H45.3c-8.2 0-14.9-6.7-14.9-15z',
    '#D18EE2',
  ],
  [
    'M12.9 47.6C5.8 47.6 0 53.4 0 60.5v1.7C0 69.2 5.8 75 12.9 75c7.1 0 12.9-5.8 12.9-12.9v-1.7c-.1-7-5.8-12.8-12.9-12.8z',
    '#FF7759',
  ],
];

export default function CohereLogo({
  variant = 'brand',
  ...props
}: BrandMarkProps) {
  return (
    <BrandMark {...props} viewBox='0 0 75 75'>
      {PARTS.map(([d, fill], i) => (
        <path
          key={i}
          d={d}
          fill={variant === 'brand' ? fill : 'currentColor'}
          fillRule='evenodd'
          clipRule='evenodd'
        />
      ))}
    </BrandMark>
  );
}
