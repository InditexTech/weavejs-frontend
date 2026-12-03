// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { markdownHeadings } from "./toc";

describe("markdownHeadings", () => {
  it("lists the second and third level headings", () => {
    const md = "# Title\n\n## One\n\ntext\n\n### Sub\n\n## Two words\n";
    expect(markdownHeadings(md)).toEqual([
      { id: "one", title: "One", level: 2 },
      { id: "sub", title: "Sub", level: 3 },
      { id: "two-words", title: "Two words", level: 2 },
    ]);
  });

  it("ignores headings inside code fences", () => {
    const md = "## Real\n\n```\n## Not a heading\n```\n";
    expect(markdownHeadings(md)).toEqual([
      { id: "real", title: "Real", level: 2 },
    ]);
  });

  it("is empty without headings", () => {
    expect(markdownHeadings("just text")).toEqual([]);
  });
});
