// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { versionsText } from "./versions-text";

const packages = [
  { name: "@scope/a", version: "1.0.0" },
  { name: "@scope/b", version: "2.1.0" },
];

describe("versionsText", () => {
  it("lists one package per line", () => {
    expect(versionsText(packages)).toBe("@scope/a v1.0.0\n@scope/b v2.1.0");
  });

  it("is empty without packages", () => {
    expect(versionsText([])).toBe("");
  });
});
