// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  Weave,
  WeaveCopyPasteNodesPlugin,
  WeaveStageZoomPlugin,
} from "@inditextech/weave-sdk";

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
 * Pastes at a point without moving the camera. The SDK fits the view to the pasted nodes
 * right before it emits onPaste, so the camera is put back when that event arrives.
 */
export async function pasteKeepingCamera(
  instance: Weave,
  plugin: WeaveCopyPasteNodesPlugin,
  pointer: Point,
  stagePoint: Point,
): Promise<void> {
  const stage = instance.getStage();
  const scale = stage.scaleX();
  const position = { x: stage.x(), y: stage.y() };

  const restore = () => {
    instance.removeEventListener("onPaste", restore);
    instance
      .getPlugin<WeaveStageZoomPlugin>("stageZoom")
      ?.setZoom(scale, false);
    stage.position(position);
  };

  instance.addEventListener("onPaste", restore);
  try {
    await plugin.paste(pointer, stagePoint);
  } catch (error) {
    instance.removeEventListener("onPaste", restore);
    throw error;
  }
}
