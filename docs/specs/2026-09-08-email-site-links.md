# Email site links: shared footer + newsletter nudge

Status: proposed
Date: 2026-09-08

## Problem

Outbound email is a dead end. The digest and announcement footers offer only
"Unsubscribe · Manage preferences"; nothing points a recipient at the portal,
the request site, or the status page. The one exception is the digest's
bottom `actions` block, which renders a request button from
`newsletter.extras.request_url` — a second, hand-synced copy of a URL the
portal already configures.

## Goal

1. Every recipient-facing email carries the same footer links to the portal
   (when enabled), the request site, and the status page.
2. The newsletter can optionally open with a short nudge toward the portal and
   the request site.

## Config: one source of truth

Footer and nudge links resolve from `portal.links` (`src/kernel/config/schema.ts:279`):

| Link    | Source                                                    | Shown when                        |
|---------|-----------------------------------------------------------|-----------------------------------|
| Portal  | `portal.domain` if set, else `${appUrl}/portal`            | `portal.enabled` is true          |
| Request | `portal.links.request_url`, labelled `request_label`       | `request_url` is set              |
| Status  | `portal.links.status_url`                                  | `status_url` is set               |

No new config keys. `newsletter.extras.request_url` is untouched and keeps
driving the digest's existing bottom `actions` button; it is NOT a fallback
for the footer. Request and status links do not depend on `portal.enabled` —
only the portal link itself does.

Link labels: "Portal", the configured `request_label` (default "Make a
request"), and "Status".

## Footer

Extend the existing footer `Text` in `EmailShell`
(`src/modules/newsletter/templates/shell.tsx:50`) with a site-links line
rendered directly above the "You're receiving this because…" line, separated
by ` · `. It renders only when at least one link resolves, and is independent
of the unsubscribe/preferences line — a service email with no
`unsubscribeUrl`/`preferencesUrl` still gets site links.

Styling matches the existing footer text: 12px, `palette.muted`, centred,
underlined links. Ordering: Portal, Request, Status.

`EmailShell` gains one optional prop, `siteLinks?: SiteLink[]`, where
`SiteLink = { label: string; url: string }`. The shell stays presentational;
resolution from config happens in a new
`src/kernel/email/site-links.ts` exporting
`resolveSiteLinks(config, appUrl): SiteLink[]`.

Reaches the digest and announcement emails, both of which already wrap in
`EmailShell`. Welcome (`invites/send-welcome.ts`) and admin alerts
(`alerts/email.ts`) do not use the shell and are out of scope.

## Newsletter nudge block

A new `nudge` block kind appended to `DEFAULT_BLOCK_ORDER`
(`src/modules/newsletter/appearance/schema.ts:4`) positioned after `header`
and before `intro`. `resolve.ts` already inserts a newly introduced block kind
into stored orders after its nearest predecessor, so existing saved orders
pick it up without migration, enabled by default — consistent with how
`leaving` was introduced.

"Optional" is expressed through content, not a separate flag: like the
existing `actions` block, `nudgeNode` renders `null` unless at least one of
the portal or request links resolves. Installs with neither see nothing. The
block is toggleable and reorderable in the customize UI like every other
block, and gets a label in `BlockEditor.tsx` ("Portal nudge").

Content: one centred line of prose with inline links — portal first, request
second, joined naturally, e.g.
"Browse everything on the [portal] · [Make a request]". Copy lives with the
other portal-facing strings in `src/modules/portal/copy.ts` if that module
already owns comparable email copy; otherwise inline in the template with a
named constant.

The bottom `actions` block stays as-is. Some duplication between a top nudge
and a bottom request button is accepted; the nudge can be disabled per
newsletter if it reads as repetitive.

## Testing

- `resolveSiteLinks`: portal disabled hides only the portal link; missing
  `request_url`/`status_url` omit those links; `portal.domain` set vs unset
  derives the right portal URL; empty result when nothing is configured.
- `EmailShell`: renders the site-links line above the receiving-because line;
  renders site links with no unsubscribe/preferences URLs; renders nothing
  extra when `siteLinks` is empty.
- Digest template: `nudge` block renders when links resolve, renders nothing
  when none do, respects `enabled: false`, and appears before `intro`.
- `resolve.ts`: a stored order predating `nudge` gains it after `header`.
- Announcement template: footer carries the site links.

## Out of scope

- Welcome and admin-alert emails.
- Removing or migrating `newsletter.extras.request_url`.
- Per-recipient link personalisation.
