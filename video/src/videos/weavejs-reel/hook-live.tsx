import type React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "./theme";

const ALICE = "#3B82FF";
const BOB = "#FF7A50";
const MIA = "#4ADE80";

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const prog = (f: number, a: number, b: number, e = ease) =>
  e(interpolate(f, [a, b], [0, 1], clamp));

type Pt = [number, number];
type Seg = { t0: number; t1: number; pts: Pt[] };

const bezier = (pts: Pt[], t: number): Pt => {
  if (pts.length === 2)
    return [
      pts[0][0] + (pts[1][0] - pts[0][0]) * t,
      pts[0][1] + (pts[1][1] - pts[0][1]) * t,
    ];
  const [p0, c, p1] = pts;
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
    u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
  ];
};

/** The pointer walks its segments in order; between them it rests, with a faint hand tremor. */
const walk = (f: number, segs: Seg[], phase: number): Pt => {
  let cur: Seg = segs[0];
  segs.forEach((s) => {
    if (f >= s.t0) cur = s;
  });
  const p = bezier(cur.pts, prog(f, cur.t0, cur.t1));
  const moving = f >= cur.t0 && f < cur.t1;
  const tremor = moving ? 0.6 : 1.4;
  return [
    p[0] + Math.sin(f / 7 + phase) * tremor,
    p[1] + Math.cos(f / 9 + phase * 1.7) * tremor,
  ];
};

const Pointer: React.FC<{ p: Pt; color: string; name: string; dark?: boolean; visible: number }> = ({
  p,
  color,
  name,
  dark,
  visible,
}) => (
  <div
    style={{
      position: "absolute",
      left: p[0],
      top: p[1],
      opacity: visible,
      zIndex: 30,
      pointerEvents: "none",
    }}
  >
    <svg width="34" height="40" viewBox="0 0 24 28" style={{ display: "block", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))" }}>
      <path
        d="M3 2 L3 22 L8.5 17 L12.5 26 L16 24.5 L12 15.5 L19.5 15.5 Z"
        fill={color}
        stroke="#000000"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 26,
        top: 30,
        background: color,
        color: dark ? "#000000" : "#fff",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 20,
        padding: "3px 12px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {name}
    </div>
  </div>
);

const Mountain: React.FC = () => (
  <svg viewBox="0 0 100 60" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <polyline points="0,52 30,16 52,38 70,22 100,52" fill="none" stroke="#fff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    <circle cx="78" cy="12" r="6" fill="none" stroke="#fff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
  </svg>
);

// layout, in screen pixels of the 1920 by 1080 frame
const FRAME = { x: 110, y: 500, w: 1180, h: 450 };
const IMG = { w: 340, h: 236 };
const SLOT_A: Pt = [150, 580];
const SLOT_B: Pt = [530, 580];
const GRAB: Pt = [150, 120];

const typed = (f: number, t0: number, text: string, cps = 0.55) =>
  text.slice(0, Math.max(0, Math.min(text.length, Math.floor((f - t0) * cps))));

export const HookLive: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- timeline (frames) ----
  const A_CARRY: [number, number] = [110, 200];
  const B_CARRY: [number, number] = [190, 292];
  const MIA_MOVE: [number, number] = [262, 332];
  const PIN_AT = 338;
  const BUBBLE_AT = 362;
  const REPLY_AT = 430;

  // ---- pointers ----
  const alice = walk(
    f,
    [
      { t0: 0, t1: 1, pts: [[40, 930], [40, 930]] },
      { t0: A_CARRY[0], t1: A_CARRY[1] - 12, pts: [[40, 930], [330, 780], [SLOT_A[0] + GRAB[0] + 12, SLOT_A[1] + GRAB[1] + 8]] },
      { t0: A_CARRY[1] - 12, t1: A_CARRY[1], pts: [[SLOT_A[0] + GRAB[0] + 12, SLOT_A[1] + GRAB[1] + 8], [SLOT_A[0] + GRAB[0], SLOT_A[1] + GRAB[1]]] },
      { t0: 350, t1: 410, pts: [[SLOT_A[0] + GRAB[0], SLOT_A[1] + GRAB[1]], [640, 930], [960, 740]] },
    ],
    0.3,
  );
  const bob = walk(
    f,
    [
      { t0: 0, t1: 1, pts: [[1760, 1010], [1760, 1010]] },
      { t0: B_CARRY[0], t1: B_CARRY[1] - 14, pts: [[1760, 1010], [1200, 560], [SLOT_B[0] + GRAB[0] + 16, SLOT_B[1] + GRAB[1] + 10]] },
      { t0: B_CARRY[1] - 14, t1: B_CARRY[1], pts: [[SLOT_B[0] + GRAB[0] + 16, SLOT_B[1] + GRAB[1] + 10], [SLOT_B[0] + GRAB[0], SLOT_B[1] + GRAB[1]]] },
      { t0: 330, t1: 400, pts: [[SLOT_B[0] + GRAB[0], SLOT_B[1] + GRAB[1]], [820, 960], [820, 900]] },
    ],
    1.1,
  );
  const mia = walk(
    f,
    [
      { t0: 0, t1: 1, pts: [[1760, 760], [1760, 760]] },
      { t0: MIA_MOVE[0], t1: MIA_MOVE[1], pts: [[1760, 760], [1300, 520], [878, 592]] },
    ],
    2.2,
  );

  const vis = (t: number) => interpolate(f, [t, t + 10], [0, 1], clamp);

  // ---- images follow their carrier until dropped, then settle ----
  const imgPos = (carrier: Pt, drop: number, slot: Pt): { p: Pt; lift: number } => {
    const carrying = f < drop;
    const p: Pt = carrying ? [carrier[0] - GRAB[0], carrier[1] - GRAB[1]] : slot;
    const lift = carrying ? 1 : 1 - prog(f, drop, drop + 16);
    return { p, lift };
  };
  const a = imgPos(alice, A_CARRY[1], SLOT_A);
  const b = imgPos(bob, B_CARRY[1], SLOT_B);
  const aVisible = interpolate(f, [A_CARRY[0] - 6, A_CARRY[0] + 4], [0, 1], clamp);
  const bVisible = interpolate(f, [B_CARRY[0] - 6, B_CARRY[0] + 4], [0, 1], clamp);
  const settle = (drop: number) =>
    f < drop
      ? 1.045
      : 1 +
        0.045 *
          Math.max(0, 1 - prog(f, drop, drop + 22, Easing.out(Easing.cubic))) *
          Math.cos((f - drop) / 2.6);

  const imageStyle = (
    p: Pt,
    lift: number,
    visible: number,
    drop: number,
    grad: string,
  ): React.CSSProperties => ({
    position: "absolute",
    left: p[0],
    top: p[1],
    width: IMG.w,
    height: IMG.h,
    border: "3px solid #fff",
    background: grad,
    opacity: visible,
    transform: `scale(${settle(drop)}) rotate(${lift * -1.4}deg)`,
    boxShadow: `0 ${10 + lift * 26}px ${24 + lift * 36}px rgba(0,0,0,${0.3 + lift * 0.22})`,
    overflow: "hidden",
    zIndex: 10 + Math.round(lift),
  });

  // ---- guides and spacing ----
  const guide =
    interpolate(f, [B_CARRY[1] - 16, B_CARRY[1] - 4], [0, 1], clamp) *
    (1 - interpolate(f, [B_CARRY[1] + 16, B_CARRY[1] + 34], [0, 1], clamp));
  const dim = interpolate(f, [B_CARRY[1] + 8, B_CARRY[1] + 24], [0, 1], clamp);

  // ---- comment ----
  const pinS = spring({ frame: f - PIN_AT, fps, config: { damping: 8, stiffness: 140, mass: 0.7 } });
  const pinY = f < PIN_AT ? -80 : (1 - pinS) * -80;
  const bubS = spring({ frame: f - BUBBLE_AT, fps, config: { damping: 15, stiffness: 150 } });
  const rip = (t: number) => interpolate(f, [t, t + 14], [0, 1], clamp);
  const miaText = typed(f, BUBBLE_AT + 14, "Love this one. Ship it?", 0.5);
  const replyS = spring({ frame: f - REPLY_AT, fps, config: { damping: 16, stiffness: 150 } });
  const aliceText = typed(f, REPLY_AT + 10, "Shipping it now.", 0.55);

  // ---- title ----
  const words = ["Build", "collaborative", "canvas", "apps."];
  const words1 = words.slice(0, 2);
  const words2 = words.slice(2);
  const word = (w: string, i: number) => {
    const s = spring({ frame: f - 40 - i * 7, fps, config: { damping: 13, stiffness: 120 } });
    return (
      <span
        key={w}
        style={{
          display: "inline-block",
          marginRight: 26,
          opacity: Math.min(1, Math.max(0, s * 2)),
          transform: `translateY(${(1 - s) * 60}px)`,
        }}
      >
        {w}
      </span>
    );
  };
  const sub = interpolate(f, [168, 206], [0, 1], clamp);

  // ---- feed ----
  const feed = [
    { t: 204, color: ALICE, text: "Alice added an image" },
    { t: 294, color: BOB, text: "Bob moved an image" },
    { t: 346, color: MIA, text: "Mia commented" },
    { t: REPLY_AT + 6, color: ALICE, text: "Alice replied" },
  ];
  const present = [100, 176, 258].filter((t) => f >= t).length;
  const frameDraw = prog(f, 86, 136);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* title */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 90,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 124,
          letterSpacing: "-0.045em",
          lineHeight: 1.04,
          color: C.ink,
        }}
      >
        <div>{words1.map((w, i) => word(w, i))}</div>
        <div>{words2.map((w, i) => word(w, i + 2))}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 114,
          top: 372,
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 54,
          letterSpacing: "-0.02em",
          color: C.accentUp,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 18}px)`,
        }}
      >
        Real-time, multi-user, and in your own style.
      </div>

      {/* presence */}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 96,
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 22,
          color: C.muted,
          opacity: interpolate(f, [96, 112], [0, 1], clamp),
        }}
      >
        <span style={{ width: 12, height: 12, borderRadius: 99, background: "#4ADE80", display: "inline-block" }} />
        {`${present} in room`}
        <span style={{ display: "inline-flex", paddingLeft: 12 }}>
          {[ALICE, BOB, MIA].map((c, i) => {
            const t = [100, 176, 258][i];
            const s = spring({ frame: f - t, fps, config: { damping: 11, stiffness: 160 } });
            return (
              <span
                key={c}
                style={{
                  width: 42,
                  height: 42,
                  marginLeft: -12,
                  borderRadius: 99,
                  border: "3px solid #000000",
                  background: c,
                  color: i === 2 ? "#000000" : "#fff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 20,
                  opacity: f >= t ? Math.min(1, s * 2) : 0,
                  transform: `scale(${f >= t ? 0.4 + 0.6 * s : 0})`,
                }}
              >
                {["A", "B", "M"][i]}
              </span>
            );
          })}
        </span>
      </div>

      {/* feed */}
      <div style={{ position: "absolute", right: 110, top: 220, width: 470, display: "flex", flexDirection: "column", gap: 18 }}>
        {feed.map((it) => {
          const s = spring({ frame: f - it.t, fps, config: { damping: 15, stiffness: 140 } });
          return (
            <div
              key={it.text}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "18px 24px",
                borderRadius: 16,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.16)",
                fontFamily: FONT,
                fontWeight: 500,
                fontSize: 27,
                color: C.ink,
                opacity: f >= it.t ? Math.min(1, s * 2) : 0,
                transform: `translateX(${(1 - (f >= it.t ? s : 0)) * 60}px)`,
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: 99, background: it.color, flex: "none" }} />
              {it.text}
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 18, color: C.muted }}>just now</span>
            </div>
          );
        })}
      </div>

      {/* design review frame */}
      <div
        style={{
          position: "absolute",
          left: FRAME.x,
          top: FRAME.y,
          width: FRAME.w,
          height: FRAME.h,
          border: "2.5px solid rgba(255,255,255,0.5)",
          background: "rgba(26,26,255,0.12)",
          clipPath: `inset(0 ${(1 - frameDraw) * 100}% 0 0)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: FRAME.x,
          top: FRAME.y - 40,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 22,
          color: C.muted,
          opacity: frameDraw,
        }}
      >
        Design review
      </div>

      {/* images */}
      <div style={imageStyle(a.p, a.lift, aVisible, A_CARRY[1], "linear-gradient(135deg,#3a3a8a,#1a1aff)")}>
        <Mountain />
      </div>
      <div style={imageStyle(b.p, b.lift, bVisible, B_CARRY[1], "linear-gradient(135deg,#4a4a9a,#3b82ff)")}>
        <Mountain />
      </div>

      {/* alignment guide and spacing */}
      {guide > 0 ? (
        <div
          style={{
            position: "absolute",
            left: FRAME.x + 10,
            width: FRAME.w - 20,
            top: SLOT_A[1] - 1,
            borderTop: `2px dashed ${C.accentUp}`,
            opacity: guide,
            zIndex: 5,
          }}
        />
      ) : null}
      {dim > 0 ? (
        <div style={{ position: "absolute", left: SLOT_A[0] + IMG.w, top: SLOT_A[1] + IMG.h + 24, width: SLOT_B[0] - SLOT_A[0] - IMG.w, height: 20, opacity: dim }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 9, borderTop: `2px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: 0, top: 0, height: 20, borderLeft: `2px solid ${C.ink}` }} />
          <div style={{ position: "absolute", right: 0, top: 0, height: 20, borderLeft: `2px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: -20, right: -20, top: 28, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 20, color: C.ink }}>40</div>
        </div>
      ) : null}

      {/* comment pin and thread */}
      {f >= PIN_AT ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 870 - 24,
              top: 580 - 56 + pinY,
              width: 48,
              height: 48,
              borderRadius: "50% 50% 50% 0",
              background: MIA,
              color: "#000000",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
              zIndex: 20,
              transform: "rotate(-45deg)",
            }}
          >
            <span style={{ transform: "rotate(45deg)" }}>1</span>
          </div>
          <div
            style={{
              position: "absolute",
              left: 926,
              top: 500,
              width: 360,
              padding: "16px 20px 18px",
              borderRadius: 18,
              background: "#fff",
              color: "#18181b",
              boxShadow: "0 18px 50px rgba(0,0,0,0.5)",
              zIndex: 21,
              opacity: Math.min(1, Math.max(0, bubS * 2)),
              transform: `scale(${0.85 + 0.15 * Math.min(1, bubS)}) translateY(${(1 - Math.min(1, bubS)) * 14}px)`,
              transformOrigin: "left top",
              fontFamily: FONT,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 18, color: "#16a34a" }}>Mia</div>
            <div style={{ fontWeight: 500, fontSize: 25, lineHeight: 1.3, minHeight: 33 }}>
              {miaText}
              {miaText.length < 23 && f > BUBBLE_AT + 10 ? <span style={{ display: "inline-block", width: 2, height: 24, background: "#16a34a", marginLeft: 2, verticalAlign: "-4px" }} /> : null}
            </div>
            {f >= REPLY_AT ? (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid #e4e4e7",
                  opacity: Math.min(1, replyS * 2),
                  transform: `translateY(${(1 - Math.min(1, replyS)) * 10}px)`,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18, color: "#2563eb" }}>Alice</div>
                <div style={{ fontWeight: 500, fontSize: 25, lineHeight: 1.3 }}>{aliceText}</div>
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {/* click feedback */}
      {[
        { t: A_CARRY[0], p: alice, c: ALICE },
        { t: B_CARRY[0], p: bob, c: BOB },
        { t: MIA_MOVE[1], p: mia, c: MIA },
      ].map((r, i) => {
        const k = rip(r.t);
        return k > 0 && k < 1 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.p[0] - 30 * k,
              top: r.p[1] - 30 * k,
              width: 60 * k,
              height: 60 * k,
              borderRadius: 99,
              border: `3px solid ${r.c}`,
              opacity: 1 - k,
              zIndex: 25,
            }}
          />
        ) : null;
      })}

      {/* pointers */}
      <Pointer p={alice} color={ALICE} name="Alice" visible={vis(A_CARRY[0] - 12)} />
      <Pointer p={bob} color={BOB} name="Bob" visible={vis(B_CARRY[0] - 12)} />
      <Pointer p={mia} color={MIA} name="Mia" dark visible={vis(MIA_MOVE[0] - 6)} />
    </div>
  );
};
