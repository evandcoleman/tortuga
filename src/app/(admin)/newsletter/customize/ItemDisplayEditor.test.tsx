import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NudgeEditor } from './ItemDisplayEditor';

describe('NudgeEditor', () => {
  it('renders the nudge text field and placeholder hint', () => {
    const html = renderToStaticMarkup(createElement(NudgeEditor, { value: {}, onChange: vi.fn() }));

    expect(html).toContain('Nudge text (blank = default)');
    expect(html).toContain('maxLength="300"');
    expect(html).toContain('rows="2"');
    expect(html).toContain('Browse {portal} or {request:Ask for something}.');
    expect(html).toContain('Use {portal} and {request} for links. Add your own link text with {portal:Browse the library}.');
  });
});
