// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The measures of the room page, in px, for what has to do arithmetic with
 * them. The CSS variables of `globals.css` (`--room-tools-h` and the rest) hold
 * the same numbers for the classes, and `room-layout.test.ts` keeps both in step.
 * The widths of the sidebars are the user's to change, within these limits.
 */

/** The strip of tabs at the far left, with an icon and a label each. */
export const ROOM_RAIL_WIDTH = 56;

/** The panel of the content of the tab, next to the strip; its width is the user's. */
export const ROOM_LEFT_WIDTH = 280;

/** The sidebar of the properties, at the right. */
export const ROOM_RIGHT_WIDTH = 340;

/** How narrow and how wide a sidebar can be made. */
export const ROOM_SIDEBAR_MIN_WIDTH = 240;
export const ROOM_SIDEBAR_MAX_WIDTH = 480;

/** The bar of tools at the bottom centre of the canvas. */
export const ROOM_TOOLS_HEIGHT = 50;

/** What floats over the canvas sits this far from the edges and from each other. */
export const ROOM_FLOAT_GAP = 8;

/** What the bar of tools takes from the bottom of the canvas, with its gap. */
export const ROOM_TOOLS_RESERVE = ROOM_TOOLS_HEIGHT + ROOM_FLOAT_GAP;

export const clampSidebarWidth = (width: number) =>
  Math.min(ROOM_SIDEBAR_MAX_WIDTH, Math.max(ROOM_SIDEBAR_MIN_WIDTH, width));

/** What the floating panel of the properties leaves free at the top, for what stays shown there. */
export const ROOM_FLOAT_TOP = 64;

/** and at the bottom, for the zoom. */
export const ROOM_FLOAT_BOTTOM = 56;

/**
 * How much room the sidebars that are open take from each edge, docked or
 * floating: what the things that stand in the middle of the room keep clear of.
 * Floating, there is nothing at the left: the strip and its panel are gone.
 */
export function sidebarInsets({
  layoutMode = "docked",
  leftSidebarOpen,
  rightSidebarOpen,
  leftWidth = ROOM_LEFT_WIDTH,
  rightWidth = ROOM_RIGHT_WIDTH,
}: {
  layoutMode?: "docked" | "floating";
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  leftWidth?: number;
  rightWidth?: number;
}): { left: number; right: number } {
  if (layoutMode === "floating") {
    return {
      left: 0,
      right: rightSidebarOpen ? rightWidth + ROOM_FLOAT_GAP * 2 : 0,
    };
  }
  return {
    left: leftSidebarOpen ? ROOM_RAIL_WIDTH + leftWidth : 0,
    right: rightSidebarOpen ? rightWidth : 0,
  };
}

/**
 * How far up something that stands above the bar of tools pushes what is
 * stacked on it at the bottom centre: its own height and a gap, and nothing
 * when it is not there.
 */
export const stackedAbove = (height: number) =>
  height > 0 ? height + ROOM_FLOAT_GAP : 0;
