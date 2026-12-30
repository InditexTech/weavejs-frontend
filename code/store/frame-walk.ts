// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import type { Camera } from "@/lib/camera";

type FrameWalkState = {
  /** Frame last gone to, `null` while not walking the frames. */
  frameId: string | null;
  /** The view from before the first frame was gone to. */
  home: Camera | null;
  arrive: (frameId: string, from: Camera) => void;
  end: () => void;
};

export const useFrameWalk = create<FrameWalkState>()((set) => ({
  frameId: null,
  home: null,
  arrive: (frameId, from) =>
    set((state) => ({ frameId, home: state.home ?? from })),
  end: () => set({ frameId: null, home: null }),
}));
