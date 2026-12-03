// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type React from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Hint = {
  id: number;
  title: string;
  description?: React.ReactNode;
};

type ToolHintState = {
  /** What the tool in use asks of the user, until it is done; one at a time. */
  hint: Hint | null;
  show: (title: string, description?: React.ReactNode) => number;
  /** Only the hint with this id goes, so a tool cannot dismiss the hint of the next one. */
  dismiss: (id: number) => void;
};

let lastId = 0;

export const useToolHint = create<ToolHintState>()((set) => ({
  hint: null,
  show: (title, description) => {
    lastId += 1;
    set({ hint: { id: lastId, title, description } });
    return lastId;
  },
  dismiss: (id) =>
    set((state) => (state.hint?.id === id ? { hint: null } : state)),
}));

/** For what is not a component, such as the handlers of the events of the tools. */
export const toolHint = {
  show: (title: string, description?: React.ReactNode) =>
    useToolHint.getState().show(title, description),
  dismiss: (id: number) => useToolHint.getState().dismiss(id),
};

type ToolHintPrefsState = {
  /** The user asked not to see the hints of the tools any more. */
  muted: boolean;
  setMuted: (muted: boolean) => void;
};

export const useToolHintPrefs = create<ToolHintPrefsState>()(
  persist(
    (set) => ({
      muted: false,
      setMuted: (muted) => set({ muted }),
    }),
    {
      name: "weave.tool-hint-prefs.v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
