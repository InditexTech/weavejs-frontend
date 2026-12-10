// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  clampSidebarWidth,
  ROOM_FLOAT_GAP,
  ROOM_LEFT_WIDTH,
  ROOM_RAIL_WIDTH,
  ROOM_RIGHT_WIDTH,
  ROOM_SIDEBAR_MAX_WIDTH,
  ROOM_SIDEBAR_MIN_WIDTH,
  ROOM_TOOLS_HEIGHT,
  ROOM_TOOLS_RESERVE,
  sidebarInsets,
  stackedAbove,
} from "./room-layout";

const css = readFileSync(
  path.resolve(__dirname, "../src/routes/globals.css"),
  "utf8",
);

const variable = (name: string) => {
  const match = new RegExp(`--${name}:\\s*(\\d+)px`).exec(css);
  return match ? Number(match[1]) : undefined;
};

describe("the measures of the room page", () => {
  it("are the same in the CSS variables and in the code", () => {
    expect(variable("room-tools-h")).toBe(ROOM_TOOLS_HEIGHT);
    expect(variable("room-float-gap")).toBe(ROOM_FLOAT_GAP);
  });

  it("keep the bar of tools a gap from the bottom", () => {
    expect(ROOM_TOOLS_RESERVE).toBe(ROOM_TOOLS_HEIGHT + ROOM_FLOAT_GAP);
  });
});

describe("what is stacked at the bottom centre", () => {
  it("is pushed up by the height of what is under it and a gap", () => {
    expect(stackedAbove(124)).toBe(124 + ROOM_FLOAT_GAP);
  });

  it("is not pushed by what is not there", () => {
    expect(stackedAbove(0)).toBe(0);
  });
});

describe("the sidebars that are open", () => {
  const closed = { leftSidebarOpen: false, rightSidebarOpen: false };

  it("take nothing from the room when they are closed", () => {
    expect(sidebarInsets(closed)).toEqual({ left: 0, right: 0 });
  });

  it("take the strip and the panel at the left, and the sidebar at the right, when docked", () => {
    expect(
      sidebarInsets({ leftSidebarOpen: true, rightSidebarOpen: true }),
    ).toEqual({
      left: ROOM_RAIL_WIDTH + ROOM_LEFT_WIDTH,
      right: ROOM_RIGHT_WIDTH,
    });
    expect(sidebarInsets({ ...closed, rightSidebarOpen: true })).toEqual({
      left: 0,
      right: ROOM_RIGHT_WIDTH,
    });
  });

  it("take the width the user chose", () => {
    expect(
      sidebarInsets({
        leftSidebarOpen: true,
        rightSidebarOpen: true,
        leftWidth: 300,
        rightWidth: 400,
      }),
    ).toEqual({ left: ROOM_RAIL_WIDTH + 300, right: 400 });
  });

  it("take nothing at the left when they float, and a gap at each side of the one at the right", () => {
    expect(
      sidebarInsets({
        layoutMode: "floating",
        leftSidebarOpen: true,
        rightSidebarOpen: true,
      }),
    ).toEqual({ left: 0, right: ROOM_RIGHT_WIDTH + ROOM_FLOAT_GAP * 2 });
    expect(sidebarInsets({ layoutMode: "floating", ...closed })).toEqual({
      left: 0,
      right: 0,
    });
  });
});

describe("the width of a sidebar", () => {
  it("is kept between the least and the most", () => {
    expect(clampSidebarWidth(100)).toBe(ROOM_SIDEBAR_MIN_WIDTH);
    expect(clampSidebarWidth(9999)).toBe(ROOM_SIDEBAR_MAX_WIDTH);
    expect(clampSidebarWidth(300)).toBe(300);
  });

  it("starts within those limits", () => {
    for (const width of [ROOM_LEFT_WIDTH, ROOM_RIGHT_WIDTH]) {
      expect(clampSidebarWidth(width)).toBe(width);
    }
  });
});
