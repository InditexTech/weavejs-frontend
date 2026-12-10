// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useFitViewBox } from "../use-fit-view-box";

const INK = "#171717";
const ACCENT = "#171717";
const TINT = "#efefef";
const PAPER = "#ffffff";
const SOFT = "#d4d4d4";

const star = (cx: number, cy: number, outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

const Handles = ({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) => (
  <>
    {[
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ].map(([hx, hy]) => (
      <rect
        key={`${hx}-${hy}`}
        x={hx - 4}
        y={hy - 4}
        width="8"
        height="8"
        fill={PAPER}
        stroke={INK}
      />
    ))}
  </>
);

const Cursor = ({
  x,
  y,
  color = INK,
}: {
  x: number;
  y: number;
  color?: string;
}) => (
  <path
    d={`M${x} ${y} l0 18 l5 -5 l4 9 l4 -2 l-4 -9 l7 0 z`}
    fill={color}
    stroke={PAPER}
    strokeWidth="1"
  />
);

const Tag = ({
  x,
  y,
  label,
  color,
}: {
  x: number;
  y: number;
  label: string;
  color: string;
}) => (
  <g>
    <rect x={x} y={y} width={label.length * 6 + 12} height="16" fill={color} />
    <text
      x={x + 6}
      y={y + 11.5}
      fontSize="9"
      fill={PAPER}
      stroke="none"
      fontFamily="Inter, sans-serif"
    >
      {label}
    </text>
  </g>
);

const Avatar = ({
  cx,
  cy,
  color,
  letter,
}: {
  cx: number;
  cy: number;
  color: string;
  letter: string;
}) => (
  <g>
    <circle
      cx={cx}
      cy={cy}
      r="20"
      fill={color}
      stroke={PAPER}
      strokeWidth="3"
    />
    <text
      x={cx}
      y={cy + 5}
      fontSize="14"
      textAnchor="middle"
      fill={PAPER}
      stroke="none"
      fontFamily="Inter, sans-serif"
    >
      {letter}
    </text>
  </g>
);

const ART: Record<string, React.ReactNode> = {
  rectangle: <rect x="66" y="38" width="108" height="66" rx="4" fill={TINT} />,
  ellipse: <ellipse cx="120" cy="70" rx="58" ry="36" fill={TINT} />,
  "regular-polygon": (
    <polygon
      points="160,70 140,104.6 100,104.6 80,70 100,35.4 140,35.4"
      fill={TINT}
    />
  ),
  star: <polygon points={star(120, 72, 44, 19)} fill={TINT} />,
  line: (
    <>
      <line x1="64" y1="100" x2="176" y2="40" />
      <circle cx="64" cy="100" r="4" fill={PAPER} />
      <circle cx="176" cy="40" r="4" fill={PAPER} />
    </>
  ),
  arrow: (
    <>
      <line x1="64" y1="100" x2="168" y2="46" />
      <polygon points="176,42 158,40 166,56" fill={INK} />
    </>
  ),
  stroke: (
    <path
      d="M56 94 C 78 34, 100 34, 116 68 S 154 108, 186 44"
      strokeWidth="3"
      stroke={ACCENT}
      strokeLinecap="round"
    />
  ),
  text: (
    <>
      <text
        x="120"
        y="88"
        fontSize="62"
        fontWeight="300"
        textAnchor="middle"
        fill={INK}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        Aa
      </text>
      <line x1="176" y1="50" x2="176" y2="96" stroke={ACCENT} strokeWidth="2" />
    </>
  ),
  "rich-text": (
    <>
      <rect x="56" y="30" width="128" height="80" fill={PAPER} />
      <text
        x="70"
        y="56"
        fontSize="18"
        fontWeight="700"
        fill={INK}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        Bold
      </text>
      <text
        x="114"
        y="56"
        fontSize="18"
        fontStyle="italic"
        fontWeight="300"
        fill={INK}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        italic
      </text>
      <line x1="70" y1="62" x2="104" y2="62" stroke={ACCENT} strokeWidth="2" />
      <circle cx="74" cy="78" r="2" fill={INK} stroke="none" />
      <line x1="84" y1="78" x2="166" y2="78" />
      <circle cx="74" cy="94" r="2" fill={INK} stroke="none" />
      <line x1="84" y1="94" x2="144" y2="94" />
    </>
  ),
  "image-cropping": (
    <>
      <rect x="52" y="26" width="136" height="88" fill={TINT} />
      <polygon points="52,114 96,64 124,94 148,72 188,114" fill={PAPER} />
      <circle cx="160" cy="46" r="8" fill={PAPER} stroke="none" />
      <rect
        x="76"
        y="42"
        width="88"
        height="56"
        fill={PAPER}
        fillOpacity="0.4"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <Handles x={76} y={42} w={88} h={56} />
    </>
  ),
  image: (
    <>
      <rect x="62" y="34" width="116" height="76" fill={PAPER} />
      <polygon points="62,110 98,64 124,92 144,72 178,110" fill={TINT} />
      <circle cx="150" cy="52" r="8" fill={ACCENT} stroke="none" />
    </>
  ),
  video: (
    <>
      <rect x="62" y="30" width="116" height="66" fill={PAPER} />
      <polygon points="108,48 108,78 136,63" fill={ACCENT} stroke="none" />
      <line x1="62" y1="108" x2="178" y2="108" stroke={SOFT} strokeWidth="3" />
      <line
        x1="62"
        y1="108"
        x2="114"
        y2="108"
        stroke={ACCENT}
        strokeWidth="3"
      />
    </>
  ),
  frame: (
    <>
      <text
        x="58"
        y="34"
        fontSize="10"
        fill={INK}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        Frame
      </text>
      <rect x="58" y="40" width="124" height="74" fill={PAPER} />
      <rect x="72" y="54" width="42" height="30" fill={TINT} />
      <circle cx="146" cy="76" r="16" fill={TINT} />
    </>
  ),
  group: (
    <>
      <rect x="70" y="46" width="48" height="40" fill={TINT} />
      <circle cx="148" cy="74" r="20" fill={TINT} />
      <rect
        x="62"
        y="38"
        width="116"
        height="66"
        strokeDasharray="4 4"
        stroke={ACCENT}
      />
      <Handles x={62} y={38} w={116} h={66} />
    </>
  ),
  "sticky-note": (
    <>
      <path d="M72 36 H168 V94 L150 112 H72 Z" fill={TINT} />
      <path d="M168 94 L150 94 L150 112" fill={PAPER} />
      <line x1="86" y1="56" x2="154" y2="56" />
      <line x1="86" y1="72" x2="140" y2="72" />
    </>
  ),
  comment: (
    <>
      <path d="M66 36 H174 V90 H112 L92 108 V90 H66 Z" fill={PAPER} />
      <line x1="82" y1="55" x2="158" y2="55" />
      <line x1="82" y1="71" x2="130" y2="71" />
      <circle cx="174" cy="36" r="8" fill={ACCENT} stroke="none" />
    </>
  ),
  measure: (
    <>
      <line x1="60" y1="56" x2="60" y2="84" />
      <line x1="180" y1="56" x2="180" y2="84" />
      <line x1="60" y1="70" x2="180" y2="70" stroke={ACCENT} />
      <rect x="104" y="60" width="32" height="20" fill={PAPER} stroke="none" />
      <text
        x="120"
        y="74"
        fontSize="11"
        textAnchor="middle"
        fill={INK}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        120
      </text>
    </>
  ),
  selection: (
    <>
      <rect
        x="58"
        y="36"
        width="96"
        height="62"
        strokeDasharray="4 4"
        stroke={ACCENT}
        fill={TINT}
        fillOpacity="0.5"
      />
      <rect x="78" y="54" width="34" height="26" fill={PAPER} />
      <Cursor x={146} y={78} />
    </>
  ),
  move: (
    <>
      <path d="M120 30 V110 M80 70 H160" />
      <polygon points="120,24 112,36 128,36" fill={INK} />
      <polygon points="120,116 112,104 128,104" fill={INK} />
      <polygon points="74,70 86,62 86,78" fill={INK} />
      <polygon points="166,70 154,62 154,78" fill={INK} />
    </>
  ),
  pen: (
    <>
      <path
        d="M52 100 C 80 30, 130 30, 150 70"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <rect x="46" y="94" width="10" height="10" fill={PAPER} />
      <rect x="145" y="65" width="10" height="10" fill={PAPER} />
      <path d="M150 70 L176 38 L190 52 L160 82 Z" fill={INK} />
    </>
  ),
  brush: (
    <>
      <path
        d="M52 92 C 80 44, 118 52, 136 76 S 176 86, 192 50"
        strokeWidth="10"
        stroke={ACCENT}
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M52 92 C 80 44, 118 52, 136 76 S 176 86, 192 50"
        strokeWidth="1"
        stroke={INK}
      />
    </>
  ),
  eraser: (
    <>
      <rect x="56" y="62" width="76" height="40" fill={TINT} />
      <rect x="96" y="62" width="36" height="40" fill={PAPER} stroke="none" />
      <g transform="rotate(-22 150 70)">
        <rect x="124" y="52" width="64" height="32" fill={PAPER} />
        <rect
          x="124"
          y="52"
          width="24"
          height="32"
          fill={ACCENT}
          stroke="none"
        />
      </g>
    </>
  ),
  "stroke-eraser": (
    <>
      <path
        d="M52 88 C 72 40, 96 40, 108 62"
        strokeWidth="3"
        stroke={ACCENT}
        strokeLinecap="round"
      />
      <path
        d="M142 80 C 160 100, 178 96, 192 52"
        strokeWidth="3"
        stroke={ACCENT}
        strokeLinecap="round"
      />
      <circle
        cx="125"
        cy="72"
        r="16"
        strokeDasharray="3 3"
        fill={PAPER}
        fillOpacity="0.8"
      />
    </>
  ),
  "align-nodes": (
    <>
      <line
        x1="62"
        y1="30"
        x2="62"
        y2="112"
        stroke={ACCENT}
        strokeDasharray="4 4"
      />
      <rect x="62" y="38" width="100" height="18" fill={TINT} />
      <rect x="62" y="64" width="64" height="18" fill={TINT} />
      <rect x="62" y="90" width="120" height="18" fill={TINT} />
    </>
  ),
  guide: (
    <>
      <line
        x1="40"
        y1="52"
        x2="200"
        y2="52"
        stroke={ACCENT}
        strokeDasharray="5 4"
      />
      <line
        x1="96"
        y1="26"
        x2="96"
        y2="118"
        stroke={ACCENT}
        strokeDasharray="5 4"
      />
      <rect x="96" y="52" width="68" height="44" fill={TINT} />
    </>
  ),
  "export-nodes": (
    <>
      <rect x="82" y="26" width="76" height="46" fill={TINT} />
      <path d="M120 78 V98" />
      <polygon points="120,104 112,92 128,92" fill={INK} />
      <path d="M78 96 V116 H162 V96" />
    </>
  ),
  "export-stage": (
    <>
      <rect x="50" y="34" width="100" height="72" fill={PAPER} />
      <rect x="64" y="48" width="30" height="24" fill={TINT} />
      <circle cx="122" cy="82" r="12" fill={TINT} />
      <path d="M156 70 H196" stroke={ACCENT} />
      <polygon points="204,70 192,62 192,78" fill={ACCENT} stroke="none" />
    </>
  ),
  zoom: (
    <>
      <circle cx="108" cy="64" r="34" fill={PAPER} />
      <line
        x1="134"
        y1="90"
        x2="172"
        y2="120"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M94 64 H122 M108 50 V78" stroke={ACCENT} strokeWidth="2" />
    </>
  ),
  "fit-to-screen": (
    <>
      <path
        d="M52 50 V36 H66 M188 50 V36 H174 M52 90 V104 H66 M188 90 V104 H174"
        strokeWidth="2"
      />
      <rect x="82" y="50" width="30" height="24" fill={TINT} />
      <circle cx="144" cy="78" r="14" fill={TINT} />
    </>
  ),
  "fit-to-selection": (
    <>
      <path
        d="M62 52 V38 H76 M178 52 V38 H164 M62 88 V102 H76 M178 88 V102 H164"
        strokeWidth="2"
      />
      <rect x="96" y="56" width="48" height="28" fill={TINT} />
      <Handles x={96} y={56} w={48} h={28} />
    </>
  ),
  images: (
    <>
      <rect x="52" y="48" width="92" height="62" fill={PAPER} />
      <rect x="72" y="36" width="92" height="62" fill={PAPER} />
      <rect x="92" y="24" width="92" height="62" fill={PAPER} />
      <polygon points="92,86 120,52 140,74 156,60 184,86" fill={TINT} />
    </>
  ),
  "nodes-selection": (
    <>
      <rect x="62" y="38" width="116" height="66" fill={TINT} stroke={ACCENT} />
      <Handles x={62} y={38} w={116} h={66} />
    </>
  ),
  "multi-selection-feedback": (
    <>
      <rect x="70" y="46" width="40" height="30" fill={TINT} stroke={ACCENT} />
      <rect x="130" y="52" width="36" height="46" fill={TINT} stroke={ACCENT} />
      <rect x="84" y="86" width="34" height="22" fill={TINT} stroke={ACCENT} />
      <rect x="62" y="36" width="112" height="82" strokeDasharray="4 4" />
    </>
  ),
  "nodes-snapping": (
    <>
      <rect x="54" y="34" width="56" height="38" fill={TINT} />
      <rect x="130" y="62" width="56" height="44" fill={TINT} />
      <line
        x1="40"
        y1="72"
        x2="200"
        y2="72"
        stroke={ACCENT}
        strokeDasharray="5 4"
      />
    </>
  ),
  "copy-paste-nodes": (
    <>
      <rect x="54" y="40" width="70" height="46" fill={TINT} />
      <rect
        x="104"
        y="60"
        width="70"
        height="46"
        strokeDasharray="4 4"
        stroke={ACCENT}
        fill={PAPER}
      />
      <path d="M130 46 H168" stroke={ACCENT} />
      <polygon points="176,46 166,40 166,52" fill={ACCENT} stroke="none" />
    </>
  ),
  "context-menu": (
    <>
      <rect x="86" y="36" width="82" height="76" fill={PAPER} />
      {[52, 68, 84, 100].map((y) => (
        <line
          key={y}
          x1="98"
          y1={y}
          x2={y === 84 ? 120 : 148}
          y2={y}
          stroke={y === 68 ? ACCENT : INK}
        />
      ))}
      <Cursor x={70} y={44} />
    </>
  ),
  "stage-grid": (
    <>
      <path
        d="M52 40 H188 M52 62 H188 M52 84 H188 M52 106 H188 M74 28 V118 M104 28 V118 M134 28 V118 M164 28 V118"
        stroke={SOFT}
      />
      <rect x="104" y="62" width="60" height="44" fill={TINT} stroke={INK} />
    </>
  ),
  "stage-panning": (
    <>
      <rect
        x="48"
        y="34"
        width="144"
        height="76"
        fill={PAPER}
        strokeDasharray="4 4"
      />
      <rect x="78" y="52" width="48" height="34" fill={TINT} />
      <path d="M140 70 H182" stroke={ACCENT} />
      <polygon points="190,70 178,62 178,78" fill={ACCENT} stroke="none" />
    </>
  ),
  "stage-zoom": (
    <>
      <rect x="86" y="50" width="68" height="40" fill={TINT} />
      <rect x="56" y="30" width="128" height="80" strokeDasharray="4 4" />
      <path d="M154 50 L184 30 M86 90 L56 110" stroke={ACCENT} />
    </>
  ),
  "stage-resize": (
    <>
      <rect x="56" y="36" width="116" height="68" fill={PAPER} />
      <path d="M150 100 L196 114" stroke="none" />
      <path
        d="M176 96 L194 114 M194 104 V114 H184"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
    </>
  ),
  "stage-drop-area": (
    <>
      <rect
        x="50"
        y="52"
        width="140"
        height="62"
        strokeDasharray="5 4"
        fill={PAPER}
      />
      <path d="M104 18 H128 L136 26 V50 H104 Z" fill={TINT} />
      <path d="M120 62 V84" stroke={ACCENT} />
    </>
  ),
  "stage-keyboard-move": (
    <>
      <rect x="62" y="74" width="30" height="30" fill={PAPER} />
      <rect x="98" y="74" width="30" height="30" fill={PAPER} />
      <rect x="134" y="74" width="30" height="30" fill={PAPER} />
      <rect x="98" y="38" width="30" height="30" fill={PAPER} />
      <polygon points="150,89 144,85 144,93" fill={INK} stroke="none" />
      <polygon points="113,46 108,54 118,54" fill={INK} stroke="none" />
      <polygon points="76,89 82,85 82,93" fill={INK} stroke="none" />
      <polygon points="113,96 108,88 118,88" fill={INK} stroke="none" />
      <rect x="170" y="38" width="30" height="22" fill={TINT} />
    </>
  ),
  "comments-renderer": (
    <>
      <rect x="48" y="30" width="144" height="86" fill={PAPER} />
      <circle cx="90" cy="60" r="10" fill={ACCENT} stroke="none" />
      <rect x="106" y="50" width="62" height="22" fill={PAPER} />
      <circle cx="150" cy="96" r="10" fill={ACCENT} stroke="none" />
      <line x1="64" y1="98" x2="132" y2="98" stroke={SOFT} />
    </>
  ),
  "connected-users": (
    <>
      <Avatar cx={84} cy={70} color="#171717" letter="A" />
      <Avatar cx={120} cy={70} color="#595959" letter="S" />
      <Avatar cx={156} cy={70} color="#8a8a8a" letter="M" />
    </>
  ),
  "users-presence": (
    <>
      <Avatar cx={72} cy={56} color="#171717" letter="A" />
      <Avatar cx={72} cy={100} color="#595959" letter="S" />
      <circle
        cx="88"
        cy="68"
        r="5"
        fill="#171717"
        stroke={PAPER}
        strokeWidth="2"
      />
      <line
        x1="106"
        y1="56"
        x2="176"
        y2="56"
        stroke={SOFT}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="106"
        y1="100"
        x2="148"
        y2="100"
        stroke={SOFT}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  "users-pointers": (
    <>
      <Cursor x={72} y={42} color="#171717" />
      <Tag x={92} y={64} label="Alex" color="#171717" />
      <Cursor x={140} y={72} color="#595959" />
      <Tag x={160} y={94} label="Sam" color="#595959" />
    </>
  ),
  "users-selection": (
    <>
      <rect
        x="54"
        y="48"
        width="62"
        height="44"
        fill={TINT}
        stroke="#171717"
        strokeWidth="2"
      />
      <Tag x={54} y={30} label="Alex" color="#171717" />
      <rect
        x="132"
        y="62"
        width="54"
        height="44"
        fill={TINT}
        stroke="#595959"
        strokeWidth="2"
      />
      <Tag x={132} y={44} label="Sam" color="#595959" />
    </>
  ),
};

ART.shapes = (
  <>
    <rect x="52" y="46" width="52" height="40" fill={TINT} />
    <circle cx="132" cy="64" r="24" fill={TINT} />
    <polygon points={star(184, 66, 26, 11)} fill={TINT} />
  </>
);
ART.lines = (
  <>
    <line x1="54" y1="100" x2="110" y2="44" />
    <line x1="104" y1="100" x2="184" y2="52" />
    <polygon points="192,48 174,46 182,62" fill={INK} />
  </>
);
ART.drawing = (
  <>
    <path
      d="M52 96 C 76 40, 112 48, 128 74 S 168 90, 184 52"
      strokeWidth="8"
      stroke={ACCENT}
      strokeLinecap="round"
      opacity="0.85"
    />
    <path d="M52 96 C 76 40, 112 48, 128 74 S 168 90, 184 52" />
    <circle
      cx="150"
      cy="86"
      r="14"
      strokeDasharray="3 3"
      fill={PAPER}
      fillOpacity="0.8"
    />
  </>
);
ART["align-snap"] = (
  <>
    <line
      x1="62"
      y1="26"
      x2="62"
      y2="116"
      stroke={ACCENT}
      strokeDasharray="4 4"
    />
    <rect x="62" y="36" width="96" height="22" fill={TINT} />
    <rect x="62" y="66" width="60" height="22" fill={TINT} />
    <rect
      x="134"
      y="82"
      width="56"
      height="26"
      fill={PAPER}
      strokeDasharray="4 4"
    />
    <line
      x1="40"
      y1="88"
      x2="200"
      y2="88"
      stroke={ACCENT}
      strokeDasharray="5 4"
    />
  </>
);
ART.export = ART["export-nodes"];
ART.pan = ART["stage-panning"];
ART["users-pointers"] = (
  <>
    <rect
      x="62"
      y="56"
      width="62"
      height="44"
      fill={TINT}
      stroke="#171717"
      strokeWidth="2"
    />
    <Tag x={62} y={38} label="Alex" color="#171717" />
    <Cursor x={140} y={50} color="#595959" />
    <Tag x={160} y={72} label="Sam" color="#595959" />
  </>
);

/** A small drawing of what a feature does, on a sheet of paper. */
ART.appearance = (
  <>
    <rect x="62" y="34" width="70" height="56" fill={TINT} stroke={ACCENT} />
    <circle
      cx="150"
      cy="86"
      r="22"
      fill={ACCENT}
      stroke="none"
      opacity="0.35"
    />
    <circle cx="150" cy="86" r="22" />
  </>
);
ART.layering = (
  <>
    <rect x="60" y="30" width="62" height="50" fill={PAPER} />
    <rect x="82" y="48" width="62" height="50" fill={TINT} />
    <rect x="104" y="66" width="62" height="50" fill={PAPER} stroke={ACCENT} />
  </>
);
ART["lock-hide"] = (
  <>
    <rect x="94" y="64" width="52" height="40" fill={TINT} />
    <path d="M106 64 v-12 a14 14 0 0 1 28 0 v12" />
  </>
);
ART["undo-redo"] = (
  <>
    <path d="M70 70 a28 28 0 0 1 50 -18" />
    <polygon points="70,48 70,72 90,66" fill={ACCENT} stroke="none" />
    <path d="M170 90 a28 28 0 0 1 -50 18" />
    <polygon points="170,112 170,88 150,94" fill={ACCENT} stroke="none" />
  </>
);

export function FeatureArt({ id }: Readonly<{ id: string }>) {
  const { ref, box } = useFitViewBox({ x: 0, y: 0, w: 240, h: 140 }, [id]);
  return (
    <svg
      ref={ref}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      role="img"
      aria-hidden="true"
      className="block h-full w-full [&_*]:[vector-effect:non-scaling-stroke]"
      fill="none"
      stroke={INK}
      strokeWidth="1"
      strokeLinejoin="round"
    >
      {ART[id] ?? null}
    </svg>
  );
}
