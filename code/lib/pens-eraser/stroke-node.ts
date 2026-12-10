// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { WeaveStrokeNode } from "@inditextech/weave-sdk";
import type Konva from "konva";

/** Width, in screen pixels, of the area of a stroke piece that picks it. */
export const PIECE_HIT_WIDTH_PX = 8;

type HitHost = {
  drawHitShape: (ctx: Konva.Context, shape: Konva.Shape) => void;
};

/**
 * A stroke the eraser cut (a piece, or one with erasures) is only hit where its
 * ink is, a line one pixel wide that the pointer rarely lands on, so after
 * erasing it could not be selected. The hit area of a piece follows the line
 * it still shows, as wide as that of a whole stroke.
 */
export function createStrokeNode(): WeaveStrokeNode {
  const node = new WeaveStrokeNode();
  const host = node as unknown as HitHost;
  const original = host.drawHitShape.bind(node);
  host.drawHitShape = (ctx, shape) => {
    const attrs = shape.getAttrs();
    if (!attrs.visibleRange && !attrs.erasures) {
      original(ctx, shape);
      return;
    }
    const line = node.getVisibleWindow(shape)?.line.centerline;
    if (!line || line.length === 0) {
      original(ctx, shape);
      return;
    }
    const scale = shape.getAbsoluteScale().x || 1;
    const width = Math.max(PIECE_HIT_WIDTH_PX / scale, attrs.strokeWidth ?? 1);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.moveTo(line[0].x, line[0].y);
      for (const point of line.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.setAttr("strokeStyle", shape.colorKey);
      ctx.setAttr("lineWidth", width);
      ctx.setAttr("lineJoin", "round");
      ctx.setAttr("lineCap", "round");
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  };
  return node;
}
