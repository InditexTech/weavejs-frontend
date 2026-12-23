# Tasks

## 1. Snapshot setup

- [x] 1.1 In `code/`, run `npm run weave:snapshot -- 5.15.0-SNAPSHOT.1797952622` (Verdaccio on :4873) and verify `npm ls @inditextech/weave-sdk` shows one version and `npx tsc --noEmit` passes. Do not commit the lockfile.

## 2. Blocked message

- [x] 2.1 In `use-copy-paste.tsx`, map `ClipboardAccessBlocked` and `ClipboardApiUnavailable` to the specified messages for `onCopy` and `onPaste`, with a fixed toast id, keeping the generic fallback. Verify with a unit test of the cause-to-message mapping (extracted to `code/lib/`), including the unknown-error fallback.
- [x] 2.2 Document the behaviour in `lib/feature-rooms/copy-paste.ts` prompt text (a failure has `error.cause`) and verify `npx vitest run` passes.

## 3. External paste

- [x] 3.1 Add the shared payload reader in `code/lib/` (text/files first, else `items`, text wins over images) and verify unit tests cover: keyboard text, keyboard image, menu text, menu image, text plus image, empty.
- [x] 3.2 Use it in `use-on-paste-external-text.ts` and `use-on-paste-external-image.ts`; remove the `isClipboardAPIAvailable()` gate and the `dataList` branch. Verify `npx tsc --noEmit` and `npx eslint components lib src store` pass.

## 4. Copying toast

- [x] 4.1 Make "Copying…" and its result share one toast id in `use-copy-paste.tsx`. Verify in a browser that keyboard copy of a selection leaves no "Copying…" toast, and that copy with nothing selected shows none.

## 5. Manual check and release

- [x] 5.1 In Chrome with clipboard set to Block, verify: keyboard copy/paste of nodes, text and an image work; menu paste and copy button show one explanation, once. Repeat with the clipboard allowed, and once in Safari or Firefox.
- [x] 5.2 Run `npx prettier --write` on changed files and `npx vitest run`. Verify no `design-proposals/` folder exists.
