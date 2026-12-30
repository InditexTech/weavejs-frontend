// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { getPageSizeLabel } from "./page-area-label";

describe("getPageSizeLabel", () => {
  it("gives the size and the ratio", () => {
    expect(getPageSizeLabel({ width: 3840, height: 2160 })).toBe(
      "3840 × 2160 · 16:9",
    );
  });

  it("leaves out a ratio nobody would recognise", () => {
    expect(getPageSizeLabel({ width: 2480, height: 3508 })).toBe("2480 × 3508");
  });
});
