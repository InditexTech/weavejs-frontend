// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import type { Weave, WeaveNode } from "@inditextech/weave-sdk";
import type Konva from "konva";
import { baseNodes, basePlugins, buildPrompt, rectSeed } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** The nodes of the main layer, as Konva instances. */
const nodesOf = (instance: Weave): Konva.Node[] =>
  (instance.getMainLayer()?.getChildren() ?? []).slice();

const handlerOf = (instance: Weave, node: Konva.Node) =>
  instance.getNodeHandler<WeaveNode>(node.getAttrs().nodeType);

/** Lock and hide: keep a node where it is, or take it out of sight. */
export const LOCK_HIDE_ROOM: FeatureRoomDefinition = {
  id: "lock-hide",
  useCase: "Protect the background of a layout",
  brief:
    "A locked node cannot be picked up or moved by mistake, and a hidden one is out of sight but still there. Lock the board, hide a note, then bring them back.",
  steps: [
    {
      id: "lock",
      title: "Lock a card",
      hint: "Pick the grey board and press the lock. Then try to drag it.",
      command: "lock",
    },
    {
      id: "hide",
      title: "Hide a card",
      hint: "Pick a card and press the eye.",
      command: "hide",
    },
    {
      id: "restore",
      title: "Bring them all back",
      hint: "Use the unlock and the show buttons.",
      command: "show",
    },
  ],
  seed: [
    rectSeed("board", 220, 160, 520, 340, "grey"),
    rectSeed("note-a", 280, 220, 160, 110, "yellow"),
    rectSeed("note-b", 480, 300, 160, 110, "blue"),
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
      id: "lock",
      command: "lock",
      requires: "selection",
      label: "Lock",
      icon: "Lock",
    },
    {
      action: "",
      id: "unlock",
      command: "unlock",
      label: "Unlock all",
      icon: "LockOpen",
    },
    {
      action: "",
      id: "hide",
      command: "hide",
      requires: "selection",
      label: "Hide",
      icon: "EyeOff",
    },
    {
      action: "",
      id: "show",
      command: "show",
      label: "Show all",
      icon: "Eye",
    },
  ],
  commands: {
    lock: ({ instance, selected }) => {
      for (const node of selected) instance.lockNode(node.instance);
    },
    unlock: ({ instance }) => {
      for (const node of nodesOf(instance)) {
        if (handlerOf(instance, node)?.isLocked(node))
          instance.unlockNode(node);
      }
    },
    hide: ({ instance, selected }) => {
      for (const node of selected) instance.hideNode(node.instance);
    },
    show: ({ instance }) => {
      for (const node of nodesOf(instance)) {
        if (!handlerOf(instance, node)?.isVisible(node))
          instance.showNode(node);
      }
    },
  },
  instance: {
    nodes: ["rectangle"],
    tools: ["selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Lock and hide",
    [
      "Nodes: nothing new. Locking and hiding work on any node that is already on the canvas.",
      "Selection: WeaveNodesSelectionPlugin must be registered. Listen to onNodesChange on the instance to know which nodes are selected; each is { instance, node }.",
      "Lock and hide buttons that work on the selection: instance.lockNode(konvaNode) and instance.unlockNode(konvaNode), instance.hideNode(konvaNode) and instance.showNode(konvaNode). To bring everything back, go through instance.getMainLayer().getChildren() and, for each child, ask its handler with instance.getNodeHandler(child.getAttrs().nodeType) whether isLocked(child) or isVisible(child), and unlock or show it.",
    ],
    "I can lock a node and fail to drag it, hide another, and bring both back",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
