// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_IMAGE_CROP_END_TYPE,
  WeaveImageNode,
  WeaveImageToolAction,
  WeaveMoveToolAction,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import { addPicture, baseNodes, basePlugins, buildPrompt } from "./common";
import type { FeatureRoomDefinition } from "./types";
import { MOVE_TOOL, SELECT_TOOL, commandTool } from "./tools";

/** The picture the room offers, when the visitor has none to hand: one that the app already serves. */
const SAMPLE = "/coming-soon-bg.webp";

/** What an image on the canvas can do about its crop. */
type Croppable = {
  triggerCrop(): void;
  resetCrop(): void;
  closeCrop(type: string): void;
};

/** The picture that is being cropped now, while there is one. */
let cropping: Croppable | null = null;

const croppable = (node: unknown) => node as Croppable | undefined;

/** Image cropping: trim a picture to the part you want, and change the crop again later. */
export const IMAGE_CROPPING_ROOM: FeatureRoomDefinition = {
  id: "image-cropping",
  useCase: "Trim a photo for a moodboard",
  brief:
    "Cropping does not cut the picture: the node keeps all of it and only shows a part. Start the crop, drag the handles to the part you want, apply it, and bring the whole picture back whenever you like.",
  steps: [
    {
      id: "add",
      title: "Add the picture",
      hint: "Choose one from your computer with the first button, or use the sample with the second.",
      event: "onAddedImage",
    },
    {
      id: "start",
      title: "Start the crop",
      hint: "Press S, click the picture, then press Crop.",
      event: "onImageCropStart",
    },
    {
      id: "apply",
      title: "Pick the part and apply",
      hint: "Drag the handles around the part you want, then press Apply.",
      event: "onImageCropEnd",
    },
    {
      id: "reset",
      title: "Bring all of it back",
      hint: "Select the picture and press Reset crop.",
      command: "reset",
    },
  ],
  tools: [
    SELECT_TOOL,
    MOVE_TOOL,
    {
      action: "",
      id: "upload",
      command: "upload",
      pick: { accept: "image/*" },
      label: "Add a picture from your computer",
      key: "U",
      icon: "Upload",
    },
    commandTool("sample", "Add a sample picture", "Image", { key: "I" }),
    commandTool("crop", "Crop", "Crop", { requires: "selection" }),
    commandTool("apply", "Apply the crop", "Check"),
    commandTool("cancel", "Cancel the crop", "X"),
    commandTool("reset", "Reset crop", "RotateCcw", { requires: "selection" }),
  ],
  commands: {
    sample: ({ instance }) => addPicture(instance, SAMPLE),
    upload: ({ instance, file }) => {
      if (file) return addPicture(instance, file);
    },
    crop: ({ selected }) => croppable(selected[0]?.instance)?.triggerCrop(),
    apply: () => cropping?.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.ACCEPT),
    cancel: () => cropping?.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.CANCEL),
    reset: ({ selected }) => croppable(selected[0]?.instance)?.resetCrop(),
  },
  onInstance: (instance) => {
    const onStart = ({
      instance: node,
      cmdCtrlTriggered,
    }: {
      instance: unknown;
      cmdCtrlTriggered?: boolean;
    }) => {
      cropping = cmdCtrlTriggered ? null : (node as Croppable);
    };
    const onEnd = () => {
      cropping = null;
    };
    instance.addEventListener("onImageCropStart", onStart);
    instance.addEventListener("onImageCropEnd", onEnd);
    return () => {
      cropping = null;
      instance.removeEventListener("onImageCropStart", onStart);
      instance.removeEventListener("onImageCropEnd", onEnd);
    };
  },
  instance: {
    nodes: ["image"],
    tools: ["imageTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Image cropping",
    [
      "Nodes: register WeaveImageNode from @inditextech/weave-sdk, with a config such as { performance: { cache: { enabled: false } }, transform: { keepRatio: true } }. The stage and layer nodes must be there too.",
      'Tool: register WeaveImageToolAction. To add a picture that is at an address, trigger it with instance.triggerAction("imageTool", { type: "imageURL", image: { url, width, height }, position: { x, y } }) (the type constant is WEAVE_IMAGE_TOOL_UPLOAD_TYPE.IMAGE_URL).',
      "Selection: WeaveNodesSelectionPlugin, so the image can be picked.",
      "Crop: an image on the canvas is a Konva group with three methods. triggerCrop() starts cropping it and shows the handles; closeCrop(WEAVE_IMAGE_CROP_END_TYPE.ACCEPT) keeps the crop and closeCrop(WEAVE_IMAGE_CROP_END_TYPE.CANCEL) drops it; resetCrop() brings the whole picture back. The picture is never cut: the node keeps all of it and only shows a part.",
      "To react, listen to onImageCropStart, with { instance, cmdCtrlTriggered }, and onImageCropEnd, with { instance }, on the instance. Keep the group of onImageCropStart, so a button can apply or cancel it.",
    ],
    "I can add a picture, crop it, apply the crop and bring the whole picture back",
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
