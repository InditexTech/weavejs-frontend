// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
  WeaveVideoNode,
  WeaveVideoToolAction,
} from "@inditextech/weave-sdk";
import { addVideo, baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Video: a video that plays on the canvas. */
export const VIDEO_ROOM: FeatureRoomDefinition = {
  id: "video",
  useCase: "Show a clip inside a design",
  brief:
    "A video node plays right on the canvas, next to everything else. Choose a video from your computer: it stays in this page, and nothing is uploaded.",
  steps: [
    {
      id: "add",
      title: "Add a video",
      hint: "Use the first button of the dock to choose a video from your computer.",
      event: "onAddedVideo",
    },
    {
      id: "play",
      title: "Play it",
      hint: "Click the play button on the video.",
      event: "onVideoPlay",
    },
    {
      id: "move",
      title: "Move it",
      hint: "Press S, then drag the video.",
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
      action: "",
      id: "upload",
      command: "upload",
      pick: { accept: "video/*" },
      label: "Add a video from your computer",
      key: "U",
      icon: "Video",
    },
  ],
  commands: {
    upload: ({ instance, file }) => {
      if (file) return addVideo(instance, file);
    },
  },
  instance: {
    nodes: ["video"],
    tools: ["videoTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Video",
    [
      "Nodes: register WeaveVideoNode from @inditextech/weave-sdk, with a config such as { style: { track: { resetOnEnd: true, onlyOnHover: false } } }. The stage and layer nodes must be there too.",
      'Tool: register WeaveVideoToolAction. To add a video, trigger it with instance.triggerAction("videoTool", { videoParams: { placeholderUrl, url, width, height }, position }), where url is the address of the video (URL.createObjectURL(file) keeps a chosen file in the page, or upload it and use its address), placeholderUrl is a picture to show until it plays (a frame drawn on a canvas from the video will do), and position is { x, y } in the coordinates of the canvas.',
      "Selection: WeaveNodesSelectionPlugin, so the video can be moved and resized.",
      "To react, listen to onAddedVideo, with { videoURL, nodeId }, and onVideoPlay, onVideoPause and onVideoStop, with { nodeId }.",
    ],
    "I can choose a video, see it on the canvas, play it, and move it",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveVideoNode({
        config: { style: { track: { resetOnEnd: true, onlyOnHover: false } } },
      }),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveVideoToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
