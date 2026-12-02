// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { useRoomSidebars } from "@/store/room-sidebars";
import { sidebarInsets } from "@/lib/room-layout";

/**
 * Where the sidebars stand: docked, they are always there; floating, they are
 * there when they are shown. `insets` is how much of each edge they take from
 * what stands in the middle of the room.
 */
export function useSidebarsLayout() {
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const showLeftSidebar = useCollaborationRoom(
    (state) => state.showLeftSidebar,
  );
  const showRightSidebar = useCollaborationRoom(
    (state) => state.showRightSidebar,
  );
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );
  const leftWidth = useRoomSidebars((state) => state.leftWidth);
  const rightWidth = useRoomSidebars((state) => state.rightWidth);

  const docked = layoutMode === "docked";
  const leftOpen = (docked || showLeftSidebar) && !imageCroppingEnabled;
  const rightOpen = (docked || showRightSidebar) && !imageCroppingEnabled;

  return {
    layoutMode,
    docked,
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
