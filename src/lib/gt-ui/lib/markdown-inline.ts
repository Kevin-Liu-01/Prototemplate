import type { RootContent } from 'mdast';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';

import type { MarkdownInline } from './markdown-inline-text';

const markdown = remark().use(remarkMdx).use(remarkGfm);

function appendInline(
  output: MarkdownInline[],
  nodes: MarkdownInline[]
): MarkdownInline[] {
  for (const node of nodes) {
    const previous = output.at(-1);
    if (node.t === 'text' && previous?.t === 'text') {
      previous.v += node.v;
    } else if (node.t !== 'text' || node.v) {
      output.push(node);
    }
  }
  return output;
}

export function markdownInlineFromNodes(
  nodes: readonly RootContent[]
): MarkdownInline[] {
  const output: MarkdownInline[] = [];
  for (const node of nodes) {
    switch (node.type) {
      case 'text':
        appendInline(output, [
          { t: 'text', v: node.value.replace(/[ \t]*\n[ \t]*/g, ' ') },
        ]);
        break;
      case 'html':
        appendInline(output, [{ t: 'text', v: node.value }]);
        break;
      case 'strong':
        output.push({
          t: 'strong',
          c: markdownInlineFromNodes(node.children),
        });
        break;
      case 'emphasis':
        output.push({ t: 'em', c: markdownInlineFromNodes(node.children) });
        break;
      case 'inlineCode':
        output.push({ t: 'code', v: node.value });
        break;
      case 'link':
        output.push({
          t: 'link',
          href: node.url,
          c: markdownInlineFromNodes(node.children),
        });
        break;
      case 'footnoteReference':
        output.push({ t: 'fn', n: node.label ?? node.identifier });
        break;
      case 'break':
        output.push({ t: 'br' });
        break;
      case 'delete':
      case 'mdxJsxTextElement':
        appendInline(output, markdownInlineFromNodes(node.children));
        break;
      default:
        break;
    }
  }
  return output;
}

export function joinMarkdownInlineNodes(
  nodes: readonly RootContent[]
): MarkdownInline[] {
  const output: MarkdownInline[] = [];
  for (const node of nodes) {
    if (node.type !== 'paragraph' && node.type !== 'heading') continue;
    if (output.length) appendInline(output, [{ t: 'text', v: ' ' }]);
    appendInline(output, markdownInlineFromNodes(node.children));
  }
  return output;
}

/** Parses one line of Markdown into serializable inline nodes. */
export function parseMarkdownInline(source: string): MarkdownInline[] {
  return joinMarkdownInlineNodes(markdown.parse(source).children);
}
