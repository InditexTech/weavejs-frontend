// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createLucideIcon } from "lucide-react";

/**
 * Replay intro: a counter-clockwise arrow around a play triangle. Drawn in the
 * grid of lucide (24px, round caps) so that it sits with the rest, and takes
 * `size`, `strokeWidth` and `className` as they do.
 */
export const ReplayIntroIcon = createLucideIcon("ReplayIntro", [
  ["path", { d: "M3 12a9 9 0 1 0 2.64-6.36L3 8", key: "arc" }],
  ["path", { d: "M3 3v5h5", key: "head" }],
  [
    "path",
    {
      d: "M10.5 9.2v5.6a.5.5 0 0 0 .77.42l4.2-2.8a.5.5 0 0 0 0-.84l-4.2-2.8a.5.5 0 0 0-.77.42z",
      key: "play",
    },
  ],
]);
