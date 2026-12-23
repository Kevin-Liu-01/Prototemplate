/* Kept apart from markdown-inline.ts so client code never loads the MDX parser. */

export type MarkdownInline =
  | { t: 'text'; v: string }
  | { t: 'strong'; c: MarkdownInline[] }
  | { t: 'em'; c: MarkdownInline[] }
  | { t: 'code'; v: string }
  | { t: 'link'; href: string; c: MarkdownInline[] }
  | { t: 'fn'; n: string }
  | { t: 'br' };

/** Returns the readable text represented by inline Markdown nodes. */
export function markdownInlineText(nodes: readonly MarkdownInline[]): string {
  return nodes
    .map((node) =>
      node.t === 'text' || node.t === 'code'
        ? node.v
        : node.t === 'fn'
          ? ''
          : node.t === 'br'
            ? ' '
            : markdownInlineText(node.c)
    )
    .join('');
}
