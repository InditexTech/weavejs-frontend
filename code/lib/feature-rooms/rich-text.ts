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
import { MOVE_TOOL, SELECT_TOOL } from "./tools";

type Format = Record<
  string,
  { state?: string; kind?: string; value?: unknown }
>;

/** What `onTextFormatChange` says about the text that was formatted. */
const formatOf = (payload: unknown) =>
  (payload as { format?: Format } | null)?.format;

const hasMark = (name: string) => (payload: unknown) => {
  const state = formatOf(payload)?.[name]?.state;
  return state === "all" || state === "some";
};

/** True once the text has been finished once: only then does entering edit mode mean editing it again. */
let finishedOnce = false;

/** Rich text: bold, color and lists inside a single text node. */
export const RICH_TEXT_ROOM: FeatureRoomDefinition = {
  id: "rich-text",
  useCase: "Write release notes",
  brief:
    "A rich text node keeps its formatting in the words themselves: select some of them and make them bold, color them, or turn lines into a list. The whole text is still one node that moves and resizes as one.",
  fonts: true,
  textBar: true,
  steps: [
    {
      id: "place",
      title: "Write a rich text",
      hint: "Press R, click where it goes and type two or three lines.",
      event: "onEnterTextNodeEditMode",
    },
    {
      id: "bold",
      title: "Make a word bold",
      hint: "Select a word with the mouse and press Bold in the bar at the top.",
      event: "onTextFormatChange",
      matches: hasMark("bold"),
    },
    {
      id: "color",
      title: "Color a word",
      hint: "Select a word, press the color swatch in the bar and pick one.",
      event: "onTextFormatChange",
      matches: (payload) => {
        const state = formatOf(payload)?.color?.state;
        return state === "all" || state === "some";
      },
    },
    {
      id: "list",
      title: "Make a list",
      hint: "Select two lines and press the bulleted list in the bar.",
      event: "onTextFormatChange",
      matches: (payload) => formatOf(payload)?.list?.kind === "ul",
    },
    {
      id: "finish",
      title: "Click away to finish",
      hint: "Click an empty part of the canvas. The text stays where it is, as one node.",
      event: "onExitTextNodeEditMode",
    },
    {
      id: "edit",
      title: "Edit it again",
      hint: "Double-click the text to get back into it. Change a word or format more, then click away.",
      event: "onEnterTextNodeEditMode",
      matches: () => finishedOnce,
    },
  ],
  onInstance: (instance) => {
    finishedOnce = false;
    const onExit = () => {
      finishedOnce = true;
    };
    instance.addEventListener("onExitTextNodeEditMode", onExit);
    return () => {
      instance.removeEventListener("onExitTextNodeEditMode", onExit);
      finishedOnce = false;
    };
  },
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    {
      action: "richTextTool",
      label: "Rich text",
      key: "R",
      icon: "Type",
      props: { richText: true },
    },
  ],
  instance: {
    nodes: ["text"],
    tools: ["richTextTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Rich text",
    [
      "Nodes: register WeaveTextV2Node from @inditextech/weave-sdk. The stage and layer nodes must be there too.",
      "Fonts: a text needs the fonts it can use. Pass a fonts function to <WeaveProvider>, which receives loadFontsFamilies and returns the loaded fonts.",
      'Tool: register new WeaveTextToolAction({ name: "richTextTool", props: { richText: true } }). Trigger it with instance.triggerAction("richTextTool"); a click on the canvas creates a rich text and starts editing it.',
      "Selection: WeaveNodesSelectionPlugin, so a text can be picked and moved, and double-clicking it edits it again.",
      'Formatting: get the handler with instance.getNodeHandler<WeaveTextV2Node>("text"). While the text is edited, handler.toggleMark(node, "bold" | "italic" | "underline"), handler.applyMark(node, "color", "#d32f2f") and handler.toggleList(node, "ul" | "ol") act on the selected words; when it is not, on the whole text. The buttons must not take the focus from the editor (preventDefault on mousedown).',
      "To react, listen to onTextFormatChange, with { node, format, reason }, and to onEnterTextNodeEditMode and onExitTextNodeEditMode on the instance.",
    ],
    "I can write a text, make a word bold and colored, turn lines into a list, finish, and edit it again",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveTextV2Node({ config: {} })],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveTextToolAction({
        name: "richTextTool",
        props: { richText: true },
      }),
    ],
    plugins: basePlugins(),
  }),
};
