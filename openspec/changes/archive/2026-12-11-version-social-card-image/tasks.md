## 1. Versioned image URL

- [x] 1.1 Compute a hash of `code/public/og-image.png` in `vite.config.ts` and expose it as a build-time constant
- [x] 1.2 Append `?v=<hash>` to `og:image` and `twitter:image` in `social-meta.ts`, with a test
- [x] 1.3 Add a CHANGELOG entry

## 2. Verify

- [x] 2.1 Run lint, type-check and tests
- [x] 2.2 Build and confirm the hash is in the server bundle and matches the file
