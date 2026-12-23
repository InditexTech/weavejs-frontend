// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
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
import { MOVE_TOOL, SELECT_TOOL } from "./tools";
import { MeasureNode } from "@/components/use-cases/standalone/nodes/measure/measure";
import { MEASURE_NODE_TYPE } from "@/components/use-cases/standalone/nodes/measure/constants";
import { MeasureToolAction } from "@/components/use-cases/standalone/actions/measure-tool/measure-tool";
import { MEASURE_TOOL_ACTION_NAME } from "@/components/use-cases/standalone/actions/measure-tool/constants";

/** Measure: a ruler between two points. */
export const MEASURE_ROOM: FeatureRoomDefinition = {
  id: "measure",
  useCase: "Check the distance between two things",
  brief:
    "A measure is a ruler you leave on the canvas. Click one point and then another, and it shows the distance between them. Tell it how long one line really is and every line reads in that unit. Then drag the centre handle to slide the line, an end to move it, and an end with Shift held to carry the whole ruler.",
  fonts: true,
  baseDistance: true,
  steps: [
    {
      id: "tool",
      title: "Pick the measure tool",
      hint: "Press K, or use the ruler of the dock.",
      event: "onActiveActionChange",
      matches: (payload) => payload === MEASURE_TOOL_ACTION_NAME,
    },
    {
      id: "measure",
      title: "Measure a distance",
      hint: "Click a point, then click another, between the two shapes.",
      event: "onNodeAdded",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        (payload as { type?: string }).type === MEASURE_NODE_TYPE,
    },
    {
      id: "base",
      title: "Set the base distance",
      hint: "Type how long the line really is in the panel at the top-left, then press Set. Every line follows that scale.",
      event: "onMeasureReferenceChange",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        !!(payload as { unitPerPixel?: number }).unitPerPixel,
    },
    {
      id: "handles",
      title: "Drag its handles",
      hint: "Click the line to select it. Drag an end to move it, the centre handle to slide the ruler, and an end with Shift held to carry it whole. The reading follows your scale.",
      event: "onMeasureHandleMoved",
    },
  ],
  seed: [
    rectSeed("point-a", 260, 260, 140, 100, "blue"),
    ellipseSeed("point-b", 620, 280, 120, 120, "yellow"),
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    {
      action: MEASURE_TOOL_ACTION_NAME,
      label: "Measure",
      key: "K",
      icon: "Ruler",
    },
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
      new MeasureNode(),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new MeasureToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
