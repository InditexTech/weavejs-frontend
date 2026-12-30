// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { defaultColumns, getLayoutOptions } from "./arrange-layout";

const groups = [
  { count: 11, width: 500 },
  { count: 3, width: 800 },
];

describe("defaultColumns", () => {
  it("makes the largest group as square as it can be", () => {
    expect(defaultColumns(groups)).toBe(4);
  });

  it("has one column with nothing to arrange", () => {
    expect(defaultColumns([])).toBe(1);
  });
});

describe("getLayoutOptions", () => {
  it("leaves the columns to the library between the elements", () => {
    const options = getLayoutOptions({
      kind: "grid",
      reference: "selection",
      groups,
    });

    expect(options.columns).toBeUndefined();
    expect(options.maxWidth).toBeUndefined();
  });

  it("gives columns inside a frame, so the grid does not wrap", () => {
    const options = getLayoutOptions({
      kind: "grid",
      reference: "parent",
      groups,
    });

    expect(options.columns).toBe(4);
  });

  it("keeps the typed columns and gap", () => {
    const options = getLayoutOptions({
      kind: "grid",
      reference: "parent",
      groups,
      columns: 2,
      gap: 8,
    });

    expect(options).toMatchObject({ columns: 2, gap: 8 });
  });

  it("wraps rows at the widest width the elements span", () => {
    const options = getLayoutOptions({
      kind: "rows",
      reference: "selection",
      groups,
      columns: 2,
    });

    expect(options.maxWidth).toBe(800);
    expect(options.columns).toBeUndefined();
  });

  it("lets the frame set the width of rows", () => {
    const options = getLayoutOptions({
      kind: "rows",
      reference: "parent",
      groups,
    });

    expect(options.maxWidth).toBeUndefined();
    expect(options.columns).toBeUndefined();
  });

  it("gives masonry the typed columns and gap, and no widths", () => {
    const options = getLayoutOptions({
      kind: "masonry",
      reference: "selection",
      groups,
      columns: 2,
      gap: 8,
    });

    expect(options).toEqual({
      layout: "masonry",
      reference: "selection",
      columns: 2,
      gap: 8,
    });
  });

  it("leaves justified rows without columns", () => {
    const options = getLayoutOptions({
      kind: "justified",
      reference: "parent",
      groups,
      columns: 2,
    });

    expect(options).toEqual({
      layout: "justified",
      reference: "parent",
      gap: undefined,
    });
  });
});
