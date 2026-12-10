// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import type { Weave, WeaveNode } from "@inditextech/weave-sdk";
import {
  baseNodes,
  basePlugins,
  buildPrompt,
  ellipseSeed,
  nextOf,
  rectSeed,
} from "./common";
import type { FeatureContext, FeatureRoomDefinition } from "./types";

const FILLS = ["#f4a6a6", "#a8dcb0", "#a6c4f4", "#f4e2a0", "#ffffff"];
const STROKES = ["#000000", "#1a4fd6", "#d61a1a"];
const STROKE_WIDTHS = [1, 4, 8];
const RADIUS = [0, 16, 40];
const OPACITIES = [1, 0.5, 0.2];

/** Changes one prop of every selected node, from the value it has now. */
const change =
  (prop: string, next: (current: unknown) => unknown) =>
  ({ instance, selected }: FeatureContext) => {
    for (const { instance: konva } of selected) {
      const handler = instance.getNodeHandler<WeaveNode>(
        konva.getAttrs().nodeType,
      );
      // read again from the canvas: the selection holds what the node was before the last change
      const fresh = (instance as Weave)
        .getStage()
        .findOne(`#${konva.getAttrs().id}`);
      if (!handler || !fresh) continue;
      const node = handler.serialize(fresh as never);
      instance.updateNode({
        ...node,
        props: { ...node.props, [prop]: next(node.props[prop]) },
      });
    }
  };

/** Appearance: the fill, the border, the corners and the opacity of a node. */
export const APPEARANCE_ROOM: FeatureRoomDefinition = {
  id: "appearance",
  useCase: "Style the shapes of a mood board",
  brief:
    "Every node has props that say how it looks. Pick a shape and change its fill, its border, its corners and its opacity: each button changes one prop.",
  steps: [
    {
      id: "pick",
      title: "Pick a shape",
      hint: "Click the rectangle or the ellipse.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 1,
    },
    {
      id: "fill",
      title: "Change its fill",
      hint: "Use the paint bucket. Each press goes to the next color.",
      command: "fill",
    },
    {
      id: "border",
      title: "Change its border",
      hint: "Use the border color or the border width.",
      command: ["border", "width"],
    },
    {
      id: "corners",
      title: "Round its corners",
      hint: "Use the corners button on the rectangle.",
      command: "corners",
    },
  ],
  seed: [
    rectSeed("shape-rect", 300, 240, 200, 140, "yellow"),
    ellipseSeed("shape-ellipse", 540, 260, 160, 160, "blue"),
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
      action: "",
      id: "fill",
      command: "fill",
      requires: "selection",
      label: "Fill color",
      icon: "PaintBucket",
    },
    {
      action: "",
      id: "border",
      command: "border",
      requires: "selection",
      label: "Border color",
      icon: "SquareDashed",
    },
    {
      action: "",
      id: "width",
      command: "width",
      requires: "selection",
      label: "Border width",
      icon: "Minus",
    },
    {
      action: "",
      id: "corners",
      command: "corners",
      requires: "selection",
      label: "Corner radius",
      icon: "SquareRoundCorner",
    },
    {
      action: "",
      id: "opacity",
      command: "opacity",
      requires: "selection",
      label: "Opacity",
      icon: "Contrast",
    },
  ],
  commands: {
    fill: change("fill", (current) => nextOf(FILLS, current)),
    border: change("stroke", (current) => nextOf(STROKES, current)),
    width: change("strokeWidth", (current) => nextOf(STROKE_WIDTHS, current)),
    corners: change("cornerRadius", (current) => nextOf(RADIUS, current ?? 0)),
    opacity: change("opacity", (current) => nextOf(OPACITIES, current ?? 1)),
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Appearance",
    [
      "Nodes: register the nodes you want to style, for example WeaveRectangleNode and WeaveEllipseNode from @inditextech/weave-sdk.",
      "Selection: WeaveNodesSelectionPlugin, and listen to onNodesChange on the instance: it carries the selected nodes, each as { instance, node }.",
      'How a node looks is in its props: fill, stroke, strokeWidth, cornerRadius (rectangles) and opacity. To change one, find the Konva node with instance.getStage().findOne(`#${id}`), serialize it with instance.getNodeHandler(type).serialize(konvaNode), and save the change with instance.updateNode({ ...node, props: { ...node.props, fill: "#a6c4f4" } }).',
      "A panel with one control for each prop (a color input for fill and stroke, number inputs for strokeWidth and cornerRadius, a slider for opacity), which reads the selected node and calls updateNode as it changes. It is disabled when nothing is selected.",
    ],
    "I can pick a shape and change its fill, border, corners and opacity, and undo each change",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
