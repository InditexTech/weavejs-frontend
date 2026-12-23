// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveCopyPasteNodesPlugin,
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
import type { FeatureContext, FeatureRoomDefinition } from "./types";
import { MOVE_TOOL, SELECT_TOOL, commandTool } from "./tools";

const copyPasteOf = ({ instance }: FeatureContext) =>
  instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes");

/** Copy and paste: copy nodes and paste them, here or in another room. */
export const COPY_PASTE_ROOM: FeatureRoomDefinition = {
  id: "copy-paste-nodes",
  useCase: "Repeat a part of a design",
  brief:
    "Copy puts the picked nodes in the clipboard, and paste brings them back a little to the side. The clipboard is the one of your system, so it works from one canvas to another.",
  steps: [
    {
      id: "pick",
      title: "Pick a shape",
      hint: "Click one of the shapes.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 1,
    },
    {
      id: "copy",
      title: "Copy it",
      hint: "Press Ctrl or ⌘ and C, or use the copy button.",
      event: "onCopy",
      matches: (payload) =>
        !(payload as { error?: unknown } | undefined)?.error,
    },
    {
      id: "paste",
      title: "Paste it",
      hint: "Press Ctrl or ⌘ and V, or use the paste button.",
      event: "onPaste",
      matches: (payload) =>
        !(payload as { error?: unknown } | undefined)?.error &&
        ((payload as { pastedNodes?: string[] } | undefined)?.pastedNodes
          ?.length ?? 0) > 0,
    },
  ],
  seed: [
    rectSeed("original-a", 300, 240, 180, 120, "yellow"),
    ellipseSeed("original-b", 540, 250, 120, 120, "green"),
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    commandTool("copy", "Copy", "Copy", { requires: "selection" }),
    commandTool("paste", "Paste", "ClipboardPaste"),
  ],
  commands: {
    copy: async (context) => {
      await copyPasteOf(context)?.copy();
    },
    paste: async (context) => {
      await copyPasteOf(context)?.paste();
    },
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: ["copyPasteNodes", "nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Copy and paste",
    [
      'Plugin: register WeaveCopyPasteNodesPlugin with { config: { paddingOnPaste: { enabled: true, paddingX: 20, paddingY: 20 } }, getImageBase64: async () => "" }. It listens to Ctrl or Cmd with C and V on its own, and uses the clipboard of the system.',
      "Selection: WeaveNodesSelectionPlugin, since what is copied is what is selected.",
      'Buttons: const plugin = instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes"); then await plugin.copy() and await plugin.paste(). The copy button is disabled when nothing is selected.',
      'To react, listen to the events onCopy and onPaste on the instance; a failure comes with an error in the payload. When the browser blocks the clipboard, error.cause is "ClipboardAccessBlocked" (or "ClipboardApiUnavailable" without the API); Ctrl or Cmd with C and V keep working then.',
    ],
    "I can pick a node, copy it, paste it, and see the copy next to the original",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: [
      ...basePlugins(),
      new WeaveCopyPasteNodesPlugin({
        config: {
          paddingOnPaste: { enabled: true, paddingX: 20, paddingY: 20 },
        },
        getImageBase64: async () => "",
      }),
    ],
  }),
};
