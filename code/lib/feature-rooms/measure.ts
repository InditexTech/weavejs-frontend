// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveMeasureNode,
  WeaveMeasureToolAction,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import {
  baseNodes,
  basePlugins,
  buildPrompt,
  ellipseSeed,
  rectSeed,
} from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Measure: a ruler between two points. */
export const MEASURE_ROOM: FeatureRoomDefinition = {
  id: "measure",
  useCase: "Check the distance between two things",
  brief:
    "A measure is a ruler you leave on the canvas. Click one point and then another, and it shows the distance between them, in the units of the canvas.",
  fonts: true,
  steps: [
    {
      id: "tool",
      title: "Pick the measure tool",
      hint: "Press K, or use the ruler of the dock.",
      event: "onActiveActionChange",
      matches: (payload) => payload === "measureTool",
    },
    {
      id: "measure",
      title: "Measure a distance",
      hint: "Click a point, then click another, between the two shapes.",
      event: "onNodeAdded",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        (payload as { type?: string }).type === "measure",
    },
  ],
  seed: [
    rectSeed("point-a", 260, 260, 140, 100, "blue"),
    ellipseSeed("point-b", 620, 280, 120, 120, "yellow"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    { action: "measureTool", label: "Measure", key: "K", icon: "Ruler" },
  ],
  instance: {
    nodes: ["measure"],
    tools: ["measureTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Measure",
    [
      "Nodes: register WeaveMeasureNode from @inditextech/weave-sdk, which draws the ruler and its label. The stage and layer nodes must be there too.",
      'Tool: register WeaveMeasureToolAction, named measureTool. Trigger it with instance.triggerAction("measureTool"); the first click sets one end and the second sets the other.',
      'A button that triggers the tool and shows as pressed while useWeave((state) => state.actions.actual) is "measureTool". Optional key: K.',
      "Selection: WeaveNodesSelectionPlugin, so a measure can be picked, moved and removed like any node.",
    ],
    "I can pick the measure tool, click two points, and get a ruler with the distance",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveRectangleNode(),
      new WeaveEllipseNode(),
      new WeaveMeasureNode(),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveMeasureToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
