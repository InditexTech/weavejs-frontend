// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { applyScale } from "../utils/measure";

const EVENTS = ["onStateChange", "onRoomLoaded", "onNodeRenderedAdded"];

/** Keeps the measures reading with the scale and the unit of the image. */
export const useMeasureScale = (unit: string) => {
  const instance = useWeave((state) => state.instance);

  React.useEffect(() => {
    if (!instance || !unit) return;

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyScale(instance, unit));
    };

    schedule();
    for (const event of EVENTS) instance.addEventListener(event, schedule);

    return () => {
      cancelAnimationFrame(frame);
      for (const event of EVENTS) instance.removeEventListener(event, schedule);
    };
  }, [instance, unit]);
};
