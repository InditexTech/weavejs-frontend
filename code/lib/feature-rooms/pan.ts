// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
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

/** Pan and move: drag the canvas around. */
export const PAN_ROOM: FeatureRoomDefinition = {
  id: "pan",
  useCase: "Look around a big floor plan",
  brief:
    "A canvas is bigger than its window. The move tool turns a drag into a pan, and the wheel or a trackpad moves it too.",
  steps: [
    {
      id: "tool",
      title: "Pick the move tool",
      hint: "Press M, or use the hand of the dock.",
      event: "onActiveActionChange",
      matches: (payload) => payload === "moveTool",
    },
    {
      id: "drag",
      title: "Drag the canvas",
      hint: "Drag anywhere to look at the other rooms of the plan.",
      event: "onStageMove",
    },
  ],
  seed: [
    rectSeed("room-a", 120, 120, 260, 180, "red"),
    rectSeed("room-b", 420, 120, 260, 180, "green"),
    rectSeed("room-c", 720, 120, 260, 180, "blue"),
    rectSeed("room-d", 120, 340, 260, 180, "yellow"),
    ellipseSeed("room-e", 420, 340, 260, 180, "grey"),
    rectSeed("room-f", 720, 340, 260, 180, "red"),
    rectSeed("room-g", 1020, 120, 260, 400, "green"),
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
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["moveTool", "selectionTool"],
    plugins: ["stagePanning", "stageZoom", "nodesSelection"],
  },
  prompt: buildPrompt(
    "Pan and move",
    [
      'Tool: register WeaveMoveToolAction. Trigger it with instance.triggerAction("moveTool") and the canvas follows a drag; cancel it with instance.cancelAction("moveTool").',
      "Plugin: register WeaveStagePanningPlugin, which also pans with the wheel or a trackpad, and with the middle mouse button.",
      'A button with a hand icon that triggers the tool and shows as pressed while useWeave((state) => state.actions.actual) is "moveTool". Optional key: M.',
      "To react to a pan, listen to the event onStageMove on the instance.",
    ],
    "I can pick the move tool and drag the canvas around",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: basePlugins(),
  }),
};
