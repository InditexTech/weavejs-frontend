// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { WeaveArrangeReference } from "@inditextech/weave-sdk";

/** What the elements are aligned to: each other, their frames or one of them. */
export type AlignTarget = "selection" | "parent" | "element";

export function toReference(
  target: AlignTarget,
  anchorId: string | null,
): WeaveArrangeReference | undefined {
  if (target === "parent") return "parent";
  if (target === "element" && anchorId) return { nodeId: anchorId };
  // nothing keeps the default: the selection, or the frame of a lone element
  return undefined;
}
