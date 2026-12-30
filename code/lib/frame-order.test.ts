// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { moveTo, orderFrames } from "./frame-order";

const id = (value: string) => value;

describe("orderFrames", () => {
  it("keeps the order they came in until one is saved", () => {
    expect(orderFrames(["a", "b"], undefined, id)).toEqual(["a", "b"]);
  });

  it("follows the saved order, with new frames at the end", () => {
    expect(orderFrames(["a", "b", "c"], ["b", "gone", "a"], id)).toEqual([
      "b",
      "a",
      "c",
    ]);
  });
});

describe("moveTo", () => {
  it("moves an id and stays within the list", () => {
    expect(moveTo(["a", "b", "c"], "c", 0)).toEqual(["c", "a", "b"]);
    expect(moveTo(["a", "b", "c"], "a", 9)).toEqual(["b", "c", "a"]);
    expect(moveTo(["a", "b"], "x", 0)).toEqual(["a", "b"]);
  });
});
