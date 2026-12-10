// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt, rectSeed } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Layering: which node is in front of which, and how to change it. */
export const LAYERING_ROOM: FeatureRoomDefinition = {
  id: "layering",
  useCase: "Stack the cards of a board",
  brief:
    "Nodes are drawn in the order they were added: the last one is in front. Pick a card, then bring it to the front, send it to the back, or move it one step.",
  steps: [
    {
      id: "pick",
      title: "Pick the card at the back",
      hint: "Click the green card, the one the others are over.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length === 1,
    },
    {
      id: "front",
      title: "Bring it to the front",
      hint: "Use the first layering button of the dock.",
      command: "front",
    },
    {
      id: "back",
      title: "Send a card to the back",
      hint: "Pick another card and use the last layering button.",
      command: "back",
    },
    {
      id: "step",
      title: "Move a card one step",
      hint: "Use the arrows to move it up or down a step.",
      command: "up",
    },
  ],
  seed: [
    rectSeed("card-back", 260, 180, 220, 150, "green"),
    rectSeed("card-middle", 340, 240, 220, 150, "yellow"),
    rectSeed("card-front", 420, 300, 220, 150, "blue"),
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
      id: "front",
      command: "front",
      requires: "selection",
      label: "Bring to front",
      icon: "BringToFront",
    },
    {
      action: "",
      id: "up",
      command: "up",
      requires: "selection",
      label: "Move up one step",
      icon: "ArrowUp",
    },
    {
      action: "",
      id: "down",
      command: "down",
      requires: "selection",
      label: "Move down one step",
      icon: "ArrowDown",
    },
    {
      action: "",
      id: "back",
      command: "back",
      requires: "selection",
      label: "Send to back",
      icon: "SendToBack",
    },
  ],
  commands: {
    front: ({ instance, selected }) =>
      instance.bringToFront(selected.map((node) => node.instance)),
    back: ({ instance, selected }) =>
      instance.sendToBack(selected.map((node) => node.instance)),
    up: ({ instance, selected }) => instance.moveUp(selected[0].instance),
    down: ({ instance, selected }) => instance.moveDown(selected[0].instance),
  },
  instance: {
    nodes: ["rectangle"],
    tools: ["selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Layering",
    [
      "Nodes: nothing new. Layering works on any node that is already on the canvas.",
      "Selection: WeaveNodesSelectionPlugin must be registered, to know which nodes are picked. Listen to the event onNodesChange on the instance: it carries the selected nodes, each as { instance, node }.",
      "Four buttons that work on the selection: instance.bringToFront(instances) and instance.sendToBack(instances) take the Konva instances of all the selected nodes; instance.moveUp(instance) and instance.moveDown(instance) take one. The buttons are disabled when nothing is selected.",
    ],
    "I can stack three overlapping nodes, pick one, bring it to the front, send it to the back and move it a step up or down",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
