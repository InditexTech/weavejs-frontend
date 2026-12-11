# Tasks

## 1. Script

- [x] 1.1 Create `code/scripts/weave-snapshot.ts` with `apply <version>`, `reset`, `guard` subcommands, license header matching `legal-documents-config.ts`
- [x] 1.2 Implement version validation and Verdaccio ping preflight
- [x] 1.3 Implement dirty-tree guard for `package.json` and `package-lock.json`
- [x] 1.4 Rewrite every `@inditextech/*` dependency to `<version>`, leaving `overrides` and `.npmrc` untouched
- [x] 1.5 Run `npm install` with `--@inditextech:registry=http://localhost:4873/` and `--registry=https://registry.npmjs.org/` flags
- [x] 1.6 Run `npm ls @inditextech/weave-sdk --all --json` and fail unless exactly one version
- [x] 1.7 Implement `reset`: `git checkout` both files, then `npm ci --registry=https://registry.npmjs.org/`
- [x] 1.8 Implement `guard`: fail if `package-lock.json` contains `localhost:4873`

## 2. Wiring

- [x] 2.1 Add `weave:snapshot` and `weave:snapshot:reset` scripts to `code/package.json`
- [x] 2.2 Run `guard` from `git:pre-commit`

## 3. Docs

- [x] 3.1 Document start/apply/reset flow and the commit guard in `CONTRIBUTING.md`
- [x] 3.2 Document both commands in `code/AGENTS.md`

## 4. Verification

- [ ] 4.1 Against a local Verdaccio with a published snapshot: apply shows one `weave-sdk` version and app runs
- [ ] 4.2 After reset, `git status` shows no changes to `package.json` or `package-lock.json`; `.npmrc` never modified
- [ ] 4.3 `grep -c jfrog code/package-lock.json` prints 0; `npm run lint` and `npm run build` pass
