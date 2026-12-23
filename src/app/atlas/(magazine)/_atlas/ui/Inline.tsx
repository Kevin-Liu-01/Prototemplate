import Link from 'gt-next/link';
import { memo, type ComponentProps } from 'react';

import MarkdownInline, {
  type MarkdownInlineFootnoteProps,
  type MarkdownInlineLinkProps,
} from '@generaltranslation/ui/components/MarkdownInline';

import { isLocalPath } from '../links';

/* The parsed inline text: links to another story route through Next and
   stay in Atlas, in the page's locale (gt-next's Link); the rest open apart. */
function AtlasLink({ href, children }: MarkdownInlineLinkProps) {
  return isLocalPath(href) ? (
    <Link href={href}>{children}</Link>
  ) : (
    <a href={href} target='_blank' rel='noreferrer'>
      {children}
    </a>
  );
}

function AtlasFootnote({ number }: MarkdownInlineFootnoteProps) {
  return (
    <sup className='gtp-fn' id={`fnref-${number}`}>
      <a href={`#fn-${number}`}>{number}</a>
    </sup>
  );
}

export default memo(function Inline({
  nodes,
}: Pick<ComponentProps<typeof MarkdownInline>, 'nodes'>) {
  return (
    <MarkdownInline
      nodes={nodes}
      LinkComponent={AtlasLink}
      FootnoteComponent={AtlasFootnote}
    />
  );
});
