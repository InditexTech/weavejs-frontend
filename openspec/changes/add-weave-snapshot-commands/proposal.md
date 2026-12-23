# Proposal

## Why

Testing an unreleased `@inditextech/*` build (published to a local Verdaccio by weavejs `publish:verdaccio`, InditexTech/weavejs#1334) means hand-editing `code/.npmrc`, the exact `5.x.y` pins in `code/package.json`, installing, and undoing it all later. The undo is easy to forget, and the `.npmrc` switch redirects every package, not only `@inditextech/*`. Tracked in InditexTech/weavejs-frontend#243.

## What Changes

- Add `npm run weave:snapshot -- <version>` in `code/`:
  - refuse to run if `package.json` or `package-lock.json` has uncommitted changes
  - set every `@inditextech/*` dependency to `<version>` (the `overrides` entries that use `$@inditextech/...` follow automatically)
  - install with a registry config that maps only the `@inditextech` scope to `http://localhost:4873/`, passed via CLI/env, never editing `.npmrc`
  - verify `npm ls @inditextech/weave-sdk` reports a single version
- Add `npm run weave:snapshot:reset`: restore `package.json` and `package-lock.json` from git and reinstall from the normal registry.
- Add a pre-commit guard that rejects a `package-lock.json` containing `localhost:4873`, so a snapshot install is never committed.
- Document both commands in `CONTRIBUTING.md` and `code/AGENTS.md`.

No runtime/app behavior changes.

## Capabilities

### New Capabilities
<!-- None: developer tooling only, no product spec-level behavior. -->

### Modified Capabilities
<!-- None. Change sets skip_specs: true. -->

## Impact

- New: `code/scripts/weave-snapshot.ts` (run with `tsx`, like `legal:config`).
- Modified: `code/package.json` (two scripts), husky pre-commit hook in `code/.husky/`, `CONTRIBUTING.md`, `code/AGENTS.md`.
- `code/.npmrc` is explicitly untouched.
- Depends on a running Verdaccio at `localhost:4873` and a version published by weavejs `publish:verdaccio`.
