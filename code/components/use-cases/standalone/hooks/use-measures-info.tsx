// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type Konva from "konva";
import { getMeasurePixels, getMeasures, getScale } from "../utils/measure";

export const useMeasuresInfo = () => {
  const instance = useWeave((state) => state.instance);

  const [measures, setMeasures] = React.useState<Konva.Group[]>([]);
  const [scale, setScale] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    const handleUpdateNodes = () => {
      const stage = instance.getStage();
      if (!stage) {
        return;
      }

      const measures = getMeasures(stage);
      setMeasures(measures);
      setScale(
        getScale(
          measures.map((measure) => ({
            pixels: getMeasurePixels(instance, measure),
            real: measure.getAttr("realMeasure") as number | undefined,
          })),
        ),
      );
    };

    handleUpdateNodes();
    const frame = requestAnimationFrame(handleUpdateNodes);

    instance.addEventListener("onStateChange", handleUpdateNodes);
    instance.addEventListener("onRoomLoaded", handleUpdateNodes);

    return () => {
      cancelAnimationFrame(frame);
      instance.removeEventListener("onStateChange", handleUpdateNodes);
      instance.removeEventListener("onRoomLoaded", handleUpdateNodes);
    };
  }, [instance]);

  const distanceOf = React.useCallback(
    (measure: Konva.Node) =>
      instance ? getMeasurePixels(instance, measure) : 0,
    [instance],
  );

  return { scale, measures, distanceOf };
};
