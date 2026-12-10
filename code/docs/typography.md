<!--
SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)

SPDX-License-Identifier: Apache-2.0
-->

# Typography

The base type of the app is the type of the text on `/cookies-policy`
(see [reading-pages.md](reading-pages.md)): **Inter, 14px on a 24px line**.

## "Base font size" means 14px, not `text-base`

When someone says "use the base font size", they mean the size of the text on
`/cookies-policy`: **14px** (`--text-body`, Tailwind `text-sm`), the size the
`body` already has. Tailwind's own `text-base` is **16px** and is the _subheading_
step, not the base. Never reach for `text-base` to get the base. For a new
surface (palette, menu, panel, dialog) leave the size class off, or use
`text-sm`, and use `text-xs` for hints and tags.

## Base

`globals.css` sets it once, on `body`, through the `--text-body` and
`--text-body--line-height` tokens (0.875rem, 1.7143). Everything that does not
set its own size inherits it. Sizes are in `rem`, so browser zoom and user font
settings keep working.

Reading pages also use weight light (300) and grey `#595959` for body text;
that lives in `components/legal/prose.ts`, not in the base.

## Scale

| Role                      | Class                   | Size | Use                                      |
| ------------------------- | ----------------------- | ---- | ---------------------------------------- |
| Page title                | `PAGE_TITLE`            | 32px | `lib/page-title.ts`                      |
| Section heading           | `text-lg`               | 18px | `h2`, dialog titles                      |
| Subheading (not the base) | `text-base`             | 16px | `h3`; inputs on mobile (avoids iOS zoom) |
| **Body (base)**           | none, or `text-sm`      | 14px | text, lists, tables, controls, menus     |
| Small / metadata / labels | `text-xs`               | 12px | captions, badges, hints                  |
| Code                      | `font-mono text-[13px]` | 13px | inline code                              |

## Weight

Text is light (300) or regular (400). No bold or medium in menus, palettes,
popovers and lists: tell a group heading apart by size, color or a line, not by
weight. `font-medium` and `font-semibold` are for page headings only.

## Rules

- Body text takes no size class: it inherits the base. Use `text-sm` only when a
  parent changed the size.
- Use `text-sm` / `text-xs`, not `text-[14px]` / `text-[12px]`.
- Off-scale sizes (`text-[10px]`, `[11px]`, `[13px]`, `[15px]`) exist in the
  room tools and canvas UI. Do not add more; move them to the nearest step when
  you touch them.
