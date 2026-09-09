import { describe, it, expect } from 'vitest';
import { render } from '@react-email/render';
import { createElement } from 'react';
import { marked } from 'marked';
import { AnnouncementEmail } from './announcement';
import { createStyledRenderer } from './markdown-styles';
import { editorialTheme } from '@/modules/newsletter/templates/themes';

describe('AnnouncementEmail', () => {
  const baseProps = {
    subject: 'Server maintenance tonight',
    body: '## Heads up\n\nWe will be down briefly. See [status page](https://status.example.com).',
    preferencesUrl: 'https://x/preferences?token=abc',
    appName: 'Tortuga',
  };

  it('renders a visible subject heading and styled markdown inside the shell', async () => {
    const html = await render(createElement(AnnouncementEmail, baseProps));
    expect(html).toMatch(/<h1[^>]*>Server maintenance tonight<\/h1>/);
    expect(html).toContain('Heads up');
    expect(html).toContain('href="https://status.example.com"');
    expect(html).toContain('status page');
    expect(html).toMatch(/<h2[^>]*style="[^"]*font-size:/);
    expect(html).toMatch(/<a[^>]*style="[^"]*color:#b07a1e[^"]*"/);
    expect(html).not.toContain('Unsubscribe');
    expect(html).toMatch(/You&#x27;re receiving this because you have access to (?:<!-- -->)?Tortuga/);
  });

  it('renders a "Manage preferences" link without an unsubscribe link when preferencesUrl is set', async () => {
    const html = await render(
      createElement(AnnouncementEmail, { ...baseProps, preferencesUrl: 'https://x/preferences?token=abc' }),
    );
    expect(html).toContain('Manage preferences');
    expect(html).toContain('https://x/preferences?token=abc');
    expect(html).not.toContain('Unsubscribe');
  });

  it('carries site links in the shared footer', async () => {
    const html = await render(createElement(AnnouncementEmail, {
      ...baseProps,
      siteLinks: [{ kind: 'portal', label: 'Portal', url: 'https://portal.example' }],
    }));
    expect(html).toContain('href="https://portal.example"');
    expect(html).toContain('>Portal</a>');
  });

  it('preserves single markdown line breaks and paragraph breaks', async () => {
    const html = await render(createElement(AnnouncementEmail, {
      ...baseProps,
      body: 'line one\nline two\n\nline three',
    }));
    expect(html).toMatch(/line one<br\s*\/?>(?:<!-- -->)?line two/);
    expect(html).toMatch(/<p[^>]*>line one/);
    expect(html).toMatch(/<p[^>]*>line three<\/p>/);
  });

  it('renders checked and unchecked GFM task-list checkboxes', async () => {
    const html = await render(createElement(AnnouncementEmail, {
      ...baseProps,
      body: '- [x] Completed\n- [ ] Pending',
    }));
    // Ballot-box glyphs rather than <input>, which Gmail and Outlook strip.
    expect(html).not.toContain('type="checkbox"');
    expect(html).toContain('&#9745;');
    expect(html).toContain('&#9744;');
    expect(html.indexOf('&#9745;')).toBeLessThan(html.indexOf('&#9744;'));
  });

  it('rejects protocol-relative links while allowing root-relative links', async () => {
    const html = await render(createElement(AnnouncementEmail, {
      ...baseProps,
      body: '[Unsafe](//evil.example) [Safe](/some/path)',
    }));
    expect(html).not.toContain('href="//evil.example"');
    expect(html).toContain('href="/some/path"');
  });

  it('escapes single quotes in markdown link titles', async () => {
    const html = marked.parse('[Status](https://status.example.com "Evan\'s status")', {
      async: false,
      renderer: createStyledRenderer(editorialTheme),
    }) as string;
    expect(html).toContain('title="Evan&#39;s status"');

    const styledHtml = marked.parse('Text', {
      async: false,
      renderer: createStyledRenderer({
        ...editorialTheme,
        fonts: { ...editorialTheme.fonts, body: "O'Reilly" },
      }),
    }) as string;
    expect(styledHtml).toContain('font-family:O&#39;Reilly');
  });

  it('applies the requested theme palette', async () => {
    const html = await render(createElement(AnnouncementEmail, { ...baseProps, themeId: 'dark-luxury' }));
    expect(html).toContain('#0e0d0b'); // dark-luxury paper
  });
});
