// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useFitViewBox } from "../../use-fit-view-box";

const PAPER = { fill: "#fff" };
const SOFT = { fill: "rgba(0,0,0,.06)", stroke: "none" };
const DASH = { strokeDasharray: "3 3" };
const FILL = { fill: "currentColor", stroke: "none" };
const LABEL = { fontSize: 7, textAnchor: "middle" as const, ...FILL };

type Sketch = {
  /** A collaborator cursor: who, and where on the 160 by 100 drawing. */
  cursor: [string, number, number];
  art: React.ReactNode;
};

const SKETCHES: Record<string, Sketch> = {
  "design-review": {
    cursor: ["Ana", 60, 38],
    art: (
      <>
        <rect {...PAPER} x="4" y="14" width="66" height="60" />
        <path {...SOFT} d="M4 74l22-26 14 14 12-16 18 28z" />
        <circle cx="52" cy="30" r="5" />
        <rect {...PAPER} x="90" y="14" width="66" height="60" />
        <path {...SOFT} d="M90 74l18-22 16 18 10-12 22 16z" />
        <circle cx="140" cy="30" r="5" />
        <circle {...DASH} cx="118" cy="52" r="12" />
        <circle {...FILL} cx="131" cy="40" r="6" />
        <text
          x="131"
          y="43"
          fontSize="8"
          fill="#fff"
          stroke="none"
          textAnchor="middle"
        >
          1
        </text>
        <path d="M4 86h66M90 86h40" />
        <rect {...DASH} x="86" y="10" width="74" height="68" />
      </>
    ),
  },
  "ai-image-generation": {
    cursor: ["Leo", 98, 30],
    art: (
      <>
        <rect {...PAPER} x="10" y="6" width="68" height="40" />
        <path {...SOFT} d="M10 46l20-20 14 12 12-10 22 18z" />
        <rect {...PAPER} x="86" y="6" width="68" height="40" />
        <path {...SOFT} d="M86 46l16-24 18 18 10-8 24 14z" />
        <rect {...PAPER} x="10" y="52" width="68" height="40" />
        <path {...SOFT} d="M10 92l24-22 14 12 10-8 20 18z" />
        <rect {...PAPER} x="86" y="52" width="68" height="40" />
        <rect {...DASH} x="82" y="2" width="76" height="48" />
        <rect {...FILL} x="80" y="0" width="4" height="4" />
        <rect {...FILL} x="156" y="0" width="4" height="4" />
        <rect {...FILL} x="80" y="48" width="4" height="4" />
        <rect {...FILL} x="156" y="48" width="4" height="4" />
        <path d="M112 70l4 8 4-8 8-4-8-4-4-8-4 8-8 4z" />
      </>
    ),
  },
  "ai-storyboard": {
    cursor: ["Ana", 80, 20],
    art: (
      <>
        <rect {...PAPER} x="2" y="22" width="34" height="26" />
        <circle cx="12" cy="36" r="4" />
        <path d="M8 48l8-10 6 6 6-8 8 12" />
        <rect {...PAPER} x="42" y="22" width="34" height="26" />
        <path d="M48 42h20M52 32l8-4 8 4" />
        <rect {...PAPER} x="82" y="22" width="34" height="26" />
        <circle cx="99" cy="34" r="6" />
        <path d="M88 48c0-6 6-8 11-8s11 2 11 8" />
        <rect {...PAPER} x="122" y="22" width="34" height="26" />
        <path d="M128 44l10-14 8 10 4-4 4 8z" />
        <path
          d="M2 56h34M42 56h26M82 56h30M122 56h28M2 62h22M42 62h34M82 62h20M122 62h34"
          stroke="#a3a3a3"
        />
        <text x="2" y="16" fontSize="8" {...FILL}>
          01
        </text>
        <text x="42" y="16" fontSize="8" {...FILL}>
          02
        </text>
        <text x="82" y="16" fontSize="8" {...FILL}>
          03
        </text>
        <text x="122" y="16" fontSize="8" {...FILL}>
          04
        </text>
        <path {...DASH} d="M99 50v14c0 8-40 8-40 14" />
        <rect {...PAPER} x="104" y="68" width="34" height="22" />
        <path d="M110 76h22M110 82h14" />
      </>
    ),
  },
  "ai-moodboard": {
    cursor: ["Leo", 120, 62],
    art: (
      <>
        <rect {...DASH} x="4" y="6" width="88" height="82" />
        <rect {...PAPER} x="12" y="16" width="34" height="30" />
        <path {...SOFT} d="M12 46l12-14 8 8 6-6 8 12z" />
        <rect {...PAPER} x="52" y="28" width="30" height="40" />
        <path {...SOFT} d="M52 68l10-18 8 10 12-14v22z" />
        <rect {...PAPER} x="16" y="54" width="28" height="26" />
        <rect {...PAPER} x="104" y="10" width="26" height="26" />
        <circle {...SOFT} cx="117" cy="23" r="7" />
        <rect {...PAPER} x="124" y="48" width="30" height="36" />
        <path {...SOFT} d="M124 84l10-16 8 8 12-14v22z" />
        <path {...DASH} d="M96 40l-14 4M120 50l-8 4" />
        <path {...PAPER} d="M98 62h22v22H98z" />
        <path d="M102 70h14M102 76h9" />
      </>
    ),
  },
  "ai-website-generation": {
    cursor: ["Ana", 84, 52],
    art: (
      <>
        <rect {...PAPER} x="4" y="8" width="92" height="64" />
        <path d="M4 18h92" />
        <circle cx="9" cy="13" r="1.5" />
        <circle cx="14" cy="13" r="1.5" />
        <path d="M12 30h40M12 36h28" />
        <rect {...FILL} x="12" y="44" width="18" height="6" />
        <rect {...SOFT} x="60" y="26" width="28" height="36" />
        <rect {...PAPER} x="112" y="8" width="38" height="78" rx="5" />
        <path d="M118 20h26M118 26h18" />
        <rect {...SOFT} x="118" y="34" width="26" height="20" />
        <path d="M118 62h26M118 68h20" />
        <path {...DASH} d="M96 40h16" />
        <path d="M4 80h92M4 86h58" stroke="#a3a3a3" />
      </>
    ),
  },
  "flow-diagram": {
    cursor: ["Leo", 74, 62],
    art: (
      <>
        <rect {...PAPER} x="4" y="38" width="32" height="20" rx="10" />
        <text x="20" y="51" {...LABEL}>
          Start
        </text>
        <path d="M36 48h14M47 45l3 3-3 3" />
        <path {...PAPER} d="M50 48l22-18 22 18-22 18z" />
        <text x="72" y="51" {...LABEL}>
          OK?
        </text>
        <path d="M72 30V16h40M109 13l3 3-3 3" />
        <rect {...PAPER} x="112" y="6" width="42" height="20" />
        <text x="133" y="19" {...LABEL}>
          Ship
        </text>
        <path d="M72 66v14h40M109 77l3 3-3 3" />
        <rect {...PAPER} x="112" y="70" width="42" height="20" />
        <text x="133" y="83" {...LABEL}>
          Fix
        </text>
        <path {...DASH} d="M154 80h4V48H94" />
      </>
    ),
  },
};

const FALLBACK: Sketch = {
  cursor: ["Ana", 60, 40],
  art: (
    <>
      <rect {...PAPER} x="12" y="16" width="60" height="44" />
      <rect {...PAPER} x="88" y="16" width="60" height="26" />
      <path d="M12 76h136M12 84h84" />
      <circle cx="118" cy="58" r="8" />
    </>
  ),
};

/** What a use case looks like on a canvas, as a drawing with a collaborator's cursor. */
export function UseCaseSketch({ id }: Readonly<{ id: string }>) {
  const { art, cursor } = SKETCHES[id] ?? FALLBACK;
  const [who, x, y] = cursor;
  const { ref, box } = useFitViewBox({ x: 0, y: 0, w: 160, h: 100 }, [id]);
  return (
    <>
      <svg
        ref={ref}
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        aria-hidden="true"
        className="block size-full [&_*]:[vector-effect:non-scaling-stroke]"
      >
        {art}
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-3.5 motion-safe:animate-[useCaseCursorDrift_6s_ease-in-out_infinite_alternate]"
        style={{
          left: `${((x - box.x) / box.w) * 100}%`,
          top: `${((y - box.y) / box.h) * 100}%`,
        }}
      >
        <svg viewBox="0 0 14 14" width="14" height="14">
          <path d="M1 1l4 11 2-5 5-2z" fill="#000" stroke="#fff" />
        </svg>
        <span className="absolute left-3 top-3 whitespace-nowrap bg-black px-[5px] py-[3px] font-inter text-[10px] leading-none text-white">
          {who}
        </span>
      </div>
    </>
  );
}
