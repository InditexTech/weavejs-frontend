// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { useRoomSidebars } from "@/store/room-sidebars";
import { sidebarInsets } from "@/lib/room-layout";

/**
 * Where the sidebars stand. Docked, the strip and its panel at the left and the
 * properties at the right are always there. Floating, the left side is gone for
 * good and the properties are there while they are shown. With the interface
 * hidden, or an image being cropped, none of them is.
 * `insets` is how much of each edge they take from what stands in the middle.
 */
export function useSidebarsLayout() {
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const uiHidden = useCollaborationRoom((state) => state.uiHidden);
  const showRightSidebar = useCollaborationRoom(
    (state) => state.showRightSidebar,
  );
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );
  const leftWidth = useRoomSidebars((state) => state.leftWidth);
  const rightWidth = useRoomSidebars((state) => state.rightWidth);

  const docked = layoutMode === "docked";
  const shown = !uiHidden && !imageCroppingEnabled;
  const leftOpen = docked && shown;
  const rightOpen = shown && (docked || showRightSidebar);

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
