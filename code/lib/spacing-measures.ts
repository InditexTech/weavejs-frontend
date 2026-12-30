// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  WeaveDistributeNodesToolActionAxis,
  WeaveDistributeNodesToolActionMode,
} from "@inditextech/weave-sdk";

export type Point = { x: number; y: number };

/** The corners of a box: top-left, top-right, bottom-right and bottom-left. */
export type Corners = Point[];

export type SpacingSpan = {
  /** Ends of the line that shows the distance. */
  from: Point;
  to: Point;
  /** From each measured point of a box to the line. */
  leaders: [Point, Point][];
  distance: number;
};

/** Where on a box each mode measures from, as a part of its size. */
const PART = { gaps: 0.5, centers: 0.5, starts: 0, ends: 1 };

/**
 * The distances a distribute makes equal between boxes, drawn on a line past
 * them. The boxes may be in a rotated frame: they are measured along their own
 * sides.
 */
export function getSpacingSpans(
  boxes: Corners[],
  axis: WeaveDistributeNodesToolActionAxis,
  mode: WeaveDistributeNodesToolActionMode,
  offset: number,
): SpacingSpan[] {
  if (boxes.length < 2) return [];

  const [origin, right, , bottom] = boxes[0];
  const unit = (to: Point) => {
    const length = Math.hypot(to.x - origin.x, to.y - origin.y) || 1;
    return { x: (to.x - origin.x) / length, y: (to.y - origin.y) / length };
  };
  const along = unit(axis === "horizontal" ? right : bottom);
  const across = unit(axis === "horizontal" ? bottom : right);
  const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
  const at = (u: number, v: number): Point => ({
    x: along.x * u + across.x * v,
    y: along.y * u + across.y * v,
  });

  const spans = boxes
    .map((corners) => {
      const us = corners.map((corner) => dot(corner, along));
      const start = Math.min(...us);
      return {
        start,
        size: Math.max(...us) - start,
        far: Math.max(...corners.map((corner) => dot(corner, across))),
      };
    })
    .sort(
      (a, b) => a.start + a.size * PART[mode] - (b.start + b.size * PART[mode]),
    );
  const line = Math.max(...spans.map((span) => span.far)) + offset;

  return spans.slice(1).map((next, index) => {
    const span = spans[index];
    const from =
      mode === "gaps"
        ? span.start + span.size
        : span.start + span.size * PART[mode];
    const to =
      mode === "gaps" ? next.start : next.start + next.size * PART[mode];

    return {
      from: at(from, line),
      to: at(to, line),
      leaders: [
        [at(from, span.far), at(from, line)],
        [at(to, next.far), at(to, line)],
      ],
      distance: to - from,
    };
  });
}

/** Whether a point is inside the box of four corners. */
export function isInside(point: Point, corners: Corners) {
  const sides = corners.map((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    return (
      (next.x - corner.x) * (point.y - corner.y) -
      (next.y - corner.y) * (point.x - corner.x)
    );
  });
  return (
    sides.every((side) => side >= -0.01) || sides.every((side) => side <= 0.01)
  );
}
