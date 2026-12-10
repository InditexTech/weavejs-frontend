// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
  WeaveStickyNoteNode,
  WeaveStickyNoteToolAction,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Sticky note: a short note with a color. */
export const STICKY_NOTE_ROOM: FeatureRoomDefinition = {
  id: "sticky-note",
  useCase: "Collect ideas in a workshop",
  brief:
    "A sticky note is a small square of color with a few words. Click where each one goes, then double-click a note to write on it. Notes are nodes like any other: move them and stack them.",
  fonts: true,
  steps: [
    {
      id: "add",
      title: "Add a note",
      hint: "Press N, then click where the note goes. Each click adds one.",
      event: "onAddedStickyNote",
    },
    {
      id: "write",
      title: "Write on it",
      hint: "Press S, double-click the note, type a few words and click an empty part of the canvas.",
      event: "onExitShapeLabelEditMode",
    },
    {
      id: "move",
      title: "Move it",
      hint: "Press S, then drag the note.",
      event: "onDrag",
      matches: (payload) => payload === null,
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
    {
      action: "stickyNoteTool",
      label: "Sticky note",
      key: "N",
      icon: "StickyNote",
    },
  ],
  instance: {
    nodes: ["sticky-note"],
    tools: ["stickyNoteTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Sticky note",
    [
      'Nodes: register new WeaveStickyNoteNode({ config: { label: { engine: "native" } } }) from @inditextech/weave-sdk. The stage and layer nodes must be there too.',
      "Fonts: the text of a note needs the fonts it can use. Pass a fonts function to <WeaveProvider> that loads the families you want.",
      'Tool: register WeaveStickyNoteToolAction, named stickyNoteTool. Trigger it with instance.triggerAction("stickyNoteTool"); each click on the canvas puts a note there, and the tool stays on until another is picked.',
      "Selection: WeaveNodesSelectionPlugin, so a note can be moved and resized, and its text edited by double-clicking it.",
      "To react, listen to onAddedStickyNote when a note is added, and onExitShapeLabelEditMode when its text was finished.",
    ],
    "I can click to add a note, write on it, and move it",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveStickyNoteNode({ config: { label: { engine: "native" } } }),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveStickyNoteToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
