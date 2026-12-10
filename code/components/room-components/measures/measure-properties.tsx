// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type Konva from "konva";
import { Ruler } from "lucide-react";
import {
  MeasureActions,
  MeasureButton,
  MeasureReading,
} from "./measure-reading";
import { useReferenceMeasure, useRoomMeasures } from "./use-reference-measure";

/** What a measure of the room is, reading first: its length in the unit, and its role in the scale. */
export const MeasureProperties = ({
  nodeInstance,
}: Readonly<{ nodeInstance: Konva.Node }>) => {
  const { units, pixelsPerUnit, referenceUnits, distanceOf, isReference } =
    useRoomMeasures();
  const { set, clear } = useReferenceMeasure();

  const measure = nodeInstance as Konva.Group;
  const distance = distanceOf(measure);
  const reference = isReference(measure);
  const scaled = !reference && pixelsPerUnit !== null;
  const scaleText =
    pixelsPerUnit !== null
      ? ` · scale ${pixelsPerUnit.toFixed(2)} px / ${units}`
      : "";

  return (
    <MeasureReading
      role={reference ? "reference" : scaled ? "scaled" : "unscaled"}
      value={
        reference
          ? String(referenceUnits)
          : scaled
            ? (distance / (pixelsPerUnit as number)).toFixed(2)
            : distance.toFixed(2)
      }
      unit={reference || scaled ? units : "px"}
      detail={
        reference
          ? `= ${distance.toFixed(2)} px${scaleText}`
          : scaled
            ? `${distance.toFixed(2)} px${scaleText}`
            : "Set one line as the reference and every line reads in units."
      }
    >
      <MeasureActions>
        {reference ? (
          <MeasureButton ghost onClick={clear}>
            Stop using as reference
          </MeasureButton>
        ) : (
          <MeasureButton
            primary={!scaled}
            icon={<Ruler size={14} strokeWidth={1.5} />}
            onClick={() => set(measure)}
          >
            {scaled ? "Use as reference instead" : "Set as reference measure"}
          </MeasureButton>
        )}
      </MeasureActions>
    </MeasureReading>
  );
};
