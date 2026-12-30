// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
type RoomSidebarsState = {
  pagesView: "list" | "previews";
  setPagesView: (view: "list" | "previews") => void;
};

/** How the pages of the room show, kept between visits. */
export const useRoomSidebars = create<RoomSidebarsState>()(
  persist(
    (set) => ({
      pagesView: "list",
      setPagesView: (pagesView) => set({ pagesView }),
    }),
    {
      name: "weave.room-sidebars.v3",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
