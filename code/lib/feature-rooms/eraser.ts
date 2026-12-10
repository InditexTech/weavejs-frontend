// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveEraserToolAction,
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

/** Eraser: take nodes off the canvas. */
export const ERASER_ROOM: FeatureRoomDefinition = {
  id: "eraser",
  useCase: "Clean up a draft",
  brief:
    "The eraser removes whatever it touches. Pick it, click the shapes you do not want, and undo if you went too far.",
  steps: [
    {
      id: "tool",
      title: "Pick the eraser",
      hint: "Press X, or use the eraser of the dock.",
      event: "onActiveActionChange",
      matches: (payload) => payload === "eraserTool",
    },
    {
      id: "erase",
      title: "Erase a shape",
      hint: "Click a shape, or drag across several.",
      event: "onNodeRemoved",
    },
  ],
  seed: [
    rectSeed("scrap-a", 280, 220, 160, 110, "red"),
    ellipseSeed("scrap-b", 500, 240, 130, 130, "green"),
    rectSeed("scrap-c", 320, 400, 200, 90, "blue"),
    ellipseSeed("scrap-d", 580, 420, 150, 90, "yellow"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    { action: "eraserTool", label: "Eraser", key: "X", icon: "Eraser" },
  ],
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["eraserTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Eraser",
    [
      'Tool: register WeaveEraserToolAction. Trigger it with instance.triggerAction("eraserTool"); it removes the nodes it touches, and cancel it with instance.cancelAction("eraserTool").',
      'A button that triggers the tool and shows as pressed while useWeave((state) => state.actions.actual) is "eraserTool". Optional key: X.',
      "To react to a removal, listen to the event onNodeRemoved on the instance. A removal is part of the history, so it can be undone.",
    ],
    "I can pick the eraser, remove a shape by touching it, and undo the removal",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveEraserToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
