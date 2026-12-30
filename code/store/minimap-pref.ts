// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type MinimapPrefState = {
  shown: boolean;
  /** Where the map is on screen right now. */
  place: "sidebar" | "corner" | null;
  setShown: (shown: boolean) => void;
  setPlace: (place: MinimapPrefState["place"]) => void;
};

export const useMinimapPref = create<MinimapPrefState>()(
  persist(
    (set) => ({
      shown: true,
      place: null,
      setShown: (shown) => set({ shown }),
      setPlace: (place) => set({ place }),
    }),
    {
      name: "weave.minimap-prefs.v1",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ shown }) => ({ shown }),
    },
  ),
);
