// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  clampSidebarWidth,
  ROOM_LEFT_WIDTH,
  ROOM_RIGHT_WIDTH,
} from "@/lib/room-layout";

type RoomSidebarsState = {
  leftWidth: number;
  rightWidth: number;
  setLeftWidth: (width: number) => void;
  setRightWidth: (width: number) => void;
  pagesView: "list" | "previews";
  setPagesView: (view: "list" | "previews") => void;
};

/** How wide the user left the sidebars of the room, and how the pages show, kept between visits. */
export const useRoomSidebars = create<RoomSidebarsState>()(
  persist(
    (set) => ({
      leftWidth: ROOM_LEFT_WIDTH,
      rightWidth: ROOM_RIGHT_WIDTH,
      setLeftWidth: (width) => set({ leftWidth: clampSidebarWidth(width) }),
      setRightWidth: (width) => set({ rightWidth: clampSidebarWidth(width) }),
      pagesView: "list",
      setPagesView: (pagesView) => set({ pagesView }),
    }),
    {
      // v2: the panel at the left is wider than it was (400px), so the widths kept before are let go
      name: "weave.room-sidebars.v3",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
