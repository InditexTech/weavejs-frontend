// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { cameraBetween } from "./camera";

const view = { width: 1000, height: 500 };
const from = { x: 0, y: 0, scale: 1 };
const to = { x: -300, y: -100, scale: 4 };

describe("cameraBetween", () => {
  it("starts and ends on the given cameras", () => {
    expect(cameraBetween(from, to, 0, view)).toEqual(from);
    expect(cameraBetween(from, to, 1, view)).toEqual(to);
  });

  it("zooms by the same ratio in each half", () => {
    expect(cameraBetween(from, to, 0.5, view).scale).toBe(2);
  });
});
