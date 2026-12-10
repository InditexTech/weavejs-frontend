// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveGroupNode,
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

/** Group: several nodes that move and scale as one. */
export const GROUP_ROOM: FeatureRoomDefinition = {
  id: "group",
  useCase: "Make a logo out of loose pieces",
  brief:
    "A group holds nodes together, so they move and scale as one. Pick the pieces of the logo, group them, move the logo, and take it apart again.",
  steps: [
    {
      id: "pick",
      title: "Pick two or more pieces",
      hint: "Press S and drag a box around them, or hold Shift and click.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 2,
    },
    {
      id: "group",
      title: "Group them",
      hint: "Use the group button of the dock.",
      command: "group",
    },
    {
      id: "ungroup",
      title: "Take the group apart",
      hint: "With the group picked, use the ungroup button.",
      command: "ungroup",
    },
  ],
  seed: [
    rectSeed("piece-a", 300, 230, 140, 140, "blue"),
    ellipseSeed("piece-b", 440, 270, 120, 120, "yellow"),
    rectSeed("piece-c", 380, 380, 180, 60, "red"),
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
      id: "group",
      command: "group",
      requires: "selection-many",
      label: "Group",
      icon: "Group",
    },
    {
      action: "",
      id: "ungroup",
      command: "ungroup",
      requires: "selection",
      label: "Ungroup",
      icon: "Ungroup",
    },
  ],
  commands: {
    group: ({ instance, selected }) => {
      instance.group(
        selected
          .map((node) => node.node)
          .filter((node): node is NonNullable<typeof node> => !!node),
      );
    },
    ungroup: ({ instance, selected }) => {
      const group = selected.find(
        (node) => node.instance.getAttrs().nodeType === "group",
      );
      if (group?.node) instance.unGroup(group.node);
    },
  },
  instance: {
    nodes: ["rectangle", "ellipse", "group"],
    tools: ["selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Group",
    [
      "Nodes: register WeaveGroupNode from @inditextech/weave-sdk. The stage and layer nodes must be there too.",
      "Selection: WeaveNodesSelectionPlugin, so several nodes can be picked. Listen to onNodesChange on the instance: it carries the selected nodes, each as { instance, node }.",
      'A Group button, enabled with two or more nodes selected: instance.group(selected.map((n) => n.node)). An Ungroup button, enabled when a group is selected: instance.unGroup(group.node), where the group is the selected item whose instance.getAttrs().nodeType is "group".',
      "Keys: Mod+Shift+G to group and Mod+Shift+U to ungroup.",
    ],
    "I can pick several nodes, group them, move the group as one, and ungroup it",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveRectangleNode(),
      new WeaveEllipseNode(),
      new WeaveGroupNode(),
    ],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
