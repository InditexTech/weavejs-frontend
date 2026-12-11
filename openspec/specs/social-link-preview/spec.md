# social-link-preview Specification

## Purpose

Open Graph and Twitter Card metadata and the social card image that make shared Weave.js links render a branded preview in chat apps such as Teams and WhatsApp.

## Requirements
### Requirement: Open Graph and Twitter metadata
Every page SHALL include `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:card` (`summary_large_image`) and `twitter:image` in the server-rendered document head. Title and description SHALL match the page's `title` and `description`.

#### Scenario: Crawler fetches home
- **WHEN** a crawler requests `/` without running JavaScript
- **THEN** the HTML head contains all the listed tags with non-empty values

### Requirement: Absolute URLs from the request origin
`og:url` and `og:image` (and `twitter:image`) SHALL be absolute URLs built from the origin the visitor used, taken from `X-Forwarded-Proto` and `X-Forwarded-Host`, falling back to the request's own scheme and `Host`. No environment-specific URL SHALL be hardcoded.

#### Scenario: Pro host
- **WHEN** a request arrives via `https://weavejs.cloud.inditex.com/`
- **THEN** `og:image` is `https://weavejs.cloud.inditex.com/og-image.png`

#### Scenario: Dev host
- **WHEN** a request arrives via `https://weavejs-dev.cloud.inditex.com/`
- **THEN** `og:image` is `https://weavejs-dev.cloud.inditex.com/og-image.png`

#### Scenario: No forwarded headers
- **WHEN** a request has no `X-Forwarded-*` headers
- **THEN** the origin is derived from the request URL and `Host`

### Requirement: Social card image
The app SHALL serve `/og-image.png` as a PNG of 1200x630 pixels and at most 300 KB, using the light split layout with a canvas mock.

#### Scenario: Image served
- **WHEN** `/og-image.png` is requested
- **THEN** the response is 200 with content type `image/png`

### Requirement: Image reachable through the site gate
`/og-image.png` SHALL be reachable without authentication or a preview key while the coming-soon or down gate is active.

#### Scenario: Gate active
- **WHEN** the gate is active and `/og-image.png` is requested without credentials
- **THEN** the image is returned, not the gate page
