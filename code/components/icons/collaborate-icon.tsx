// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Collaborate: a canvas frame with an open corner, a cursor coming into it and a
 * dot that is someone already there. Drawn in the grid of lucide (24px, round
 * caps) so that it sits with the rest, and takes `size`, `strokeWidth` and
 * `className` as they do.
 */
export const CollaborateIcon = createLucideIcon("Collaborate", [
  [
    "path",
    {
      d: "M20 12V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h5",
      key: "frame",
    },
  ],
  ["circle", { cx: "8.5", cy: "9.5", r: "1", key: "presence" }],
  [
    "path",
    {
      d: "M13.6 13.6a.4.4 0 0 1 .5-.5l6.6 2.6a.4.4 0 0 1 0 .75l-2.7.7a1.4 1.4 0 0 0-1 1l-.7 2.7a.4.4 0 0 1-.75 0z",
      key: "cursor",
    },
  ],
]);
