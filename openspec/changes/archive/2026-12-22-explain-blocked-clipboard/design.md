# Design

## Context

See proposal.md. Weave.js 5.15 (snapshot `5.15.0-SNAPSHOT.1797952622`, checked in its `sdk.js`):

- Keyboard path: native `copy`/`paste` events on a hidden catcher. Paste emits `onPasteExternal` with `text`, `files` and `items` rebuilt from them (`items` is a plain object, not a real `ClipboardItem`). `dataList` is no longer sent.
- `paste()` (menu, button, Mod+Alt+V via `pasteAtPoint`) reads `navigator.clipboard`; emits `onPasteExternal` with `items` only. A failure emits one `onPaste` with `error.cause` = `ClipboardAccessBlocked` | `ClipboardApiUnavailable` | `InvalidPasteTarget`.
- `copy()` failure emits `onCopy` with the same causes. Keyboard copy emits `onPrepareCopy` and `onCopy` in the same tick.
- Today's hooks: text only reads `items` behind `isClipboardAPIAvailable()`; image reads `dataList`, then `items`. `use-copy-paste.tsx` shows a generic toast for every paste/copy error.

## Goals / Non-Goals

**Goals:** a clear, single message for a blocked clipboard; keyboard paste of text and images with no permission; no stuck "Copying…".

**Non-Goals:** guides copy/paste, standalone use case, other `writeText` buttons, browser-specific permission instructions.

## Decisions

1. **Message by `error.cause`.** Map `ClipboardAccessBlocked` and `ClipboardApiUnavailable` in `use-copy-paste.tsx` for both copy and paste; fall through to the old toast otherwise. Wording is browser neutral ("Allow clipboard access in the site settings, or use Ctrl/⌘+C and V"); no address-bar icon because browsers differ. Alternative: sniff the browser to tailor text, rejected as brittle.
2. **One toast via fixed id.** Pass a constant `id` to `toast.error`/`toast.warning` so repeats update it. Alternative: track the toast in a ref, rejected as more state for the same result.
3. **Shared reader for external paste.** New pure function in `code/lib/` that, from the payload, returns `{ text }` or `{ images }`: use `text`/`files` when present, else read `items`. Text wins over images (as today). Both hooks call it, so exactly one acts. Drop the `isClipboardAPIAvailable()` gate and the `dataList` branch. Alternative: patch each hook separately, rejected since they could disagree on a mixed clipboard.
4. **"Copying…" toast reused by id.** The loading toast and the result share one id, so the result replaces it whatever the order of Sonner's async add/dismiss. To be confirmed in a browser (see tasks).

## Risks / Trade-offs

- [Order of Sonner add/dismiss on same-tick events] -> reuse one id (decision 4); verify manually.
- [File copied in Finder may also come as text (file name)] -> text wins, giving a text node; check manually, document if it happens.
- [`items` from keyboard is not a real `ClipboardItem`] -> shared reader prefers `text`/`files`, so it is not used there.
- [Weave.js 5.15.0 is bumped in a separate PR] -> the code relies on no 5.15-only export, so it builds on 5.14.0; the new behaviour starts with the bump. Run `npm run weave:snapshot:reset` before committing.
