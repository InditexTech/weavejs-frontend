// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_GRID_TYPES,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveRectangleToolAction,
  WeaveSelectionToolAction,
  WeaveStageGridPlugin,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt, rectSeed } from "./common";
import type { FeatureContext, FeatureRoomDefinition } from "./types";

const gridOf = ({ instance }: FeatureContext) =>
  instance.getPlugin<WeaveStageGridPlugin>("stageGrid");

/** Grid: lines or dots behind the canvas, to measure against. */
export const GRID_ROOM: FeatureRoomDefinition = {
  id: "stage-grid",
  useCase: "Lay out a page against a grid",
  brief:
    "A grid is drawn behind the nodes and scales with the zoom. It is a help for the eye: turn it on, choose lines or dots, and line your shapes up with it.",
  steps: [
    {
      id: "on",
      title: "Turn the grid on",
      hint: "Use the grid button of the dock.",
      command: "toggle",
    },
    {
      id: "type",
      title: "Switch to dots",
      hint: "Use the dots button; press it again for lines.",
      command: "type",
    },
    {
      id: "draw",
      title: "Draw a shape against it",
      hint: "Press R and drag, lining the corners up with the grid.",
      event: "onAddedRectangle",
    },
  ],
  seed: [rectSeed("block", 300, 240, 160, 120, "blue")],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    { action: "rectangleTool", label: "Rectangle", key: "R", icon: "Square" },
    {
      action: "",
      id: "toggle",
      command: "toggle",
      label: "Show or hide the grid",
      icon: "Grid3x3",
    },
    {
      action: "",
      id: "type",
      command: "type",
      label: "Lines or dots",
      icon: "CircleDot",
    },
  ],
  commands: {
    toggle: (context) => {
      const grid = gridOf(context);
      if (!grid) return;
      if (grid.isEnabled()) grid.disable();
      else grid.enable();
    },
    type: (context) => {
      const grid = gridOf(context);
      if (!grid) return;
      grid.enable();
      grid.setType(
        grid.getType() === WEAVE_GRID_TYPES.LINES
          ? WEAVE_GRID_TYPES.DOTS
          : WEAVE_GRID_TYPES.LINES,
      );
    },
  },
  instance: {
    nodes: ["rectangle"],
    tools: ["rectangleTool", "selectionTool"],
    plugins: ["stageGrid", "stageZoom", "stagePanning", "nodesSelection"],
  },
  prompt: buildPrompt(
    "Grid",
    [
      'Plugin: register WeaveStageGridPlugin, with a config such as { type: "lines", gridColor: "#b3b3b3", gridSize: 20 } (type can be "lines" or "dots"). The grid is drawn in its own layer, behind the nodes.',
      'A button that turns it on and off: const grid = instance.getPlugin<WeaveStageGridPlugin>("stageGrid"); then grid.isEnabled() ? grid.disable() : grid.enable().',
      'A button that switches between lines and dots: grid.setType("dots") and grid.setType("lines"); grid.getType() says which one is on.',
    ],
    "I can turn the grid on and off and switch it between lines and dots, and it follows the zoom",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveRectangleToolAction(),
    ],
    plugins: [
      ...basePlugins(),
      new WeaveStageGridPlugin({
        config: {
          gridColor: "#b3b3b3",
          gridMajorColor: "#b3b3b3",
          gridOriginColor: "#ff746c",
        },
      }),
    ],
  }),
};
