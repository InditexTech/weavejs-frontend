// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
  WeaveTextToolAction,
  WeaveTextV2Node,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Text: words on the canvas, edited in place. */
export const TEXT_ROOM: FeatureRoomDefinition = {
  id: "text",
  useCase: "Label a diagram",
  brief:
    "A text node is edited right on the canvas: click where it goes, type, and click away to finish. Double-click it later to change it.",
  fonts: true,
  steps: [
    {
      id: "place",
      title: "Place a text",
      hint: "Press T, then click where the text goes.",
      event: "onEnterTextNodeEditMode",
    },
    {
      id: "finish",
      title: "Type, then click away",
      hint: "Write a few words and click an empty part of the canvas.",
      event: "onExitTextNodeEditMode",
    },
    {
      id: "edit",
      title: "Edit it again",
      hint: "Double-click the text to change what it says.",
      event: "onEnterTextNodeEditMode",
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
    { action: "textTool", label: "Text", key: "T", icon: "Type" },
  ],
  instance: {
    nodes: ["text"],
    tools: ["textTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Text",
    [
      "Nodes: register WeaveTextV2Node from @inditextech/weave-sdk. The stage and layer nodes must be there too.",
      "Fonts: a text needs the fonts it can use. Pass a fonts function to <WeaveProvider>, which receives loadFontsFamilies and returns the loaded fonts, with the families you want (for example Inter) as files the browser can load.",
      'Tool: register new WeaveTextToolAction({ props: { richText: false } }), named textTool. Trigger it with instance.triggerAction("textTool"); a click on the canvas creates a text and starts editing it.',
      "Selection: WeaveNodesSelectionPlugin, so a text can be picked and moved, and double-clicking it edits it again.",
      "To react, listen to onEnterTextNodeEditMode and onExitTextNodeEditMode on the instance; both carry { node }.",
    ],
    "I can click on the canvas, type a text, finish, move it, and edit it again",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveTextV2Node({ config: {} })],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveTextToolAction({ props: { richText: false } }),
    ],
    plugins: basePlugins(),
  }),
};
