// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { useRoomSidebars } from "@/store/room-sidebars";
import { sidebarInsets } from "@/lib/room-layout";

/**
 * Where the sidebars stand. Docked, the strip and its panel at the left and the
 * properties at the right are always there. Floating, the left side is gone for
 * good and the properties stay, over the canvas. With the interface
 * hidden, none of them is. An image being cropped hides them only floating:
 * docked they stay, so the canvas does not move when the crop starts.
 * `insets` is how much of each edge they take from what stands in the middle.
 */
export function useSidebarsLayout() {
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const uiHidden = useCollaborationRoom((state) => state.uiHidden);
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );
  const leftWidth = useRoomSidebars((state) => state.leftWidth);
  const rightWidth = useRoomSidebars((state) => state.rightWidth);

  const docked = layoutMode === "docked";
  const shown = !uiHidden && (!imageCroppingEnabled || docked);
  const leftOpen = docked && shown;
  const rightOpen = shown;

  return {
    layoutMode,
    docked,
    uiHidden,
    leftOpen,
    rightOpen,
    leftWidth,
    rightWidth,
    insets: sidebarInsets({
      layoutMode,
      leftSidebarOpen: leftOpen,
      rightSidebarOpen: rightOpen,
      leftWidth,
      rightWidth,
    }),
  };
}
