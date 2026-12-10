// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveFrameNode,
  WeaveFrameToolAction,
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

/** Frame: a named area that holds other nodes. */
export const FRAME_ROOM: FeatureRoomDefinition = {
  id: "frame",
  useCase: "Group the screens of an app",
  brief:
    "A frame is an area with a title. Nodes dropped inside it belong to it and travel with it. It is the way to lay a design out in pages or screens.",
  fonts: true,
  steps: [
    {
      id: "draw",
      title: "Draw a frame",
      hint: "Press F, then click where the frame goes.",
      event: "onAddedFrame",
    },
    {
      id: "drop",
      title: "Drop a shape into it",
      hint: "Drag one of the shapes into the frame.",
      event: "onNodeMovedToContainer",
    },
  ],
  seed: [
    rectSeed("item-a", 220, 180, 120, 90, "red"),
    ellipseSeed("item-b", 220, 320, 100, 100, "green"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    {
      action: "frameTool",
      label: "Frame",
      key: "F",
      icon: "Frame",
      params: { title: "Screen", frameWidth: 380, frameHeight: 260 },
    },
  ],
  instance: {
    nodes: ["frame", "rectangle", "ellipse"],
    tools: ["frameTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Frame",
    [
      'Nodes: register WeaveFrameNode from @inditextech/weave-sdk, with a config such as { fontFamily: "\'Inter\', sans-serif", fontSize: 14, borderWidth: 1, borderColor: "#757575", fontColor: "#757575", titleMargin: 5 }. Any other node can then be dropped into a frame.',
      'Tool: register WeaveFrameToolAction, named frameTool. Trigger it with instance.triggerAction("frameTool", { title: "Screen", frameWidth: 380, frameHeight: 260 }) and click on the canvas where the frame goes.',
      "Selection: WeaveNodesSelectionPlugin. Dragging a node into a frame makes the frame its container; the node then moves with the frame.",
      "To react, listen to onAddedFrame when a frame is drawn and onNodeMovedToContainer when a node goes into one.",
    ],
    "I can draw a frame, drop shapes into it, and move the frame with them inside",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveRectangleNode(),
      new WeaveEllipseNode(),
      new WeaveFrameNode({
        config: {
          fontFamily: "'Inter', sans-serif",
          fontStyle: "normal",
          fontSize: 14,
          borderWidth: 1,
          borderColor: "#757575",
          fontColor: "#757575",
          titleMargin: 5,
        },
      }),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveFrameToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
