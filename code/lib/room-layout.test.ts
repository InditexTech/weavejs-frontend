// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ROOM_FLOAT_GAP,
  ROOM_FOOTER_HEIGHT,
  ROOM_HEADER_HEIGHT,
  ROOM_LEFT_WIDTH,
  ROOM_RIGHT_WIDTH,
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
  });

  it("put the floating panels a gap under the header", () => {
    expect(variable("room-float-top")).toBe(
      ROOM_HEADER_HEIGHT + ROOM_FLOAT_GAP,
    );
  });
});
