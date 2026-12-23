// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ROOM_TOOLS_RESERVE,
  sidebarInsets,
  stackedAbove,
} from "@/lib/room-layout";

export { ROOM_TOOLS_RESERVE };

type PenBarPlacement = {
  layoutMode?: "docked" | "floating";
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  leftWidth?: number;
  rightWidth?: number;
  /** Height of what stands above the bar of tools in the middle, such as the AI prompt. */
  promptHeight?: number;
};

/**
 * Space the pen bar keeps clear so that it stays centred in the free canvas:
 * on each side of the sidebars, and above what is stacked under it.
 */
export function penBarInsets({
  promptHeight = 0,
  ...sidebars
}: PenBarPlacement): {
  insetLeft: number;
  insetRight: number;
  insetBottom: number;
} {
  const { left, right } = sidebarInsets(sidebars);
  return {
    insetLeft: left,
    insetRight: right,
    insetBottom: stackedAbove(promptHeight),
  };
}
