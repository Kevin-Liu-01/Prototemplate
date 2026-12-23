import { Fragment, type ComponentType, type ReactNode } from 'react';

import type { MarkdownInline as MarkdownInlineNode } from '../lib/markdown-inline-text';

export type MarkdownInlineLinkProps = {
  href: string;
  children: ReactNode;
};

export type MarkdownInlineFootnoteProps = {
  number: string;
};

type MarkdownInlineProps = {
  nodes: readonly MarkdownInlineNode[];
  LinkComponent?: ComponentType<MarkdownInlineLinkProps>;
  FootnoteComponent?: ComponentType<MarkdownInlineFootnoteProps>;
  renderLinks?: boolean;
};

function DefaultLink({ href, children }: MarkdownInlineLinkProps) {
  return <a href={href}>{children}</a>;
}

function DefaultFootnote({ number }: MarkdownInlineFootnoteProps) {
  return <sup>{number}</sup>;
}

export default function MarkdownInline({
  nodes,
  LinkComponent = DefaultLink,
  FootnoteComponent = DefaultFootnote,
  renderLinks = true,
}: MarkdownInlineProps) {
  return nodes.map((node, index) => {
    switch (node.t) {
      case 'text':
        return <Fragment key={index}>{node.v}</Fragment>;
      case 'code':
        return <code key={index}>{node.v}</code>;
      case 'strong':
        return (
          <strong key={index}>
            <MarkdownInline
              nodes={node.c}
              LinkComponent={LinkComponent}
              FootnoteComponent={FootnoteComponent}
              renderLinks={renderLinks}
            />
          </strong>
        );
      case 'em':
        return (
          <em key={index}>
            <MarkdownInline
              nodes={node.c}
              LinkComponent={LinkComponent}
              FootnoteComponent={FootnoteComponent}
              renderLinks={renderLinks}
            />
          </em>
        );
      case 'br':
        return <br key={index} />;
      case 'fn':
        return <FootnoteComponent key={index} number={node.n} />;
      case 'link': {
        const children = (
          <MarkdownInline
            nodes={node.c}
            LinkComponent={LinkComponent}
            FootnoteComponent={FootnoteComponent}
            renderLinks={renderLinks}
          />
        );
        return renderLinks ? (
          <LinkComponent key={index} href={node.href}>
            {children}
          </LinkComponent>
        ) : (
          <Fragment key={index}>{children}</Fragment>
        );
      }
    }
  });
}
