## MODIFIED Requirements

### Requirement: Absolute URLs from the request origin
`og:url` and `og:image` (and `twitter:image`) SHALL be absolute URLs built from the origin the visitor used, taken from `X-Forwarded-Proto` and `X-Forwarded-Host`, falling back to the request's own scheme and `Host`. No environment-specific URL SHALL be hardcoded. The `og:image` and `twitter:image` URLs SHALL carry a `v` query parameter holding a hash of the image file, so the URL changes when, and only when, the image changes.

#### Scenario: Pro host
- **WHEN** a request arrives via `https://weavejs.cloud.inditex.com/`
- **THEN** `og:image` is `https://weavejs.cloud.inditex.com/og-image.png?v=<hash>`

#### Scenario: Dev host
- **WHEN** a request arrives via `https://weavejs-dev.cloud.inditex.com/`
- **THEN** `og:image` is `https://weavejs-dev.cloud.inditex.com/og-image.png?v=<hash>`

#### Scenario: No forwarded headers
- **WHEN** a request has no `X-Forwarded-*` headers
- **THEN** the origin is derived from the request URL and `Host`

#### Scenario: Image changes
- **WHEN** `og-image.png` is replaced by a different file and the app is rebuilt
- **THEN** the `v` value in `og:image` and `twitter:image` differs from the previous build

### Requirement: Social card image
The app SHALL serve `/og-image.png` as a PNG of 1200x630 pixels and at most 300 KB. The logo, wordmark and tagline SHALL sit in the central area of the image, so they remain fully visible when a chat app crops it to a roughly 1.26:1 thumbnail.

#### Scenario: Image served
- **WHEN** `/og-image.png` is requested, with or without the `v` query parameter
- **THEN** the response is 200 with content type `image/png`
