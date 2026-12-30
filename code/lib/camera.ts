// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/** Where the canvas is looked at from: the position and the scale of the stage. */
export type Camera = { x: number; y: number; scale: number };

type Size = { width: number; height: number };

export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * The camera a fraction `t` of the way between two. The point at the centre of
 * the view travels in a straight line and the zoom changes by the same ratio at
 * every step, so neither end of the trip feels faster than the other.
 */
export function cameraBetween(
  from: Camera,
  to: Camera,
  t: number,
  view: Size,
): Camera {
  if (t >= 1) return to;

  const centre = ({ x, y, scale }: Camera) => ({
    x: (view.width / 2 - x) / scale,
    y: (view.height / 2 - y) / scale,
  });
  const start = centre(from);
  const end = centre(to);
  const scale = from.scale * (to.scale / from.scale) ** t;

  return {
    scale,
    x: view.width / 2 - (start.x + (end.x - start.x) * t) * scale,
    y: view.height / 2 - (start.y + (end.y - start.y) * t) * scale,
  };
}
