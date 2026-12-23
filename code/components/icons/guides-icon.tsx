// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Guides: two dashed guide lines that cross, and a shape with its corner snapped
 * to where they do. Drawn in the grid of lucide (24px, round caps) so that it
 * sits with the rest, and takes `size`, `strokeWidth` and `className` as they do.
 * The dashes tell it from the crop and the frame, which are solid.
 */
export const GuidesIcon = createLucideIcon("Guides", [
  ["rect", { x: "12", y: "3", width: "9", height: "9", rx: "1", key: "shape" }],
  ["path", { d: "M12 14.5v2", key: "guide-v1" }],
  ["path", { d: "M12 20v2", key: "guide-v2" }],
  ["path", { d: "M2 12h2", key: "guide-h1" }],
  ["path", { d: "M7.5 12h2", key: "guide-h2" }],
]);
