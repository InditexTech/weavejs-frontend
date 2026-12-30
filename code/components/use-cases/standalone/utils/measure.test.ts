// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { getReading, getScale, isMeasureType } from "./measure";

describe("standalone measures", () => {
  it("averages the references into the scale", () => {
    expect(
      getScale([
        { pixels: 100, real: 10 },
        { pixels: 200, real: 10 },
        { pixels: 999 },
      ]),
    ).toBe(15);
    expect(getScale([{ pixels: 100 }])).toBeUndefined();
  });

  it("reads a reference as the length it was given", () => {
    expect(getReading({ pixels: 100, real: 10 }, 15, "cm")).toEqual({
      unit: "cm",
      unitPerPixel: 10,
    });
  });

  it("reads the others with the scale, or in pixels without one", () => {
    expect(getReading({ pixels: 100 }, 15, "cm")).toEqual({
      unit: "cm",
      unitPerPixel: 15,
    });
    expect(getReading({ pixels: 100 }, undefined, "cm")).toEqual({
      unit: "px",
      unitPerPixel: 1,
    });
  });

  it("counts the old type as a measure", () => {
    expect(isMeasureType("measure")).toBe(true);
    expect(isMeasureType("custom-measure")).toBe(true);
    expect(isMeasureType("rectangle")).toBe(false);
  });
});
