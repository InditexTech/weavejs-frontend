// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Frames: an artboard with its name above the corner, as a design tool draws
 * one, and a shape inside it. Drawn in the grid of lucide (24px, round caps) so that it sits with the
 * rest, and takes `size`, `strokeWidth` and `className` as they do.
 */
export const FramesIcon = createLucideIcon("Frames", [
  ["path", { d: "M3 5h6", key: "name" }],
  [
    "rect",
    { x: "3", y: "9", width: "18", height: "12", rx: "1.5", key: "board" },
  ],
]);
