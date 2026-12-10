// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveContextMenuPlugin,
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
} from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Context menu: the actions of the node under the cursor. */
export const CONTEXT_MENU_ROOM: FeatureRoomDefinition = {
  id: "context-menu",
  useCase: "Act on a node where it is",
  brief:
    "A right click on a node asks for its menu. The plugin tells where the click was and what is under it; what the menu shows and does is up to you.",
  steps: [
    {
      id: "open",
      title: "Right-click a shape",
      hint: "Use the secondary button of the mouse, or two fingers on a trackpad.",
      event: "onNodeContextMenu",
      matches: (payload) =>
        typeof payload === "object" &&
        payload !== null &&
        (payload as { visible?: boolean }).visible === true,
    },
    {
      id: "choose",
      title: "Choose an action",
      hint: "Pick one of the entries of the menu.",
      command: "menu",
    },
  ],
  seed: [
    rectSeed("target-a", 300, 240, 180, 120, "red"),
    ellipseSeed("target-b", 540, 250, 130, 130, "blue"),
    rectSeed("target-c", 360, 410, 200, 90, "green"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
  ],
  contextMenu: [
    { label: "Bring to front", command: "front" },
    { label: "Send to back", command: "back" },
    { label: "Lock", command: "lock" },
    { label: "Hide", command: "hide" },
    { label: "Delete", command: "delete" },
  ],
  commands: {
    front: ({ instance, selected }) =>
      instance.bringToFront(selected.map((node) => node.instance)),
    back: ({ instance, selected }) =>
      instance.sendToBack(selected.map((node) => node.instance)),
    lock: ({ instance, selected }) => {
      for (const node of selected) instance.lockNode(node.instance);
    },
    hide: ({ instance, selected }) => {
      for (const node of selected) instance.hideNode(node.instance);
    },
    delete: ({ instance, selected }) => {
      for (const node of selected) {
        if (node.node) instance.removeNode(node.node);
      }
    },
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: ["contextMenu", "nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Context menu",
    [
      "Plugin: register WeaveContextMenuPlugin with { config: { xOffset: 10, yOffset: 10 } }. It stops the menu of the browser and tells the app that a node was right-clicked.",
      "Listen to the event onNodeContextMenu on the instance. Its payload is { visible, selection, contextMenuPoint, clickPoint, stageClickPoint }: visible says whether to show or hide the menu, selection has the nodes under the click (each { instance, node }), and contextMenuPoint is where to put it, relative to the canvas.",
      "Render your own menu there (a list of buttons) and close it when an entry is chosen, on Escape, or on a click outside. The entries call the instance: instance.bringToFront(instances), instance.sendToBack(instances), instance.lockNode(konvaNode), instance.hideNode(konvaNode) and instance.removeNode(node).",
    ],
    "I can right-click a node, see a menu where I clicked, and run an action from it",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: [
      ...basePlugins(),
      new WeaveContextMenuPlugin({ config: { xOffset: 10, yOffset: 10 } }),
    ],
  }),
};
