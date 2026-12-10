// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { hotkeyLabel } from "./hotkey";

describe("hotkeyLabel", () => {
  it("writes the plus key of a chord", () => {
    expect(hotkeyLabel("Mod++")).toMatch(/\+$/);
    expect(hotkeyLabel("Mod++").length).toBeGreaterThan(1);
  });

  it("joins a sequence with a space", () => {
    expect(hotkeyLabel(["G", "T"])).toBe("G T");
  });

  it("writes Escape as Esc", () => {
    expect(hotkeyLabel("Escape")).toBe("Esc");
  });
});
