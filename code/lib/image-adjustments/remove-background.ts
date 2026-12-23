// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave, WeaveImageNode } from "@inditextech/weave-sdk";
import { v4 as uuidv4 } from "uuid";
import { getTask } from "@/api/v2/get-task";
import { postRemoveBackground } from "@/api/v2/post-remove-background";
import {
  createThumbnail,
  getAdjustTarget,
  replaceImage,
  type ApplyResult,
} from "./adjustments";

// the most base64 characters the server takes
const MAX_BASE64 = 15 * 1024 * 1024;
const POLL_MS = 2000;
const TIMEOUT_MS = 3 * 60 * 1000;

const toDataURL = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () =>
      reject(reader.error ?? new Error("The image could not be read"));
    reader.readAsDataURL(blob);
  });

// the server sends every image as a plain stream, so the type is read from it
const sniffType = async (blob: Blob) => {
  const [first, second] = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  if (first === 0xff && second === 0xd8) return "image/jpeg";
  if (first === 0x52 && second === 0x49) return "image/webp";
  return "image/png";
};

// the id of a picture stored in this room, if its address is one
const storedImageId = (url: string, roomId: string) =>
  new RegExp(`/rooms/${roomId}/images/([^/?#]+)$`).exec(url)?.[1];

/** The whole picture, as PNG when the server can take it that large. */
const readImage = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Image download ${response.status}`);
  const blob = await response.blob();

  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
  bitmap.close();

  let contentType = "image/png";
  let dataBase64 = canvas.toDataURL(contentType).split(",")[1];
  if (dataBase64.length > MAX_BASE64) {
    contentType = await sniffType(blob);
    dataBase64 = (await toDataURL(blob)).split(",")[1];
  }
  if (dataBase64.length > MAX_BASE64) {
    throw new Error("Image too large", { cause: "ImageTooLarge" });
  }

  return { dataBase64, contentType };
};

// the image list does not say which job made an image; the task of the job does
const waitForImage = async (roomId: string, jobId: string) => {
  const end = Date.now() + TIMEOUT_MS;

  while (Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    const { status, metadata } = await getTask(roomId, jobId);

    if (status === "completed" && metadata.newImageId) {
      return metadata.newImageId;
    }
    if (status === "failed") break;
  }

  throw new Error("Background removal did not finish");
};

// the server reads its own file; the picture is only sent when it has none, such
// as one brought from another room
const startRemoval = async (
  userId: string,
  clientId: string,
  roomId: string,
  url: string,
) => {
  const storedId = storedImageId(url, roomId);
  if (storedId) {
    try {
      return await postRemoveBackground(userId, clientId, roomId, storedId);
    } catch (error) {
      const status = (error as Error).cause;
      if (status !== 400 && status !== 404) throw error;
    }
  }

  return postRemoveBackground(
    userId,
    clientId,
    roomId,
    uuidv4(),
    await readImage(url),
  );
};

/**
 * Removes the background of the picture and puts the result on the element, or
 * on a copy of it. Size, crop and flip stay; adjustments are part of the new
 * picture.
 */
export const removeImageBackground = async ({
  instance,
  nodeId,
  roomId,
  userId,
  clientId,
  copy = false,
}: {
  instance: Weave;
  nodeId: string;
  roomId: string;
  userId: string;
  clientId: string;
  copy?: boolean;
}): Promise<ApplyResult> => {
  const target = getAdjustTarget(instance, nodeId);
  if (!target) return { status: "discarded" };

  const startURL = target.node.getAttrs().imageURL as string;
  const { jobId } = await startRemoval(userId, clientId, roomId, startURL);

  const imageId = await waitForImage(roomId, jobId);
  const imageURL = `${import.meta.env.VITE_API_V2_ENDPOINT}/weavejs/rooms/${roomId}/images/${imageId}`;

  try {
    const result = await fetch(imageURL);
    instance
      .getNodeHandler<WeaveImageNode>("image")
      ?.saveImageFallback(
        { id: nodeId, imageId },
        await createThumbnail(await result.blob()),
      );
  } catch (error) {
    console.error("Couldn't save the image thumbnail", error);
  }

  return replaceImage({
    instance,
    nodeId,
    startURL,
    next: { imageURL, imageId },
    copy,
  });
};
