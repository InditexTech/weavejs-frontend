// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { penBarInsets } from "./placement";

const closed = { leftSidebarOpen: false, rightSidebarOpen: false };

describe("penBarInsets", () => {
  it("uses the whole room while the sidebars are closed", () => {
    expect(penBarInsets({ ...closed })).toEqual({
      insetLeft: 0,
      insetRight: 0,
      insetBottom: 0,
    });
  });

  it("keeps clear of the sidebar at the right while it is open", () => {
    expect(penBarInsets({ ...closed, rightSidebarOpen: true })).toMatchObject({
      insetLeft: 0,
      insetRight: 420,
    });
  });

  it("keeps clear of the sidebar at the left while it is open", () => {
    expect(penBarInsets({ ...closed, leftSidebarOpen: true })).toMatchObject({
      insetLeft: 360,
      insetRight: 0,
    });
  });

  it("keeps clear of the floating sidebars, which sit off the edge", () => {
    expect(
      penBarInsets({
        layoutMode: "floating",
        leftSidebarOpen: true,
        rightSidebarOpen: true,
      }),
    ).toMatchObject({ insetLeft: 430, insetRight: 428 });
  });

  it("keeps above the AI prompt, with a gap", () => {
    expect(penBarInsets({ ...closed, promptHeight: 124 }).insetBottom).toBe(
      132,
    );
  });

  it("does not lift the bar when there is no prompt", () => {
    expect(penBarInsets({ ...closed, promptHeight: 0 }).insetBottom).toBe(0);
  });
});
