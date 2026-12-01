// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ROOM_FLOAT_GAP,
  ROOM_FLOAT_LEFT,
  ROOM_FOOTER_HEIGHT,
  ROOM_HEADER_HEIGHT,
  ROOM_LEFT_WIDTH,
  ROOM_RIGHT_WIDTH,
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
    expect(variable("room-left-w")).toBe(ROOM_LEFT_WIDTH);
    expect(variable("room-right-w")).toBe(ROOM_RIGHT_WIDTH);
    expect(variable("room-footer-h")).toBe(ROOM_FOOTER_HEIGHT);
    expect(variable("room-toolbar-h")).toBe(ROOM_HEADER_HEIGHT);
    expect(variable("room-float-gap")).toBe(ROOM_FLOAT_GAP);
    expect(variable("room-float-left")).toBe(ROOM_FLOAT_LEFT);
    expect(variable("room-float-top")).toBe(
      ROOM_HEADER_HEIGHT + ROOM_FLOAT_GAP,
    );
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

  it("reach as far as their edge and a gap when they float, the left one after the rail", () => {
    expect(
      sidebarInsets({
        layoutMode: "floating",
        leftSidebarOpen: true,
        rightSidebarOpen: true,
      }),
    ).toEqual({ left: 430, right: 428 });
    expect(sidebarInsets({ layoutMode: "floating", ...closed })).toEqual({
      left: 0,
      right: 0,
    });
  });

  it("take their width from their edge", () => {
    expect(
      sidebarInsets({ leftSidebarOpen: true, rightSidebarOpen: true }),
    ).toEqual({ left: 360, right: 420 });
    expect(sidebarInsets({ ...closed, rightSidebarOpen: true })).toEqual({
      left: 0,
      right: 420,
    });
  });
});
