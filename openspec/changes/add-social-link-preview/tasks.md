## 1. Social card image

- [x] 1.1 Confirm brand colors and logo from `code/src/routes/globals.css` and `images/logo.png`
- [x] 1.2 Build a standalone full-size HTML of card B (light split with canvas mock)
- [x] 1.3 Render it to `code/public/og-image.png` at 1200x630 with headless Chrome; confirm size <= 300 KB

## 2. Origin helper

- [x] 2.1 Add a server function that returns the request origin from `X-Forwarded-Proto`/`X-Forwarded-Host` with fallbacks to the request URL and `Host`; validate the host value
- [x] 2.2 Unit test the helper for forwarded, unforwarded and malformed header cases

## 3. Root route metadata

- [x] 3.1 Load the origin in the root route (server) and fall back to `window.location.origin` on the client
- [x] 3.2 Add the `og:*` and `twitter:*` tags to `head().meta`, reusing the existing title and description
- [x] 3.3 Test that the tags render with absolute URLs

## 4. Site gate

- [x] 4.1 Add `/og-image.png` to `ALLOWED_EXACT` in `code/lib/coming-soon.ts`
- [x] 4.2 Update the gate tests to cover the image path with the gate active

## 5. Verify and ship

- [x] 5.1 Run lint, typecheck and tests
- [x] 5.2 Locally fetch `/` and `/og-image.png`, check tags and PNG headers
- [ ] 5.3 After deploy to dev, fetch both hosts with a Teams-like user agent; confirm origins are `weavejs.cloud.inditex.com` and `weavejs-dev.cloud.inditex.com`, not internal hosts
- [ ] 5.4 Share a `?v=2` link in Teams and WhatsApp to confirm the card
- [x] 5.5 Commit on `feature/GH-244-link-previews-teamsw` and open a PR closing #244
