// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { CSSProperties, ReactNode } from "react";
import { Stage } from "@/components/stageshow/stage";
import type { Act } from "@/components/stageshow/act";
import auroraSrc from "@/assets/images/aurora-large.webp";
import bauhausSrc from "@/assets/images/bauhaus.webp";
import rectsSrc from "@/assets/images/rects.webp";
import { Box, PEOPLE, Peer, Sel } from "./primitives";

const W = 840;
const H = 380;
const CARD = { w: 124, h: 104 };
const ROW_Y = 96;
const colX = (i: number) => 34 + i * 164;
const REVIEW = { x: colX(4), y: 250 };

const image = (src: string): CSSProperties => ({
  backgroundImage: `url(${src})`,
});

type Node = { t: string; thumb: ReactNode };

const NODES: Node[] = [
  {
    t: "Brief",
    thumb: (
      <div className="hc-lines">
        <i style={{ width: "78%" }} />
        <i style={{ width: "92%" }} />
        <i style={{ width: "54%" }} />
      </div>
    ),
  },
  { t: "Image", thumb: <div className="hc-thumb" style={image(auroraSrc)} /> },
  {
    t: "Storyboard",
    thumb: (
      <div className="hc-thumb hc-trio">
        <i style={image(auroraSrc)} />
        <i style={image(bauhausSrc)} />
        <i style={image(rectsSrc)} />
      </div>
    ),
  },
  {
    t: "Moodboard",
    thumb: <div className="hc-thumb" style={image(bauhausSrc)} />,
  },
  {
    t: "Website",
    thumb: (
      <div className="hc-site">
        <b />
        <i style={{ width: "60%" }} />
        <i style={{ width: "84%" }} />
        <em />
      </div>
    ),
  },
];

type S = {
  prompt: string;
  focus: boolean;
  /** Per card: 0 not there, 1 being made, 2 made. */
  st: number[];
  /** Per connector: drawn or not. */
  ed: number[];
  pulse: boolean;
  pickMood: boolean;
  moodY: number;
  review: boolean;
  chip: boolean;
  sam: { x: number; y: number };
  alex: { x: number; y: number };
  fade: boolean;
};

const initial: S = {
  prompt: "",
  focus: true,
  st: [0, 0, 0, 0, 0],
  ed: [0, 0, 0, 0],
  pulse: false,
  pickMood: false,
  moodY: 0,
  review: false,
  chip: false,
  sam: { x: 880, y: 40 },
  alex: { x: 880, y: 330 },
  fade: false,
};

const poster: S = {
  ...initial,
  prompt: "A launch campaign",
  focus: false,
  st: [2, 2, 2, 2, 2],
  ed: [1, 1, 1, 1],
  pulse: true,
  moodY: -44,
  review: true,
  chip: true,
  sam: { x: colX(3) + 70, y: ROW_Y - 44 + 24 },
  alex: { x: colX(4) + 80, y: 216 },
};

async function script(a: Act<S>) {
  await a.wait(700);
  await a.type("prompt", "A launch campaign", { interval: 60 });
  await a.wait(350);
  await a.enter("go", { duration: 900 });
  await a.click();
  a.put({ focus: false });
  for (let i = 0; i < NODES.length; i++) {
    a.put((s) => ({ st: s.st.map((v, j) => (j === i ? 1 : v)) }));
    if (i > 0)
      a.put((s) => ({ ed: s.ed.map((v, j) => (j === i - 1 ? 1 : v)) }));
    await a.wait(650);
    a.put((s) => ({ st: s.st.map((v, j) => (j === i ? 2 : v)) }));
    await a.wait(250);
  }
  await a.wait(600);
  a.put({ pulse: true });
  await a.wait(1200);
  a.put({ sam: { x: colX(3) + 74, y: ROW_Y + 30 } });
  await a.wait(1100);
  a.put({ pickMood: true });
  await a.wait(350);
  a.put({ moodY: -44, sam: { x: colX(3) + 74, y: ROW_Y - 14 } });
  await a.wait(1100);
  a.put({ pickMood: false });
  await a.wait(300);
  a.put({ alex: { x: colX(4) + 66, y: ROW_Y + CARD.h + 4 } });
  await a.wait(1100);
  a.put((s) => ({ review: true, ed: [...s.ed.slice(0, 3), 1] }));
  await a.wait(800);
  a.put({ chip: true });
  await a.wait(2800);
  await a.set({ fade: true });
  await a.wait(600);
  await a.snap(initial);
}

type Pt = { x: number; y: number };

/** A connector between two cards: a curve that draws itself, then an arrowhead. */
const Edge = ({
  from,
  to,
  on,
  down,
  pulse,
  delay,
}: Readonly<{
  from: Pt;
  to: Pt;
  on: boolean;
  down?: boolean;
  pulse: boolean;
  delay: number;
}>) => {
  const k = down ? (to.y - from.y) / 2 : (to.x - from.x) / 2;
  const d = down
    ? `M${from.x} ${from.y}C${from.x} ${from.y + k} ${to.x} ${to.y - k} ${to.x} ${to.y}`
    : `M${from.x} ${from.y}C${from.x + k} ${from.y} ${to.x - k} ${to.y} ${to.x} ${to.y}`;
  const head = down
    ? `${to.x},${to.y} ${to.x - 5},${to.y - 9} ${to.x + 5},${to.y - 9}`
    : `${to.x},${to.y} ${to.x - 9},${to.y - 5} ${to.x - 9},${to.y + 5}`;
  return (
    <svg className="hc-svg" width="100%" height="100%" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="1.6"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={on ? 0 : 1}
        style={{ transition: "stroke-dashoffset .6s cubic-bezier(.4,0,.2,1)" }}
      />
      <polygon
        points={head}
        fill="#1a1a1a"
        style={{
          opacity: on ? 1 : 0,
          transition: `opacity .2s ${on ? ".5s" : "0s"}`,
        }}
      />
      {pulse && on && (
        <circle r="3.5" fill="#0d99ff">
          <animateMotion
            dur="1.8s"
            begin={`${delay}s`}
            repeatCount="indefinite"
            path={d}
          />
          <animate
            attributeName="opacity"
            values="0;1;1;0"
            keyTimes="0;0.15;0.8;1"
            dur="1.8s"
            begin={`${delay}s`}
            repeatCount="indefinite"
          />
        </circle>
      )}
    </svg>
  );
};

const Card = ({
  node,
  x,
  y,
  state,
  green,
  children,
}: Readonly<{
  node: Node;
  x: number;
  y: number;
  state: number;
  green?: boolean;
  children?: ReactNode;
}>) => (
  <Box
    x={x}
    y={y}
    w={CARD.w}
    h={CARD.h}
    cls="hc-card"
    off={state === 0}
    style={{
      borderColor: green ? PEOPLE.sam : "#1a1a1a",
      transition:
        "left .7s cubic-bezier(.2,.7,.2,1), top .7s cubic-bezier(.2,.7,.2,1), opacity .3s, transform .45s cubic-bezier(.2,.9,.3,1.2)",
    }}
  >
    <div className="hc-card-thumb">
      {state === 2 ? node.thumb : <div className="hc-shim hc-thumb" />}
    </div>
    <span>{node.t}</span>
    {children}
  </Box>
);

/**
 * The hero of the use cases page: a brief becomes an image, a storyboard, a
 * moodboard and a website, one card after the other, joined by connectors that
 * follow the cards when someone moves one; the last step, a design review, is
 * the one that is available now.
 */
export const FlowScene = () => (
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
      const y = (i: number) => ROW_Y + (i === 3 ? s.moodY : 0);
      const out = (i: number): Pt => ({
        x: colX(i) + CARD.w,
        y: y(i) + CARD.h / 2,
      });
      const into = (i: number): Pt => ({ x: colX(i), y: y(i) + CARD.h / 2 });
      return (
        <div
          className="hc-fade"
          data-off={s.fade || undefined}
          style={{ position: "absolute", inset: 0 }}
        >
          {[0, 1, 2, 3].map((i) => (
            <Edge
              key={i}
              from={out(i)}
              to={into(i + 1)}
              on={s.ed[i] === 1}
              pulse={s.pulse}
              delay={i * 0.45}
            />
          ))}
          <Edge
            from={{ x: colX(4) + CARD.w / 2, y: ROW_Y + CARD.h }}
            to={{ x: REVIEW.x + CARD.w / 2, y: REVIEW.y }}
            on={s.review}
            down
            pulse={s.pulse}
            delay={1.6}
          />
          {NODES.map((n, i) => (
            <Card key={n.t} node={n} x={colX(i)} y={y(i)} state={s.st[i]}>
              {i === 3 && (
                <Sel name="Sam" color={PEOPLE.sam} off={!s.pickMood} />
              )}
            </Card>
          ))}
          <Card
            node={{
              t: "Design review",
              thumb: <div className="hc-thumb" style={image(bauhausSrc)} />,
            }}
            x={REVIEW.x}
            y={REVIEW.y}
            state={s.review ? 2 : 0}
            green
          >
            <em className="hc-chip" data-off={!s.chip || undefined}>
              available
            </em>
          </Card>
          <div className="hc-prompt">
            <span>
              {s.prompt}
              {s.focus && <i />}
            </span>
            <button type="button" data-target="go">
              Generate
            </button>
          </div>
          <Peer name="Sam" color={PEOPLE.sam} at={s.sam} />
          <Peer name="Alex" color={PEOPLE.alex} at={s.alex} slow />
        </div>
      );
    }}
  </Stage>
);
