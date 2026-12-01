// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ROOM_FOOTER_HEIGHT,
  sidebarInsets,
  stackedAbove,
} from "@/lib/room-layout";

export { ROOM_FOOTER_HEIGHT };

type PenBarPlacement = {
  viewType: string | undefined;
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  /** Height of what stands above the footer in the middle, such as the AI prompt. */
  promptHeight?: number;
};

/**
 * Space the pen bar keeps clear so that it stays centred in the free canvas:
 * on each side of the sidebars that cover it, and above what is stacked under it.
 */
export function penBarInsets({
  viewType,
  leftSidebarOpen,
  rightSidebarOpen,
  promptHeight = 0,
}: PenBarPlacement): {
  insetLeft: number;
  insetRight: number;
  insetBottom: number;
} {
  const { left, right } = sidebarInsets({
    viewType,
    leftSidebarOpen,
    rightSidebarOpen,
  });
  return {
    insetLeft: left,
    insetRight: right,
    insetBottom: stackedAbove(promptHeight),
  };
}
