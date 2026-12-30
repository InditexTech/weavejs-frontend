// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { WeaveArrangeNodesOptions } from "@inditextech/weave-sdk";

export type LayoutKind = "grid" | "rows" | "masonry" | "justified";

/** The elements that share a container: how many, and the width they span. */
export type LayoutGroup = { count: number; width: number };

type LayoutSettings = {
  kind: LayoutKind;
  reference: "selection" | "parent";
  groups: LayoutGroup[];
  columns?: number;
  gap?: number;
};

/** The columns a grid has when none are typed: as square as it can be. */
export function defaultColumns(groups: LayoutGroup[]) {
  return Math.ceil(Math.sqrt(Math.max(1, ...groups.map(({ count }) => count))));
}

export function getLayoutOptions({
  kind,
  reference,
  groups,
  columns,
  gap,
}: LayoutSettings): WeaveArrangeNodesOptions {
  // the library takes the column width, or the row height, from the elements
  if (kind === "masonry") {
    return { layout: "masonry", reference, gap, columns };
  }
  if (kind === "justified") return { layout: "justified", reference, gap };

  const options: WeaveArrangeNodesOptions = {
    layout: "grid",
    reference,
    gap,
  };

  if (kind === "grid") {
    // inside a frame the library wraps rows unless it gets a number of columns
    const needed = reference === "parent" ? defaultColumns(groups) : undefined;
    return { ...options, columns: columns ?? needed };
  }

  // a frame gives rows their width; otherwise they keep the one they span now
  if (reference === "parent") return options;
  const width = Math.max(0, ...groups.map((group) => group.width));
  return { ...options, maxWidth: width };
}
