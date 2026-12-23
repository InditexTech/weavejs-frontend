// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("makes an id out of a heading", () => {
    expect(slugify("Data we keep (and why)")).toBe("data-we-keep-and-why");
  });

  it("drops accents and edge dashes", () => {
    expect(slugify("  ¿Qué cookies usamos? ")).toBe("que-cookies-usamos");
  });

  it("gives an empty id for text without letters", () => {
    expect(slugify("***")).toBe("");
  });
});
