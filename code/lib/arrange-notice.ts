// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  WeaveArrangeRefusal,
  WeaveArrangeSkipReason,
  WeaveArrangeSkipped,
  WeaveNodesArrangedEvent,
} from "@inditextech/weave-sdk";

const SKIPPED: Record<WeaveArrangeSkipReason, [string, string]> = {
  "not-found": ["missing element", "missing elements"],
  locked: ["locked element", "locked elements"],
  hidden: ["hidden element", "hidden elements"],
  "fixed-type": [
    "connector, measure or comment",
    "connectors, measures or comments",
  ],
  "held-by-user": [
    "element in use by someone else",
    "elements in use by others",
  ],
  "not-resizable": [
    "element that can't be resized",
    "elements that can't be resized",
  ],
};

export const ARRANGE_REFUSALS: Record<WeaveArrangeRefusal, string> = {
  busy: "An element is busy. Try again when it finishes.",
  "invalid-reference":
    "That element can't be used as reference. Pick another one.",
  "block-needs-reference":
    "To move elements together, align them to a frame or to one element.",
  "not-enough-nodes":
    "Select two or more elements that can move, or one inside a frame.",
  "different-containers":
    "Elements must share a frame or group, or each be directly inside a frame.",
  "not-in-frame": "Every element must be directly inside a frame.",
  "no-direction": "These elements can't be arranged in that direction.",
  "invalid-gap": "Enter a number for the space between elements.",
  "invalid-size": "Enter a width or height above zero.",
  "no-dimension": "Choose width, height or both.",
  "no-layout": "Choose how to arrange the elements.",
  "invalid-columns": "Enter a whole number of columns, 1 or more.",
  "invalid-order": "These elements can't be arranged in that order.",
};

/** What stayed in place after an arrange, or null when everything took part. */
export function describeSkipped(
  skipped: WeaveArrangeSkipped[],
  operation?: WeaveNodesArrangedEvent["operation"],
): string | null {
  if (skipped.length === 0) return null;

  const counts = new Map<WeaveArrangeSkipReason, number>();
  for (const { reason } of skipped) {
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }

  const parts = [...counts].map(
    ([reason, count]) => `${count} ${SKIPPED[reason][count === 1 ? 0 : 1]}`,
  );

  const kept =
    operation === "match-size" ? "Kept their size" : "Stayed in place";

  return `${kept}: ${parts.join(", ")}.`;
}
