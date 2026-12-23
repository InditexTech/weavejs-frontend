// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

export type ViewBox = { x: number; y: number; w: number; h: number };

const ASPECT = 16 / 10;
const MARGIN = 8;

/** Fits the viewBox to the drawn content, centered, at the frame's aspect ratio. */
export function useFitViewBox(fallback: ViewBox, deps: React.DependencyList) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [box, setBox] = React.useState<ViewBox>(fallback);

  React.useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || typeof svg.getBBox !== "function") return;
    const { x, y, width, height } = svg.getBBox();
    if (!width || !height) return;
    let w = width + MARGIN * 2;
    let h = height + MARGIN * 2;
    if (w / h < ASPECT) w = h * ASPECT;
    else h = w / ASPECT;
    setBox({ x: x + width / 2 - w / 2, y: y + height / 2 - h / 2, w, h });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ref, box };
}
