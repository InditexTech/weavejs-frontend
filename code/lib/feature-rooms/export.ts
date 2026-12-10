// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveExportNodesToolAction,
  WeaveExportStageToolAction,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import {
  baseNodes,
  basePlugins,
  buildPrompt,
  downloadImage,
  ellipseSeed,
  rectSeed,
} from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Export: save the selected nodes, or the whole canvas, as an image. */
export const EXPORT_ROOM: FeatureRoomDefinition = {
  id: "export",
  useCase: "Hand a design over as an image",
  brief:
    "Export renders nodes to a picture, with a padding and a pixel ratio of your choice. Export what is picked, or the whole canvas.",
  steps: [
    {
      id: "pick",
      title: "Pick a shape",
      hint: "Click one of the shapes.",
      event: "onNodesChange",
      matches: (payload) => Array.isArray(payload) && payload.length >= 1,
    },
    {
      id: "nodes",
      title: "Export the selection",
      hint: "Use the first export button. The image is saved by your browser.",
      command: "nodes",
    },
    {
      id: "stage",
      title: "Export the whole canvas",
      hint: "Use the second export button.",
      command: "stage",
    },
  ],
  seed: [
    rectSeed("slide-a", 280, 220, 200, 130, "blue"),
    ellipseSeed("slide-b", 540, 230, 140, 140, "yellow"),
    rectSeed("slide-c", 340, 400, 240, 90, "green"),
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
      id: "nodes",
      command: "nodes",
      requires: "selection",
      label: "Export the selection",
      icon: "Download",
    },
    {
      action: "",
      id: "stage",
      command: "stage",
      label: "Export the whole canvas",
      icon: "FileDown",
    },
  ],
  commands: {
    nodes: async ({ instance, selected }) => {
      const image = await instance.triggerAction<
        {
          nodes: unknown[];
          options: { padding: number; pixelRatio: number };
        },
        Promise<HTMLImageElement>
      >("exportNodesTool", {
        nodes: selected.map((node) => node.instance),
        options: { padding: 20, pixelRatio: 2 },
      });
      if (image) downloadImage(image, "weave-selection");
    },
    stage: async ({ instance }) => {
      const image = await instance.triggerAction<
        { options: { padding: number; pixelRatio: number } },
        Promise<HTMLImageElement>
      >("exportStageTool", { options: { padding: 20, pixelRatio: 2 } });
      if (image) downloadImage(image, "weave-canvas");
    },
  },
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["exportNodesTool", "exportStageTool", "selectionTool"],
    plugins: ["nodesSelection", "stageZoom", "stagePanning"],
  },
  prompt: buildPrompt(
    "Export",
    [
      "Tools: register WeaveExportNodesToolAction and WeaveExportStageToolAction.",
      'Export the selection: const image = await instance.triggerAction("exportNodesTool", { nodes: selectedInstances, options: { padding: 20, pixelRatio: 2 } }). selectedInstances are the Konva instances from onNodesChange (each item is { instance, node }). Selection needs WeaveNodesSelectionPlugin.',
      'Export the whole canvas: const image = await instance.triggerAction("exportStageTool", { options: { padding: 20, pixelRatio: 2 } }).',
      "Both return an HTMLImageElement. To save it, create an <a> whose href is image.src and whose download is a file name ending in .png, and click it.",
    ],
    "I can export the selected nodes and the whole canvas, and get a PNG file for each",
  ),
  create: () => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveExportNodesToolAction(),
      new WeaveExportStageToolAction(),
    ],
    plugins: basePlugins(),
  }),
};
