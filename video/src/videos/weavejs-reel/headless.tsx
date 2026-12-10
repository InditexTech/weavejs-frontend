import type React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT, MONO } from "./theme";

export const ROOM_W = 880;
export const ROOM_H = 640;

type Skin = {
  caption: string;
  bg: string;
  grid: "dots" | "lines";
  gridColor: string;
  panel: string;
  panelBorder: string;
  panelShadow: string;
  ink: string;
  soft: string;
  accent: string;
  accentInk: string;
  radius: number;
  bw: number;
  font: string;
  nodeFill: string;
  nodeShadow: string;
  flow: "h" | "v";
  features: boolean;
};

export const SKINS: Skin[] = [
  {
    caption: "Your style.",
    bg: "#FAF7F2",
    grid: "dots",
    gridColor: "rgba(0,0,0,0.16)",
    panel: "#FFFFFF",
    panelBorder: "rgba(0,0,0,0.1)",
    panelShadow: "0 6px 20px rgba(0,0,0,0.1)",
    ink: "#1B1B1B",
    soft: "#7A746B",
    accent: "#E4572E",
    accentInk: "#FFFFFF",
    radius: 18,
    bw: 1,
    font: FONT,
    nodeFill: "#FFFFFF",
    nodeShadow: "0 8px 22px rgba(0,0,0,0.12)",
    flow: "h",
    features: false,
  },
  {
    caption: "Your design system.",
    bg: "#0F172A",
    grid: "lines",
    gridColor: "rgba(148,163,184,0.12)",
    panel: "#1E293B",
    panelBorder: "rgba(148,163,184,0.25)",
    panelShadow: "0 8px 24px rgba(0,0,0,0.4)",
    ink: "#E2E8F0",
    soft: "#94A3B8",
    accent: "#38BDF8",
    accentInk: "#0B1220",
    radius: 6,
    bw: 1,
    font: MONO,
    nodeFill: "#1E293B",
    nodeShadow: "none",
    flow: "h",
    features: false,
  },
  {
    caption: "Your flows.",
    bg: "#FFE14D",
    grid: "lines",
    gridColor: "rgba(0,0,0,0.14)",
    panel: "#FFFFFF",
    panelBorder: "#000000",
    panelShadow: "5px 5px 0 #000",
    ink: "#000000",
    soft: "#333333",
    accent: "#FF5CAA",
    accentInk: "#000000",
    radius: 0,
    bw: 3,
    font: FONT,
    nodeFill: "#FFFFFF",
    nodeShadow: "6px 6px 0 #000",
    flow: "v",
    features: false,
  },
  {
    caption: "Your features.",
    bg: "#FAF7F2",
    grid: "dots",
    gridColor: "rgba(0,0,0,0.16)",
    panel: "#FFFFFF",
    panelBorder: "rgba(0,0,0,0.1)",
    panelShadow: "0 6px 20px rgba(0,0,0,0.1)",
    ink: "#1B1B1B",
    soft: "#7A746B",
    accent: "#6D4AFF",
    accentInk: "#FFFFFF",
    radius: 18,
    bw: 1,
    font: FONT,
    nodeFill: "#FFFFFF",
    nodeShadow: "0 8px 22px rgba(0,0,0,0.12)",
    flow: "h",
    features: true,
  },
];

const Glyph: React.FC<{ kind: number; color: string; size?: number }> = ({
  kind,
  color,
  size = 24,
}) => {
  const p = {
    fill: "none",
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {kind === 0 && <path {...p} d="M5 3 L5 19 L9.5 15 L12.5 21 L15 20 L12 14 L18 14 Z" />}
      {kind === 1 && <path {...p} d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />}
      {kind === 2 && <rect {...p} x="4" y="5" width="16" height="14" rx="2" />}
      {kind === 3 && <path {...p} d="M4 20 L8 19 L19 8 L16 5 L5 16 Z" />}
      {kind === 4 && <path {...p} d="M5 6 L19 6 M12 6 L12 19" />}
      {kind === 5 && (
        <g>
          <rect {...p} x="4" y="5" width="16" height="14" rx="2" />
          <path {...p} d="M4 16 L9 11 L13 15 L16 12 L20 16" />
        </g>
      )}
      {kind === 6 && <path {...p} d="M9 7 L4 12 L9 17 M4 12 H14 C17 12 19 14 19 17" />}
      {kind === 7 && <path {...p} d="M15 7 L20 12 L15 17 M20 12 H10 C7 12 5 14 5 17" />}
    </svg>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Room: React.FC<{ s: Skin }> = ({ s }) => {
  const box: React.CSSProperties = {
    background: s.panel,
    border: `${s.bw}px solid ${s.panelBorder}`,
    boxShadow: s.panelShadow,
    borderRadius: s.radius,
    color: s.ink,
    fontFamily: s.font,
  };
  const nodeBase: React.CSSProperties = {
    position: "absolute",
    background: s.nodeFill,
    border: `${Math.max(s.bw, 2)}px solid ${s.panelBorder === "#000000" ? "#000" : s.ink}`,
    boxShadow: s.nodeShadow,
    borderRadius: Math.max(0, s.radius - 6),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: s.font,
    fontWeight: 700,
    fontSize: 24,
    letterSpacing: s.font === MONO ? 0 : "-0.02em",
    color: s.ink,
  };
  const nodes =
    s.flow === "h"
      ? [
          { x: 70, y: 250, w: 200, h: 100, t: "Request" },
          { x: 340, y: 250, w: 200, h: 100, t: "Review" },
          { x: 610, y: 250, w: 200, h: 100, t: "Approved" },
        ]
      : [
          { x: 340, y: 110, w: 200, h: 90, t: "Request" },
          { x: 340, y: 255, w: 200, h: 90, t: "Review" },
          { x: 340, y: 400, w: 200, h: 90, t: "Approved" },
          { x: 640, y: 255, w: 190, h: 90, t: "Revise" },
        ];
  const sel = nodes[1];
  const arrows =
    s.flow === "h"
      ? ["M272 300 L336 300", "M542 300 L606 300"]
      : ["M440 200 L440 251", "M440 345 L440 396", "M542 300 L636 300"];
  const tools = [0, 1, 2, 3, 4, 5];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: s.bg,
        overflow: "hidden",
        fontFamily: s.font,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            s.grid === "dots"
              ? `radial-gradient(${s.gridColor} 1.6px, transparent 2px)`
              : `linear-gradient(${s.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${s.gridColor} 1px, transparent 1px)`,
          backgroundSize: s.grid === "dots" ? "26px 26px" : "52px 52px",
        }}
      />
      {nodes.map((n) => (
        <div
          key={n.t}
          style={{ ...nodeBase, left: n.x, top: n.y, width: n.w, height: n.h }}
        >
          {n.t}
        </div>
      ))}
      <svg width={ROOM_W} height={ROOM_H} style={{ position: "absolute", inset: 0 }}>
        {arrows.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={s.ink}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: sel.x - 6,
          top: sel.y - 6,
          width: sel.w + 12,
          height: sel.h + 12,
          border: `2px solid ${s.accent}`,
        }}
      >
        {[
          [0, 0],
          [sel.w + 12, 0],
          [0, sel.h + 12],
          [sel.w + 12, sel.h + 12],
        ].map(([x, y], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 7,
              top: y - 7,
              width: 12,
              height: 12,
              background: s.bg,
              border: `2px solid ${s.accent}`,
            }}
          />
        ))}
      </div>
      {s.features ? (
        <>
          <div
            style={{
              position: "absolute",
              left: sel.x + sel.w - 14,
              top: sel.y - 40,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                background: s.accent,
                color: s.accentInk,
                fontWeight: 700,
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              2
            </div>
            <div
              style={{
                ...box,
                padding: "6px 14px",
                fontSize: 17,
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              Looks good to ship
            </div>
          </div>
        </>
      ) : null}

      {/* header, as in /rooms/:id */}
      <div
        style={{
          ...box,
          position: "absolute",
          left: 16,
          top: 16,
          height: 52,
          padding: "0 16px 0 10px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{ width: 32, height: 32, borderRadius: Math.min(8, s.radius) }}
        />
        <span style={{ fontSize: 17, color: s.soft }}>⌄</span>
        <span style={{ fontSize: 19, fontWeight: 500 }}>weave-room</span>
      </div>
      <div
        style={{
          ...box,
          position: "absolute",
          right: 16,
          top: 16,
          height: 52,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 15,
        }}
      >
        <span
          style={{
            background: s.accent,
            color: s.accentInk,
            borderRadius: Math.max(0, s.radius - 8),
            padding: "3px 10px",
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          CONNECTED
        </span>
        <span style={{ color: s.soft, fontSize: 14 }}>1 USERS</span>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 999,
            background: s.accent,
            display: "inline-block",
          }}
        />
        <span style={{ color: s.soft, fontSize: 20 }}>+ − ⤢</span>
        <span style={{ fontWeight: 500 }}>50%</span>
      </div>

      {/* tool bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 22,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            ...box,
            borderRadius: s.radius * 2.4 > 40 ? 999 : s.radius + 4,
            display: "flex",
            gap: 4,
            padding: 7,
          }}
        >
          {tools.map((k) => (
            <div
              key={k}
              style={{
                width: 44,
                height: 44,
                borderRadius: s.radius > 10 ? 999 : Math.max(0, s.radius - 2),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: k === 0 ? s.accent : "transparent",
                border: k === 0 && s.bw >= 3 ? `3px solid #000` : undefined,
              }}
            >
              <Glyph kind={k} color={k === 0 ? s.accentInk : s.ink} />
            </div>
          ))}
          <div style={{ width: 1, background: s.panelBorder, margin: "6px 4px" }} />
          {[6, 7].map((k) => (
            <div
              key={k}
              style={{
                width: 44,
                height: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Glyph kind={k} color={s.soft} />
            </div>
          ))}
        </div>
        {s.features ? (
          <div style={{ position: "relative", display: "flex", gap: 8 }}>
            {["✦ Suggest", "✓ Approve"].map((t) => (
              <div
                key={t}
                style={{
                  background: s.accent,
                  color: s.accentInk,
                  borderRadius: 999,
                  padding: "13px 18px",
                  fontWeight: 700,
                  fontSize: 17,
                  fontFamily: s.font,
                  boxShadow: `0 0 0 4px rgba(109,74,255,0.25)`,
                }}
              >
                {t}
              </div>
            ))}
            <div
              style={{
                position: "absolute",
                top: -34,
                right: 4,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 14,
                color: s.accent,
              }}
            >
              + YOUR FEATURES
            </div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          left: 272,
          top: 30,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 12,
          color: s.soft,
          letterSpacing: "0.04em",
        }}
      >
        ILLUSTRATIVE SKIN
      </div>
    </div>
  );
};

export const SKIN_FIRST = 40;
export const SKIN_LEN = 110;

export const skinIndexAt = (f: number) =>
  Math.min(SKINS.length - 1, Math.max(0, Math.floor((f - SKIN_FIRST) / SKIN_LEN)));

/** One room, same canvas and state, re-skinned with a sweep. */
export const HeadlessRoom: React.FC = () => {
  const f = useCurrentFrame();
  const ease = Easing.bezier(0.65, 0, 0.25, 1);
  const active = skinIndexAt(f);
  const intro = interpolate(f, [8, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: ROOM_W,
        height: ROOM_H,
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.14)",
        opacity: intro,
        transform: `scale(${lerp(0.94, 1, intro)})`,
      }}
    >
      {SKINS.map((s, i) => {
        if (i > active) return null;
        const start = SKIN_FIRST + i * SKIN_LEN;
        const p = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (f - start) / 28)));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
            }}
          >
            <Room s={s} />
          </div>
        );
      })}
      {active > 0
        ? (() => {
            const start = SKIN_FIRST + active * SKIN_LEN;
            const p = ease(Math.min(1, Math.max(0, (f - start) / 28)));
            return p > 0 && p < 1 ? (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: p * ROOM_W - 2,
                  width: 4,
                  background: "#fff",
                  boxShadow: "0 0 24px rgba(255,255,255,0.8)",
                }}
              />
            ) : null;
          })()
        : null}
    </div>
  );
};
