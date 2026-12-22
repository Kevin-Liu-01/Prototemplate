import Link from 'gt-next/link';
import { Fragment } from 'react';

import { isLocalPath } from '../links';
import type { Inline as InlineNode } from '../parse';

/* The parsed inline text: links to another story route through Next and
   stay in Atlas, in the page's locale (gt-next's Link); the rest open apart. */
export default function Inline({ nodes }: { nodes: InlineNode[] }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.t) {
          case 'text':
            return <Fragment key={i}>{node.v}</Fragment>;
          case 'code':
            return <code key={i}>{node.v}</code>;
          case 'strong':
            return (
              <strong key={i}>
                <Inline nodes={node.c} />
              </strong>
            );
          case 'em':
            return (
              <em key={i}>
                <Inline nodes={node.c} />
              </em>
            );
          case 'br':
            return <br key={i} />;
          case 'fn':
            // the note's number; the book look sets the note beside it in the margin
            return (
              <sup key={i} className='gtp-fn' id={`fnref-${node.n}`}>
                <a href={`#fn-${node.n}`}>{node.n}</a>
              </sup>
            );
          case 'link':
            // a story's own path (content.ts) stays in Atlas; every other link opens apart
            return isLocalPath(node.href) ? (
              <Link key={i} href={node.href}>
                <Inline nodes={node.c} />
              </Link>
            ) : (
              <a key={i} href={node.href} target='_blank' rel='noreferrer'>
                <Inline nodes={node.c} />
              </a>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
