// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_IMAGE_TOOL_UPLOAD_TYPE,
  WeaveImageNode,
  WeaveImageToolAction,
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
  WeaveStageDropAreaPlugin,
} from "@inditextech/weave-sdk";
import { baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureContext, FeatureRoomDefinition } from "./types";

/** Reads the size of a picture, so it can be put on the canvas at the size it has. */
const sizeOf = (url: string) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const picture = new window.Image();
    picture.onload = () =>
      resolve({ width: picture.naturalWidth, height: picture.naturalHeight });
    picture.onerror = reject;
    picture.src = url;
  });

/** What is done with the pictures that are dropped: each one goes where it was dropped. */
const dropPictures = async ({ instance }: FeatureContext, event: DragEvent) => {
  const files = [...(event.dataTransfer?.files ?? [])].filter((file) =>
    file.type.startsWith("image/"),
  );
  const stage = instance.getStage();
  stage.setPointersPositions(event);
  const at = stage.getRelativePointerPosition();
  for (const [index, file] of files.entries()) {
    const url = URL.createObjectURL(file);
    const { width, height } = await sizeOf(url);
    const scale = Math.min(1, 360 / width);
    instance.triggerAction("imageTool", {
      type: WEAVE_IMAGE_TOOL_UPLOAD_TYPE.IMAGE_URL,
      image: { url, width: width * scale, height: height * scale },
      position: {
        x: (at?.x ?? 0) - (width * scale) / 2 + index * 24,
        y: (at?.y ?? 0) - (height * scale) / 2 + index * 24,
      },
    });
  }
};

/** Drop area: drop files on the canvas to add them. */
export const DROP_AREA_ROOM: FeatureRoomDefinition = {
  id: "stage-drop-area",
  useCase: "Start a board from the pictures you have",
  brief:
    "The canvas takes what you drop on it. Drag a picture from your computer, or from another window, and let go: it is added where the pointer is. Nothing is uploaded, and nothing is kept.",
  steps: [
    {
      id: "drop",
      title: "Drop a picture on the canvas",
      hint: "Drag an image file from your computer onto the canvas.",
      event: "onStageDrop",
    },
    {
      id: "added",
      title: "See it added",
      hint: "It lands where you let go. Move it like any node.",
      event: "onAddedImage",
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
  ],
  onDrop: dropPictures,
  instance: {
    nodes: ["image"],
    tools: ["imageTool", "selectionTool"],
    plugins: ["stageDropArea", "nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Drop area",
    [
      "Plugin: register WeaveStageDropAreaPlugin. It lets the canvas be a drop target, and tells the app about each drop with the event onStageDrop, whose payload is the DragEvent.",
      'What a drop does is up to the app. For pictures, also register WeaveImageNode and WeaveImageToolAction, and in the listener of onStageDrop take the image files from event.dataTransfer.files, make an address for each one (URL.createObjectURL(file) to keep it in the page, or upload it and use its address), read its size, call stage.setPointersPositions(event) and stage.getRelativePointerPosition() to know where it was dropped, and trigger instance.triggerAction("imageTool", { type: "imageURL", image: { url, width, height }, position }).',
      "Selection: WeaveNodesSelectionPlugin, so what was dropped can be moved and resized.",
    ],
    "I can drop a picture from my computer on the canvas and it appears where I let go",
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
    plugins: [...basePlugins(), new WeaveStageDropAreaPlugin()],
  }),
};
