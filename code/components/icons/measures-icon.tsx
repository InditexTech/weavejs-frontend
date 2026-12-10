// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Measures: a shape with its width taken by a dimension line below it, with
 * arrowheads and end stops. Drawn in the grid of lucide (24px, round caps) so that
 * it sits with the rest, and takes `size`, `strokeWidth` and `className` as they do.
 */
export const MeasuresIcon = createLucideIcon("Measures", [
  ["rect", { x: "5", y: "3", width: "14", height: "9", rx: "1", key: "shape" }],
  ["path", { d: "M5 16v5", key: "stop-l" }],
  ["path", { d: "M19 16v5", key: "stop-r" }],
  ["path", { d: "M5 18.5h14", key: "line" }],
  ["path", { d: "m8 16.5-3 2 3 2", key: "arrow-l" }],
  ["path", { d: "m16 16.5 3 2-3 2", key: "arrow-r" }],
]);
