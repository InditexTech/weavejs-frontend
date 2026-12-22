// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { WeaveCopyPasteNodesPlugin } from "@inditextech/weave-sdk";

export type Point = { x: number; y: number };

export type PasteStage = {
  getPointerPosition: () => Point | null | undefined;
  width: () => number;
  height: () => number;
  x: () => number;
  y: () => number;
  scaleX: () => number;
  scaleY: () => number;
};

export type PastePoints = { pointer: Point; stagePoint: Point };

/**
 * Where "Paste at pointer" puts the clipboard: the pointer on the canvas, and the same
 * point in stage coordinates. A pointer that is unknown or outside the canvas falls back
 * to the centre of the view.
 */
export function getPastePoints(stage: PasteStage): PastePoints {
  const width = stage.width();
  const height = stage.height();
  const position = stage.getPointerPosition();

  const inside =
    !!position &&
    position.x >= 0 &&
    position.y >= 0 &&
    position.x <= width &&
    position.y <= height;

  const pointer =
    inside && position ? position : { x: width / 2, y: height / 2 };

  return {
    pointer,
    stagePoint: {
      x: (pointer.x - stage.x()) / stage.scaleX(),
      y: (pointer.y - stage.y()) / stage.scaleY(),
    },
  };
}

/**
 * Pastes at a point. The SDK puts the nodes on the point, on the canvas or inside a
 * frame, and `fit: false` keeps the camera where it is.
 */
export async function pasteAtPoint(
  plugin: WeaveCopyPasteNodesPlugin,
  pointer: Point,
  stagePoint: Point,
): Promise<void> {
  await plugin.paste(pointer, stagePoint, { fit: false });
}
