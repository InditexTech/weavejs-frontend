# Proposal

## Why

Teams caches the link-preview image by its URL. After the card was redesigned (#246) the URL stayed `/og-image.png`, so previews already seen kept the old image (issue #248).

## What Changes

- Append a content hash of `og-image.png` to the `og:image` and `twitter:image` URLs, computed at build time, so the URL changes exactly when the image changes.
- The file stays at `/og-image.png`; no rename, no runtime cost.
- Update the card description to the centered, crop-safe layout.

## Capabilities

### New Capabilities

### Modified Capabilities
- `social-link-preview`: image URLs carry a version, and the card layout description matches the centered design.

## Impact

- `code/lib/social-meta.ts`, `code/vite.config.ts`, `code/vite-env.d.ts`, tests and CHANGELOG.
- No config, deployment or backend change. A design document is skipped: the change is local to one module.
