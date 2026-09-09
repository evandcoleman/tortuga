import { Body, Container, Head, Html, Link, Preview, Text } from '@react-email/components';
import * as React from 'react';
import type { Theme } from './themes';
import type { SiteLink } from '@/kernel/email/site-links';

export interface EmailShellProps {
  theme: Theme;
  appName: string;
  /** Optional per-recipient unsubscribe link; service messages may omit it. */
  unsubscribeUrl?: string;
  /** Omitted for the web variant. Links to the recipient preferences page. */
  preferencesUrl?: string;
  previewText?: string;
  /** Shared portal, request, and status links shown above recipient controls. */
  siteLinks?: SiteLink[];
  children: React.ReactNode;
}

/**
 * Outer wrapper shared by every outbound email: theme colours/fonts, the
 * Html/Head/Body/Container scaffold, and recipient context/preferences links.
 */
export function EmailShell({ theme, appName, unsubscribeUrl, preferencesUrl, previewText, siteLinks, children }: EmailShellProps) {
  const { palette, fonts } = theme;

  return (
    <Html>
      <Head>
        <meta name="color-scheme" content={theme.colorScheme} />
        <meta name="supported-color-schemes" content={theme.colorScheme} />
      </Head>
      {previewText ? <Preview>{previewText}</Preview> : null}
      <Body
        style={{
          margin: 0,
          padding: 0,
          background: palette.paper,
          color: palette.ink,
          fontFamily: fonts.body,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <Container
          style={{
            maxWidth: 640,
            margin: '0 auto',
            padding: '40px 28px 56px',
            background: palette.paper,
          }}
        >
          {children}

          {siteLinks && siteLinks.length > 0 ? (
            <Text
              style={{
                margin: '20px 0 0',
                fontSize: 12,
                color: palette.muted,
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              {siteLinks.map((link, index) => (
                <React.Fragment key={link.url}>
                  {index > 0 ? ' · ' : null}
                  <Link href={link.url} style={{ color: palette.muted, textDecoration: 'underline' }}>
                    {link.label}
                  </Link>
                </React.Fragment>
              ))}
            </Text>
          ) : null}

          {unsubscribeUrl || preferencesUrl ? (
            <Text
              style={{
                margin: '6px 0 0',
                fontSize: 12,
                color: palette.muted,
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              You&apos;re receiving this because you have access to {appName}.
              <br />
              {unsubscribeUrl ? (
                <Link
                  href={unsubscribeUrl}
                  style={{ color: palette.muted, textDecoration: 'underline' }}
                >
                  Unsubscribe
                </Link>
              ) : null}
              {preferencesUrl ? (
                <>
                  {unsubscribeUrl ? ' · ' : null}
                  <Link
                    href={preferencesUrl}
                    style={{ color: palette.muted, textDecoration: 'underline' }}
                  >
                    Manage preferences
                  </Link>
                </>
              ) : null}
            </Text>
          ) : null}
        </Container>
      </Body>
    </Html>
  );
}
