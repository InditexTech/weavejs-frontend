// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import merge from "lodash/merge";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveMeasureNode } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { useReferenceMeasureDialog } from "./reference-measure-dialog";

export const MEASURE_NODE_TYPE = "measure";

const SAME_DISTANCE = 0.01;

/**
 * The measures of the page, and the scale the room has: the one that was set as
 * the reference gives the pixels that stand for the reference length.
 */
export const useRoomMeasures = () => {
  const instance = useWeave((state) => state.instance);
  const units = useCollaborationRoom((state) => state.measurement.units);
  const referenceUnits = useCollaborationRoom(
    (state) => state.measurement.referenceMeasureUnits,
  );
  const referencePixels = useCollaborationRoom(
    (state) => state.measurement.referenceMeasurePixels,
  );

  const [measures, setMeasures] = React.useState<Konva.Group[]>([]);

  React.useEffect(() => {
    if (!instance) return;

    const update = () => {
      const stage = instance.getStage();
      if (!stage) return;
      // The SDK measure node is named "node", so match on its own attrs
      setMeasures(
        stage.find<Konva.Group>(
          (n: Konva.Node) =>
            n.getAttr("nodeType") === MEASURE_NODE_TYPE &&
            n.getAttr("fromPoint") !== undefined &&
            n.getAttr("toPoint") !== undefined,
        ),
      );
    };

    update();
    const frame = requestAnimationFrame(update);
    instance.addEventListener("onStateChange", update);
    instance.addEventListener("onRoomLoaded", update);

    return () => {
      cancelAnimationFrame(frame);
      instance.removeEventListener("onStateChange", update);
      instance.removeEventListener("onRoomLoaded", update);
    };
  }, [instance]);

  const handler = instance?.getNodeHandler<WeaveMeasureNode>(MEASURE_NODE_TYPE);

  const distanceOf = React.useCallback(
    (measure: Konva.Group) => handler?.getNormalizedDistance(measure) ?? 0,
    [handler],
  );

  const isReference = React.useCallback(
    (measure: Konva.Group) =>
      referencePixels !== null &&
      Math.abs(distanceOf(measure) - referencePixels) < SAME_DISTANCE,
    [distanceOf, referencePixels],
  );

  const pixelsPerUnit =
    referencePixels !== null && referenceUnits > 0
      ? referencePixels / referenceUnits
      : null;

  return {
    measures,
    units,
    referenceUnits,
    referencePixels,
    pixelsPerUnit,
    distanceOf,
    isReference,
  };
};

/** Sets a measure as the reference of the room, or leaves the room without one. */
export const useReferenceMeasure = () => {
  const instance = useWeave((state) => state.instance);
  const room = useCollaborationRoom((state) => state.room);
  const referenceUnits = useCollaborationRoom(
    (state) => state.measurement.referenceMeasureUnits,
  );
  const units = useCollaborationRoom((state) => state.measurement.units);
  const setReferenceMeasurePixels = useCollaborationRoom(
    (state) => state.setReferenceMeasurePixels,
  );
  const setMeasurement = useCollaborationRoom((state) => state.setMeasurement);

  const apply = React.useCallback(
    (distanceInPixels: number | null, lengthInUnits = referenceUnits) => {
      if (!instance) return;

      const saved = JSON.parse(
        sessionStorage.getItem(`weave_measurement_config_${room}`) || "{}",
      );
      const config = merge(saved, {
        referenceMeasurePixels: distanceInPixels,
        referenceMeasureUnits: lengthInUnits,
      });
      if (distanceInPixels === null) config.referenceMeasurePixels = null;
      sessionStorage.setItem(
        `weave_measurement_config_${room}`,
        JSON.stringify(config),
      );

      setReferenceMeasurePixels(distanceInPixels);

      instance.emitEvent("onMeasureReferenceChange", {
        unit: config.units ?? "cms",
        unitPerPixel:
          distanceInPixels === null
            ? undefined
            : distanceInPixels / lengthInUnits,
      });
    },
    [instance, room, referenceUnits, setReferenceMeasurePixels],
  );

  /** Makes the line the reference, with the real length that was asked for. */
  const setWithLength = React.useCallback(
    (measure: Konva.Group, lengthInUnits: number) => {
      const handler =
        instance?.getNodeHandler<WeaveMeasureNode>(MEASURE_NODE_TYPE);
      if (!handler) return;
      setMeasurement(units, lengthInUnits);
      apply(handler.getNormalizedDistance(measure), lengthInUnits);
    },
    [instance, apply, setMeasurement, units],
  );

  /** Asks for the real length of the line, and makes it the reference. */
  const set = React.useCallback(
    (measure: Konva.Group) => useReferenceMeasureDialog.getState().ask(measure),
    [],
  );

  const clear = React.useCallback(() => apply(null), [apply]);

  return { set, setWithLength, clear };
};

/** Changes the unit the measures of the room read in, keeping the scale they already have. */
export const useMeasureUnits = () => {
  const instance = useWeave((state) => state.instance);
  const room = useCollaborationRoom((state) => state.room);
  const units = useCollaborationRoom((state) => state.measurement.units);
  const referenceUnits = useCollaborationRoom(
    (state) => state.measurement.referenceMeasureUnits,
  );
  const referencePixels = useCollaborationRoom(
    (state) => state.measurement.referenceMeasurePixels,
  );
  const setMeasurement = useCollaborationRoom((state) => state.setMeasurement);

  const setUnits = React.useCallback(
    (next: string) => {
      const trimmed = next.trim();
      if (!instance || trimmed.length === 0 || trimmed === units) return;

      const key = `weave_measurement_config_${room}`;
      const config = merge(JSON.parse(sessionStorage.getItem(key) || "{}"), {
        units: trimmed,
        referenceMeasureUnits: referenceUnits,
      });
      sessionStorage.setItem(key, JSON.stringify(config));

      setMeasurement(trimmed, referenceUnits);

      instance.emitEvent("onMeasureReferenceChange", {
        unit: trimmed,
        unitPerPixel:
          referencePixels !== null && referenceUnits > 0
            ? referencePixels / referenceUnits
            : undefined,
      });
    },
    [instance, room, units, referenceUnits, referencePixels, setMeasurement],
  );

  return { units, setUnits };
};
