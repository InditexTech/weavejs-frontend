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

## Checks

- `npx tsc --noEmit`, `npx eslint components lib src store`, `npx prettier --write`,
  `npx vitest run`. The e2e suite runs only when asked.
- A lockfile change must use the public registry (`--registry=https://registry.npmjs.org/`).
