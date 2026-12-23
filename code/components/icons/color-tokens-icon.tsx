// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Color tokens: a drop of color with the name of the token under it. Drawn in
 * the grid of lucide (24px, round caps) so that it sits with the rest, and
 * takes `size`, `strokeWidth` and `className` as they do.
 */
export const ColorTokensIcon = createLucideIcon("ColorTokens", [
  [
    "path",
    {
      d: "M12 2.5s5.5 5.2 5.5 9.2a5.5 5.5 0 0 1-11 0c0-4 5.5-9.2 5.5-9.2z",
      key: "drop",
    },
  ],
  ["path", { d: "M8 21h8", key: "name" }],
]);
