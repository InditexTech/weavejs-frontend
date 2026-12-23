// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TextToolKind = "richTextTool" | "textTool";

type TextToolPrefState = {
  /** Which text node the toolbar text button creates. */
  tool: TextToolKind;
  setTool: (tool: TextToolKind) => void;
};

export const useTextToolPref = create<TextToolPrefState>()(
  persist(
    (set) => ({
      tool: "richTextTool",
      setTool: (tool) => set({ tool }),
    }),
    {
      name: "weave.text-tool-pref.v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
