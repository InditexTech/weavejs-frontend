// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveEllipseToolAction,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveRectangleToolAction,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Undo and redo: step back through what was done, and forward again. */
export const UNDO_REDO_ROOM: FeatureRoomDefinition = {
  id: "undo-redo",
  useCase: "Sketch freely and take it back",
  brief:
    "Every change goes into a history. Draw a couple of shapes, go back a step, and go forward again.",
  steps: [
    {
      id: "draw",
      title: "Draw a shape",
      hint: "Press R for a rectangle or E for an ellipse, then drag.",
      event: "onNodeAdded",
    },
    {
      id: "undo",
      title: "Undo it",
      hint: "Use the undo button. The shape goes away.",
      command: "undo",
    },
    {
      id: "redo",
      title: "Redo it",
      hint: "Use the redo button. The shape comes back.",
      command: "redo",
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
    {
      action: "",
      id: "undo",
      command: "undo",
      label: "Undo",
      icon: "Undo2",
    },
    {
      action: "",
      id: "redo",
      command: "redo",
      label: "Redo",
      icon: "Redo2",
    },
  ],
  commands: {
    undo: ({ instance }) => instance.getStore().undoStateStep(),
    redo: ({ instance }) => instance.getStore().redoStateStep(),
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["rectangleTool", "ellipseTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Undo and redo",
    [
      "Store: the history comes from the store, so use a store that keeps one. WeaveStoreStandalone does, with undoManagerOptions: { captureTimeout: 500 }, which joins changes made close together into one step.",
      "Two buttons: instance.getStore().undoStateStep() and instance.getStore().redoStateStep().",
      "To enable and disable them, listen to the events onUndoChange and onRedoChange on the instance, or read useWeave((state) => state.undoRedo.canUndo) and canRedo.",
      "Keys: Mod+Z for undo and Mod+Shift+Z (or Mod+Y) for redo.",
    ],
    "I can draw, undo, and redo",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveRectangleToolAction(),
      new WeaveEllipseToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
