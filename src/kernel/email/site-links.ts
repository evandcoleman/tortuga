import { DEFAULT_REQUEST_LABEL } from '@/kernel/config/schema';
import type { PortalConfig } from '@/kernel/config/schema';

export interface SiteLink {
  kind: 'portal' | 'request' | 'status';
  label: string;
  url: string;
}

type SiteLinksConfig = {
  portal: Pick<PortalConfig, 'enabled' | 'domain'> & {
    links: Pick<PortalConfig['links'], 'request_url' | 'request_label' | 'status_url'>;
  };
};

function normalizePortalDomain(domain: string): string {
  return domain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

/** Resolves the shared, non-recipient-specific links shown in email footers. */
export function resolveSiteLinks(config: SiteLinksConfig, appUrl: string): SiteLink[] {
  const { portal } = config;
  const links: SiteLink[] = [];

  if (portal.enabled) {
    links.push({
      kind: 'portal',
      label: 'Portal',
      url: portal.domain ? `https://${normalizePortalDomain(portal.domain)}` : `${appUrl.replace(/\/$/, '')}/portal`,
    });
  }
  if (portal.links.request_url) {
    links.push({ kind: 'request', label: portal.links.request_label ?? DEFAULT_REQUEST_LABEL, url: portal.links.request_url });
  }
  if (portal.links.status_url) {
    links.push({ kind: 'status', label: 'Status', url: portal.links.status_url });
  }

  return links;
}
