// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type { Rect } from "@/lib/context-bar-placement";

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.x === b.x &&
    a.y === b.y &&
    a.width === b.width &&
    a.height === b.height);

const NODE_CHANGES = [
  "xChange",
  "yChange",
  "widthChange",
  "heightChange",
  "scaleXChange",
  "scaleYChange",
  "rotationChange",
]
  .map((name) => `${name}.contextBar`)
  .join(" ");

const STAGE_CHANGES = [
  "xChange",
  "yChange",
  "scaleXChange",
  "scaleYChange",
  "widthChange",
  "heightChange",
]
  .map((name) => `${name}.contextBar`)
  .join(" ");

/**
 * Where the selection is, and where the canvas is, in the space of the
 * element the bar is placed in: the offset parent of `host`. They are kept up
 * to date while the stage moves, zooms or resizes and while the selection
 * moves or changes its size.
 */
export function useSelectionAnchor(
  host: React.RefObject<HTMLElement | null>,
  /** What else moves the canvas inside its parent, such as the panels. */
  layoutKey: unknown,
) {
  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);

  const [anchor, setAnchor] = React.useState<Rect | null>(null);
  const [canvas, setCanvas] = React.useState<Rect | null>(null);
  const measured = React.useRef<{ anchor: Rect | null; canvas: Rect | null }>({
    anchor: null,
    canvas: null,
  });

  React.useEffect(() => {
    if (!instance) {
      measured.current = { anchor: null, canvas: null };
      setAnchor(null);
      setCanvas(null);
      return;
    }

    const stage = instance.getStage();
    const selected = nodes.map((n) => n.instance).filter(Boolean);
    let frame = 0;

    const measure = () => {
      frame = 0;
      const parent = host.current?.offsetParent as HTMLElement | null;
      const container = stage.container();
      if (!parent || !container) return;

      const parentBox = parent.getBoundingClientRect();
      const containerBox = container.getBoundingClientRect();
      const nextCanvas = {
        x: containerBox.left - parentBox.left,
        y: containerBox.top - parentBox.top,
        width: containerBox.width,
        height: containerBox.height,
      };

      let left = Infinity;
      let top = Infinity;
      let right = -Infinity;
      let bottom = -Infinity;
      for (const node of selected) {
        const box = node.getClientRect({ skipShadow: true });
        left = Math.min(left, box.x);
        top = Math.min(top, box.y);
        right = Math.max(right, box.x + box.width);
        bottom = Math.max(bottom, box.y + box.height);
      }
      const nextAnchor =
        selected.length > 0 && Number.isFinite(left)
          ? {
              x: nextCanvas.x + left,
              y: nextCanvas.y + top,
              width: right - left,
              height: bottom - top,
            }
          : null;

      // Only what changed is set, so a measure that finds the same renders nothing.
      if (!sameRect(measured.current.canvas, nextCanvas)) {
        measured.current.canvas = nextCanvas;
        setCanvas(nextCanvas);
      }
      if (!sameRect(measured.current.anchor, nextAnchor)) {
        measured.current.anchor = nextAnchor;
        setAnchor(nextAnchor);
      }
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
  }, [instance, nodes, host, layoutKey]);

  return { anchor, canvas };
}
