import React, { isValidElement } from 'react';

import type { CodeToken } from '@/components/blog/figure/figure';

import CodeDeckMorph, { type MorphCard } from './PostCodeDeckMorph';

/**
 * PRODUCTION · live's CodeDeck and CodeCard, ported from
 * apps/landing/src/components/blog/CodeDeck.tsx (gt-cloud origin/main
 * 27e2f03e16, 2026-12-09; #6174). The post writes each card as a CodeCard
 * holding one fence; this server half reads the fence that shiki has already
 * coloured back into tokens and hands the cards to PostCodeDeckMorph. In the
 * mirror the fence arrives as PostCodeBlock, whose props carry the pre's
 * style and the code element, so the walk is the same as live's.
 */

type CodeCardProps = {
  children?: React.ReactNode;
};

/** MDX marker whose code fence CodeDeck reads; it never renders. */
export function CodeCard(_props: CodeCardProps) {
  return null;
}

type CodeDeckProps = {
  label?: string;
  children?: React.ReactNode;
};

type Styled = { style?: { color?: string; backgroundColor?: string } };

// Shiki's spans carry each token's colour, so the highlighted fence is read back as coloured text.
function readTokens(
  node: React.ReactNode,
  color: string | undefined,
  out: CodeToken[]
) {
  if (typeof node === 'string' || typeof node === 'number') {
    out.push({ text: String(node), color });
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) readTokens(child, color, out);
    return;
  }
  if (!isValidElement<Styled & { children?: React.ReactNode }>(node)) return;
  readTokens(node.props.children, node.props.style?.color ?? color, out);
}

function readBackground(node: React.ReactNode): string | undefined {
  for (const child of React.Children.toArray(node)) {
    if (!isValidElement<Styled & { children?: React.ReactNode }>(child))
      continue;
    const found =
      child.props.style?.backgroundColor ??
      readBackground(child.props.children);
    if (found) return found;
  }
  return undefined;
}

function toLines(tokens: CodeToken[]): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const token of tokens) {
    token.text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part)
        lines[lines.length - 1]!.push({ text: part, color: token.color });
    });
  }
  while (lines.length > 1 && lines[lines.length - 1]!.length === 0) lines.pop();
  while (lines.length > 1 && lines[0]!.length === 0) lines.shift();
  return lines;
}

/* Blog MDX cannot pass arrays, so each card arrives as a <CodeCard> child holding one code fence. */
export default function CodeDeck({ label, children }: CodeDeckProps) {
  const cards: MorphCard[] = [];
  let background: string | undefined;
  for (const child of React.Children.toArray(children)) {
    if (!isValidElement<CodeCardProps>(child) || child.type !== CodeCard)
      continue;
    const tokens: CodeToken[] = [];
    readTokens(child.props.children, undefined, tokens);
    background ??= readBackground(child.props.children);
    cards.push({ lines: toLines(tokens), body: child.props.children });
  }
  return <CodeDeckMorph cards={cards} label={label} background={background} />;
}
