import { Section } from '@react-email/components';
import * as React from 'react';
import { marked } from 'marked';

import { EmailShell } from '@/modules/newsletter/templates/shell';
import { resolveThemeWithOverrides } from '@/modules/newsletter/templates/themes';
import type { Appearance } from '@/modules/newsletter/appearance/schema';
import { createStyledRenderer } from './markdown-styles';
import type { SiteLink } from '@/kernel/email/site-links';

export interface AnnouncementEmailProps {
  subject: string;
  body: string;
  preferencesUrl?: string;
  appName: string;
  themeId?: string;
  appearance?: Appearance;
  siteLinks?: SiteLink[];
}

// One-off announcement email: the same themed shell as the weekly digest,
// wrapping trusted admin-authored markdown. No block toggles, no layout
// selection — just subject + rendered markdown body.
export function AnnouncementEmail({
  subject,
  body,
  preferencesUrl,
  appName,
  themeId,
  appearance,
  siteLinks,
}: AnnouncementEmailProps) {
  const theme = resolveThemeWithOverrides(themeId, appearance?.theme_overrides);
  const bodyHtml = marked.parse(body, { async: false, breaks: true, gfm: true, renderer: createStyledRenderer(theme) }) as string;

  return (
    <EmailShell
      theme={theme}
      appName={appName}
      preferencesUrl={preferencesUrl}
      siteLinks={siteLinks}
      previewText={subject}
    >
      <Section>
        <h1
          style={{
            margin: '0 0 20px',
            color: theme.palette.ink,
            fontFamily: theme.fonts.heading,
            fontSize: 30,
            fontWeight: theme.layout.headingWeight,
            letterSpacing: theme.layout.headingLetterSpacing,
            lineHeight: 1.25,
          }}
        >
          {subject}
        </h1>
        <div
          style={{ fontSize: 15, lineHeight: 1.6, color: theme.palette.ink, fontFamily: theme.fonts.body }}
          // Markdown is trusted admin input; no sanitiser beyond what `marked` applies.
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      </Section>
    </EmailShell>
  );
}
