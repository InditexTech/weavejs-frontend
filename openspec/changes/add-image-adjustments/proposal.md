# Proposal

## Why

Users adjust photos for moodboards as they do in Office (sharpness, brightness, contrast, saturation, temperature, recolour) and today have to leave the app to do it. Weave.js 5.15.0 ships the SDK support (InditexTech/weavejs#1363), so the showcase can offer it (InditexTech/weavejs-frontend#266).

## What Changes

- An **Adjust** section in the properties panel for a single image: presets, a recolour row, five sliders, Compare, Cancel, Apply and Reset.
- Entry points in the image toolbar (before Crop) and in the right-click menu ("Adjust…"), which show the right sidebar if it is hidden.
- A live preview seen only by the user adjusting; others see that the image is being adjusted.
- **Apply** uploads the adjusted picture as a new image linked to the original and swaps it into the same node, so collaborators and every export show it. Undo and Reset go back.
- The images library shows each original once, plus the versions used on the current page with an **In use** badge. Other versions are hidden.
- Fix the menu label "Graycale".
- Flip, Negate and Grayscale change the image itself instead of adding a server-made copy to the library: flip as a transform, negate and grayscale as adjustments.

## Capabilities

### New Capabilities

- `image-adjustments`: adjusting and recolouring an image in a room, from preview to saved result.
- `images-library-versions`: how the images library presents originals and their adjusted versions.

### Modified Capabilities

None.

## Impact

- **Code**: `code/components/room-components/` (node properties, node toolbar, context menu, images library), `code/components/nodes/image-with-title/`, `code/api/v2/` (`post-image`, `get-images`), `code/store/store.ts`, `code/e2e/`.
- **Dependencies**: `@inditextech/weave-*` 5.14.0 → 5.15.0. Until it is released, development uses `npm run weave:snapshot -- 5.15.0-SNAPSHOT.1797957222`, and the pull request cannot be merged.
- **Backend**: needs InditexTech/weavejs-backend#227 (`parentImageId` on upload, `includeVersions` on the image list) deployed, with its database migration. It is implemented but not yet merged.
- **Not included**: artistic effects, adjusting several images at once, deleting replaced versions from storage.
