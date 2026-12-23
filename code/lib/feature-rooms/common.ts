// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_IMAGE_TOOL_UPLOAD_TYPE,
  WEAVE_SHAPE_LABEL_DEFAULTS,
  WeaveConnectedUsersPlugin,
  WeaveLayerNode,
  WeaveNodesSelectionPlugin,
  WeaveStageNode,
  WeaveStagePanningPlugin,
  WeaveStageResizePlugin,
  WeaveStageZoomPlugin,
  WeaveUsersPointersPlugin,
  WeaveUsersSelectionPlugin,
} from "@inditextech/weave-sdk";
import type { Weave, WeaveNode, WeavePlugin } from "@inditextech/weave-sdk";
import type { WeaveUser } from "@inditextech/weave-types";
import { getContrastTextColor, stringToColor } from "@/lib/utils";
import type { FeatureContext, FeatureSeed } from "./types";

/** The nodes every instance needs: the stage and its layers. */
export const baseNodes = (): WeaveNode[] => [
  new WeaveStageNode(),
  new WeaveLayerNode(),
];

const SELECTION_STYLE = {
  ignoreStroke: true,
  padding: 0,
  borderStrokeWidth: 2,
  borderStroke: "#1a1aff",
};

/** The plugins every instance has: pick, pan, zoom and follow the window. */
export const basePlugins = (): WeavePlugin[] => [
  new WeaveStagePanningPlugin(),
  new WeaveStageResizePlugin(),
  new WeaveStageZoomPlugin({
    config: { zoomSteps: [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4] },
  }),
  new WeaveNodesSelectionPlugin({
    config: {
      selection: SELECTION_STYLE,
      hover: SELECTION_STYLE,
      selectionArea: {
        fill: "#1a1aff11",
        strokeWidth: 2,
        stroke: "#1a1aff",
        dash: [12, 4],
      },
      behaviors: {
        singleSelection: { enabled: true },
        multipleSelection: { enabled: true },
      },
    },
  }),
];

/** What every prompt starts with: what Weave.js is and how a feature is made. */
export const promptIntro = (feature: string) =>
  `Add the ${feature} feature of Weave.js to my project.

Weave.js (https://github.com/InditexTech/weavejs) is a framework to build collaborative canvases. A feature is made of nodes (what is drawn), actions (the tools that create them) and plugins (what the canvas does around them). My project already renders a canvas with <WeaveProvider> from @inditextech/weave-react; if it does not, set one up first with a standalone store (@inditextech/weave-store-standalone) and the base renderer (@inditextech/weave-renderer-konva-base).`;

export const promptOutro = (done: string) =>
  `It is done when ${done}.

Keep to the style of the project, add only the packages above, and finish with the list of the files you changed.`;

/** A prompt from its parts: the numbered things to add, then when it is done. */
export const buildPrompt = (feature: string, items: string[], done: string) =>
  `${promptIntro(feature)}

What to add:
${items.map((item, index) => `${index + 1}. ${item}`).join("\n")}

${promptOutro(done)}`;

const FILLS = {
  red: "#f4a6a6",
  green: "#a8dcb0",
  blue: "#a6c4f4",
  yellow: "#f4e2a0",
  grey: "#e5e5e5",
};
export type SeedFill = keyof typeof FILLS;

const shape = (
  type: "rectangle" | "ellipse",
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: SeedFill,
): FeatureSeed => ({
  id,
  type,
  props: {
    x,
    y,
    width,
    height,
    fill: FILLS[fill],
    stroke: "#000000",
    strokeWidth: 1,
    strokeScaleEnabled: true,
    rotation: 0,
    ...WEAVE_SHAPE_LABEL_DEFAULTS,
    ...(type === "ellipse" ? { radiusX: width / 2, radiusY: height / 2 } : {}),
  },
});

/** A rectangle the scene starts with. */
export const rectSeed = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: SeedFill = "grey",
) => shape("rectangle", id, x, y, width, height, fill);

/** An ellipse the scene starts with; its position is its top left corner. */
export const ellipseSeed = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: SeedFill = "grey",
) => shape("ellipse", id, x, y, width, height, fill);

/** The next of some values after the current one, going round. */
export const nextOf = <T>(values: readonly T[], current: unknown): T => {
  const index = values.findIndex((value) => value === current);
  return values[(index + 1) % values.length];
};

/** Saves an image that an export gave back, as a file of the browser. */
export const downloadImage = (image: HTMLImageElement, name: string) => {
  const link = document.createElement("a");
  link.href = image.src;
  link.download = `${name}.png`;
  link.click();
};

/** The plugins of the rooms about people: who is there, where their pointers are, what they picked. */
export const peoplePlugins = (user: WeaveUser): WeavePlugin[] => [
  new WeaveConnectedUsersPlugin({ config: { getUser: () => user } }),
  new WeaveUsersPointersPlugin({
    config: {
      getUser: () => user,
      getUserBackgroundColor: (other: WeaveUser) =>
        stringToColor(other?.name ?? "#000000"),
      getUserForegroundColor: (other: WeaveUser) =>
        getContrastTextColor(stringToColor(other?.name ?? "#000000")),
    },
  }),
  new WeaveUsersSelectionPlugin({
    config: {
      getUser: () => user,
      getUserColor: (other: WeaveUser) =>
        stringToColor(other?.name ?? "#000000"),
    },
  }),
];

/** The other person of the rooms about people. */
export const ANA: WeaveUser = { id: "ana", name: "Ana" } as WeaveUser;

/** Where the middle of what is in view is, in the coordinates of the canvas. */
export const viewCenter = (instance: Weave) => {
  const stage = instance.getStage();
  return stage
    .getAbsoluteTransform()
    .copy()
    .invert()
    .point({ x: stage.width() / 2, y: stage.height() / 2 });
};

/** The picture shown at most this wide, in the canvas. */
const SHOWN_WIDTH = 360;

const pictureSize = (url: string) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const picture = new window.Image();
    picture.onload = () =>
      resolve({ width: picture.naturalWidth, height: picture.naturalHeight });
    picture.onerror = reject;
    picture.src = url;
  });

/**
 * Puts a picture on the canvas, centered where it is asked to, or in the middle of the view.
 * The file stays in the page: it is shown from an address that only this page knows.
 */
export const addPicture = async (
  instance: Weave,
  source: File | string,
  at?: { x: number; y: number },
  offset = 0,
) => {
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  const size = await pictureSize(url);
  const scale = Math.min(1, SHOWN_WIDTH / size.width);
  const width = size.width * scale;
  const height = size.height * scale;
  const center = at ?? viewCenter(instance);
  instance.triggerAction("imageTool", {
    type: WEAVE_IMAGE_TOOL_UPLOAD_TYPE.IMAGE_URL,
    image: { url, width, height },
    position: {
      x: center.x - width / 2 + offset,
      y: center.y - height / 2 + offset,
    },
  });
};

/** The first frame of a video, as a picture to stand for it until it plays. */
const videoPoster = (url: string) =>
  new Promise<{ poster: string; width: number; height: number }>(
    (resolve, reject) => {
      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      video.onloadeddata = () => {
        video.currentTime = Math.min(0.1, video.duration / 2);
      };
      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")?.drawImage(video, 0, 0);
        resolve({
          poster: canvas.toDataURL("image/jpeg", 0.8),
          width: video.videoWidth,
          height: video.videoHeight,
        });
      };
      video.onerror = reject;
      video.src = url;
    },
  );

/** Puts a video the visitor chose on the canvas, in the middle of the view; it stays in the page. */
export const addVideo = async (instance: Weave, file: File) => {
  const url = URL.createObjectURL(file);
  const { poster, width, height } = await videoPoster(url);
  const scale = Math.min(1, SHOWN_WIDTH / width);
  const center = viewCenter(instance);
  instance.triggerAction("videoTool", {
    videoParams: {
      placeholderUrl: poster,
      url,
      width: width * scale,
      height: height * scale,
    },
    position: {
      x: center.x - (width * scale) / 2,
      y: center.y - (height * scale) / 2,
    },
  });
};

/** A command that sets props on every selected node, from the value a control was set to. */
export const setProps =
  (
    props: (
      value: unknown,
      node: { props: Record<string, unknown> },
    ) => Record<string, unknown>,
  ) =>
  ({ instance, selected, value }: FeatureContext) => {
    for (const { instance: konva } of selected) {
      const handler = instance.getNodeHandler<WeaveNode>(
        konva.getAttrs().nodeType,
      );
      // read again from the canvas: the selection holds what the node was before the last change
      const fresh = (instance as Weave)
        .getStage()
        .findOne(`#${konva.getAttrs().id}`);
      if (!handler || !fresh) continue;
      const node = handler.serialize(fresh as never);
      instance.updateNode({
        ...node,
        props: { ...node.props, ...props(value, node) },
      });
    }
  };
