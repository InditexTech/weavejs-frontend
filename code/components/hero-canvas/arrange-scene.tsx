// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { CSSProperties } from "react";
import { Stage } from "@/components/stageshow/stage";
import type { Act } from "@/components/stageshow/act";
import { Box, PEOPLE, Peer, Sel } from "./primitives";

const W = 840;
const H = 380;
const NOTE = { w: 116, h: 76 };
const GAP = 16;
const FRAME = { x: 206, y: 24, w: 428, h: 326, padX: 24, padTop: 44 };
const SHIFT = 110;

type Note = {
  t: string;
  c: string;
  /** Where it lies loose: x, y, and the angle. */
  m: [number, number, number];
};

/** The features, as notes: three rows of three, a colour to a row. */
const NOTES: Note[] = [
  { t: "Shapes", c: "#ffe27a", m: [40, 30, -5] },
  { t: "Lines", c: "#ffe27a", m: [236, 78, 3] },
  { t: "Text", c: "#ffe27a", m: [440, 22, -2] },
  { t: "Layers", c: "#9de2ff", m: [650, 62, 4] },
  { t: "Align", c: "#9de2ff", m: [120, 190, 2] },
  { t: "Group", c: "#9de2ff", m: [340, 214, -4] },
  { t: "Undo", c: "#9be29b", m: [560, 176, 3] },
  { t: "Comments", c: "#9be29b", m: [700, 256, -3] },
  { t: "Export", c: "#9be29b", m: [60, 290, 4] },
];

const gridAt = (i: number, shift: number) => ({
  x: FRAME.x + FRAME.padX + (i % 3) * (NOTE.w + GAP) + shift,
  y: FRAME.y + FRAME.padTop + Math.floor(i / 3) * (NOTE.h + GAP),
});

type S = {
  dropped: number;
  mq: [number, number, number, number] | null;
  sel: boolean;
  bar: boolean;
  tool: "" | "align" | "group";
  grid: boolean;
  guide: boolean;
  frame: number;
  title: string;
  shift: number;
  extra: boolean;
  ana: { x: number; y: number };
  alex: { x: number; y: number };
  fade: boolean;
};

const initial: S = {
  dropped: 0,
  mq: null,
  sel: false,
  bar: false,
  tool: "",
  grid: false,
  guide: false,
  frame: 0,
  title: "",
  shift: 0,
  extra: false,
  ana: { x: 880, y: 24 },
  alex: { x: 880, y: 330 },
  fade: false,
};

const poster: S = {
  ...initial,
  dropped: 9,
  grid: true,
  frame: 1,
  title: "Features",
  shift: SHIFT,
  extra: true,
  tool: "group",
  ana: { x: FRAME.x + 130 + SHIFT, y: FRAME.y - 4 },
  alex: { x: 190, y: 210 },
};

const hits = (n: Note, mq: NonNullable<S["mq"]>) =>
  n.m[0] < mq[0] + mq[2] &&
  n.m[0] + NOTE.w > mq[0] &&
  n.m[1] < mq[1] + mq[3] &&
  n.m[1] + NOTE.h > mq[1];

async function script(a: Act<S>) {
  await a.wait(500);
  for (let i = 1; i <= NOTES.length; i++) {
    a.put({ dropped: i });
    await a.wait(110);
  }
  await a.wait(600);
  await a.enter({ x: 18, y: 12 }, { duration: 900 });
  await a.drag(
    { x: 826, y: 352 },
    (at) => a.put({ mq: [18, 12, at.x - 18, at.y - 12] }),
    { duration: 1600 },
  );
  await a.set({ mq: null, sel: true, bar: true });
  await a.wait(600);
  await a.click("bar-align");
  a.put({ tool: "align", grid: true, guide: true });
  await a.wait(1400);
  a.put({ guide: false });
  await a.wait(400);
  await a.click("bar-group");
  a.put({ tool: "group", bar: false, sel: false });
  await a.wait(250);
  a.put({ frame: 1 });
  await a.wait(1000);
  await a.type("title", "Features", { interval: 90 });
  await a.wait(500);
  a.put({ ana: { x: FRAME.x + 130, y: FRAME.y - 4 } });
  await a.wait(1200);
  a.put({
    shift: SHIFT,
    ana: { x: FRAME.x + 130 + SHIFT, y: FRAME.y - 4 },
  });
  await a.wait(900);
  a.put({ alex: { x: 190, y: 210 } });
  await a.wait(1000);
  a.put({ extra: true });
  await a.wait(2600);
  await a.set({ fade: true });
  await a.wait(600);
  await a.snap(initial);
}

const frameStyle = (s: S): CSSProperties => ({
  position: "absolute",
  left: FRAME.x + s.shift,
  top: FRAME.y,
  width: FRAME.w,
  height: FRAME.h,
  transition: "left .6s cubic-bezier(.2,.7,.2,1)",
  overflow: "visible",
});

/**
 * The hero of the features page: nine loose notes, one for each thing Weave.js
 * does, are picked up with a box, snapped into rows and framed, and the frame is
 * moved by a second person while a third adds a note of her own.
 */
export const ArrangeScene = () => (
  <Stage<S>
    width={W}
    height={H}
    className="hc"
    fill
    initial={initial}
    poster={poster}
    script={script}
    cursor={{ at: { x: 420, y: 372 }, ripple: true }}
  >
    {(s) => {
      const picked = NOTES.map((n) => (s.mq ? hits(n, s.mq) : false));
      const marked = s.sel || picked.some(Boolean);
      return (
        <div
          className="hc-fade"
          data-off={s.fade || undefined}
          style={{ position: "absolute", inset: 0 }}
        >
          <svg style={frameStyle(s)} aria-hidden="true">
            <rect
              x=".75"
              y=".75"
              width={FRAME.w - 1.5}
              height={FRAME.h - 1.5}
              fill="rgba(255,255,255,.7)"
              fillOpacity={s.frame}
              stroke="#b5b5b5"
              strokeWidth="1.5"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - s.frame}
              style={{
                transition:
                  "stroke-dashoffset .9s cubic-bezier(.4,0,.2,1), fill-opacity .6s .5s",
              }}
            />
          </svg>
          <div
            className="hc-frame-title"
            style={{
              left: FRAME.x + 6 + s.shift,
              top: FRAME.y + 10,
              opacity: s.title ? 1 : 0,
            }}
          >
            {s.title}
          </div>
          {NOTES.map((n, i) => {
            const g = gridAt(i, s.shift);
            const x = s.grid ? g.x : n.m[0];
            const y = s.grid ? g.y : n.m[1];
            const angle = s.grid ? 0 : n.m[2];
            const out = i >= s.dropped;
            return (
              <Box
                key={n.t}
                x={x}
                y={y}
                w={NOTE.w}
                h={NOTE.h}
                cls="hc-sticky"
                style={{
                  background: n.c,
                  transform: out
                    ? `translateY(-34px) rotate(${angle - 6}deg) scale(.9)`
                    : `rotate(${angle}deg)`,
                  opacity: out ? 0 : 1,
                  transitionDelay:
                    s.grid && !s.shift
                      ? `${(i % 3) * 50 + Math.floor(i / 3) * 90}ms`
                      : "0ms",
                  zIndex: 2,
                }}
              >
                {n.t}
                <Sel off={!(picked[i] || s.sel)} />
              </Box>
            );
          })}
          {marked && !s.grid && s.sel && (
            <div className="hc-count">9 selected</div>
          )}
          {[0, 1, 2].map((k) => (
            <span key={`v${k}`}>
              <i
                className="hc-guide"
                data-off={!s.guide || undefined}
                style={{
                  left: FRAME.x + FRAME.padX + k * (NOTE.w + GAP) - 1,
                  top: FRAME.y,
                  width: 1,
                  height: FRAME.h,
                }}
              />
              <i
                className="hc-guide"
                data-off={!s.guide || undefined}
                style={{
                  left: FRAME.x,
                  top: FRAME.y + FRAME.padTop + k * (NOTE.h + GAP) - 1,
                  width: FRAME.w,
                  height: 1,
                }}
              />
            </span>
          ))}
          <Box
            x={70}
            y={150}
            w={NOTE.w}
            h={NOTE.h}
            cls="hc-sticky"
            off={!s.extra}
            style={{
              background: "#ff9ec7",
              transform: "rotate(-3deg)",
              zIndex: 2,
            }}
          >
            Ship it
            <Sel name="Alex" color={PEOPLE.alex} off={!s.extra} />
          </Box>
          {s.mq && (
            <div
              className="hc-mq"
              style={{
                left: s.mq[0],
                top: s.mq[1],
                width: Math.max(0, s.mq[2]),
                height: Math.max(0, s.mq[3]),
              }}
            />
          )}
          <div className="hc-bar" data-off={!s.bar || undefined}>
            <span
              data-target="bar-align"
              data-on={s.tool === "align" || undefined}
            >
              <svg viewBox="0 0 24 24">
                <path d="M4 4v16" />
                <rect x="7" y="6" width="12" height="4" />
                <rect x="7" y="14" width="8" height="4" />
              </svg>
              Align
            </span>
            <span
              data-target="bar-group"
              data-on={s.tool === "group" || undefined}
            >
              <svg viewBox="0 0 24 24">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  strokeDasharray="3 3"
                />
                <rect x="8" y="8" width="8" height="8" />
              </svg>
              Group
            </span>
          </div>
          <Peer name="Ana" color={PEOPLE.ana} at={s.ana} />
          <Peer name="Alex" color={PEOPLE.alex} at={s.alex} slow />
        </div>
      );
    }}
  </Stage>
);
