// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

/** The dotted canvas the home pages are drawn on. */
export const CANVAS_DOTS: React.CSSProperties = {
  backgroundImage: "radial-gradient(circle, #d4d4d4 1px, transparent 1.5px)",
  backgroundSize: "20px 20px",
};

const HANDLES = [
  "-left-[4px] -top-[4px]",
  "-right-[4px] -top-[4px]",
  "-bottom-[4px] -left-[4px]",
  "-bottom-[4px] -right-[4px]",
];

/** The four handles of a selected object. */
export const Handles = () => (
  <>
    {HANDLES.map((pos) => (
      <span
        key={pos}
        aria-hidden="true"
        className={`absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
      />
    ))}
  </>
);

/** The pointer of someone else on the canvas, with her name. */
export const Cursor = ({ name, color }: { name: string; color: string }) => (
  <span aria-hidden="true" className="pointer-events-none flex items-start">
    <svg width="16" height="20" viewBox="0 0 16 20">
      <path
        d="M1 1l0 16 4.5-4.5 3.5 7 3-1.5-3.5-7 6.5 0z"
        fill={color}
        stroke="#fff"
      />
    </svg>
    <span
      className="ml-1 mt-4 px-1.5 py-0.5 font-inter text-[11px] font-light leading-[14px] text-white"
      style={{ background: color }}
    >
      {name}
    </span>
  </span>
);
