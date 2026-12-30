// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import Konva from "konva";
import type { Weave, WeaveAlignPreview } from "@inditextech/weave-sdk";
import type { SpacingSpan } from "@/lib/spacing-measures";

type Point = { x: number; y: number };

const TARGET = "#ff3366";
const LANDING = "#0d99ff";

export type AlignOverlay = {
  /** What is aligned to, the landing places and what stays where it is. */
  targets: WeaveAlignPreview["targets"];
  moves: WeaveAlignPreview["moves"];
  /** The distances a distribute makes equal. */
  spans?: SpacingSpan[];
  skippedIds: string[];
  skippedLabel?: string;
  /** Writes the size each element would end with. */
  sizeLabels?: boolean;
  /** Set while an element is being picked: those that can be chosen. */
  pickIds: string[];
  onPick: (id: string) => void;
};

/** Corners of the box of a node, in board coordinates. */
function cornersOf(instance: Weave, id: string): Point[] | null {
  const stage = instance.getStage();
  const node = stage.findOne(`#${id}`);
  if (!node) return null;

  const { x, y, width, height } = node.getClientRect({
    relativeTo: stage,
    skipStroke: true,
    skipShadow: true,
  });

  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ];
}

/**
 * Draws what an align would do over the canvas, in a layer of its own, which is
 * not part of the document nor of its exports. Returns how to remove it.
 */
export function drawAlignOverlay(
  instance: Weave,
  {
    targets,
    moves,
    spans = [],
    skippedIds,
    skippedLabel = "Won't move",
    sizeLabels = false,
    pickIds,
    onPick,
  }: AlignOverlay,
): () => void {
  const stage = instance.getStage();
  const scale = stage.scaleX();
  const layer = new Konva.Layer({ id: "align-feedback-layer" });

  const outline = (corners: Point[], config: Konva.LineConfig) => {
    const line = new Konva.Line({
      points: corners.flatMap(({ x, y }) => [x, y]),
      closed: true,
      strokeWidth: 1.5 / scale,
      listening: false,
      ...config,
    });
    layer.add(line);
    return line;
  };

  const tag = (at: Point, text: string, color: string) => {
    const label = new Konva.Label({
      ...at,
      scale: { x: 1 / scale, y: 1 / scale },
      listening: false,
    });
    label.add(new Konva.Tag({ fill: color }));
    label.add(
      new Konva.Text({
        text,
        fill: "#ffffff",
        fontFamily: "Arial",
        fontSize: 11,
        padding: 4,
      }),
    );
    layer.add(label);
    return label;
  };

  const dash = [6 / scale, 4 / scale];

  for (const { type, corners } of targets) {
    if (type === "selection" && moves.length === 0) continue;
    outline(corners, {
      stroke: TARGET,
      dash: type === "node" ? undefined : dash,
    });
    if (type === "node") tag(corners[0], "Stays put", TARGET);
  }

  for (const { to } of moves) {
    outline(to, {
      stroke: LANDING,
      dash,
      fill: "rgba(13, 153, 255, 0.12)",
    });

    if (!sizeLabels) continue;
    const [origin, right, , bottom] = to;
    const width = Math.hypot(right.x - origin.x, right.y - origin.y);
    const height = Math.hypot(bottom.x - origin.x, bottom.y - origin.y);
    const below = {
      x: to.reduce((sum, { x }) => sum + x, 0) / to.length,
      y: Math.max(...to.map(({ y }) => y)) + 3 / scale,
    };
    const label = tag(
      below,
      `${Math.round(width)} × ${Math.round(height)}`,
      TARGET,
    );
    label.offsetX(label.width() / 2);
  }

  const line = (from: Point, to: Point, config?: Konva.LineConfig) => {
    layer.add(
      new Konva.Line({
        points: [from.x, from.y, to.x, to.y],
        stroke: TARGET,
        strokeWidth: 1.25 / scale,
        listening: false,
        ...config,
      }),
    );
  };

  for (const { from, to, leaders, distance } of spans) {
    for (const [start, end] of leaders) {
      line(start, end, {
        strokeWidth: 0.75 / scale,
        dash: [2 / scale, 2 / scale],
      });
    }
    line(from, to);
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const label = tag(middle, String(Math.round(distance)), TARGET);
    label.offset({ x: label.width() / 2, y: label.height() / 2 });
  }

  for (const id of skippedIds) {
    const corners = cornersOf(instance, id);
    if (corners) tag(corners[0], skippedLabel, "#595959");
  }

  for (const id of pickIds) {
    const corners = cornersOf(instance, id);
    if (!corners) continue;

    const area = outline(corners, {
      stroke: TARGET,
      fill: "rgba(255, 51, 102, 0.08)",
      listening: true,
    });
    // the click is for the picker: the selection must stay as it is
    area.on("pointerdown pointerup mousedown mouseup tap", (event) => {
      event.cancelBubble = true;
    });
    area.on("click tap", (event) => {
      event.cancelBubble = true;
      onPick(id);
    });
    area.on("pointerenter", () => {
      area.fill("rgba(255, 51, 102, 0.24)");
      stage.container().style.cursor = "pointer";
    });
    area.on("pointerleave", () => {
      area.fill("rgba(255, 51, 102, 0.08)");
      stage.container().style.cursor = "default";
    });
  }

  stage.add(layer);

  return () => {
    stage.container().style.cursor = "default";
    layer.destroy();
  };
}
