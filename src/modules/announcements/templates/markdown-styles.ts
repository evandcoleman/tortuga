import { marked, type Renderer } from 'marked';

import type { Theme } from '@/modules/newsletter/templates/themes';

function style(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('\'', '&#39;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('\'', '&#39;');
}

function safeUrl(value: string): string | null {
  return /^(?:https?:|mailto:|tel:|\/(?!\/)|#)/i.test(value) ? value : null;
}

/** Creates email-safe, inline styles for markdown rendered in an announcement. */
export function createStyledRenderer(theme: Theme): Renderer {
  const { palette, fonts, layout } = theme;
  const heading = (fontSize: number, margin: string) =>
    `margin:${margin};font-family:${fonts.heading};font-size:${fontSize}px;line-height:1.25;font-weight:${layout.headingWeight};letter-spacing:${layout.headingLetterSpacing};color:${palette.ink}`;
  const paragraph = `margin:0 0 16px;font-family:${fonts.body};font-size:15px;line-height:1.6;color:${palette.ink}`;
  const renderer = new marked.Renderer();

  renderer.heading = function ({ tokens, depth }) {
    const sizes: Record<number, number> = { 1: 30, 2: 24, 3: 20, 4: 18, 5: 16, 6: 15 };
    return `<h${depth} style="${style(heading(sizes[depth] ?? 15, depth === 1 ? '0 0 20px' : '24px 0 12px'))}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  };
  renderer.paragraph = function ({ tokens }) {
    return `<p style="${style(paragraph)}">${this.parser.parseInline(tokens)}</p>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const url = safeUrl(href);
    const content = this.parser.parseInline(tokens);
    if (!url) return content;
    const titleAttribute = title ? ` title="${escapeHtml(title)}"` : '';
    return `<a href="${escapeHtml(url)}"${titleAttribute} style="${style(`color:${palette.accent};text-decoration:underline`)}">${content}</a>`;
  };
  renderer.list = function ({ ordered, start, items }) {
    const tag = ordered ? 'ol' : 'ul';
    const startAttribute = ordered && start !== 1 ? ` start="${start}"` : '';
    return `<${tag}${startAttribute} style="${style(`margin:0 0 16px;padding-left:24px;color:${palette.ink};font-family:${fonts.body};font-size:15px;line-height:1.6`)}">\n${items.map(item => this.listitem(item)).join('')}</${tag}>\n`;
  };
  renderer.checkbox = () => '';
  renderer.listitem = function ({ tokens, task, checked }) {
    // Unicode ballot boxes, not <input type="checkbox">: Gmail and
    // Outlook.com strip form elements, which would drop the task state
    // entirely and leave a bare list item.
    const checkbox = task
      ? `<span style="${style(`color:${palette.muted}`)}">${checked ? '&#9745;' : '&#9744;'}</span> `
      : '';
    return `<li style="${style('margin:0 0 6px')}">${checkbox}${this.parser.parse(tokens)}</li>\n`;
  };
  renderer.strong = function ({ tokens }) {
    return `<strong style="${style('font-weight:700')}">${this.parser.parseInline(tokens)}</strong>`;
  };
  renderer.em = function ({ tokens }) {
    return `<em style="${style('font-style:italic')}">${this.parser.parseInline(tokens)}</em>`;
  };
  renderer.blockquote = function ({ tokens }) {
    return `<blockquote style="${style(`margin:20px 0;padding:0 0 0 16px;border-left:3px solid ${palette.rule};color:${palette.muted};font-family:${fonts.body};font-size:15px;line-height:1.6`)}">\n${this.parser.parse(tokens)}</blockquote>\n`;
  };
  renderer.codespan = ({ text }) => `<code style="${style(`padding:2px 4px;background:${palette.chipBg};color:${palette.chipFg};font-family:monospace;font-size:13px`)}">${escapeHtml(text)}</code>`;
  renderer.code = ({ text }) => `<pre style="${style(`margin:0 0 16px;padding:12px;background:${palette.chipBg};color:${palette.chipFg};font-family:monospace;font-size:13px;line-height:1.5;white-space:pre-wrap`)}"><code style="${style('font-family:monospace')}">${escapeHtml(text)}</code></pre>\n`;
  renderer.hr = () => `<hr style="${style(`margin:24px 0;border:0;border-top:1px solid ${palette.rule}`)}">\n`;
  renderer.image = ({ href, title, text }) => {
    const url = safeUrl(href);
    if (!url) return escapeHtml(text);
    const titleAttribute = title ? ` title="${escapeHtml(title)}"` : '';
    return `<img src="${escapeHtml(url)}" alt="${escapeHtml(text)}"${titleAttribute} style="${style('display:block;max-width:100%;height:auto')}">`;
  };

  return renderer;
}
