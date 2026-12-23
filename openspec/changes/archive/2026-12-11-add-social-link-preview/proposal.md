# Proposal

## Why

Sharing a Weave.js link in Teams or WhatsApp renders a card with the title and description but a grey placeholder instead of an image (issue #244). The root route sets only `title` and `description`, so there are no Open Graph or Twitter tags and no social image. The same happens on pro (`https://weavejs.cloud.inditex.com`) and dev (`https://weavejs-dev.cloud.inditex.com`).

## What Changes

- Add a branded 1200x630 social card image (light split layout with a canvas mock: dotted board, nodes, named cursors) as a static asset in `code/public/`.
- Emit Open Graph and Twitter Card meta tags from the root route, for every page, using a generic site card.
- Build the absolute `og:url` and `og:image` URLs from the request origin (forwarded proto/host), so pro and dev are each correct with no new configuration.
- Allow the card image through the coming-soon/down site gate so crawlers can fetch it unauthenticated.

Out of scope: per-room dynamic previews, backend changes, a base URL env var (only a fallback if forwarded headers prove unreliable).

## Capabilities

### New Capabilities
- `social-link-preview`: Open Graph/Twitter metadata and the social card image that make shared links render a branded preview.

### Modified Capabilities

## Impact

- `code/src/routes/__root.tsx`: head meta and origin resolution.
- `code/public/og-image.png`: new asset.
- `code/lib/coming-soon.ts` (and its tests): allow `/og-image.png` through the gate.
- New server-side helper to read the request origin. No new dependencies, no backend change.
- Deployments: no config change expected; relies on the ingress forwarding `Host`/`X-Forwarded-*`.
