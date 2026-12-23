# Design

## Context

See proposal.md. Relevant facts:

- SDK 5.15.0 image node: `previewAdjustments(node, adjustments | null)` (local only, dropped on deselect and after the new file loads), `renderAdjustedImage(node, adjustments, { signal })` (full resolution, from `originalImageURL` if present; errors carry a `cause` such as `ImageTooLarge` or `UnsupportedImageFormat`), and node props `adjustments`, `originalImageId`, `originalImageURL`. The props are removed from the node when an update omits them. The SDK takes no lock itself.
- Backend (weavejs-backend#227): `POST /rooms/{room}/images` takes an optional `parentImageId` (empty or unknown returns 400; a version resolves to its original). The list hides versions unless `includeVersions=true` and returns `parentImageId`.
- `api/v2/post-image.ts` does not check `response.ok`.
- The image manipulation menu is only shown when workloads are enabled.
- `image-with-title` keeps `imageURL` on the wrapper and renders an inner image node from it; `image-template` holds a real image element.
- Playwright tests run against a faked backend and socket (`e2e/room-fixtures.ts`).

## Goals / Non-Goals

**Goals:** one hook owns the whole adjust session; entry points only open it.

**Non-Goals:** see proposal.md, "Not included". No change to how the server renders exports.

## Decisions

1. **One session state in the store.** `adjustingNodeId` in `store/store.ts`. Toolbar and context menu set it to show the sidebar and scroll to the section, which is always rendered for a selected image. A `useImageAdjustments` hook used by the panel section handles lock, preview, apply, reset and cancel. Alternative, state local to the section: the other entry points could not open it.

2. **Lock** with `setMutexLock({ nodeIds, operation: "image-adjust" })`, taken on the first unapplied change and released on Cancel, unmount and after Apply, so selecting an image blocks nobody.

3. **Apply sequence:** render → `postImage` with `parentImageId` (the node's `originalImageId`, else its `imageId`) → check the node still exists with the same `imageURL` → one `updateNode` from the *current* node state → store the 200 px thumbnail for the new id through the node handler's `saveImageFallback` → release the lock. Closing the panel does not abort a running Apply; the node check protects against stale writes. `postImage` must throw on a non-OK response and omit `parentImageId` when there is none.

4. **Reset** sends one `updateNode` with the original `imageURL` and `imageId` and *without* the three adjustment props. The same path serves Apply with neutral values.

5. **Compare** previews neutral values, which renders the original even on an adjusted image. If the SDK treats neutral as "no preview", preview the original URL another way; verify first.

6. **Only problems are announced.** The canvas shows the result and the button or overlay shows progress, so there are no loading or success toasts; the usual undo shortcut reverts.

7. **GIF detection** by the `Content-Type` of a `HEAD` request on the image URL when the image is selected, because nodes do not store the file type. `UnsupportedImageFormat` from render is the fallback.

8. **Availability** requires workloads enabled, like the rest of the image menu. The version link exists only in the v2 API.

9. **image-with-title** is adjusted through its inner node for preview and render, with the props saved on the wrapper. Its `onUpdate` merges old inner attributes with new props, so it must drop the adjustment attributes the wrapper no longer has. `image-template` needs nothing: its image is an ordinary image element.

10. **Library** asks for `includeVersions=true` and filters on the client to originals plus versions referenced by the current page. "In use" needs page state, which the backend does not have. The footer count comes from the default list's `total` (a `limit=1` request) plus the versions shown.

11. **Presets:** Warm = 5000 K; Cool = 8500 K; Bright = brightness 15, contrast 5; Crisp = sharpness 30, contrast 10; Vivid = saturation 150, contrast 10; Soft = brightness 8, contrast -20, sharpness -10; Dramatic = brightness -10, contrast 30; Neutral = no slider changes. Suggested tints: `#27466e`, `#b5573a`, `#2f5d46`. These are starting values, easy to change.

12. **Server export testing.** The issue asks for a Playwright test of a server-side PNG, but the e2e setup has no backend. The Playwright test asserts that the export request carries the new `imageURL`; the real server PNG is a manual check against a local backend.

## Risks / Trade-offs

- [Snapshot lockfile reaches a commit] → use `weave:snapshot`, whose pre-commit guard blocks it; reset before committing.
- [PR CI fails on 5.14.0 types] → keep the PR as a draft until 5.15.0 is released, then bump.
- [Frontend deployed before the backend] → uploads are accepted but not linked, so versions appear as ordinary images. Deploy the backend first.
- [Pages other than the current one use a version of a deleted original] → Reset breaks for them; accepted, as deleting an in-use image already behaves this way across pages.
- [Another flow replaces `imageURL` but keeps `originalImageURL`, so Adjust edits the wrong picture] → audit writers of `imageURL` and clear the adjustment props there.
- [Photos over 16.7 MP] → explicit message; tiling is not included.

## Migration Plan

Deploy backend with `db:migrate`, then release Weave.js 5.15.0, then merge and deploy the frontend. Rolling back the frontend is safe: adjusted nodes point at ordinary image files.
