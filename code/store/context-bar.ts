// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";

/** The rows of the context bar: what the tool asks, the actions, and the formatting under them. */
export type ContextBarRow = "hint" | "main" | "format";

type ContextBarState = {
  /** Where each row is in the page, for the surfaces to render into. */
  rows: Record<ContextBarRow, HTMLElement | null>;
  /** How many surfaces have something in each row now. */
  occupied: Record<ContextBarRow, number>;
  setRow: (row: ContextBarRow, element: HTMLElement | null) => void;
  /** A surface has something in the row; returns what to call when it has not. */
  occupy: (row: ContextBarRow) => () => void;
};

export const useContextBar = create<ContextBarState>()((set) => ({
  rows: { hint: null, main: null, format: null },
  occupied: { hint: 0, main: 0, format: 0 },
  setRow: (row, element) =>
    set((state) => ({ rows: { ...state.rows, [row]: element } })),
  occupy: (row) => {
    const change = (by: number) =>
      set((state) => ({
        occupied: { ...state.occupied, [row]: state.occupied[row] + by },
      }));
    change(1);
    return () => change(-1);
  },
}));
