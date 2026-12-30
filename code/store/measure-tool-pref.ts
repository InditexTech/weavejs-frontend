// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { WeaveMeasureToolDirection } from "@inditextech/weave-sdk";
import { create } from "zustand";

type MeasureToolPrefState = {
  /** Direction the measure tool creates measures with. */
  direction: WeaveMeasureToolDirection;
  setDirection: (direction: WeaveMeasureToolDirection) => void;
};

export const useMeasureToolPref = create<MeasureToolPrefState>()((set) => ({
  direction: "aligned",
  setDirection: (direction) => set({ direction }),
}));
