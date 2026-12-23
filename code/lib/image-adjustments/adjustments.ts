// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave, WeaveImageAdjustments } from "@inditextech/weave-sdk";
import type { WeaveImageNode, WeaveNode } from "@inditextech/weave-sdk";
import type {
  WeaveElementInstance,
  WeaveStateElement,
} from "@inditextech/weave-types";
import type Konva from "konva";
import { v4 as uuidv4 } from "uuid";
import { NEUTRAL_ADJUSTMENTS } from "./constants";
import { addImageCopy, keepSelectable } from "./copy";

const THUMBNAIL_WIDTH = 200;

const IMAGE_PROPS = [
  "imageURL",
  "imageId",
  "adjustments",
  "originalImageId",
  "originalImageURL",
] as const;

export type ImageSnapshot = Partial<
  Record<(typeof IMAGE_PROPS)[number], unknown>
>;

export type UploadAdjustedImage = (
  imageId: string,
  file: File,
  parentImageId?: string,
) => Promise<{ imageId: string; imageURL: string }>;

export type ApplyResult =
  | { status: "applied"; imageURL: string }
  | { status: "copied"; copyId: string }
  | { status: "reset" }
  | { status: "unchanged" }
  | { status: "discarded" };

export const withDefaults = (
  values?: Partial<WeaveImageAdjustments> | null,
): WeaveImageAdjustments => ({ ...NEUTRAL_ADJUSTMENTS, ...values });

export const sameAdjustments = (
  a?: Partial<WeaveImageAdjustments> | null,
  b?: Partial<WeaveImageAdjustments> | null,
) => {
  const first = withDefaults(a);
  const second = withDefaults(b);
  const recolorKey = ({ recolor }: WeaveImageAdjustments) =>
    recolor?.type === "tint"
      ? `tint:${recolor.color.toLowerCase()}`
      : (recolor?.type ?? "none");

  return (
    first.sharpness === second.sharpness &&
    first.brightness === second.brightness &&
    first.contrast === second.contrast &&
    first.saturation === second.saturation &&
    first.temperature === second.temperature &&
    !!first.negate === !!second.negate &&
    recolorKey(first) === recolorKey(second)
  );
};

/** The element on the canvas, and the image node the SDK works with. */
export const getAdjustTarget = (instance: Weave, nodeId: string) => {
  const node = instance.getStage().findOne(`#${nodeId}`) as
    Konva.Group | undefined;
  if (!node) return undefined;

  const imageNode =
    node.getAttrs().nodeType === "image-with-title"
      ? (node.findOne(`#${nodeId}-img`) as Konva.Group | undefined)
      : node;
  if (!imageNode) return undefined;

  return { node, imageNode };
};

const serialize = (instance: Weave, node: Konva.Group) =>
  instance
    .getNodeHandler<WeaveNode>(node.getAttrs().nodeType)
    ?.serialize(node as WeaveElementInstance) as WeaveStateElement | undefined;

const setImageProps = (props: Record<string, unknown>, next: ImageSnapshot) => {
  for (const key of IMAGE_PROPS) {
    if (next[key] === undefined) {
      delete props[key];
    } else {
      props[key] = next[key];
    }
  }
};

/** Replaces the picture properties of the element; the omitted ones are removed. */
const writeImageProps = (
  instance: Weave,
  node: Konva.Group,
  next: ImageSnapshot,
) => {
  const state = serialize(instance, node);
  if (!state) return;

  const props: Record<string, unknown> = { ...state.props };
  setImageProps(props, next);
  keepSelectable(props);

  instance.updateNode({ ...state, props } as WeaveStateElement);
};

const readImageProps = (node: Konva.Group): ImageSnapshot => {
  const attrs = node.getAttrs();
  return Object.fromEntries(
    IMAGE_PROPS.filter((key) => attrs[key] !== undefined).map((key) => [
      key,
      attrs[key],
    ]),
  );
};

export const resetAdjustments = (instance: Weave, nodeId: string) => {
  const target = getAdjustTarget(instance, nodeId);
  const attrs = target?.node.getAttrs();
  if (!target || !attrs?.originalImageURL) return false;

  writeImageProps(instance, target.node, {
    imageURL: attrs.originalImageURL,
    imageId: attrs.originalImageId,
  });

  return true;
};

export const createThumbnail = async (blob: Blob) => {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(THUMBNAIL_WIDTH, bitmap.width);
  canvas.height = Math.round((bitmap.height * canvas.width) / bitmap.width);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL(blob.type);
};

/** Gives the element, or a copy of it, another picture. */
export const replaceImage = ({
  instance,
  nodeId,
  startURL,
  next,
  copy,
}: {
  instance: Weave;
  nodeId: string;
  /** The picture the new one was made from. */
  startURL: string;
  next: ImageSnapshot;
  copy: boolean;
}): ApplyResult => {
  // the element may have been removed or given another picture meanwhile
  const current = getAdjustTarget(instance, nodeId);
  if (current?.node.getAttrs().imageURL !== startURL) {
    return { status: "discarded" };
  }

  if (copy) {
    const copyId = addImageCopy(instance, current.node, (props) =>
      setImageProps(props, next),
    );
    return copyId ? { status: "copied", copyId } : { status: "discarded" };
  }

  writeImageProps(instance, current.node, next);

  return { status: "applied", imageURL: next.imageURL as string };
};

export const applyAdjustments = async ({
  instance,
  nodeId,
  values,
  upload,
  copy = false,
}: {
  instance: Weave;
  nodeId: string;
  values: WeaveImageAdjustments;
  upload: UploadAdjustedImage;
  /** Leaves the image as it is, and puts the result in a new one beside it. */
  copy?: boolean;
}): Promise<ApplyResult> => {
  const target = getAdjustTarget(instance, nodeId);
  const imageHandler = instance.getNodeHandler<WeaveImageNode>("image");
  if (!target || !imageHandler) return { status: "discarded" };

  const copyWith = (node: Konva.Group, next: ImageSnapshot): ApplyResult => {
    const copyId = addImageCopy(instance, node, (props) =>
      setImageProps(props, next),
    );
    return copyId ? { status: "copied", copyId } : { status: "discarded" };
  };

  if (sameAdjustments(values, NEUTRAL_ADJUSTMENTS)) {
    const attrs = target.node.getAttrs();
    if (copy) {
      return attrs.originalImageURL
        ? copyWith(target.node, {
            imageURL: attrs.originalImageURL,
            imageId: attrs.originalImageId,
          })
        : { status: "unchanged" };
    }
    return resetAdjustments(instance, nodeId)
      ? { status: "reset" }
      : { status: "unchanged" };
  }

  const previous = readImageProps(target.node);
  const startURL = previous.imageURL as string;
  // a copy is an image of its own, not a version of this one
  const parentImageId = copy
    ? undefined
    : ((previous.originalImageId ?? previous.imageId) as string | undefined);

  const blob = await imageHandler.renderAdjustedImage(target.imageNode, values);
  const extension = blob.type.split("/")[1] ?? "png";
  const uploaded = await upload(
    uuidv4(),
    new File([blob], `adjusted.${extension}`, { type: blob.type }),
    parentImageId,
  );

  // the element may have been removed or given another picture meanwhile
  const current = getAdjustTarget(instance, nodeId);
  if (current?.node.getAttrs().imageURL !== startURL) {
    return { status: "discarded" };
  }

  try {
    imageHandler.saveImageFallback(
      { id: nodeId, imageId: uploaded.imageId },
      await createThumbnail(blob),
    );
  } catch (error) {
    console.error("Couldn't save the image thumbnail", error);
  }

  const picture = {
    imageURL: uploaded.imageURL,
    imageId: uploaded.imageId,
  };
  if (copy) return copyWith(current.node, picture);

  writeImageProps(instance, current.node, {
    ...picture,
    adjustments: values,
    originalImageId: parentImageId,
    originalImageURL: previous.originalImageURL ?? startURL,
  });

  return { status: "applied", imageURL: uploaded.imageURL };
};
