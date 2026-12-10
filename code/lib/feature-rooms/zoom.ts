// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import type { WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import {
  baseNodes,
  basePlugins,
  buildPrompt,
  ellipseSeed,
  rectSeed,
} from "./common";
import type { FeatureContext, FeatureRoomDefinition } from "./types";

const zoomOf = ({ instance }: FeatureContext) =>
  instance.getPlugin<WeaveStageZoomPlugin>("stageZoom");

/** Zoom and fit: come closer, step back, and fit the canvas or a selection to the screen. */
export const ZOOM_ROOM: FeatureRoomDefinition = {
  id: "zoom",
  useCase: "Inspect the details of a drawing",
  brief:
    "Zoom changes how much of the canvas is in view. Step in to see the small things, step out to see the whole, and fit to the screen or to what is picked.",
  steps: [
    {
      id: "in",
      title: "Zoom in",
      hint: "Use the plus of the dock. Scroll with Ctrl or ⌘ held does the same.",
      command: "in",
    },
    {
      id: "out",
      title: "Zoom out",
      hint: "Use the minus of the dock.",
      command: "out",
    },
    {
      id: "fit",
      title: "Fit it all to the screen",
      hint: "Use the fit button, to see everything at once.",
      command: "fit",
    },
    {
      id: "selection",
      title: "Fit to what is picked",
      hint: "Pick a shape and use the second fit button.",
      command: "fit-selection",
    },
  ],
  seed: [
    rectSeed("plan-a", 200, 160, 200, 140, "green"),
    ellipseSeed("plan-b", 460, 180, 180, 120, "yellow"),
    rectSeed("plan-c", 300, 380, 120, 80, "blue"),
    rectSeed("plan-d", 640, 400, 240, 160, "red"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    { action: "", id: "in", command: "in", label: "Zoom in", icon: "ZoomIn" },
    {
      action: "",
      id: "out",
      command: "out",
      label: "Zoom out",
      icon: "ZoomOut",
    },
    {
      action: "",
      id: "fit",
      command: "fit",
      label: "Fit to the screen",
      icon: "Maximize",
    },
    {
      action: "",
      id: "fit-selection",
      command: "fit-selection",
      requires: "selection",
      label: "Fit to the selection",
      icon: "Crosshair",
    },
  ],
  commands: {
    in: (context) => zoomOf(context)?.zoomIn(),
    out: (context) => zoomOf(context)?.zoomOut(),
    fit: (context) => zoomOf(context)?.fitToScreen({ overrideZoom: true }),
    "fit-selection": (context) =>
      zoomOf(context)?.fitToSelection({ overrideZoom: true }),
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: ["stageZoom", "stagePanning", "nodesSelection"],
  },
  prompt: buildPrompt(
    "Zoom and fit",
    [
      "Plugin: register WeaveStageZoomPlugin with a config such as { zoomSteps: [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4] }. It also zooms with Ctrl or Cmd and the wheel, and with a pinch.",
      'Buttons that use the plugin: const zoom = instance.getPlugin<WeaveStageZoomPlugin>("stageZoom"); then zoom.zoomIn(), zoom.zoomOut(), zoom.setZoom(1) for 100%, zoom.fitToScreen({ overrideZoom: true }) and zoom.fitToSelection({ overrideZoom: true }).',
      "To show the percentage, listen to the event onZoomChange on the instance; its payload has scale, canZoomIn and canZoomOut. Use them to disable the buttons at the limits.",
    ],
    "I can zoom in and out, jump to 100%, and fit the whole canvas or the picked nodes to the screen",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
