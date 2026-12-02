// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { filterTree } from "./filter-tree";

type Item = { name: string; children?: Item[] };

const tree: Item[] = [
  { name: "Card", children: [{ name: "Title" }, { name: "Photo" }] },
  { name: "Footer" },
  {
    name: "Frame",
    children: [{ name: "Group", children: [{ name: "Title 2" }] }],
  },
];

describe("filterTree", () => {
  it("is all of it without text", () => {
    expect(filterTree(tree, "")).toBe(tree);
    expect(filterTree(tree, "  ")).toBe(tree);
  });

  it("keeps what matches, with what holds it, whatever the case", () => {
    expect(filterTree(tree, "title")).toEqual([
      { name: "Card", children: [{ name: "Title" }] },
      {
        name: "Frame",
        children: [{ name: "Group", children: [{ name: "Title 2" }] }],
      },
    ]);
  });

  it("keeps all that is in an item that matches", () => {
    expect(filterTree(tree, "card")).toEqual([tree[0]]);
  });

  it("is nothing when nothing matches", () => {
    expect(filterTree(tree, "zzz")).toEqual([]);
  });
});
