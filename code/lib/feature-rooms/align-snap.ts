// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ALIGN_NODES_ALIGN_TO,
  WeaveAlignNodesToolAction,
  WeaveEllipseNode,
  WeaveMoveToolAction,
  WeaveNodesSnappingPlugin,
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
import type { FeatureContext, FeatureRoomDefinition } from "./types";
import { MOVE_TOOL, SELECT_TOOL, commandTool } from "./tools";

const alignTo =
  (to: (typeof ALIGN_NODES_ALIGN_TO)[keyof typeof ALIGN_NODES_ALIGN_TO]) =>
  ({ instance }: FeatureContext) => {
    instance.triggerAction("alignNodesTool", {
      alignTo: to,
      triggerSelectionTool: true,
    });
  };

/** Align and snap: line nodes up, with guides, and let them click into place near their neighbors. */
export const ALIGN_SNAP_ROOM: FeatureRoomDefinition = {
  id: "align-snap",
  useCase: "Tidy up a row of cards",
  brief:
    "Dragging a node near another one shows guides and clicks it into line. For many at once, pick them and align their edges or their centers.",
  steps: [
    {
      id: "snap",
      title: "Drag a card near another",
      hint: "Drag one card until a guide shows and it clicks into line.",
      event: "onDrag",
      matches: (payload) => payload === null,
    },
    {
      id: "pick",
      title: "Pick the cards",
      hint: "Press S and drag a box around all of them.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 2,
    },
    {
      id: "align",
      title: "Align them",
      hint: "Use one of the align buttons of the dock.",
      command: ["left", "center", "right", "top", "middle", "bottom"],
    },
  ],
  seed: [
    rectSeed("card-a", 260, 220, 140, 100, "red"),
    rectSeed("card-b", 440, 290, 140, 100, "green"),
    ellipseSeed("card-c", 620, 200, 120, 120, "blue"),
    rectSeed("card-d", 300, 420, 140, 100, "yellow"),
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    commandTool("left", "Align left", "AlignStartVertical", {
      requires: "selection-many",
    }),
    commandTool("center", "Align centers", "AlignCenterVertical", {
      requires: "selection-many",
    }),
    commandTool("right", "Align right", "AlignEndVertical", {
      requires: "selection-many",
    }),
    commandTool("top", "Align top", "AlignStartHorizontal", {
      requires: "selection-many",
    }),
    commandTool("middle", "Align middles", "AlignCenterHorizontal", {
      requires: "selection-many",
    }),
    commandTool("bottom", "Align bottom", "AlignEndHorizontal", {
      requires: "selection-many",
    }),
  ],
  commands: {
    left: alignTo(ALIGN_NODES_ALIGN_TO.LEFT_HORIZONTAL),
    center: alignTo(ALIGN_NODES_ALIGN_TO.CENTER_HORIZONTAL),
    right: alignTo(ALIGN_NODES_ALIGN_TO.RIGHT_HORIZONTAL),
    top: alignTo(ALIGN_NODES_ALIGN_TO.TOP_VERTICAL),
    middle: alignTo(ALIGN_NODES_ALIGN_TO.CENTER_VERTICAL),
    bottom: alignTo(ALIGN_NODES_ALIGN_TO.BOTTOM_VERTICAL),
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["alignNodesTool", "selectionTool"],
    plugins: ["nodesSnapping", "nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Align and snap",
    [
      "Plugin: register WeaveNodesSnappingPlugin. While a node is dragged it shows guides and snaps to the edges and centers of its neighbors.",
      'Tool: register WeaveAlignNodesToolAction. Trigger it with instance.triggerAction("alignNodesTool", { alignTo, triggerSelectionTool: true }) where alignTo is one of "left-horizontal", "center-horizontal", "right-horizontal", "top-vertical", "center-vertical" and "bottom-vertical" (the constants are ALIGN_NODES_ALIGN_TO in @inditextech/weave-sdk). It aligns the selected nodes.',
      "Selection: WeaveNodesSelectionPlugin, and listen to onNodesChange to enable the align buttons only when two or more nodes are selected.",
      "Six buttons, one for each value of alignTo.",
    ],
    "I can drag a node and watch it snap to its neighbors, and align several selected nodes by their edges or centers",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveAlignNodesToolAction(),
    ],
    plugins: [...basePlugins(), new WeaveNodesSnappingPlugin({})],
  }),
};
