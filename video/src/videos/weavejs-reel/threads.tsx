import type React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "./theme";

const W = 1920;
const H = 1080;
const N = 34;
const STEPS = 120;

const buildPath = (dir: number, p: number, t: number) => {
  let d = "";
  for (let s = 0; s <= STEPS; s++) {
    const q = s / STEPS;
    const wave =
      Math.sin(q * 6 + t / 1800 + p * 5 + dir * 1.6) * 0.05 +
      Math.sin(q * 11 - t / 2600 + p * 3) * 0.02;
    const a = p + wave;
    const x = (dir ? q : a) * W;
    const y = (dir ? a : q) * H;
    d += `${s ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};

export const Threads: React.FC<{ offset?: number }> = ({ offset = 0 }) => {
  const frame = useCurrentFrame() + offset;
  const t = (frame / 60) * 1000;
  const lines: React.ReactNode[] = [];
  for (let dir = 0; dir < 2; dir++) {
    for (let i = 0; i < N; i++) {
      const p = i / (N - 1);
      const alpha = 0.16 + 0.26 * Math.abs(Math.sin(p * 7 + t / 3000 + dir));
      lines.push(
        <path
          key={`${dir}-${i}`}
          d={buildPath(dir, p, t)}
          fill="none"
          strokeWidth={1.4}
          stroke={
            dir
              ? `rgba(59,130,255,${alpha})`
              : `rgba(26,26,255,${alpha + 0.12})`
          }
        />,
      );
    }
  }
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {lines}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(70% 60% at 50% 50%, rgba(0,0,0,0), rgba(0,0,0,0.7))",
        }}
      />
    </AbsoluteFill>
  );
};
