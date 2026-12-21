// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";
import {
  getPastePoints,
  pasteKeepingCamera,
  type PasteStage,
} from "./paste-at-pointer";

function stage(pointer: { x: number; y: number } | null): PasteStage {
  return {
    getPointerPosition: () => pointer,
    width: () => 800,
    height: () => 600,
    x: () => 100,
    y: () => 50,
    scaleX: () => 2,
    scaleY: () => 2,
  };
}

describe("getPastePoints", () => {
  it("converts the pointer to stage coordinates", () => {
    expect(getPastePoints(stage({ x: 300, y: 250 }))).toEqual({
      pointer: { x: 300, y: 250 },
      stagePoint: { x: 100, y: 100 },
    });
  });

  it("uses the centre of the view when the pointer is unknown", () => {
    expect(getPastePoints(stage(null))).toEqual({
      pointer: { x: 400, y: 300 },
      stagePoint: { x: 150, y: 125 },
    });
  });

  it("uses the centre of the view when the pointer is outside the canvas", () => {
    expect(getPastePoints(stage({ x: 900, y: 10 })).pointer).toEqual({
      x: 400,
      y: 300,
    });
    expect(getPastePoints(stage({ x: -1, y: 10 })).pointer).toEqual({
      x: 400,
      y: 300,
    });
  });
});

describe("pasteKeepingCamera", () => {
  it("puts the camera back when the SDK emits onPaste", async () => {
    const listeners = new Map<string, () => void>();
    const camera = { x: 10, y: 20, scale: 1.5 };
    const setZoom = vi.fn((scale: number) => {
      camera.scale = scale;
    });
    const konva = {
      scaleX: () => camera.scale,
      x: () => camera.x,
      y: () => camera.y,
      position: (p: { x: number; y: number }) => {
        camera.x = p.x;
        camera.y = p.y;
      },
    };
    const instance = {
      getStage: () => konva,
      getPlugin: () => ({ setZoom }),
      addEventListener: (name: string, cb: () => void) =>
        listeners.set(name, cb),
      removeEventListener: (name: string) => listeners.delete(name),
    };
    const plugin = {
      paste: vi.fn(async () => {
        camera.x = 500;
        camera.y = 600;
        camera.scale = 3;
        listeners.get("onPaste")?.();
      }),
    };

    await pasteKeepingCamera(
      instance as never,
      plugin as never,
      { x: 1, y: 2 },
      { x: 3, y: 4 },
    );

    expect(plugin.paste).toHaveBeenCalledWith({ x: 1, y: 2 }, { x: 3, y: 4 });
    expect(camera).toEqual({ x: 10, y: 20, scale: 1.5 });
    expect(listeners.size).toBe(0);
  });
});
