// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import Konva from "konva";
import type { Weave, WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import { cameraBetween, easeInOut, type Camera } from "@/lib/camera";

const TRIP_MS = 600;
const OUTLINE_MS = 700;

let stop: (() => void) | null = null;

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function getZoom(instance: Weave) {
  return instance.getPlugin<WeaveStageZoomPlugin>("stageZoom");
}

function cameraOf(instance: Weave): Camera {
  const stage = instance.getStage();
  return { x: stage.x(), y: stage.y(), scale: stage.scaleX() };
}

function look(instance: Weave, { x, y, scale }: Camera) {
  const stage = instance.getStage();
  stage.position({ x, y });
  getZoom(instance)?.setZoom(scale, false);
  instance.emitEvent("onStageMove", undefined);
  stage.batchDraw();
}

/** Moves the view to a camera, until the user takes over the canvas. */
function glide(instance: Weave, to: Camera, onArrive?: () => void) {
  stop?.();

  const stage = instance.getStage();
  const container = stage.container();
  const from = cameraOf(instance);
  const view = { width: stage.width(), height: stage.height() };
  let frame = 0;
  let startedAt: number | null = null;

  const cancel = () => {
    cancelAnimationFrame(frame);
    container.removeEventListener("wheel", cancel, true);
    container.removeEventListener("pointerdown", cancel, true);
    stop = null;
  };

  if (reducedMotion()) {
    look(instance, to);
    onArrive?.();
    return;
  }

  const step = (now: number) => {
    startedAt ??= now;
    const t = Math.min(1, (now - startedAt) / TRIP_MS);
    look(instance, cameraBetween(from, to, easeInOut(t), view));
    if (t < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    cancel();
    onArrive?.();
  };

  container.addEventListener("wheel", cancel, true);
  container.addEventListener("pointerdown", cancel, true);
  stop = cancel;
  frame = requestAnimationFrame(step);
}

/** Draws the outline of a frame once, to say which one was gone to. */
function drawOutline(instance: Weave, frameId: string) {
  const stage = instance.getStage();
  const node = stage.findOne(`#${frameId}`);
  if (!node || reducedMotion()) return;

  const box = node.getClientRect({ relativeTo: stage, skipShadow: true });
  const length = 2 * (box.width + box.height);
  const layer = new Konva.Layer({ listening: false });
  const outline = new Konva.Rect({
    ...box,
    stroke: "#1a1a1a",
    strokeWidth: 2 / stage.scaleX(),
    dash: [length, length],
    dashOffset: length,
  });
  layer.add(outline);
  stage.add(layer);

  new Konva.Tween({
    node: outline,
    duration: OUTLINE_MS / 1000,
    dashOffset: 0,
    easing: Konva.Easings.EaseOut,
    onFinish: () => setTimeout(() => layer.destroy(), 200),
  }).play();
}

/** Takes the view to a frame. Returns the view it left, or `null` if it can't. */
export function flyToFrame(instance: Weave, frameId: string): Camera | null {
  const zoom = getZoom(instance);
  if (!zoom || !instance.getStage().findOne(`#${frameId}`)) return null;

  stop?.();
  const from = cameraOf(instance);
  // the plugin knows where a fitted frame ends up: look, and come back to travel
  zoom.fitToNodes([frameId]);
  const to = cameraOf(instance);
  look(instance, from);
  glide(instance, to, () => drawOutline(instance, frameId));

  return from;
}

export const flyHome = (instance: Weave, home: Camera) => glide(instance, home);
