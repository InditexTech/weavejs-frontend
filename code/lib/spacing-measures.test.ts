// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { getSpacingSpans, isInside } from "./spacing-measures";

const box = (x: number, y: number, width: number, height: number) => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
];

const BOXES = [box(100, 0, 20, 10), box(0, 0, 10, 30), box(40, 10, 40, 10)];

const distances = (mode: "gaps" | "centers" | "starts" | "ends") =>
  getSpacingSpans(BOXES, "horizontal", mode, 5).map((span) => span.distance);

describe("getSpacingSpans", () => {
  it("measures what each mode makes equal, in order", () => {
    expect(distances("gaps")).toEqual([30, 20]);
    expect(distances("centers")).toEqual([55, 50]);
    expect(distances("starts")).toEqual([40, 60]);
    expect(distances("ends")).toEqual([70, 40]);
  });

  it("draws the line past the lowest box", () => {
    const [span] = getSpacingSpans(BOXES, "horizontal", "gaps", 5);

    expect(span.from).toEqual({ x: 10, y: 35 });
    expect(span.to).toEqual({ x: 40, y: 35 });
  });

  it("measures down the other axis", () => {
    const [span] = getSpacingSpans(
      [box(0, 0, 10, 10), box(0, 25, 30, 10)],
      "vertical",
      "gaps",
      5,
    );

    expect(span.distance).toBe(15);
    expect(span.from).toEqual({ x: 35, y: 10 });
  });

  it("has nothing to show for one box", () => {
    expect(getSpacingSpans([BOXES[0]], "horizontal", "gaps", 5)).toEqual([]);
  });
});

describe("isInside", () => {
  it("tells whether a point is in a box", () => {
    expect(isInside({ x: 5, y: 5 }, box(0, 0, 10, 10))).toBe(true);
    expect(isInside({ x: 15, y: 5 }, box(0, 0, 10, 10))).toBe(false);
  });
});
