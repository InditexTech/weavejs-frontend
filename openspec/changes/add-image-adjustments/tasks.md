# Tasks

All commands run in `code/`.

## 1. Setup

- [x] 1.1 Run `npm ci --force --registry=https://registry.npmjs.org/`, then `npm run weave:snapshot -- 5.15.0-SNAPSHOT.1797957222`; verify the script reports a single SDK version
- [ ] 1.2 Start the backend from the `GH-227-link-adjusted-images` worktree (or main once merged) with its migration applied; verify an upload with `parentImageId` returns 201 and is hidden from the default list
- [ ] 1.3 In the running app, check that previewing neutral values on an adjusted image shows the original, and record the result in design.md decision 5

## 2. API and session logic

- [x] 2.1 Make `api/v2/post-image.ts` accept an optional `parentImageId` and throw on non-OK responses, and `api/v2/get-images.ts` accept `includeVersions`; verify with unit tests and that existing upload callers still show their error toast
- [x] 2.2 Add `adjustingNodeId` to `store/store.ts` and a `useImageAdjustments` hook (lock, preview, compare, apply, reset, cancel, stale-node check, thumbnail, toasts); verify with unit tests for apply success, upload failure, node deleted or replaced mid-apply, neutral apply and reset

## 3. Adjust panel and entry points

- [ ] 3.1 Add the Adjust section after `AppearanceProperties` (button, presets, recolour row with colour picker, five sliders, Compare, Cancel, Apply, Reset, disabled states); verify with component tests and by hand in docked and floating layouts
- [ ] 3.2 Add the toolbar button before Crop and "Adjust…" in the context menu, both showing a hidden sidebar, and fix the "Graycale" label; verify both open the section
- [ ] 3.3 Disable Adjust for GIFs, locked elements, images locked by another user, disconnection, multi-selection and workloads off, and show `ImageTooLarge` as a clear message; verify with tests and with two browser windows that the second sees "adjusting image"
- [ ] 3.4 Support `image-with-title`, including clearing inner adjustment attributes on Reset and undo; verify by adjusting, resetting, undoing and reloading one
- [ ] 3.5 Audit code that writes a node's `imageURL` and clear the adjustment props where the picture is replaced; verify by listing each writer and its outcome in the PR description

## 4. Images library

- [x] 4.1 Request `includeVersions=true` and list originals plus versions used on the current page (including `image-with-title`), with `"image-adjustment"` using the right card and the In use badge; verify with tests for the scenarios in `images-library-versions`
- [x] 4.2 Base the count and select all on listed entries, keep infinite scroll loading past hidden pages, and block deleting an original whose version is in use; verify with tests

## 5. Verification and delivery

- [ ] 5.1 Add `e2e/image-adjustments.e2e.ts`: adjust, apply, undo, reset, and a server export request carrying the adjusted `imageURL`; verify `npm run test:e2e` passes
- [ ] 5.2 By hand with the local backend: Export page as PNG (server) right after Apply contains the adjusted photo, and a second client updates without reloading
- [ ] 5.3 Run the unit tests, `npm run lint` and the type check; verify all pass
- [ ] 5.4 Run `npm run weave:snapshot:reset`; verify `package.json` and the lockfile are unchanged and `grep -c jfrog package-lock.json` prints 0
- [ ] 5.5 After Weave.js 5.15.0 is released and the backend is deployed, bump the `@inditextech/weave-*` versions with `--registry=https://registry.npmjs.org/`; verify CI passes, `grep -c jfrog package-lock.json` prints 0, and mark the PR ready
