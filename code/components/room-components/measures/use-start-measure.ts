// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveMeasureToolDirection } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { useMeasureToolPref } from "@/store/measure-tool-pref";

/** Starts the measure tool with the chosen direction and the scale of the room. */
export const useStartMeasure = () => {
  const instance = useWeave((state) => state.instance);
  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );
  const units = useCollaborationRoom((state) => state.measurement.units);
  const referenceUnits = useCollaborationRoom(
    (state) => state.measurement.referenceMeasureUnits,
  );
  const referencePixels = useCollaborationRoom(
    (state) => state.measurement.referenceMeasurePixels,
  );

  return React.useCallback(
    (
      direction: WeaveMeasureToolDirection = useMeasureToolPref.getState()
        .direction,
    ) => {
      if (!instance) return;

      instance.triggerAction("measureTool", { ...nodeCreateProps, direction });
      instance.updatePropsAction("measureTool", {
        color: "#FF3366",
        unit: units,
        unitPerPixel: referencePixels ? referencePixels / referenceUnits : 1,
      });
    },
    [instance, nodeCreateProps, units, referenceUnits, referencePixels],
  );
};
