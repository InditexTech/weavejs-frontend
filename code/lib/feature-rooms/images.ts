// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_IMAGE_TOOL_UPLOAD_TYPE,
  WeaveImageNode,
  WeaveImageToolAction,
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";

/** The picture the room offers: one that the app already serves, at the size it is shown. */
const PICTURE = { url: "/coming-soon-bg.webp", width: 480, height: 270 };

/** Images: one picture, moved and resized like any other node. */
export const IMAGES_ROOM: FeatureRoomDefinition = {
  id: "images",
  useCase: "Put a picture on a moodboard",
  brief:
    "An image node shows a picture from an address. Add one, then move it and resize it like any other node.",
  steps: [
    {
      id: "add",
      title: "Add the picture",
      hint: "Use the picture button of the dock, or press I.",
      event: "onAddedImage",
    },
    {
      id: "move",
      title: "Move it",
      hint: "Press S, then drag the picture.",
      event: "onDrag",
      matches: (payload) => payload === null,
    },
    {
      id: "resize",
      title: "Resize it",
      hint: "Drag a corner of the box around it: it keeps its shape.",
      event: "onTransform",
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
      id: "add",
      command: "add",
      label: "Add the picture",
      key: "I",
      icon: "Image",
    },
  ],
  commands: {
    // the picture is put in the middle of what is in view, as no click is needed
    add: ({ instance }) => {
      const stage = instance.getStage();
      const position = stage
        .getAbsoluteTransform()
        .copy()
        .invert()
        .point({ x: stage.width() / 2, y: stage.height() / 2 });
      instance.triggerAction("imageTool", {
        type: WEAVE_IMAGE_TOOL_UPLOAD_TYPE.IMAGE_URL,
        image: PICTURE,
        position: {
          x: position.x - PICTURE.width / 2,
          y: position.y - PICTURE.height / 2,
        },
      });
    },
  },
  instance: {
    nodes: ["image"],
    tools: ["imageTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Images",
    [
      "Nodes: register WeaveImageNode from @inditextech/weave-sdk, with a config such as { performance: { cache: { enabled: false } }, transform: { keepRatio: true } }. The stage and layer nodes must be there too.",
      'Tool: register WeaveImageToolAction. To add a picture that is already at an address, trigger it with instance.triggerAction("imageTool", { type: "imageURL", image: { url, width, height } }) (the type constant is WEAVE_IMAGE_TOOL_UPLOAD_TYPE.IMAGE_URL), and the next click on the canvas puts it there; give it a position as well ({ x, y }, in the coordinates of the canvas) and it is put there at once. To add a file the user chose, give it type "file", the file and an uploadImageFunction(file, imageId) that stores it and returns its address.',
      "Selection: WeaveNodesSelectionPlugin, so the image can be moved and resized; with keepRatio on, it keeps its shape.",
      "To react, listen to onAddedImage, with { nodeId }, on the instance.",
    ],
    "I can add a picture, and move and resize it",
  ),
  create: () => ({
    nodes: [
      ...baseNodes(),
      new WeaveImageNode({
        config: {
          performance: { cache: { enabled: false } },
          transform: { keepRatio: true },
        },
      }),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveImageToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
