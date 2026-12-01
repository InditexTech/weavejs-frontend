// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ROOM_FLOAT_GAP,
  ROOM_FLOAT_LEFT,
  ROOM_LEFT_WIDTH,
  ROOM_RIGHT_WIDTH,
  stackedAbove,
} from "@/lib/room-layout";

export type Rect = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };

/** Above a selection: the handle to rotate it, and a gap to the bar. */
export const CONTEXT_BAR_ABOVE = 64;

/** Below a selection: its handles, and a gap to the bar. */
export const CONTEXT_BAR_BELOW = 16;

/** The rail of tools at the left, with its gap on each side. */
export const ROOM_RAIL_CLEARANCE = 66;

type AreaInput = {
  /** The canvas, in the same space as the bar is placed in. */
  canvas: Rect;
  /** Docked sidebars are not over the canvas; floating ones are. */
  layoutMode?: "docked" | "floating";
  leftSidebarOpen?: boolean;
  rightSidebarOpen?: boolean;
  /** Height of the AI prompt that stands over the bottom of the canvas, 0 if it is not there. */
  promptHeight?: number;
};

/**
 * Where a bar can stand: the canvas, without the rail of tools and the AI
 * prompt. The panels that are open are not in it: the canvas ends where they start.
 */
export function contextBarArea({
  canvas,
  layoutMode = "docked",
  leftSidebarOpen = false,
  rightSidebarOpen = false,
  promptHeight = 0,
}: AreaInput): Rect {
  const floating = layoutMode === "floating";
  const left =
    floating && leftSidebarOpen
      ? ROOM_FLOAT_LEFT + ROOM_LEFT_WIDTH + ROOM_FLOAT_GAP
      : ROOM_RAIL_CLEARANCE;
  const right =
    floating && rightSidebarOpen
      ? ROOM_RIGHT_WIDTH + ROOM_FLOAT_GAP * 2
      : ROOM_FLOAT_GAP;
  const top = ROOM_FLOAT_GAP;
  const bottom = ROOM_FLOAT_GAP + stackedAbove(promptHeight);

  return {
    x: canvas.x + left,
    y: canvas.y + top,
    width: Math.max(0, canvas.width - left - right),
    height: Math.max(0, canvas.height - top - bottom),
  };
}

export type ContextBarPlacement = {
  left: number;
  top: number;
  /** Where it is in relation to the selection; docked is at the top centre of the area. */
  placement: "above" | "below" | "docked";
};

const intersects = (a: Rect, b: Rect) =>
  a.x < b.x + b.width &&
  a.x + a.width > b.x &&
  a.y < b.y + b.height &&
  a.y + a.height > b.y;

/**
 * Above the selection when there is room, below it when not, and docked at the
 * top centre of the area when the selection is not in view or leaves no room
 * on either side. The place is in whole pixels, so the bar is not drawn on a
 * fraction of one.
 */
export function placeContextBar({
  anchor,
  size,
  area,
}: {
  anchor: Rect | null;
  size: Size;
  area: Rect;
}): ContextBarPlacement {
  const clampLeft = (left: number) =>
    Math.max(area.x, Math.min(left, area.x + area.width - size.width));

  const docked: ContextBarPlacement = {
    left: Math.round(clampLeft(area.x + (area.width - size.width) / 2)),
    top: Math.round(area.y),
    placement: "docked",
  };

  if (!anchor || !intersects(anchor, area)) {
    return docked;
  }

  const left = Math.round(
    clampLeft(anchor.x + anchor.width / 2 - size.width / 2),
  );

  const above = Math.round(anchor.y - CONTEXT_BAR_ABOVE - size.height);
  if (above >= area.y) {
    return { left, top: above, placement: "above" };
  }

  const below = Math.round(anchor.y + anchor.height + CONTEXT_BAR_BELOW);
  if (below + size.height <= area.y + area.height) {
    return { left, top: below, placement: "below" };
  }

  return docked;
}
