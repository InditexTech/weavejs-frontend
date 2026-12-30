// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type Konva from "konva";
import {
  WeaveMeasureNode,
  WEAVE_MEASURE_NODE_TYPE,
  type Weave,
} from "@inditextech/weave-sdk";
import type { WeaveElementInstance } from "@inditextech/weave-types";

/** The type of the measures saved before this page used the library's measure. */
export const LEGACY_MEASURE_NODE_TYPE = "custom-measure";

/** Draws the measures saved with the old type as the library's ones. */
export class LegacyMeasureNode extends WeaveMeasureNode {
  protected nodeType: string = LEGACY_MEASURE_NODE_TYPE;
}

export const isMeasureType = (type: unknown) =>
  type === WEAVE_MEASURE_NODE_TYPE || type === LEGACY_MEASURE_NODE_TYPE;

export const getMeasures = (stage: Konva.Stage) =>
  stage.find<Konva.Group>(
    (node: Konva.Node) =>
      isMeasureType(node.getAttr("nodeType")) &&
      node.getAttr("fromPoint") !== undefined,
  );

/** The pixels the measure reads, along an axis when it is linear. */
export const getMeasurePixels = (instance: Weave, measure: Konva.Node) =>
  instance
    .getNodeHandler<WeaveMeasureNode>(WEAVE_MEASURE_NODE_TYPE)
    ?.getNormalizedDistance(measure as Konva.Group) ?? 0;

/** Pixels per unit given by the measures with a real length. */
export const getScale = (lines: { pixels: number; real?: number }[]) => {
  let pixels = 0;
  let real = 0;
  for (const line of lines) {
    if (line.real === undefined) continue;
    pixels += line.pixels;
    real += line.real;
  }
  return real > 0 && pixels > 0 ? pixels / real : undefined;
};

/**
 * What a measure needs to read right. A reference has its own scale, so it
 * reads the length it was given even when other references disagree.
 */
export const getReading = (
  { pixels, real }: { pixels: number; real?: number },
  scale: number | undefined,
  unit: string,
) => {
  if (real !== undefined) return { unit, unitPerPixel: pixels / real };
  if (scale) return { unit, unitPerPixel: scale };
  return { unit: "px", unitPerPixel: 1 };
};

const save = (instance: Weave, measure: Konva.Group) => {
  const handler = instance.getNodeHandler<WeaveMeasureNode>(
    measure.getAttr("nodeType") as string,
  );
  if (handler) {
    instance.updateNode(handler.serialize(measure as WeaveElementInstance));
  }
};

/** Brings every measure up to date with the references and the unit. */
export const applyScale = (instance: Weave, unit: string) => {
  const stage = instance.getStage();
  if (!stage) return;

  const lines = getMeasures(stage)
    .map((measure) => ({
      measure,
      pixels: getMeasurePixels(instance, measure),
      real: measure.getAttr("realMeasure") as number | undefined,
    }))
    .filter((line) => line.pixels > 0);
  const scale = getScale(lines);

  for (const line of lines) {
    const next = getReading(line, scale, unit);
    const current = line.measure.getAttr("unitPerPixel") as number | undefined;
    if (
      line.measure.getAttr("unit") === next.unit &&
      current !== undefined &&
      Math.abs(current - next.unitPerPixel) < 1e-6
    ) {
      continue;
    }
    line.measure.setAttrs(next);
    save(instance, line.measure);
  }
};

/** Makes a measure a reference of that length, or stops using it as one. */
export const setRealMeasure = (
  instance: Weave,
  nodeId: string,
  realMeasure: number | undefined,
) => {
  const measure = instance.getStage().findOne<Konva.Group>(`#${nodeId}`);
  if (!measure) return;
  measure.setAttr("realMeasure", realMeasure);
  save(instance, measure);
};
