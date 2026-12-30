// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { describeSkipped } from "./arrange-notice";

describe("describeSkipped", () => {
  it("says nothing when nothing was skipped", () => {
    expect(describeSkipped([])).toBeNull();
  });

  it("counts the elements by reason", () => {
    expect(
      describeSkipped([
        { id: "a", reason: "locked" },
        { id: "b", reason: "locked" },
        { id: "c", reason: "fixed-type" },
      ]),
    ).toBe(
      "Stayed in place: 2 locked elements, 1 connector, measure or comment.",
    );
  });
});
