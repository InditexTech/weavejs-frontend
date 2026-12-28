// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type Konva from "konva";

/** In canvas units, so it looks the same whatever the zoom of who takes it. */
export const THUMBNAIL_FRAME_TITLE_SIZE = 32;
const TITLE_MARGIN = 5;

/**
 * Frame titles keep their size on screen, so a copy of the stage has them as
 * big as the zoom of the user made them. Gives them a fixed size.
 */
export const fixFrameTitles = (stage: Konva.Stage) => {
  for (const title of stage.find<Konva.Text>("Text")) {
    const frame = title.getParent()?.getParent();
    if (!title.id().endsWith("-title") || !frame) continue;
    if (frame.getAttrs().nodeType !== "frame") continue;

    const height = THUMBNAIL_FRAME_TITLE_SIZE + 2 * TITLE_MARGIN;
    title.fontSize(THUMBNAIL_FRAME_TITLE_SIZE);
    title.y(-height);
    title.height(height);

    // the frame clips to the size the title had
    const group = frame as Konva.Group;
    const top = group.clipY();
    if (top === undefined || top <= -height) continue;
    group.clipHeight(group.clipHeight() + top + height);
    group.clipY(-height);
    group.clipWidth(Math.max(group.clipWidth(), title.width()));
  }
};

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

/** WebP, or JPEG where the browser cannot write it, on a white background. */
export const encodeThumbnail = async (source: HTMLCanvasElement) => {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;

  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0);

  const webp = await toBlob(canvas, "image/webp");
  // an unsupported type gives a PNG instead of failing
  return webp?.type === "image/webp" ? webp : toBlob(canvas, "image/jpeg");
};
