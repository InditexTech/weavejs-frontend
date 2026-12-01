// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ROOM_FLOAT_GAP,
  ROOM_FOOTER_HEIGHT,
  ROOM_LEFT_WIDTH,
  ROOM_RIGHT_WIDTH,
} from "@/lib/room-layout";

export { ROOM_FOOTER_HEIGHT };

/** Space the pen bar keeps clear on each side so it stays centred in the free canvas. */
export function penBarInsets(
  viewType: string | undefined,
  rightSidebarOpen: boolean,
): { insetLeft: number; insetRight: number } {
  if (!viewType || viewType === "fixed") {
    return { insetLeft: ROOM_LEFT_WIDTH, insetRight: ROOM_RIGHT_WIDTH };
  }
  return {
    insetLeft: 0,
    // The floating right sidebar sits a little off the edge.
    insetRight: rightSidebarOpen ? ROOM_RIGHT_WIDTH + ROOM_FLOAT_GAP : 0,
  };
}
