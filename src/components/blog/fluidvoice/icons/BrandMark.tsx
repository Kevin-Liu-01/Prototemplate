import type { CSSProperties, ReactNode } from 'react';

export type BrandMarkProps = {
  /** Applied to both dimensions unless width or height is given. */
  size?: number | string;
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  /** Accepted for compatibility with stroke-based icon component slots. */
  strokeWidth?: number;
  /** One-color marks draw currentColor under both variants. */
  variant?: 'brand' | 'monochrome';
  /** Announces the mark with this name; without it the mark is decorative. */
  title?: string;
};

export default function BrandMark({
  viewBox,
  size = 24,
  width,
  height,
  className,
  style,
  title,
  children,
}: BrandMarkProps & { viewBox: string; children: ReactNode }) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox={viewBox}
      width={width ?? size}
      height={height ?? size}
      fill='none'
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}
