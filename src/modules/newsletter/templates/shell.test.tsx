import { render } from '@react-email/render';
import { describe, expect, it } from 'vitest';
import { EmailShell } from './shell';
import { editorialTheme } from './themes';

describe('EmailShell site links', () => {
  const siteLinks = [{ kind: 'portal' as const, label: 'Portal', url: 'https://portal.example' }];

  it('renders site links above the receiving-because line', async () => {
    const html = await render(
      <EmailShell theme={editorialTheme} appName="Tortuga" siteLinks={siteLinks} unsubscribeUrl="https://tortuga.example/unsubscribe">Content</EmailShell>,
    );
    expect(html).toContain('href="https://portal.example"');
    expect(html.indexOf('Portal')).toBeLessThan(html.indexOf('You&#x27;re receiving this because'));
  });

  it('renders site links without unsubscribe or preferences links', async () => {
    const html = await render(<EmailShell theme={editorialTheme} appName="Tortuga" siteLinks={siteLinks}>Content</EmailShell>);
    expect(html).toContain('Portal');
    expect(html).not.toContain('Unsubscribe');
    expect(html).not.toContain('Manage preferences');
  });

  it('renders no site links when they are empty', async () => {
    const html = await render(<EmailShell theme={editorialTheme} appName="Tortuga" siteLinks={[]}>Content</EmailShell>);
    expect(html).not.toContain('https://portal.example');
  });
});
