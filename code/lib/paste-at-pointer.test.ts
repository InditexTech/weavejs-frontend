// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";
import {
  getPastePoints,
  pasteAtPoint,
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

describe("pasteAtPoint", () => {
  it("pastes at the point and keeps the camera", async () => {
    const plugin = { paste: vi.fn(async () => {}) };

    await pasteAtPoint(plugin as never, { x: 1, y: 2 }, { x: 3, y: 4 });

    expect(plugin.paste).toHaveBeenCalledWith(
      { x: 1, y: 2 },
      { x: 3, y: 4 },
      { fit: false },
    );
  });
});
