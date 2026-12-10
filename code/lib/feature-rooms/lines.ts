// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveLayerNode,
  WeaveStrokeSingleNode,
  WeaveStrokeToolAction,
  WeaveMoveToolAction,
  WeaveNodesSelectionPlugin,
  WeaveSelectionToolAction,
  WeaveStageNode,
  WeaveStagePanningPlugin,
  WeaveStageResizePlugin,
  WeaveStageZoomPlugin,
} from "@inditextech/weave-sdk";
import type { FeatureRoomDefinition } from "./types";
import { setProps } from "./common";
import { MOVE_TOOL, SELECT_TOOL, controlTool } from "./tools";

const STROKES = ["#000000", "#1a4fd6", "#d61a1a", "#1f8a4c", "#7a7a7a"];

/** The size of a tip follows the width of the line, so a thick line never has a tiny head. */
const tipSize = (style: string, strokeWidth: number) => {
  const n =
    (strokeWidth >= 8 ? 20 : strokeWidth >= 4 ? 10 : 5) *
    (style === "circle" ? 0.5 : 1);
  return n;
};

const tipProps = (end: "Start" | "End", style: string, strokeWidth: number) => {
  const n = tipSize(style, strokeWidth);
  return {
    [`tip${end}Style`]: style,
    [`tip${end}Base`]: style === "arrow" ? n : undefined,
    [`tip${end}Height`]: style === "arrow" ? (Math.sqrt(3) / 2) * n : undefined,
    [`tip${end}Radius`]: style === "circle" ? n : undefined,
    [`tip${end}Width`]: style === "square" ? n : undefined,
  };
};

const setTip = (end: "Start" | "End") =>
  setProps((value, node) =>
    tipProps(end, String(value), Number(node.props.strokeWidth ?? 2)),
  );

const setWidth = setProps((value, node) => {
  const width = Number(value);
  const start = String(node.props.tipStartStyle ?? "none");
  const end = String(node.props.tipEndStyle ?? "none");
  return {
    strokeWidth: width,
    ...(start !== "none" ? tipProps("Start", start, width) : {}),
    ...(end !== "none" ? tipProps("End", end, width) : {}),
  };
});

/** Simple line: a straight line between two points, with a look and tips of its own. */
export const LINES_ROOM: FeatureRoomDefinition = {
  id: "lines",
  useCase: "Draw a route on a floor plan",
  brief:
    "A line joins two points. Draw one, then change its color, its width and the tip of each end from the bar at the top. Give it an arrow tip and it is an arrow.",
  steps: [
    {
      id: "line",
      title: "Draw a line",
      hint: "The path. Press L, then drag on the canvas.",
      event: "onAddedStroke",
      tool: "line",
    },
    {
      id: "color",
      title: "Change its color",
      hint: "Select the line and pick a color in the bar at the top.",
      command: ["color"],
    },
    {
      id: "width",
      title: "Change its width",
      hint: "Pick thin, medium or thick in the bar at the top.",
      command: ["width"],
    },
    {
      id: "tips",
      title: "Change the start tip",
      hint: "Pick an arrow, a circle or a square for the start of the line.",
      command: ["tipStart"],
    },
    {
      id: "arrow",
      title: "Make an arrow",
      hint: "Set the end tip to an arrow: a line with a tip is an arrow.",
      command: ["tipEnd"],
    },
  ],
  inspector: true,
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    {
      action: "strokeTool",
      id: "line",
      label: "Line",
      key: "L",
      icon: "Minus",
      props: {
        stroke: "#000000ff",
        strokeWidth: 2,
        tipStartStyle: "none",
        tipEndStyle: "none",
      },
    },
    controlTool("color", "Color", "PaintBucket", {
      kind: "color",
      prop: "stroke",
      swatches: STROKES,
    }),
    controlTool("width", "Width", "Minus", {
      kind: "choice",
      prop: "strokeWidth",
      preview: "line",
      fallback: 2,
      options: [
        { label: "Thin", value: 1 },
        { label: "Medium", value: 4 },
        { label: "Thick", value: 8 },
      ],
    }),
    controlTool("tipStart", "Start", "Minus", {
      kind: "tip",
      prop: "tipStartStyle",
      end: "Start",
    }),
    controlTool("tipEnd", "End", "MoveUpRight", {
      kind: "tip",
      prop: "tipEndStyle",
      end: "End",
    }),
  ],
  commands: {
    color: setProps((value) => ({ stroke: value })),
    width: setWidth,
    tipStart: setTip("Start"),
    tipEnd: setTip("End"),
  },
  instance: {
    nodes: ["strokeSingle"],
    tools: ["strokeTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: `Add the Simple line feature of Weave.js to my project.

Weave.js (https://github.com/InditexTech/weavejs) is a framework to build collaborative canvases. A feature is made of nodes (what is drawn), actions (the tools that create them) and plugins (what the canvas does around them). My project already renders a canvas with <WeaveProvider> from @inditextech/weave-react; if it does not, set one up first with a standalone store (@inditextech/weave-store-standalone) and the base renderer (@inditextech/weave-renderer-konva-base).

What to add:
1. Nodes: register WeaveStrokeSingleNode from @inditextech/weave-sdk. The stage and layer nodes must be there too. A line and an arrow are the same node: an arrow is a line with a tip at its end.
2. Tool: register WeaveStrokeToolAction, named strokeTool. Holding Shift while drawing snaps the angle; Escape cancels.
3. Selection: register WeaveNodesSelectionPlugin, and listen to onNodesChange on the instance: it carries the selected nodes, each as { instance, node }.
4. A toolbar with one button, Line. It calls instance.triggerAction("strokeTool") and then instance.updatePropsAction("strokeTool", props), with { stroke: "#000000ff", strokeWidth: 2, tipStartStyle: "none", tipEndStyle: "none" }. Pressing the active button again calls instance.cancelAction("strokeTool"). Its active state comes from useWeave((state) => state.actions.actual). Optional key: L.
5. A bar at the top-center of the canvas, disabled when nothing is selected, to change the look of the selected lines: stroke (color), strokeWidth (1, 4 or 8), and a tip for each end. A tip is tipStartStyle or tipEndStyle: "none", "arrow", "circle" or "square", sized with tip{Start|End}Base and tip{Start|End}Height ((Math.sqrt(3) / 2) * base) for an arrow, tip{Start|End}Radius for a circle and tip{Start|End}Width for a square. To change a prop, find the Konva node with instance.getStage().findOne("#" + id), serialize it with instance.getNodeHandler(type).serialize(konvaNode), and save with instance.updateNode({ ...node, props: { ...node.props, stroke: "#1a4fd6" } }). Scale the tip with the width of the line. Setting a tip to "arrow" turns the line into an arrow.
6. If the app should react to a new line, listen to the event onAddedStroke on the instance.

It is done when I can draw a line, select it and change its color, width and tips (an arrow tip makes an arrow), and undo each change.

Keep to the style of the project, add only the packages above, and finish with the list of the files you changed.`,
  create: () => ({
    nodes: [
      new WeaveStageNode(),
      new WeaveLayerNode(),
      new WeaveStrokeSingleNode(),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveStrokeToolAction(),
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
