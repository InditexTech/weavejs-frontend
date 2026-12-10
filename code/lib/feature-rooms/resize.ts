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

/** Resize: the canvas follows the size of its window. */
export const RESIZE_ROOM: FeatureRoomDefinition = {
  id: "stage-resize",
  useCase: "A canvas that fits any window",
  brief:
    "The canvas is as big as the place it is in. When the window changes, or a sidebar opens, it follows, and what you drew stays where it was.",
  steps: [
    {
      id: "resize",
      title: "Change the size of the window",
      hint: "Drag the edge of your browser window, or zoom the page with Ctrl or ⌘ and the minus.",
      event: "onStageResize",
    },
  ],
  seed: [
    rectSeed("block-a", 300, 240, 220, 140, "blue"),
    ellipseSeed("block-b", 560, 260, 140, 140, "yellow"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
  ],
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: ["stageResize", "stageZoom", "stagePanning", "nodesSelection"],
  },
  prompt: buildPrompt(
    "Resize",
    [
      "Plugin: register WeaveStageResizePlugin. It watches the element the canvas is mounted in, and resizes the stage when that element changes size.",
      "Give the container of the canvas (the one getContainer returns) a size that comes from the layout, such as flex: 1 or 100% of its parent, and position: relative, so it changes when the window or a sidebar does.",
      "To react to a resize, listen to the event onStageResize on the instance.",
    ],
    "I can make the window smaller or bigger and the canvas always fills its place",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
