// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { toReference } from "./align-target";

describe("toReference", () => {
  it("keeps the default until there is something to say", () => {
    expect(toReference("selection", "a")).toBeUndefined();
    expect(toReference("element", null)).toBeUndefined();
  });

  it("names the frames or the chosen element", () => {
    expect(toReference("parent", null)).toBe("parent");
    expect(toReference("element", "a")).toEqual({ nodeId: "a" });
  });
});
