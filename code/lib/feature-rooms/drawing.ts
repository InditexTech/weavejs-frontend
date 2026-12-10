// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveBrushToolAction,
  WeaveEraserToolAction,
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
  WeaveStrokeNode,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Pen and brush: draw free lines. */
export const DRAWING_ROOM: FeatureRoomDefinition = {
  id: "drawing",
  useCase: "Sketch an idea by hand",
  brief:
    "The brush follows the pointer and keeps what you paint as a stroke node, smoothed as you go. A stroke is a node like any other: pick it, move it, or erase it.",
  steps: [
    {
      id: "paint",
      title: "Paint a stroke",
      hint: "Press B, then drag on the canvas.",
      event: "onNodeAdded",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        (payload as { type?: string }).type === "stroke",
    },
    {
      id: "erase",
      title: "Take a stroke away",
      hint: "Press X, then click a stroke.",
      event: "onNodeRemoved",
    },
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    { action: "brushTool", label: "Brush", key: "B", icon: "Brush" },
    { action: "eraserTool", label: "Eraser", key: "X", icon: "Eraser" },
  ],
  instance: {
    nodes: ["stroke"],
    tools: ["brushTool", "eraserTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Pen and brush",
    [
      "Nodes: register WeaveStrokeNode from @inditextech/weave-sdk. The stage and layer nodes must be there too. A brush stroke is saved as a stroke node.",
      'Tools: register WeaveBrushToolAction, named brushTool, and WeaveEraserToolAction, named eraserTool. Trigger them with instance.triggerAction("brushTool") and instance.triggerAction("eraserTool"); cancel one with instance.cancelAction(name).',
      "Selection: WeaveNodesSelectionPlugin, so a stroke can be picked and moved.",
      "A toolbar with a button for each tool, pressed while useWeave((state) => state.actions.actual) is its name. Optional keys: B and X.",
      "To react, listen to onAddedBrush when a stroke was painted and onNodeRemoved when one was erased.",
    ],
    "I can paint strokes with the brush, move them, and erase them",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveStrokeNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveBrushToolAction(),
      new WeaveEraserToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
