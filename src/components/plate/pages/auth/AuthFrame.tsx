import type { ReactNode, Ref } from 'react';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

export const authTitleClassName = 'typo-page-heading';
export const authLedeClassName = 'typo-lede';

const statusGlyphs = {
  success: { Glyph: CheckCircleIcon, tone: 'text-status-success' },
  error: { Glyph: XCircleIcon, tone: 'text-destructive' },
  denied: { Glyph: XCircleIcon, tone: 'text-muted-foreground' },
} as const;

export type AuthFrameProps = {
  title?: ReactNode;
  /** Makes the heading focusable (tabIndex -1) so a view swap can move focus to it. */
  titleRef?: Ref<HTMLHeadingElement>;
  /** Leads the title with this status glyph. */
  status?: keyof typeof statusGlyphs;
  /** Under sm the glyph sits above the title, so a narrow heading wraps less. */
  stacked?: boolean;
  lede?: ReactNode;
  /** Closing line under the content, in the caption ink. */
  footnote?: ReactNode;
  children?: ReactNode;
  testId?: string;
};

/**
 * The content stack every secondary auth screen shares (the sent magic
 * link, OAuth sign-in, consent, device code, CLI wizard), inside the plate
 * frame's column: the page heading with its optional status glyph, a lede,
 * the content, then a 13px footnote. The frame supplies the column, the
 * mark and the foot. Hook-free so route tests can render it with
 * react-dom/server.
 */
export default function AuthFrame({
  title,
  titleRef,
  status,
  stacked,
  lede,
  footnote,
  children,
  testId,
}: AuthFrameProps) {
  const glyph = status ? statusGlyphs[status] : null;
  return (
    <div className='flex flex-col gap-9' data-testid={testId}>
      {(title || lede) && (
        <div className='flex flex-col gap-4'>
          {title && (
            <h1
              ref={titleRef}
              tabIndex={titleRef ? -1 : undefined}
              className={authTitleClassName}
            >
              {glyph ? (
                <span
                  className={
                    stacked
                      ? 'flex items-center gap-2 max-sm:flex-col max-sm:items-start max-sm:gap-3'
                      : 'flex items-center gap-2'
                  }
                >
                  <glyph.Glyph
                    aria-hidden='true'
                    className={`${glyph.tone} size-6 shrink-0`}
                  />
                  {title}
                </span>
              ) : (
                title
              )}
            </h1>
          )}
          {lede && <p className={authLedeClassName}>{lede}</p>}
        </div>
      )}
      {children && <div className='flex flex-col gap-7'>{children}</div>}
      {footnote && <p className='typo-caption'>{footnote}</p>}
    </div>
  );
}
