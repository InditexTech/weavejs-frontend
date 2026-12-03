// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

// The look of EVERY menu of the app (dropdown, context, select, canvas context
// menu) is set once in components/ui/{dropdown-menu,context-menu,select}.tsx and
// mirrored by room-components/context-menu.tsx. Do not restyle at the call site.
//
//   Surface   #1e1e1e, square, padding 8px all round, min-w 168px, shadow 0 5px 17px / 0 2px 7px
//   Item      min-h 28px, px 8px, gap 8px, Inter 12px, white, icons 16px
//   Hover/focus   bg #0d99ff, white text
//   Open submenu trigger   bg white/15 (still visible next to the blue row)
//   Checked / radio   indicator at left (pl 32px), white check or dot
//   Disabled  opacity 40%, no pointer events
//   Destructive   text #ff6b6b, focus bg #ff2c2c
//   Label     Inter 11px, white/50, px 8px py 4px
//   Separator 1px white/25, full width, my 8px
//   Shortcut  11px, 60% opacity, right aligned
//
// Never put light-theme colors (text-[#757575], bg-accent, text-muted-foreground)
// inside a menu: the surface is dark. Use text-white/50 for secondary text.
export const MENU_ITEM = "h-[28px] gap-2 py-0 cursor-pointer";
export const MENU_SURFACE = "min-w-[168px]";
