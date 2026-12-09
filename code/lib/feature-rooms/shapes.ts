// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveEllipseToolAction,
  WeaveLayerNode,
  WeaveMoveToolAction,
  WeaveNodesSelectionPlugin,
  WeaveRectangleNode,
  WeaveRectangleToolAction,
  WeaveRegularPolygonNode,
  WeaveRegularPolygonToolAction,
  WeaveSelectionToolAction,
  WeaveStageNode,
  WeaveStagePanningPlugin,
  WeaveStageResizePlugin,
  WeaveStageZoomPlugin,
  WeaveStarNode,
  WeaveStarToolAction,
} from "@inditextech/weave-sdk";
import type { FeatureRoomDefinition } from "./types";

/** Shapes: a rectangle, an ellipse, a star and a regular polygon, with a fill and a border. */
export const SHAPES_ROOM: FeatureRoomDefinition = {
  id: "shapes",
  useCase: "Sketch a shop sign with basic shapes",
  brief:
    "Rectangles, ellipses, stars and regular polygons are the nodes you start most drawings with. Build the sign, then pick two shapes up and move them together.",
  steps: [
    {
      id: "rectangle",
      title: "Draw a rectangle",
      hint: "The board of the sign. Press R, then drag on the canvas.",
      event: "onAddedRectangle",
    },
    {
      id: "ellipse",
      title: "Add an ellipse",
      hint: "A round badge. Press E, then drag.",
      event: "onAddedEllipse",
    },
    {
      id: "star",
      title: "Add a star",
      hint: "For the corner. Press J, then drag.",
      event: "onAddedStar",
    },
    {
      id: "regular-polygon",
      title: "Add a regular polygon",
      hint: "A hexagon for the frame. Press P, then drag.",
      event: "onAddedRegularPolygon",
    },
    {
      id: "move",
      title: "Pick two shapes up together",
      hint: "Press S, drag a box around two shapes, then move them.",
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
    { action: "rectangleTool", label: "Rectangle", key: "R", icon: "Square" },
    { action: "ellipseTool", label: "Ellipse", key: "E", icon: "Circle" },
    { action: "starTool", label: "Star", key: "J", icon: "Star" },
    {
      action: "regularPolygonTool",
      label: "Regular polygon",
      key: "P",
      icon: "Hexagon",
    },
  ],
  instance: {
    nodes: ["rectangle", "ellipse", "star", "regular-polygon"],
    tools: [
      "rectangleTool",
      "ellipseTool",
      "starTool",
      "regularPolygonTool",
      "selectionTool",
    ],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: `Add the Shapes feature of Weave.js to my project.

Weave.js (https://github.com/InditexTech/weavejs) is a framework to build collaborative canvases. A feature is made of nodes (what is drawn), actions (the tools that create them) and plugins (what the canvas does around them). My project already renders a canvas with <WeaveProvider> from @inditextech/weave-react; if it does not, set one up first with a standalone store (@inditextech/weave-store-standalone) and the base renderer (@inditextech/weave-renderer-konva-base).

What to add:
1. Nodes: register WeaveRectangleNode, WeaveEllipseNode, WeaveStarNode and WeaveRegularPolygonNode from @inditextech/weave-sdk. The stage and layer nodes must be there too.
2. Tools: register WeaveRectangleToolAction, WeaveEllipseToolAction, WeaveStarToolAction and WeaveRegularPolygonToolAction. They are named rectangleTool, ellipseTool, starTool and regularPolygonTool.
3. Selection: register WeaveNodesSelectionPlugin, so a shape can be picked up, moved, resized and rotated, one or many at a time.
4. A toolbar with one button per tool. A button calls instance.triggerAction("<tool name>"); pressing it again calls instance.cancelAction("<tool name>"). Its active state comes from useWeave((state) => state.actions.actual). Optional keys: R, E, J and P.
5. Drawing is a drag on the canvas. If the app should react to a new shape, listen to the events onAddedRectangle, onAddedEllipse, onAddedStar and onAddedRegularPolygon on the instance.

It is done when I can draw each of the four shapes, select several and move them together, and undo.

Keep to the style of the project, add only the packages above, and finish with the list of the files you changed.`,
  create: () => ({
    nodes: [
      new WeaveStageNode(),
      new WeaveLayerNode(),
      new WeaveRectangleNode({ config: { label: { engine: "native" } } }),
      new WeaveEllipseNode({ config: { label: { engine: "native" } } }),
      new WeaveStarNode(),
      new WeaveRegularPolygonNode(),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveRectangleToolAction(),
      new WeaveEllipseToolAction(),
      new WeaveStarToolAction(),
      new WeaveRegularPolygonToolAction(),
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
