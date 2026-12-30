// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { useFrameWalk } from "@/store/frame-walk";
import { flyToFrame } from "./fly";

export const useGoToFrame = () => {
  const instance = useWeave((state) => state.instance);
  const arrive = useFrameWalk((state) => state.arrive);

  return React.useCallback(
    (frameId: string) => {
      if (!instance) return;
      const from = flyToFrame(instance, frameId);
      if (from) arrive(frameId, from);
    },
    [instance, arrive],
  );
};
