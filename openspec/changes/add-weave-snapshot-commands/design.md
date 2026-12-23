# Design

## Context

- `code/.npmrc` points everything at npmjs, with commented Verdaccio lines. It must never be edited by the new commands.
- `code/package.json` pins seven `@inditextech/*` deps at an exact version. `overrides` for `weave-sdk` and `weave-types` use `$@inditextech/...` references, so they follow the dep versions with no extra edit.
- Scripts in `code/scripts/` are TypeScript run with `tsx` (`legal:config`).
- The machine default registry may be a corporate one; `code/AGENTS.md` requires lockfile changes to use `--registry=https://registry.npmjs.org/`.
- Version comes from weavejs `publish:verdaccio` (`<current>.<epoch>`).

## Goals / Non-Goals

**Goals:** one-command switch to a Verdaccio snapshot and one-command return; no `.npmrc` edits; scope-only registry redirect; single-version check.

**Non-Goals:** publishing to Verdaccio (weavejs side); starting Verdaccio; weavejs-backend support.

## Decisions

1. **Single script `scripts/weave-snapshot.ts`** with subcommands `apply <version>`, `reset`, `guard`. `package.json` scripts: `weave:snapshot` -> `apply`, `weave:snapshot:reset` -> `reset`. Alternative (two files) rejected: shared helpers.
2. **Registry config via CLI flags** passed to `spawn("npm", args)`: `--@inditextech:registry=http://localhost:4873/` and `--registry=https://registry.npmjs.org/`. Flags (not shell env vars) because `@` and `:` are not valid in env var names in shells. No `.npmrc` write.
3. **Dirty guard:** `git status --porcelain -- package.json package-lock.json` must be empty, else abort with a message.
4. **Version rewrite:** parse `package.json`, set every key in `dependencies`/`devDependencies`/`peerDependencies`/`optionalDependencies` starting with `@inditextech/` to `<version>`; write back preserving 2-space indent and trailing newline. Overrides untouched (references).
5. **Preflight:** ping `http://localhost:4873/-/ping` before editing anything; clear error with `docker start verdaccio` hint.
6. **Install:** `npm install` with the flags above. Lockfile will contain `localhost:4873` resolved URLs for `@inditextech/*`; acceptable only until reset.
7. **Single-version check:** `npm ls @inditextech/weave-sdk --all --json`; collect distinct `version` values across the tree; fail if more than one, or if `npm ls` reports problems.
8. **Reset:** `git checkout -- package.json package-lock.json`, then `npm ci --registry=https://registry.npmjs.org/`. Safe because apply refused to start on a dirty tree. `git status` is clean for both files afterwards.
9. **Commit guard:** `guard` subcommand fails if `package-lock.json` contains `localhost:4873`; wired into `git:pre-commit` so a snapshot lockfile can't be committed.
10. **Version validation:** require a non-empty value matching `^\d+\.\d+\.\d+[-.\w]*$`; no further semver strictness since the weavejs format is `<current>.<epoch>`.

## Risks / Trade-offs

- Reset discards any later manual edits to the two files -> documented; entry guard limits exposure.
- Failure after rewriting `package.json` leaves a half-applied state -> on install/check failure the script prints that `weave:snapshot:reset` restores it.
- Verdaccio down -> preflight catches it before any file changes.
