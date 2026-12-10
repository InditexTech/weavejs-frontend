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
  setProps,
} from "./common";
import type { FeatureRoomDefinition } from "./types";
import { MOVE_TOOL, SELECT_TOOL, controlTool } from "./tools";

const FILLS = [
  "#f4a6a6",
  "#a8dcb0",
  "#a6c4f4",
  "#f4e2a0",
  "#d9b8f0",
  "#ffffff",
];
const set = (prop: string) => setProps((value) => ({ [prop]: value }));
const STROKES = ["#000000", "#1a4fd6", "#d61a1a", "#1f8a4c", "#7a7a7a"];

/** Appearance: the fill, the border, the corners and the opacity of a node. */
export const APPEARANCE_ROOM: FeatureRoomDefinition = {
  id: "appearance",
  useCase: "Style the shapes of a mood board",
  brief:
    "Every node has props that say how it looks. Pick a shape and change its fill, its border, its corners and its opacity: each control changes one prop.",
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
      hint: "Pick a fill color in the bar at the top.",
      command: "fill",
    },
    {
      id: "border",
      title: "Change its border",
      hint: "Pick a border color or a border width.",
      command: ["border", "width"],
    },
    {
      id: "corners",
      title: "Round its corners",
      hint: "Pick a corner radius for the rectangle.",
      command: "corners",
    },
  ],
  inspector: true,
  seed: [
    rectSeed("shape-rect", 300, 240, 200, 140, "yellow"),
    ellipseSeed("shape-ellipse", 540, 260, 160, 160, "blue"),
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    controlTool("fill", "Fill color", "PaintBucket", {
      kind: "color",
      prop: "fill",
      swatches: FILLS,
    }),
    controlTool("border", "Border color", "SquareDashed", {
      kind: "color",
      prop: "stroke",
      swatches: STROKES,
    }),
    controlTool("width", "Border width", "Minus", {
      kind: "choice",
      prop: "strokeWidth",
      preview: "line",
      fallback: 1,
      options: [
        { label: "None", value: 0 },
        { label: "Thin", value: 1 },
        { label: "Medium", value: 4 },
        { label: "Thick", value: 8 },
      ],
    }),
    controlTool("corners", "Corner radius", "SquareRoundCorner", {
      kind: "choice",
      prop: "cornerRadius",
      preview: "corner",
      fallback: 0,
      options: [
        { label: "Square", value: 0 },
        { label: "Soft", value: 16 },
        { label: "Round", value: 40 },
      ],
    }),
    controlTool("opacity", "Opacity", "Contrast", {
      kind: "slider",
      prop: "opacity",
      min: 0,
      max: 1,
      step: 0.05,
      fallback: 1,
      unit: "percent",
    }),
  ],
  commands: {
    fill: set("fill"),
    border: set("stroke"),
    width: set("strokeWidth"),
    corners: set("cornerRadius"),
    opacity: set("opacity"),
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
