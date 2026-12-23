# Proposal

## Why

When the browser blocks clipboard access, copy and paste from the menus and buttons fail with "Couldn't read from the clipboard. Try again." (or silently). Retrying does not help, and a real user hit this. Weave.js 5.15 (InditexTech/weavejs#1364) makes Ctrl/Cmd+C and V work without the permission and emits an identifiable error cause (`ClipboardAccessBlocked`); the showcase must use both. Tracked in InditexTech/weavejs-frontend#267.

## What Changes

- Menu, button and "Paste clipboard here" (Mod+Alt+V) copy/paste with access blocked show one toast that says the browser blocks the clipboard, how to allow it, and that Ctrl/Cmd+C and V still work. Repeated attempts update that toast instead of stacking.
- A distinct message when the Clipboard API is not available at all (no settings hint, since it cannot be fixed there).
- The external paste hooks (text, image) read `text` and `files` from the `onPasteExternal` payload (keyboard paste) and fall back to `items` (menu paste). Keyboard paste no longer depends on the Clipboard API being available.
- "Copying…" must never stay open after keyboard copy.
- The `@inditextech/*` bump to 5.15.0 ships in a separate PR (developed and checked against the snapshot `5.15.0-SNAPSHOT.1797952622`).

Out of scope: guides copy/paste (`use-handle-guides`), the standalone use case, "copy link"/other `navigator.clipboard.writeText` buttons.

## Capabilities

### New Capabilities
- `clipboard-access`: how the showcase copies and pastes canvas content and what it tells the user when the browser blocks the clipboard.

### Modified Capabilities

## Impact

- `code/components/room-components/hooks/use-copy-paste.tsx`, `use-on-paste-external-text.ts`, `use-on-paste-external-image.ts`, new shared helper in `code/lib/`.
- The blocked-clipboard message and permission-free keyboard copy/paste take effect only with Weave.js 5.15.0; on 5.14.0 the app behaves as before.
