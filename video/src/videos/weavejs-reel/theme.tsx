import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import type React from "react";
import { Sequence } from "remotion";

const { fontFamily } = loadFont("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});
const { fontFamily: monoFamily } = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const FONT = fontFamily;
export const MONO = monoFamily;

export const C = {
  bg: "#000000",
  ink: "#F4F1EA",
  muted: "rgba(244, 241, 234, 0.62)",
  accent: "#1a1aff",
  accentUp: "#3B82FF",
  card: "#FAFAFA",
  line: "#E4E4E7",
  zinc: "#18181B",
  zincSoft: "#71717A",
  paper: "#1318c9",
};

export const fontVars = {
  fontFamily: FONT,
  "--font-geist-sans": FONT,
} as React.CSSProperties;

export const Slot: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  children: React.ReactNode;
}> = ({ left, top, width, height, children }) => (
  <div style={{ position: "absolute", left, top, width, height }}>
    {children}
  </div>
);

export const Delayed: React.FC<{
  from: number;
  duration: number;
  children: React.ReactNode;
}> = ({ from, duration, children }) => (
  <Sequence from={from} durationInFrames={Math.max(1, duration - from)} layout="none">
    {children}
  </Sequence>
);

export const FadeOut: React.FC<{ frames?: number; children: React.ReactNode }> = ({
  children,
}) => <div style={{ position: "absolute", inset: 0 }}>{children}</div>;
