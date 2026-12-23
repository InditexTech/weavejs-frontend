// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";

/**
 * A plug and its socket, that say how the connection is: apart when it is
 * lost; while it tries the halves move together, with a small spark at the
 * touch. Drawn in the grid of lucide (24px, round caps), in the color of the
 * text around it.
 */
export const RoomConnectionPlug = ({
  trying,
  className,
}: Readonly<{ trying: boolean; className?: string }>) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn(
        "conn-plug shrink-0 overflow-visible fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]",
        { ["is-trying"]: trying },
        className,
      )}
    >
      <g className="pl">
        <path d="M3 12h1" />
        <rect x="4" y="8.5" width="5" height="7" rx="1" />
        <path d="M9 10.5h2.5M9 13.5h2.5" />
      </g>
      <g className="pr">
        <path d="M21 12h-1" />
        <rect x="15" y="8.5" width="5" height="7" rx="1" />
        <path d="M15 10.5h-1M15 13.5h-1" />
      </g>
      <g className="sp">
        <path d="M12 5.5V3.5M9.5 6.5l-1-1.5M14.5 6.5l1-1.5" />
      </g>
    </svg>
  );
};
