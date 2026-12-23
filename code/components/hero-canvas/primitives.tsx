// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { CSSProperties, ReactNode } from "react";
import "./hero-canvas.css";

export const PEOPLE = { ana: "#ff3d9a", alex: "#7a5cff", sam: "#16a34a" };

export type PersonKey = keyof typeof PEOPLE;

const who = (color: string) => ({ ["--who"]: color }) as CSSProperties;

/** Someone else on the board: a cursor in their colour, with their name. */
export const Peer = ({
  name,
  color,
  at,
  slow,
  hide,
}: Readonly<{
  name: string;
  color: string;
  at: { x: number; y: number };
  slow?: boolean;
  hide?: boolean;
}>) => (
  <span
    className="hc-peer"
    data-slow={slow || undefined}
    style={{
      transform: `translate(${at.x}px, ${at.y}px)`,
      opacity: hide ? 0 : 1,
      ...who(color),
    }}
  >
    <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
      <path
        d="M1.5 1.5v13.2l3.6-3.3 2.4 5.4 2.4-1-2.4-5.3h5.1Z"
        fill={color}
        stroke="#fff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
    <em>{name}</em>
  </span>
);

type BoxProps = {
  x: number;
  y: number;
  w?: number;
  h?: number;
  cls?: string;
  style?: CSSProperties;
  off?: boolean;
  children?: ReactNode;
  target?: string;
};

/** A thing on the board: it moves and fades by its own transitions. */
export const Box = ({
  x,
  y,
  w,
  h,
  cls = "",
  style,
  off,
  children,
  target,
}: Readonly<BoxProps>) => (
  <div
    className={`hc-n ${cls}`}
    data-off={off || undefined}
    data-target={target}
    style={{ left: x, top: y, width: w, height: h, ...style }}
  >
    {children}
  </div>
);

/** The box and handles of a selection. */
export const Sel = ({
  name,
  color,
  off,
}: Readonly<{ name?: string; color?: string; off?: boolean }>) => (
  <div
    className="hc-sel"
    data-off={off || undefined}
    style={who(color ?? "#1a1aff")}
  >
    {name && <b>{name}</b>}
    <i style={{ left: -4, top: -4 }} />
    <i style={{ right: -4, top: -4 }} />
    <i style={{ left: -4, bottom: -4 }} />
    <i style={{ right: -4, bottom: -4 }} />
  </div>
);

/** A straight arrow that draws itself from one end to the other. */
export const Arrow = ({
  x1,
  y1,
  x2,
  y2,
  p,
  color = "#1a1a1a",
}: Readonly<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  p: number;
  color?: string;
}>) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 10;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const tip = (t: number) => `${x2 - L * Math.cos(t)} ${y2 - L * Math.sin(t)}`;
  const head = `M${tip(a - 0.45)}L${x2} ${y2}L${tip(a + 0.45)}`;
  return (
    <svg className="hc-svg" width="100%" height="100%" aria-hidden="true">
      <path
        d={`M${x1} ${y1}L${ex} ${ey}`}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {p > 0.97 && (
        <path
          d={head}
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </svg>
  );
};

export type Dot = { x: number; y: number };

/** A small round token that rides along a line, to show something moving through it. */
export const Pulse = ({
  from,
  to,
  delay = 0,
  on,
}: Readonly<{ from: Dot; to: Dot; delay?: number; on: boolean }>) =>
  on ? (
    <svg className="hc-svg" width="100%" height="100%" aria-hidden="true">
      <circle r="3.5" fill="#0d99ff">
        <animateMotion
          dur="1.6s"
          begin={`${delay}s`}
          repeatCount="indefinite"
          path={`M${from.x} ${from.y}L${to.x} ${to.y}`}
        />
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.15;0.8;1"
          dur="1.6s"
          begin={`${delay}s`}
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  ) : null;
