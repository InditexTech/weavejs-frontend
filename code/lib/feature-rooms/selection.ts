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

/** Selection: pick one node or many, and transform them. */
export const SELECTION_ROOM: FeatureRoomDefinition = {
  id: "selection",
  useCase: "Rearrange the pieces of a layout",
  brief:
    "Picking a node shows its handles: drag them to resize, or the round one on top to rotate. Drag a box around nodes, or hold Shift and click, to pick many.",
  steps: [
    {
      id: "one",
      title: "Pick one shape",
      hint: "Click any shape.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length === 1,
    },
    {
      id: "many",
      title: "Pick several at once",
      hint: "Drag a box around two shapes, or hold Shift and click.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 2,
    },
    {
      id: "transform",
      title: "Resize or rotate",
      hint: "Drag a handle of the box around what is picked.",
      event: "onTransform",
      matches: (payload) => payload === null,
    },
  ],
  seed: [
    rectSeed("piece-a", 280, 220, 160, 110, "red"),
    ellipseSeed("piece-b", 500, 240, 130, 130, "green"),
    rectSeed("piece-c", 320, 400, 200, 90, "blue"),
    ellipseSeed("piece-d", 580, 420, 150, 90, "yellow"),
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
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Selection",
    [
      "Nodes: whichever nodes the canvas has. Selection works on any of them.",
      'Tool and plugin: register WeaveSelectionToolAction and WeaveNodesSelectionPlugin. Trigger the tool with instance.triggerAction("selectionTool"); it is the tool the canvas returns to after any other one.',
      "Configure the plugin with behaviors: { singleSelection: { enabled: true }, multipleSelection: { enabled: true } } so a click picks one node, a box or Shift+click picks many, and the picked ones get handles to resize and rotate.",
      "To react to what is picked, listen to onNodesChange on the instance (an array of { instance, node }). A resize or a rotation ends with onTransform with a null payload.",
    ],
    "I can click a node, drag a box around several, and resize or rotate them with the handles",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
