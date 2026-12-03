// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { useWeave } from "@inditextech/weave-react";
import { cn } from "@/lib/utils";

/** Space between the selection and the bar. */
const SELECTION_BAR_GAP = 8;
/** How close to the edge of the canvas the corner can get. */
const EDGE = 8;

export type BarPlacement = "top" | "bottom";
export type BarSide = "left" | "right";

type Corner = {
  x: number;
  y: number;
  /** Degrees, the rotation of the selection, or the slope of a line. */
  rotation: number;
};

const NODE_CHANGES = [
  "xChange",
  "yChange",
  "widthChange",
  "heightChange",
  "scaleXChange",
  "scaleYChange",
  "rotationChange",
  "pointsChange",
  "linePointsChange",
]
  .map((name) => `${name}.selectionBar`)
  .join(" ");

const STAGE_CHANGES = [
  "xChange",
  "yChange",
  "scaleXChange",
  "scaleYChange",
  "widthChange",
  "heightChange",
]
  .map((name) => `${name}.selectionBar`)
  .join(" ");

/** What draws a straight line or an arrow, and the attribute that has its points. */
const LINE_POINTS: Record<string, string> = {
  line: "points",
  arrow: "points",
  "stroke-single": "linePoints",
};

/**
 * A line or an arrow is its points, not the box that holds them. The bar stands
 * on the end of it at the side asked for, and runs along it, so it is parallel to
 * the line: its slope is the angle of the bar, kept between -90 and 90 degrees so
 * it is never upside down. `null` for anything else.
 */
function lineAnchor(node: Konva.Node, side: BarSide) {
  const type = node.getAttr("nodeType") ?? node.getAttr("type");
  const attribute = LINE_POINTS[type];
  if (!attribute) return null;
  const points = node.getAttr(attribute);
  if (!Array.isArray(points) || points.length < 4) return null;
  // a stroke of more points is a drawing, not a line
  if (type === "stroke-single" && points.length !== 4) return null;

  const transform = node.getAbsoluteTransform();
  const first = transform.point({ x: points[0], y: points[1] });
  const lastIndex = points.length - 2;
  const last = transform.point({
    x: points[lastIndex],
    y: points[lastIndex + 1],
  });

  // left to right; when it is vertical, bottom to top
  const flip = last.x < first.x || (last.x === first.x && last.y > first.y);
  const start = flip ? last : first;
  const end = flip ? first : last;

  let rotation = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  if (rotation > 90) rotation -= 180;
  if (rotation <= -90) rotation += 180;

  const anchor = side === "right" ? end : start;
  return { x: anchor.x, y: anchor.y, rotation };
}

/**
 * Where the bar stands, in the space of the element it is placed in, and how
 * much it is turned. A single element gives its own right corner, top or
 * bottom, so the bar turns with it; a line gives its end and its slope; several
 * elements give the corner of the box that holds them all, which does not turn.
 * `null` while the selection is out of view.
 */
function useSelectionCorner(
  host: React.RefObject<HTMLElement | null>,
  target: Konva.Node | undefined,
  placement: BarPlacement,
  side: BarSide,
  shiftX: number,
) {
  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);
  const [corner, setCorner] = React.useState<Corner | null>(null);
  const last = React.useRef<Corner | null>(null);

  React.useEffect(() => {
    if (!instance) return;

    const stage = instance.getStage();
    const selected = target
      ? [target]
      : nodes.map((n) => n.instance).filter(Boolean);
    let frame = 0;

    const measure = () => {
      frame = 0;
      const parent = host.current?.offsetParent as HTMLElement | null;
      const container = stage.container();
      if (!parent || !container || selected.length === 0) return;

      const parentBox = parent.getBoundingClientRect();
      const containerBox = container.getBoundingClientRect();
      const offsetX = containerBox.left - parentBox.left;
      const offsetY = containerBox.top - parentBox.top;
      const barHeight = host.current?.offsetHeight ?? 0;
      const barWidth = host.current?.offsetWidth ?? 0;

      let x: number;
      let y: number;
      let rotation = 0;
      let line = false;
      const union = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };

      for (const node of selected) {
        const box = node.getClientRect({ skipShadow: true });
        union.l = Math.min(union.l, box.x);
        union.t = Math.min(union.t, box.y);
        union.r = Math.max(union.r, box.x + box.width);
        union.b = Math.max(union.b, box.y + box.height);
      }

      const anchor =
        selected.length === 1 ? lineAnchor(selected[0], side) : null;

      if (anchor) {
        x = anchor.x;
        y = anchor.y;
        rotation = anchor.rotation;
        line = true;
      } else if (selected.length === 1) {
        const node = selected[0];
        const local = node.getClientRect({
          skipTransform: true,
          skipShadow: true,
        });
        const point = node.getAbsoluteTransform().point({
          x: side === "right" ? local.x + local.width : local.x,
          y: placement === "top" ? local.y : local.y + local.height,
        });
        x = point.x;
        y = point.y;
        rotation = node.getAbsoluteRotation();
      } else {
        x = side === "right" ? union.r : union.l;
        y = placement === "top" ? union.t : union.b;
      }

      const inView =
        union.r > 0 &&
        union.b > 0 &&
        union.l < containerBox.width &&
        union.t < containerBox.height;

      let next: Corner | null = null;
      if (inView && Number.isFinite(x) && Number.isFinite(y)) {
        // A line keeps its slope, so it is only kept on the canvas; the rest
        // is also kept from running over its edge with the bar.
        const minY = line
          ? EDGE
          : placement === "top"
            ? EDGE + barHeight + SELECTION_BAR_GAP
            : EDGE;
        const maxY = line
          ? containerBox.height - EDGE
          : placement === "top"
            ? containerBox.height - EDGE
            : containerBox.height - EDGE - barHeight - SELECTION_BAR_GAP;
        next = {
          x: Math.round(
            offsetX +
              Math.min(
                Math.max(
                  x,
                  side === "right" ? EDGE + barWidth - shiftX : EDGE - shiftX,
                ),
                containerBox.width -
                  EDGE -
                  (side === "left" ? barWidth + shiftX : Math.max(shiftX, 0)),
              ),
          ),
          y: Math.round(offsetY + Math.min(Math.max(y, minY), maxY)),
          rotation: Math.round(rotation * 10) / 10,
        };
      }

      const prev = last.current;
      if (
        prev === next ||
        (prev &&
          next &&
          prev.x === next.x &&
          prev.y === next.y &&
          prev.rotation === next.rotation)
      ) {
        return;
      }
      last.current = next;
      setCorner(next);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    stage.on(STAGE_CHANGES, schedule);
    for (const node of selected) node.on(NODE_CHANGES, schedule);
    instance.addEventListener("onDrag", schedule);
    instance.addEventListener("onTransform", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      stage.off(STAGE_CHANGES, schedule);
      for (const node of selected) node.off(NODE_CHANGES, schedule);
      instance.removeEventListener("onDrag", schedule);
      instance.removeEventListener("onTransform", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [instance, nodes, host, target, placement, side, shiftX]);

  return corner;
}

/**
 * The actions of the selection, on one of its corners (the top or the bottom
 * one, at the left or at the right), and turned with it. What it holds is laid out in a column, aligned to
 * the corner.
 */
export function SelectionBar({
  children,
  className,
  target,
  placement = "top",
  side = "right",
  shiftX = 0,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
  /** An element to stand on instead of the selection, such as the image being cropped. */
  target?: Konva.Node;
  placement?: BarPlacement;
  side?: BarSide;
  /** Pixels to move the bar sideways from the corner, to the right if positive. */
  shiftX?: number;
}>) {
  const host = React.useRef<HTMLDivElement>(null);
  const corner = useSelectionCorner(host, target, placement, side, shiftX);

  return (
    <div
      ref={host}
      data-selection-bar=""
      data-placement={placement}
      data-side={side}
      className="pointer-events-none absolute left-0 top-0"
      style={{
        transform: corner ? `translate(${corner.x}px, ${corner.y}px)` : "",
        visibility: corner ? "visible" : "hidden",
      }}
    >
      <div
        className={cn(
          "flex w-max flex-col gap-1 origin-top-left",
          side === "right" ? "items-end" : "items-start",
          className,
        )}
        style={{
          transform: `rotate(${corner?.rotation ?? 0}deg) translate(${
            side === "left" ? `${shiftX}px` : `calc(-100% + ${shiftX}px)`
          }, ${
            placement === "top"
              ? `calc(-100% - ${SELECTION_BAR_GAP}px)`
              : `${SELECTION_BAR_GAP}px`
          })`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
