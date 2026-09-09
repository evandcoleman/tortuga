import { describe, expect, it } from 'vitest';
import { resolveSiteLinks } from './site-links';

describe('resolveSiteLinks', () => {
  const appUrl = 'https://tortuga.example';

  it('hides only the portal link when the portal is disabled', () => {
    expect(resolveSiteLinks({ portal: { enabled: false, links: {
      request_url: 'https://requests.example', request_label: 'Ask for something', status_url: 'https://status.example',
    } } }, appUrl)).toEqual([
      { kind: 'request', label: 'Ask for something', url: 'https://requests.example' },
      { kind: 'status', label: 'Status', url: 'https://status.example' },
    ]);
  });

  it('omits missing request and status links', () => {
    expect(resolveSiteLinks({ portal: { enabled: true, links: {} } }, appUrl)).toEqual([
      { kind: 'portal', label: 'Portal', url: 'https://tortuga.example/portal' },
    ]);
  });

  it.each(['portal.example', 'https://portal.example', 'http://portal.example', 'https://portal.example/'])
  ('normalizes the configured portal domain %s', (domain) => {
    expect(resolveSiteLinks({ portal: { enabled: true, domain, links: {} } }, appUrl)[0])
      .toEqual({ kind: 'portal', label: 'Portal', url: 'https://portal.example' });
  });

  it('uses the app portal path when no portal domain is configured', () => {
    expect(resolveSiteLinks({ portal: { enabled: true, links: {} } }, appUrl)[0])
      .toEqual({ kind: 'portal', label: 'Portal', url: 'https://tortuga.example/portal' });
  });

  it('returns no links when nothing is configured', () => {
    expect(resolveSiteLinks({ portal: { enabled: false, links: {} } }, appUrl)).toEqual([]);
  });
});
