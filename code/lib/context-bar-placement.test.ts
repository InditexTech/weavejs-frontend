// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import {
  CONTEXT_BAR_ABOVE,
  CONTEXT_BAR_BELOW,
  contextBarArea,
  placeContextBar,
} from "./context-bar-placement";

// the canvas fills a window of 1600x900 between the sidebars, which are not in it
const canvas = { x: 0, y: 0, width: 1600, height: 900 };

describe("contextBarArea", () => {
  it("stays inside the rulers", () => {
    const plain = contextBarArea({ canvas });
    const area = contextBarArea({ canvas, rulerSize: 20 });
    expect(area).toEqual({
      x: plain.x + 20,
      y: plain.y + 20,
      width: plain.width - 20,
      height: plain.height - 20,
    });
  });

  it("is the canvas without the bar of tools and a gap", () => {
    expect(contextBarArea({ canvas })).toEqual({
      x: 8,
      y: 8,
      width: 1584,
      height: 900 - 8 - 52,
    });
  });

  it("follows the canvas, which ends where the panels start", () => {
    const area = contextBarArea({
      canvas: { x: 280, y: 0, width: 980, height: 900 },
    });
    expect(area.x).toBe(280 + 8);
    expect(area.width).toBe(980 - 16);
  });

  it("leaves the floating sidebars, which are over the canvas", () => {
    const area = contextBarArea({
      canvas,
      insetLeft: 296,
      insetRight: 356,
    });
    expect(area.x).toBe(296);
    expect(area.width).toBe(1600 - 296 - 356);
  });

  it("leaves the AI prompt, with a gap", () => {
    const area = contextBarArea({ canvas, promptHeight: 124 });
    expect(area.height).toBe(900 - 8 - 52 - 132);
  });

  it("is never negative in a narrow window", () => {
    const area = contextBarArea({
      canvas: { x: 0, y: 0, width: 10, height: 200 },
    });
    expect(area.width).toBe(0);
  });
});

describe("placeContextBar", () => {
  const area = { x: 66, y: 62, width: 1526, height: 790 };
  const size = { width: 300, height: 56 };

  it("docks at the top centre of the area when nothing is selected", () => {
    expect(placeContextBar({ anchor: null, size, area })).toEqual({
      left: 66 + (1526 - 300) / 2,
      top: 62,
      placement: "docked",
    });
  });

  it("stands above the selection, centred on it", () => {
    const anchor = { x: 900, y: 500, width: 100, height: 100 };
    expect(placeContextBar({ anchor, size, area })).toEqual({
      left: 950 - 150,
      top: 500 - CONTEXT_BAR_ABOVE - 56,
      placement: "above",
    });
  });

  it("goes below the selection when there is no room above", () => {
    const anchor = { x: 900, y: 100, width: 100, height: 100 };
    expect(placeContextBar({ anchor, size, area })).toEqual({
      left: 800,
      top: 200 + CONTEXT_BAR_BELOW,
      placement: "below",
    });
  });

  it("docks when the selection leaves no room above or below", () => {
    const anchor = { x: 100, y: 80, width: 1400, height: 760 };
    expect(placeContextBar({ anchor, size, area }).placement).toBe("docked");
  });

  it("docks when the selection is not in view", () => {
    const anchor = { x: 2000, y: 500, width: 100, height: 100 };
    expect(placeContextBar({ anchor, size, area }).placement).toBe("docked");
    const above = { x: 900, y: -400, width: 100, height: 100 };
    expect(placeContextBar({ anchor: above, size, area }).placement).toBe(
      "docked",
    );
  });

  it("keeps inside the area at the left and at the right", () => {
    const atLeft = { x: 70, y: 500, width: 20, height: 20 };
    expect(placeContextBar({ anchor: atLeft, size, area }).left).toBe(66);

    const atRight = { x: 1580, y: 500, width: 10, height: 20 };
    expect(placeContextBar({ anchor: atRight, size, area }).left).toBe(
      66 + 1526 - 300,
    );
  });

  it("is in whole pixels", () => {
    const anchor = { x: 900.4, y: 500.6, width: 101.3, height: 100.2 };
    const placed = placeContextBar({
      anchor,
      size: { width: 301, height: 57 },
      area,
    });
    expect(Number.isInteger(placed.left)).toBe(true);
    expect(Number.isInteger(placed.top)).toBe(true);
    const docked = placeContextBar({
      anchor: null,
      size: { width: 301, height: 57 },
      area,
    });
    expect(Number.isInteger(docked.left)).toBe(true);
  });

  it("starts at the left of the area when it is wider than the area", () => {
    const wide = { width: 2000, height: 56 };
    const anchor = { x: 900, y: 500, width: 100, height: 100 };
    expect(placeContextBar({ anchor, size: wide, area }).left).toBe(66);
  });

  it("stands where a sidebar leaves room for it", () => {
    const withPanel = contextBarArea({
      canvas: { x: 280, y: 0, width: 1320, height: 900 },
    });
    const anchor = { x: 300, y: 500, width: 40, height: 40 };
    const placed = placeContextBar({ anchor, size, area: withPanel });
    expect(placed.left).toBe(288);
  });
});
