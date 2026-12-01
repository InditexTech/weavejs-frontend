// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The measures of the room page, in px, for what has to do arithmetic with
 * them. The CSS variables of `globals.css` (`--room-left-w` and the rest) hold
 * the same numbers for the classes, and `room-layout.test.ts` keeps both in step.
 */

/** The bar at the top of the floating layout. */
export const ROOM_HEADER_HEIGHT = 54;

/** The bar at the bottom; the overlay layer runs underneath it. */
export const ROOM_FOOTER_HEIGHT = 40;

/** The sidebar of the elements, at the left. */
export const ROOM_LEFT_WIDTH = 360;

/** The sidebar of the libraries and the properties, at the right. */
export const ROOM_RIGHT_WIDTH = 420;

/** The floating panel of the left starts here, after the rail of tools. */
export const ROOM_FLOAT_LEFT = 62;

/** What floats over the canvas sits this far from the edges and from the bars. */
export const ROOM_FLOAT_GAP = 8;

/**
 * How much room the sidebars that are open take from each edge (docked), or reach
 * into the canvas (floating): what the things
 * that stand in the middle of the room keep clear of, to stand in the canvas.
 */
export function sidebarInsets({
  layoutMode = "docked",
  leftSidebarOpen,
  rightSidebarOpen,
}: {
  layoutMode?: "docked" | "floating";
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
}): { left: number; right: number } {
  if (layoutMode === "floating") {
    // They sit a little off the edge, the left one after the rail.
    return {
      left: leftSidebarOpen
        ? ROOM_FLOAT_LEFT + ROOM_LEFT_WIDTH + ROOM_FLOAT_GAP
        : 0,
      right: rightSidebarOpen ? ROOM_RIGHT_WIDTH + ROOM_FLOAT_GAP : 0,
    };
  }
  return {
    left: leftSidebarOpen ? ROOM_LEFT_WIDTH : 0,
    right: rightSidebarOpen ? ROOM_RIGHT_WIDTH : 0,
  };
}

/**
 * How far up something that stands above the footer pushes what is stacked on
 * it at the bottom centre: its own height and a gap, and nothing when it is not
 * there.
 */
export const stackedAbove = (height: number) =>
  height > 0 ? height + ROOM_FLOAT_GAP : 0;
