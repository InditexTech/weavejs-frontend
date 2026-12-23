// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";

/** Images the server is working on for this user; they are blocked meanwhile. */
export const useProcessingImages = create<{
  ids: string[];
  start: (id: string) => boolean;
  finish: (id: string) => void;
}>((set, get) => ({
  ids: [],
  start: (id) => {
    if (get().ids.includes(id)) return false;
    set({ ids: [...get().ids, id] });
    return true;
  },
  finish: (id) => set({ ids: get().ids.filter((actual) => actual !== id) }),
}));
