<!--
SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)

SPDX-License-Identifier: Apache-2.0
-->

# Notes for agents and contributors

Rules that were broken before. Read them before changing the UI.

## Type

- **"Base font size" is 14px** (`--text-body`, Tailwind `text-sm`): the type of
  the text on `/cookies-policy`. Tailwind `text-base` is 16px and is **not** the
  base. Leave the size class off or use `text-sm`; use `text-xs` for hints. Full
  scale in [docs/typography.md](docs/typography.md).
- No bold or medium in menus, palettes, popovers and lists (light or regular only).
- Reading pages share `components/legal/prose.ts` ([docs/reading-pages.md](docs/reading-pages.md)).

## Menus, popovers, palettes

- Dark `#1e1e1e` surface, square corners, 8px padding, `#0d99ff` hover, the
  `shadow-surface` token. Item height and look come from
  `components/room/room.menu-style.ts`; do not restyle at the call site.

## Keyboard hints

- Draw every shortcut with `<Hotkey keys="Mod+K" />` (`components/ui/hotkey.tsx`),
  never with a raw `formatForDisplay()` string or a bespoke `<kbd>`. For a `title` or
  a label use `hotkeyLabel("Escape")` from the same file, never a typed "Esc" or "⌘B".

## Design proposals

- A proposal for the user to choose from (three options, as a visual HTML) goes in
  `design-proposals/` at the root of `code/`, with its images next to it. It is a scratch
  folder: it is never committed.
- Once the user has decided, **delete the proposal at once**, in the same turn that builds
  the chosen option. Do not keep the rejected options, the mockups or their screenshots.
  If the user wants to look at a proposal again, it is made again.
- Before a commit, `design-proposals/` must not exist. Check with `ls design-proposals`.

## Checks

Run the smallest check that can fail for the change made. Times measured on a
developer laptop, December 2026.

| When | Run | Time |
| --- | --- | --- |
| After an edit | `npx tsc --noEmit`, `npx prettier --write <files>`, `npx vitest run <folder>` | about 5 s |
| Once, when the task is done | `npx eslint .`, `npx vitest run` | about 20 s |
| Only if the change needs a real browser | `npx playwright test <spec> -g "<title>"` | about 15 s |
| Before pushing a PR, one time | the specs of the area changed | about 1 min per spec |
| Only when asked | the whole e2e suite (`npx playwright test`) | 8 to 10 min, more with failures |

- A change of copy, spacing or colour needs no browser test.
- Every failing e2e test waits out its timeout, up to 60 s. Stop at the first failures
  (`--max-failures=3`) and do not rerun the suite to see them again.
- If the suite already fails for reasons unrelated to the change, say so once; compare
  with `main` only when the answer matters for the merge.
- A mock of the backend copies a real response. An invented field passes the test and
  fails in the app.
- A lockfile change must use the public registry (`--registry=https://registry.npmjs.org/`).

## Working in a worktree

- Edit only the worktree of the branch. Before reporting a change, check that it shows in
  `git status` there, not in the main checkout.

## Unreleased Weave.js builds

- `npm run weave:snapshot -- <version>` points every `@inditextech/*` dependency to a build
  published in the local Verdaccio (`http://localhost:4873/`, scope only) and checks that
  `@inditextech/weave-sdk` has a single version. It refuses to run with a dirty
  `package.json` or `package-lock.json`.
- `npm run weave:snapshot:reset` restores both files from git and reinstalls with `npm ci`.
- Never edit `.npmrc` by hand for this, and never commit a lockfile with `localhost:4873`
  (the pre-commit hook rejects it). Run the reset first.
