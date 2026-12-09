// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveArrowNode,
  WeaveArrowToolAction,
  WeaveLayerNode,
  WeaveLineNode,
  WeaveLineToolAction,
  WeaveMoveToolAction,
  WeaveNodesSelectionPlugin,
  WeaveSelectionToolAction,
  WeaveStageNode,
  WeaveStagePanningPlugin,
  WeaveStageResizePlugin,
  WeaveStageZoomPlugin,
} from "@inditextech/weave-sdk";
import type { FeatureRoomDefinition } from "./types";

/** Lines and arrows: straight lines between two points, with or without a head. */
export const LINES_ROOM: FeatureRoomDefinition = {
  id: "lines",
  useCase: "Draw a route on a floor plan",
  brief:
    "Lines and arrows join two points. Mark a path with a line, point to where it ends with an arrow, then pick both up and move them together.",
  steps: [
    {
      id: "line",
      title: "Draw a line",
      hint: "The path. Press L, then drag on the canvas.",
      event: "onAddedLine",
    },
    {
      id: "arrow",
      title: "Draw an arrow",
      hint: "Where the path ends. Press A, then drag.",
      event: "onAddedArrow",
    },
    {
      id: "move",
      title: "Pick both up together",
      hint: "Press S, drag a box around both, then move them.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 2,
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
    { action: "lineTool", label: "Line", key: "L", icon: "Minus" },
    { action: "arrowTool", label: "Arrow", key: "A", icon: "MoveUpRight" },
  ],
  instance: {
    nodes: ["line", "arrow"],
    tools: ["lineTool", "arrowTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: `Add the Lines and arrows feature of Weave.js to my project.

Weave.js (https://github.com/InditexTech/weavejs) is a framework to build collaborative canvases. A feature is made of nodes (what is drawn), actions (the tools that create them) and plugins (what the canvas does around them). My project already renders a canvas with <WeaveProvider> from @inditextech/weave-react; if it does not, set one up first with a standalone store (@inditextech/weave-store-standalone) and the base renderer (@inditextech/weave-renderer-konva-base).

What to add:
1. Nodes: register WeaveLineNode and WeaveArrowNode from @inditextech/weave-sdk. The stage and layer nodes must be there too.
2. Tools: register WeaveLineToolAction and WeaveArrowToolAction. They are named lineTool and arrowTool. Holding Shift while drawing snaps the angle; Escape cancels.
3. Selection: register WeaveNodesSelectionPlugin, so a line or an arrow can be picked up, moved and have its end points dragged, one or many at a time.
4. A toolbar with one button per tool. A button calls instance.triggerAction("<tool name>"); pressing it again calls instance.cancelAction("<tool name>"). Its active state comes from useWeave((state) => state.actions.actual). Optional keys: L and A.
5. If the app should react to a new line, listen to the events onAddedLine and onAddedArrow on the instance.

It is done when I can draw a line and an arrow, select both and move them together, and undo.

Keep to the style of the project, add only the packages above, and finish with the list of the files you changed.`,
  create: () => ({
    nodes: [
      new WeaveStageNode(),
      new WeaveLayerNode(),
      new WeaveLineNode(),
      new WeaveArrowNode(),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveLineToolAction(),
      new WeaveArrowToolAction(),
    ],
    plugins: [
      new WeaveStagePanningPlugin(),
      new WeaveStageResizePlugin(),
      new WeaveStageZoomPlugin({
        config: {
          zoomSteps: [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4],
        },
      }),
      new WeaveNodesSelectionPlugin({
        config: {
          selection: {
            ignoreStroke: true,
            padding: 0,
            borderStrokeWidth: 2,
            borderStroke: "#1a1aff",
          },
          hover: {
            ignoreStroke: true,
            padding: 0,
            borderStrokeWidth: 2,
            borderStroke: "#1a1aff",
          },
          selectionArea: {
            fill: "#1a1aff11",
            strokeWidth: 2,
            stroke: "#1a1aff",
            dash: [12, 4],
          },
          behaviors: {
            singleSelection: { enabled: true },
            multipleSelection: { enabled: true },
          },
        },
      }),
    ],
  }),
};
