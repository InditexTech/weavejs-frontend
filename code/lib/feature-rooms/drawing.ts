// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createStrokeNode } from "@/lib/pens-eraser/stroke-node";
import {
  WeaveBrushToolAction,
  WeaveEraserToolAction,
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";
import { MOVE_TOOL, SELECT_TOOL } from "./tools";
import { PENS_AND_ERASER_SUPPORTED } from "@/lib/pens-eraser/sdk";
import { STROKE_ERASER_TOOL } from "@/lib/pens-eraser/tool";
import { strokeEraserActions } from "@/lib/pens-eraser/actions";

/** The eraser of the brush cuts strokes; an SDK without it falls back to the node eraser. */
const ERASER_ACTION = PENS_AND_ERASER_SUPPORTED
  ? STROKE_ERASER_TOOL
  : "eraserTool";

/** Brush: draw free lines. */
export const DRAWING_ROOM: FeatureRoomDefinition = {
  id: "drawing",
  useCase: "Sketch an idea by hand",
  brief:
    "The brush follows the pointer and keeps what you paint as a stroke node, smoothed as you go. A stroke is a node like any other: pick it, move it, or cut it with the eraser of the brush. Choose a pen, its size and its colour from the bar.",
  steps: [
    ...(PENS_AND_ERASER_SUPPORTED
      ? [
          {
            id: "pen",
            title: "Choose a pen",
            hint: "Press B, then pick a pen from the bar.",
            pen: true,
          },
        ]
      : []),
    {
      id: "paint",
      title: "Paint a stroke",
      hint: PENS_AND_ERASER_SUPPORTED
        ? "Drag on the canvas with the pen you chose."
        : "Press B, then drag on the canvas.",
      event: "onNodeAdded",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        (payload as { type?: string }).type === "stroke",
    },
    {
      id: "erase",
      title: "Take a stroke away",
      hint: "Press X, then drag across a stroke to cut it.",
      // the stroke eraser mostly cuts a stroke (the node is updated); the node eraser removes it
      event: PENS_AND_ERASER_SUPPORTED ? "onNodeUpdated" : "onNodeRemoved",
      matches: PENS_AND_ERASER_SUPPORTED
        ? (payload) => {
            const node = payload as {
              type?: string;
              props?: { erasures?: unknown[] };
            } | null;
            return (
              node?.type === "stroke" &&
              Array.isArray(node.props?.erasures) &&
              node.props.erasures.length > 0
            );
          }
        : undefined,
    },
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    { action: "brushTool", label: "Brush", key: "B", icon: "Brush" },
    {
      action: ERASER_ACTION,
      label: PENS_AND_ERASER_SUPPORTED ? "Stroke eraser" : "Eraser",
      key: "X",
      icon: "Eraser",
    },
  ],
  instance: {
    nodes: ["stroke"],
    tools: ["brushTool", ERASER_ACTION, "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Brush",
    [
      "Nodes: register WeaveStrokeNode from @inditextech/weave-sdk. The stage and layer nodes must be there too. A brush stroke is saved as a stroke node.",
      'Tools: register WeaveBrushToolAction, named brushTool, and WeaveStrokeEraserToolAction (when the SDK has it, else WeaveEraserToolAction), named strokeEraserTool, which cuts strokes into pieces. Trigger them with instance.triggerAction("brushTool") and instance.triggerAction("strokeEraserTool"); pick a pen with brushTool.setInstrument(id) from BRUSH_INSTRUMENTS; cancel one with instance.cancelAction(name).',
      "Selection: WeaveNodesSelectionPlugin, so a stroke can be picked and moved.",
      "A toolbar with a button for each tool, pressed while useWeave((state) => state.actions.actual) is its name. Optional keys: B and X.",
      "To react, listen to onAddedBrush when a stroke was painted and onNodeUpdated (a stroke cut by the eraser) or onNodeRemoved (a stroke erased whole).",
    ],
    "I can paint strokes with the brush, move them, and erase them",
  ),
  create: () => ({
    nodes: [...baseNodes(), createStrokeNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveBrushToolAction(),
      ...(PENS_AND_ERASER_SUPPORTED
        ? strokeEraserActions(true)
        : [new WeaveEraserToolAction()]),
    ],
    plugins: basePlugins(),
  }),
  penBar: PENS_AND_ERASER_SUPPORTED,
};
