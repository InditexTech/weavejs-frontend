## Context

Root route `head()` in `code/src/routes/__root.tsx` sets charset, viewport, title, description and a gate-dependent robots tag. TanStack Start renders it server-side, so crawlers see it without JS. There is no social image in `code/public/` and no public base URL variable in the repo. The site gate (`code/lib/coming-soon.ts`, `code/server/middleware/site-gate.ts`) decides which paths stay reachable while a gate is active. Pro and dev live on different hosts behind the Inditex ingress.

## Goals / Non-Goals

**Goals:**
- Branded preview in Teams and WhatsApp on pro and dev with no per-environment config.
- Generic site card for all routes.

**Non-Goals:**
- Per-room dynamic previews.
- Backend changes.
- Removing the gate's `noindex` robots tag.

## Decisions

1. **Origin from the request, not config.** Read `X-Forwarded-Proto`/`X-Forwarded-Host` (fall back to request URL/`Host`) in a server function using `@tanstack/react-start/server` helpers, called from the root route loader during SSR. Alternative: a `PUBLIC_BASE_URL` env var. It is explicit but needs deploy changes in both environments. It stays as a documented fallback if the ingress headers turn out wrong.
2. **Client navigation reuses `window.location.origin`.** Meta only matters to crawlers, which get the SSR output; the client path avoids an extra server round trip per navigation.
3. **Static PNG in `code/public/og-image.png`.** Rendered once from the approved HTML card (option B) with headless Chrome; committed as an asset. Alternative: generate per request, which is unnecessary for a generic card.
4. **Allow `/og-image.png` in the gate.** Add it to `ALLOWED_EXACT` in `code/lib/coming-soon.ts` and update the gate tests.
5. **Tag set:** `og:*` plus `twitter:card=summary_large_image` and `twitter:image`; Teams and WhatsApp read `og:*`, Twitter-style clients read the latter.

## Risks / Trade-offs

- Forwarded headers wrong or spoofed → wrong URLs in previews only; mitigate by verifying on dev first, with env var override as fallback. Values are only used in meta tags, so no security impact beyond reflected host text, which should still be validated as a bare host.
- Chat apps cache previews → test with a new `?v=` URL; old links may keep the placeholder for a while.
- Card uses placeholder brand colors and logo → confirm palette before final render.
- Gate `noindex` stays; it does not block unfurling.
