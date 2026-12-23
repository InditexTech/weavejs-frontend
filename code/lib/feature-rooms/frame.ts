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
import { MOVE_TOOL, SELECT_TOOL } from "./tools";

type MovedToContainer = {
  node?: { getAttrs: () => { nodeType?: string } };
  container?: { getAttrs: () => { nodeType?: string } };
};

/** Whether a node of this type went into a frame, or out of one onto the canvas. */
const movedTo = (payload: unknown, nodeType: string, intoFrame: boolean) => {
  const { node, container } = (payload ?? {}) as MovedToContainer;
  if (node?.getAttrs().nodeType !== nodeType) return false;
  return (container?.getAttrs().nodeType === "frame") === intoFrame;
};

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
      id: "drop-rectangle",
      title: "Drop the rectangle into the frame",
      hint: "Drag the red rectangle inside the frame.",
      event: "onNodeMovedToContainer",
      matches: (payload) => movedTo(payload, "rectangle", true),
    },
    {
      id: "drop-circle",
      title: "Drop the circle into the frame",
      hint: "Drag the green circle inside the frame too.",
      event: "onNodeMovedToContainer",
      matches: (payload) => movedTo(payload, "ellipse", true),
    },
    {
      id: "move",
      title: "Move the frame",
      hint: "Drag the frame by its border or title. The shapes inside travel with it.",
      event: "onDrag",
      matches: (payload) =>
        (payload as MovedToContainer["node"])?.getAttrs().nodeType === "frame",
    },
    {
      id: "leave",
      title: "Move the circle out of the frame",
      hint: "Drag the circle outside the frame: it stops belonging to it.",
      event: "onNodeMovedToContainer",
      matches: (payload) => movedTo(payload, "ellipse", false),
    },
  ],
  seed: [
    rectSeed("item-a", 220, 180, 120, 90, "red"),
    ellipseSeed("item-b", 220, 320, 100, 100, "green"),
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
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
      "To react, listen to onAddedFrame when a frame is drawn and onNodeMovedToContainer when a node goes into one, onDrag (the node being dragged, null when the drag ends) while one is moved. A node dragged out of a frame to the canvas fires onNodeMovedToContainer too, with the layer as its container.",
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
