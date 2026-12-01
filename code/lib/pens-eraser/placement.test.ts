// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { penBarInsets } from "./placement";

const closed = { leftSidebarOpen: false, rightSidebarOpen: false };

describe("penBarInsets", () => {
  it("keeps clear of both sidebars in the fixed layout", () => {
    expect(penBarInsets({ viewType: "fixed", ...closed })).toEqual({
      insetLeft: 360,
      insetRight: 420,
      insetBottom: 0,
    });
    expect(penBarInsets({ viewType: undefined, ...closed })).toEqual({
      insetLeft: 360,
      insetRight: 420,
      insetBottom: 0,
    });
  });

  it("uses the whole canvas in the floating layout", () => {
    expect(penBarInsets({ viewType: "floating", ...closed })).toEqual({
      insetLeft: 0,
      insetRight: 0,
      insetBottom: 0,
    });
  });

  it("keeps clear of the floating sidebar at the right while it is open", () => {
    expect(
      penBarInsets({
        viewType: "floating",
        ...closed,
        rightSidebarOpen: true,
      }),
    ).toMatchObject({ insetLeft: 0, insetRight: 428 });
  });

  it("keeps clear of the floating sidebar at the left, which starts after the rail", () => {
    expect(
      penBarInsets({
        viewType: "floating",
        ...closed,
        leftSidebarOpen: true,
      }),
    ).toMatchObject({ insetLeft: 430, insetRight: 0 });
  });

  it("keeps above the AI prompt, with a gap, wherever the sidebars are", () => {
    for (const viewType of ["floating", "fixed"]) {
      expect(
        penBarInsets({ viewType, ...closed, promptHeight: 124 }).insetBottom,
      ).toBe(132);
    }
  });

  it("does not lift the bar when there is no prompt", () => {
    expect(
      penBarInsets({ viewType: "floating", ...closed, promptHeight: 0 })
        .insetBottom,
    ).toBe(0);
  });
});
