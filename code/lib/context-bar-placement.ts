// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ROOM_FLOAT_GAP,
  ROOM_TOOLS_RESERVE,
  stackedAbove,
} from "@/lib/room-layout";

export type Rect = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };

/** Above a selection: the handle to rotate it, and a gap to the bar. */
export const CONTEXT_BAR_ABOVE = 64;

/** Below a selection: its handles, and a gap to the bar. */
export const CONTEXT_BAR_BELOW = 16;

type AreaInput = {
  /** The canvas, in the same space as the bar is placed in. */
  canvas: Rect;
  /** What the floating sidebars cover of the canvas at each side; docked ones are not in it. */
  insetLeft?: number;
  insetRight?: number;
  /** What the rulers cover of the canvas at the top and at the left. */
  rulerSize?: number;
  /** Height of the AI prompt that stands over the bottom of the canvas, 0 if it is not there. */
  promptHeight?: number;
};

/**
 * Where a bar can stand: the canvas, without the bar of tools at the bottom and
 * the AI prompt over it. The sidebars are not in it: the canvas ends where they start.
 */
export function contextBarArea({
  canvas,
  insetLeft = 0,
  insetRight = 0,
  promptHeight = 0,
  rulerSize = 0,
}: AreaInput): Rect {
  const left = Math.max(ROOM_FLOAT_GAP + rulerSize, insetLeft);
  const right = Math.max(ROOM_FLOAT_GAP, insetRight);
  const top = ROOM_FLOAT_GAP + rulerSize;
  const bottom = ROOM_TOOLS_RESERVE + stackedAbove(promptHeight);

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
