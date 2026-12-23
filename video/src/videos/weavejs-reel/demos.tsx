import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, FONT, MONO } from "./theme";

export const CARD_W = 880;
export const CARD_H = 640;

/** Demo time runs at beat length / 200 internal steps, so a longer beat plays slower. */
export const SPEED = 2.4;

const INK = "#FFFFFF";
const SOFT = "rgba(255,255,255,0.78)";
const LINE = "rgba(255,255,255,0.42)";
const FILL = "rgba(255,255,255,0.14)";

const ease = Easing.bezier(0.22, 1, 0.36, 1);

const prog = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Rect = { x: number; y: number; w: number; h: number };
type Step = { t: number; label: string; rect?: Rect };

const stepAt = (steps: Step[], f: number) => {
  let i = 0;
  steps.forEach((s, idx) => {
    if (f >= s.t) i = idx;
  });
  return i;
};

const Crosshair: React.FC<{ x: number; y: number; flip?: boolean }> = ({
  x,
  y,
  flip,
}) => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 40 40"
    style={{ position: "absolute", left: x, top: y }}
  >
    <path
      d={flip ? "M38 20 L2 20 M20 2 L20 38" : "M2 20 L38 20 M20 2 L20 38"}
      stroke={LINE}
      strokeWidth="1.5"
      fill="none"
    />
    <circle cx="20" cy="20" r="8" stroke={LINE} strokeWidth="1.5" fill="none" />
  </svg>
);

export const Board: React.FC<{
  gridOpacity?: number;
  sheet: string;
  useCase: string;
  children: React.ReactNode;
}> = ({ gridOpacity = 1, sheet, useCase, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: CARD_W,
      height: CARD_H,
      borderRadius: 18,
      background: C.paper,
      overflow: "hidden",
      boxShadow:
        "0 0 0 1px rgba(255,255,255,0.14), 0 30px 80px rgba(0,0,0,0.5)",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: gridOpacity,
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
        backgroundSize: "110px 110px, 110px 110px, 22px 22px, 22px 22px",
      }}
    />
    <Crosshair x={8} y={8} />
    <Crosshair x={CARD_W - 48} y={8} flip />
    <div
      style={{
        position: "absolute",
        left: 58,
        top: 20,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 14,
        color: SOFT,
      }}
    >
      {`USE CASE · ${useCase}`}
    </div>
    {children}
    <div
      style={{
        position: "absolute",
        right: 22,
        bottom: 24,
        display: "grid",
        gridTemplateColumns: "auto auto",
        border: `1.5px solid ${SOFT}`,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 13,
        color: INK,
      }}
    >
      {["WEAVE.JS", sheet.split(" ")[0], "SHEET", sheet.split(" ")[1]].map(
        (t, i) => (
          <div
            key={i}
            style={{
              padding: "5px 10px",
              border: `1px solid ${LINE}`,
            }}
          >
            {t}
          </div>
        ),
      )}
    </div>
  </div>
);

const Readout: React.FC<{ label: string; since: number }> = ({
  label,
  since,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 28,
      display: "flex",
      justifyContent: "center",
      opacity: prog(since, 0, 8),
      transform: `translateY(${(1 - prog(since, 0, 10)) * 10}px)`,
      paddingRight: 150,
    }}
  >
    <div
      style={{
        background: INK,
        color: C.paper,
        fontFamily: MONO,
        fontSize: 20,
        fontWeight: 700,
        padding: "10px 20px",
        borderRadius: 999,
      }}
    >
      {label}
    </div>
  </div>
);

const Dim: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
}> = ({ x1, y1, x2, y2, label }) => {
  const horizontal = y1 === y2;
  const tick = 8;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <>
      <svg
        width={CARD_W}
        height={CARD_H}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        <path
          d={
            horizontal
              ? `M${x1} ${y1} L${x2} ${y2} M${x1} ${y1 - tick} L${x1} ${y1 + tick} M${x2} ${y2 - tick} L${x2} ${y2 + tick}`
              : `M${x1} ${y1} L${x2} ${y2} M${x1 - tick} ${y1} L${x1 + tick} ${y1} M${x2 - tick} ${y2} L${x2 + tick} ${y2}`
          }
          stroke={INK}
          strokeWidth={1.5}
          fill="none"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: horizontal ? mx : mx + 12,
          top: horizontal ? my - 26 : my - 9,
          transform: horizontal ? "translateX(-50%)" : undefined,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 14,
          color: INK,
        }}
      >
        {label}
      </div>
    </>
  );
};

const Handles: React.FC<{ r: Rect; dims?: boolean }> = ({ r, dims = true }) => {
  const hs = 12;
  const pts = [
    [0, 0],
    [r.w, 0],
    [0, r.h],
    [r.w, r.h],
  ];
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: r.x - 4,
          top: r.y - 4,
          width: r.w + 8,
          height: r.h + 8,
          border: `2px dashed ${INK}`,
          boxSizing: "border-box",
        }}
      >
        {pts.map(([px, py], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px + 4 - hs / 2 - 2,
              top: py + 4 - hs / 2 - 2,
              width: hs,
              height: hs,
              background: INK,
              border: `2px solid ${C.paper}`,
              boxSizing: "border-box",
            }}
          />
        ))}
      </div>
      {dims ? (
        <>
          <Dim
            x1={r.x}
            y1={r.y - 22}
            x2={r.x + r.w}
            y2={r.y - 22}
            label={`${Math.round(r.w)}`}
          />
          <Dim
            x1={r.x + r.w + 24}
            y1={r.y}
            x2={r.x + r.w + 24}
            y2={r.y + r.h}
            label={`${Math.round(r.h)}`}
          />
        </>
      ) : null}
    </>
  );
};

const Cursor: React.FC<{
  x: number;
  y: number;
  tag?: string;
}> = ({ x, y, tag }) => (
  <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
    <svg width="30" height="34" viewBox="0 0 24 28" style={{ display: "block" }}>
      <path
        d="M3 2 L3 22 L8.5 17 L12.5 26 L16 24.5 L12 15.5 L19.5 15.5 Z"
        fill={INK}
        stroke={C.paper}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
    {tag ? (
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 26,
          background: INK,
          color: C.paper,
          fontFamily: MONO,
          fontSize: 15,
          fontWeight: 700,
          padding: "3px 10px",
          borderRadius: 999,
          whiteSpace: "nowrap",
        }}
      >
        {tag}
      </div>
    ) : null}
  </div>
);

const pop = (f: number, at: number): React.CSSProperties => {
  const p = prog(f, at, at + 16);
  return { opacity: p, transform: `scale(${lerp(0.82, 1, p)})` };
};

const Mountain: React.FC = () => (
  <svg
    viewBox="0 0 100 60"
    preserveAspectRatio="none"
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
  >
    <polyline
      points="0,52 30,16 52,38 70,22 100,52"
      fill="none"
      stroke={INK}
      strokeWidth="1.6"
      vectorEffect="non-scaling-stroke"
    />
    <circle cx="78" cy="12" r="6" fill="none" stroke={INK} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
  </svg>
);

/* ---------- Nodes ---------- */

const NODES = {
  frame: { x: 60, y: 70, w: 760, h: 450 },
  img1: { x: 100, y: 130, w: 230, h: 170 },
  img2: { x: 360, y: 130, w: 230, h: 170 },
  rect: { x: 620, y: 130, w: 160, h: 170 },
  ellipse: { x: 110, y: 340, w: 120, h: 120 },
  text: { x: 280, y: 372, w: 480, h: 56 },
  group: { x: 100, y: 130, w: 680, h: 170 },
};

export const NodesDemo: React.FC = () => {
  const f = useCurrentFrame() / SPEED;
  const dx = 26 * prog(f, 150, 176);
  const steps: Step[] = [
    { t: 6, label: "WeaveFrameNode", rect: NODES.frame },
    { t: 26, label: "WeaveImageNode", rect: NODES.img1 },
    { t: 44, label: "WeaveImageNode", rect: NODES.img2 },
    { t: 62, label: "WeaveRectangleNode", rect: NODES.rect },
    { t: 80, label: "WeaveEllipseNode", rect: NODES.ellipse },
    { t: 98, label: "WeaveTextV2Node", rect: NODES.text },
    { t: 132, label: "WeaveGroupNode", rect: NODES.group },
  ];
  const i = stepAt(steps, f);
  const cur = steps[i];
  const prev = steps[Math.max(0, i - 1)];
  const p = prog(f, cur.t, cur.t + 14);
  const a = (prev.rect ?? NODES.frame) as Rect;
  const b = (cur.rect ?? NODES.frame) as Rect;
  const sel: Rect = {
    x: lerp(a.x, b.x, p) + (i === 6 ? dx : 0),
    y: lerp(a.y, b.y, p),
    w: lerp(a.w, b.w, p),
    h: lerp(a.h, b.h, p),
  };
  const n = NODES;
  const box = (r: Rect, ox = 0): React.CSSProperties => ({
    position: "absolute",
    left: r.x + ox,
    top: r.y,
    width: r.w,
    height: r.h,
  });
  const outline: React.CSSProperties = {
    border: `2.5px solid ${INK}`,
    background: FILL,
  };
  const cursorAt = { x: sel.x + sel.w - 18, y: sel.y + sel.h - 10 };

  return (
    <Board sheet="NODES 01/04" useCase="DESIGN REVIEW">
      <div style={{ ...box(n.frame), ...pop(f, 6) }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: `2px solid ${LINE}`,
            borderRadius: 4,
          }}
        />
      </div>
      <div style={{ ...box(n.img1, dx), ...pop(f, 26), ...outline }}>
        <Mountain />
      </div>
      <div style={{ ...box(n.img2, dx), ...pop(f, 44), ...outline }}>
        <Mountain />
      </div>
      <div
        style={{
          ...box(n.rect, dx),
          ...pop(f, 62),
          background: INK,
          borderRadius: 10,
        }}
      />
      <div
        style={{
          ...box(n.ellipse),
          ...pop(f, 80),
          ...outline,
          borderRadius: "50%",
        }}
      />
      <div
        style={{
          ...box(n.text),
          ...pop(f, 98),
          fontFamily: FONT,
          fontSize: 44,
          fontWeight: 700,
          color: INK,
          lineHeight: "56px",
          whiteSpace: "nowrap",
          letterSpacing: "-0.03em",
        }}
      >
        Hero v2, approved
      </div>
      <div style={{ opacity: prog(f, 6, 14) }}>
        <Handles r={sel} />
      </div>
      {f >= 160 ? (
        <div
          style={{
            position: "absolute",
            left: 470,
            top: 215,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 26,
            color: INK,
            border: `3px solid ${INK}`,
            padding: "6px 16px",
            borderRadius: 6,
            background: C.paper,
            transform: `rotate(-6deg) scale(${lerp(2.6, 1, prog(f, 160, 170))})`,
            opacity: prog(f, 160, 166),
          }}
        >
          APPROVED
        </div>
      ) : null}
      <Cursor x={cursorAt.x} y={cursorAt.y} />
      <Readout label={cur.label} since={f - cur.t} />
    </Board>
  );
};

/* ---------- Actions ---------- */

const ToolIcon: React.FC<{ kind: number; color: string }> = ({
  kind,
  color,
}) => {
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width="30" height="30" viewBox="0 0 24 24">
      {kind === 0 && <path {...common} d="M5 3 L5 19 L9.5 15 L12.5 21 L15 20 L12 14 L18 14 Z" />}
      {kind === 1 && <rect {...common} x="4" y="5" width="16" height="14" rx="2" />}
      {kind === 2 && <path {...common} d="M4 20 L19 5 M11 5 L19 5 L19 13" />}
      {kind === 3 && <path {...common} d="M5 6 L19 6 M12 6 L12 19" />}
      {kind === 4 && <path {...common} d="M4 18 C8 6 10 20 14 10 C16 5 18 8 20 6" />}
    </svg>
  );
};

const keyPos = (f: number, keys: [number, number, number][]) => {
  const fr = keys.map((k) => k[0]);
  const opts = {
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
    easing: Easing.inOut(Easing.cubic),
  };
  return {
    x: interpolate(f, fr, keys.map((k) => k[1]), opts),
    y: interpolate(f, fr, keys.map((k) => k[2]), opts),
  };
};

type FlowBox = { x: number; y: number; w: number; h: number; label: string; t0: number; t1: number; tt: number };
type Pt = [number, number];
type Seg = { t0: number; t1: number; pts: Pt[] };

/** Internal timeline of the Actions demo is 410 steps; see ACTIONS_SPEED. */
export const ACTIONS_SPEED = 1.95;

const FLOW: FlowBox[] = [
  { x: 60, y: 110, w: 190, h: 100, label: "Request", t0: 10, t1: 34, tt: 258 },
  { x: 345, y: 110, w: 190, h: 100, label: "Review", t0: 44, t1: 68, tt: 284 },
  { x: 630, y: 110, w: 190, h: 100, label: "Approved", t0: 78, t1: 102, tt: 310 },
  { x: 345, y: 290, w: 190, h: 100, label: "Revise", t0: 112, t1: 136, tt: 336 },
];

const ARROWS = [
  { pts: [[250, 160], [343, 160]] as Pt[], head: "M327 146 L343 160 L327 174", t0: 146, t1: 160 },
  { pts: [[535, 160], [628, 160]] as Pt[], head: "M612 146 L628 160 L612 174", t0: 170, t1: 184 },
  { pts: [[440, 210], [440, 288]] as Pt[], head: "M426 272 L440 288 L454 272", t0: 194, t1: 206 },
  { pts: [[345, 340], [155, 340], [155, 212]] as Pt[], head: "M141 228 L155 212 L169 228", t0: 216, t1: 242 },
];

const GROUP: Rect = { x: 60, y: 110, w: 760, h: 280 };
const MARQUEE_T0 = 362;
const MARQUEE_T1 = 380;

const polyD = (pts: Pt[]) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");

/** The point at fraction p of a polyline's length. */
const along = (pts: Pt[], p: number): Pt => {
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(l);
    total += l;
  }
  let remaining = p * total;
  for (let i = 0; i < lens.length; i++) {
    if (remaining <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(1, remaining / lens[i]);
      return [
        lerp(pts[i][0], pts[i + 1][0], k),
        lerp(pts[i][1], pts[i + 1][1], k),
      ];
    }
    remaining -= lens[i];
  }
  return pts[pts.length - 1];
};

/**
 * One list of cursor segments built from the same data as the shapes. The
 * cursor walks the very polyline that is drawn, with the same progress, so the
 * pointer is always at the tip of what is being made.
 */
const buildSegments = (): { segs: Seg[]; clicks: { t: number; p: Pt }[] } => {
  const segs: Seg[] = [];
  const clicks: { t: number; p: Pt }[] = [];
  let at: Pt = [470, 470];
  const go = (t0: number, t1: number, pts: Pt[]) => {
    segs.push({ t0, t1, pts });
    at = pts[pts.length - 1];
  };
  const travel = (to: Pt, tEnd: number) => go(tEnd - 10, tEnd, [at, to]);
  FLOW.forEach((b) => {
    travel([b.x, b.y], b.t0);
    clicks.push({ t: b.t0, p: [b.x, b.y] });
    go(b.t0, b.t1, [[b.x, b.y], [b.x + b.w, b.y + b.h]]);
  });
  ARROWS.forEach((a) => {
    travel(a.pts[0], a.t0);
    clicks.push({ t: a.t0, p: a.pts[0] });
    go(a.t0, a.t1, a.pts);
  });
  FLOW.forEach((b) => {
    const c: Pt = [b.x + b.w / 2 + 40, b.y + b.h / 2 + 24];
    travel(c, b.tt - 2);
    clicks.push({ t: b.tt - 2, p: c });
    go(b.tt - 2, b.tt - 1, [c, c]);
  });
  travel([34, 86], MARQUEE_T0);
  clicks.push({ t: MARQUEE_T0, p: [34, 86] });
  go(MARQUEE_T0, MARQUEE_T1, [[34, 86], [850, 420]]);
  return { segs, clicks };
};

const { segs: CURSOR_SEGS, clicks: CLICKS } = buildSegments();

const cursorAt = (f: number): Pt => {
  let current: Seg | null = null;
  CURSOR_SEGS.forEach((s) => {
    if (f >= s.t0) current = s;
  });
  if (!current) return [470, 470];
  const s = current as Seg;
  return along(s.pts, prog(f, s.t0, s.t1));
};

export const ActionsDemo: React.FC = () => {
  const f = useCurrentFrame() / ACTIONS_SPEED;

  const phase = f < 142 ? 1 : f < 250 ? 2 : f < 352 ? 3 : 0;
  const labels = [
    "WeaveSelectionToolAction",
    "WeaveRectangleToolAction",
    "WeaveStrokeToolAction",
    "WeaveTextToolAction",
  ];
  const since = [352, 4, 142, 250][phase];
  const toolOf = [0, 1, 2, 3];
  const activeTool = [0, 1, 2, 3][phase] === 0 ? 0 : toolOf[phase];

  const [cx, cy] = cursorAt(f);

  const typing = (t: number, label: string) =>
    label.slice(0, Math.floor(prog(f, t, t + 10) * label.length));
  const caretOn = (t: number) =>
    f >= t - 4 && f < t + 28 && Math.floor(f / 4) % 2 === 0;

  const mp = prog(f, MARQUEE_T0, MARQUEE_T1);
  const marquee = f >= MARQUEE_T0 ? 1 - prog(f, MARQUEE_T1 + 1, MARQUEE_T1 + 5) : 0;
  const groupSel = f >= MARQUEE_T1 + 2;
  const dragging = FLOW.find((b) => f >= b.t0 && f < b.t1);

  return (
    <Board sheet="ACTIONS 02/04" useCase="FLOW DIAGRAM">
      {FLOW.map((b) => {
        const g = prog(f, b.t0, b.t1);
        const ringP = prog(f, b.t1, b.t1 + 12);
        const settle = f >= b.t1 ? 1 + 0.04 * (1 - prog(f, b.t1, b.t1 + 10)) : 1;
        return (
          <div key={b.label}>
            <div
              style={{
                position: "absolute",
                left: b.x,
                top: b.y,
                width: b.w * g,
                height: b.h * g,
                background: FILL,
                border: `2.5px solid ${INK}`,
                borderRadius: 8,
                opacity: g > 0 ? 1 : 0,
                boxSizing: "border-box",
                transform: `scale(${settle})`,
                transformOrigin: "top left",
              }}
            />
            {f >= b.t1 && f < b.t1 + 12 ? (
              <div
                style={{
                  position: "absolute",
                  left: b.x - 12 * ringP,
                  top: b.y - 12 * ringP,
                  width: b.w + 24 * ringP,
                  height: b.h + 24 * ringP,
                  border: `2px solid ${INK}`,
                  borderRadius: 14,
                  opacity: 1 - ringP,
                }}
              />
            ) : null}
            <div
              style={{
                position: "absolute",
                left: b.x,
                top: b.y,
                width: b.w,
                height: b.h,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT,
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: INK,
              }}
            >
              {typing(b.tt, b.label)}
              {caretOn(b.tt) ? (
                <span style={{ width: 3, height: 34, background: INK, marginLeft: 3 }} />
              ) : null}
            </div>
          </div>
        );
      })}
      {dragging ? (
        <div
          style={{
            position: "absolute",
            left: cx + 26,
            top: cy + 30,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 15,
            background: INK,
            color: C.paper,
            padding: "3px 9px",
            borderRadius: 4,
          }}
        >
          {`${Math.round(dragging.w * prog(f, dragging.t0, dragging.t1))} × ${Math.round(dragging.h * prog(f, dragging.t0, dragging.t1))}`}
        </div>
      ) : null}
      <svg width={CARD_W} height={CARD_H} style={{ position: "absolute", left: 0, top: 0 }}>
        {ARROWS.map((a, i) => {
          const p = prog(f, a.t0, a.t1);
          return (
            <g key={i}>
              <path
                d={polyD(a.pts)}
                pathLength={1}
                fill="none"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={1}
                strokeDashoffset={1 - p}
              />
              <path
                d={a.head}
                fill="none"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={p > 0.96 ? 1 : 0}
              />
            </g>
          );
        })}
      </svg>
      {marquee > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 86,
            width: 816 * mp,
            height: 334 * mp,
            border: `2px dashed ${INK}`,
            background: "rgba(255,255,255,0.08)",
            opacity: marquee,
          }}
        />
      ) : null}
      {groupSel ? (
        <div style={{ opacity: prog(f, MARQUEE_T1 + 2, MARQUEE_T1 + 10) }}>
          <Handles r={GROUP} />
        </div>
      ) : null}
      {CLICKS.map((c, i) => {
        const p = prog(f, c.t, c.t + 12);
        return f >= c.t && f < c.t + 12 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.p[0] - 22 * p,
              top: c.p[1] - 22 * p,
              width: 44 * p,
              height: 44 * p,
              borderRadius: 999,
              border: `2px solid ${INK}`,
              opacity: 1 - p,
            }}
          />
        ) : null;
      })}
      <Cursor x={cx} y={cy} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 92, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: 8,
            background: "rgba(255,255,255,0.1)",
            border: `1.5px solid ${INK}`,
            borderRadius: 999,
          }}
        >
          {[0, 1, 2, 3, 4].map((k) => {
            const isOn = k === activeTool;
            const bump = isOn ? lerp(1.28, 1, prog(f - since, 0, 14)) : 1;
            return (
              <div
                key={k}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: isOn ? INK : "transparent",
                  transform: `scale(${bump})`,
                }}
              >
                <ToolIcon kind={k} color={isOn ? C.paper : INK} />
              </div>
            );
          })}
        </div>
      </div>
      <Readout label={labels[phase]} since={f - since} />
    </Board>
  );
};

/* ---------- Plugins ---------- */

const CHIPS = [
  { name: "Grid", at: 6, cls: "WeaveStageGridPlugin" },
  { name: "Snapping", at: 28, cls: "WeaveNodesSnappingPlugin" },
  { name: "Pointers", at: 58, cls: "WeaveUsersPointersPlugin" },
  { name: "Zoom", at: 118, cls: "WeaveStageZoomPlugin" },
];

export const PluginsDemo: React.FC = () => {
  const f = useCurrentFrame() / SPEED;
  const grid = prog(f, 6, 22);
  const zoom = prog(f, 118, 168);
  const scale = lerp(1, 1.16, zoom);

  const R1: Rect = { x: 110, y: 190, w: 220, h: 130 };
  const drag = keyPos(f, [
    [0, 520, 460],
    [30, 520, 460],
    [82, 490, 205],
    [88, 480, 190],
    [180, 480, 190],
  ]);
  const snapped = f >= 86;
  const guide = prog(f, 84, 92) * (1 - prog(f, 150, 162));
  const r2x = snapped ? 480 : drag.x;
  const r2y = snapped ? 190 : drag.y;

  const alice = keyPos(f, [
    [58, 700, 560],
    [90, 640, 360],
    [130, 330, 470],
    [180, 600, 520],
  ]);

  let ci = 0;
  CHIPS.forEach((c, i) => {
    if (f >= c.at) ci = i;
  });

  return (
    <Board gridOpacity={0.35 + 0.65 * grid} sheet="PLUGINS 03/04" useCase="COLLABORATIVE ROOM">
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          transformOrigin: "50% 45%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: R1.x,
            top: R1.y,
            width: R1.w,
            height: R1.h,
            background: FILL,
            border: `2.5px solid ${INK}`,
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: r2x,
            top: r2y,
            width: R1.w,
            height: R1.h,
            background: INK,
            borderRadius: 8,
          }}
        />
        {[R1.y, R1.y + R1.h].map((gy) => (
          <div
            key={gy}
            style={{
              position: "absolute",
              left: 0,
              width: CARD_W,
              top: gy - 1,
              height: 0,
              borderTop: `2px dashed ${INK}`,
              opacity: guide,
            }}
          />
        ))}
        {guide > 0.2 ? (
          <div
            style={{
              position: "absolute",
              left: 360,
              top: R1.y - 30,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 15,
              color: INK,
              opacity: guide,
            }}
          >
            SNAP y = {R1.y}
          </div>
        ) : null}
        {f >= 58 ? (
          <div style={{ opacity: prog(f, 58, 70) }}>
            <Cursor x={alice.x} y={alice.y} tag="Alice" />
          </div>
        ) : null}
        <Cursor x={r2x + 150} y={r2y + 95} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 54,
          display: "flex",
          gap: 10,
        }}
      >
        {CHIPS.map((c) => {
          const on = f >= c.at;
          const k = prog(f, c.at, c.at + 10);
          return (
            <div
              key={c.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 999,
                fontFamily: MONO,
                fontSize: 17,
                fontWeight: 700,
                background: on ? INK : "transparent",
                color: on ? C.paper : SOFT,
                border: `1.5px solid ${on ? INK : LINE}`,
                transform: `scale(${on ? lerp(1.12, 1, k) : 1})`,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: on ? C.paper : LINE,
                }}
              />
              {c.name}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          right: 24,
          top: 54,
          padding: "8px 16px",
          borderRadius: 999,
          border: `1.5px solid ${LINE}`,
          fontFamily: MONO,
          fontSize: 17,
          fontWeight: 700,
          color: SOFT,
        }}
      >
        {Math.round(100 * scale)}%
      </div>
      <Readout label={CHIPS[ci].cls} since={f - CHIPS[ci].at} />
    </Board>
  );
};

/* ---------- Stores ---------- */

const MiniBoard: React.FC<{
  f: number;
  who: string;
  style?: React.CSSProperties;
}> = ({ f, who, style }) => {
  const x = 140 + 100 * Math.cos(f / 22);
  const y = 110 + 50 * Math.sin(f / 22);
  return (
    <div style={{ position: "absolute", width: 380, ...style }}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 19,
          fontWeight: 700,
          color: SOFT,
          marginBottom: 10,
          paddingLeft: 4,
        }}
      >
        {who.toUpperCase()}
      </div>
      <div
        style={{
          position: "relative",
          width: 380,
          height: 280,
          borderRadius: 10,
          background: "rgba(0,0,40,0.28)",
          border: `2px solid ${INK}`,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 28,
            width: 110,
            height: 70,
            borderRadius: 6,
            border: `2px solid ${LINE}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 250,
            top: 190,
            width: 90,
            height: 60,
            borderRadius: 999,
            border: `2.5px solid ${INK}`,
            background: FILL,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 100,
            height: 64,
            borderRadius: 8,
            background: INK,
          }}
        />
        <Cursor x={x + 70} y={y + 40} tag={who} />
      </div>
    </div>
  );
};

export const StoresDemo: React.FC = () => {
  const f = useCurrentFrame() / SPEED;
  const phase = prog(f, 112, 140);
  const rightOpacity = 1 - prog(f, 108, 124);
  const shift = lerp(0, 210, phase);
  const connectorDot = ((f % 40) / 40) * 80;
  const isStandalone = f >= 118;

  return (
    <Board sheet="STORES 04/04" useCase="DESIGN REVIEW + COLLABORATIVE ROOM">
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 64,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: INK,
        }}
      >
        {isStandalone
          ? "No server. Your work stays in this browser."
          : "Everyone edits the same state, live."}
      </div>
      <MiniBoard f={f} who="Alice" style={{ left: 40 + shift, top: 160 }} />
      <div style={{ opacity: rightOpacity }}>
        <MiniBoard f={f - 10} who="Bob" style={{ left: 460, top: 160 }} />
        <div
          style={{
            position: "absolute",
            left: 420,
            top: 330,
            width: 40,
            height: 0,
            borderTop: `2px dashed ${INK}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 410 + connectorDot * 0.5,
            top: 322,
            width: 16,
            height: 16,
            borderRadius: 999,
            background: INK,
          }}
        />
      </div>
      <Readout
        label={isStandalone ? "WeaveStoreStandalone" : "WeaveStoreAzureWebPubsub"}
        since={isStandalone ? f - 118 : f}
      />
    </Board>
  );
};
