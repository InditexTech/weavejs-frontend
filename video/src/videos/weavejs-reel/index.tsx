import type React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MaskRevealUp } from "@/components/remocn/mask-reveal-up";
import { PerCharacterRise } from "@/components/remocn/per-character-rise";
import { RollingNumber } from "@/components/remocn/rolling-number";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import {
  ActionsDemo,
  CARD_H,
  CARD_W,
  NodesDemo,
  PluginsDemo,
  StoresDemo,
} from "./demos";
import { HeadlessRoom, ROOM_H, ROOM_W, SKINS, SKIN_FIRST, SKIN_LEN, skinIndexAt } from "./headless";
import { HookLive } from "./hook-live";
import { Threads } from "./threads";
import { C, Delayed, FadeOut, FONT, MONO, Slot, fontVars } from "./theme";

const HOOK = 450;
const INTRO = 270;
const NUMBER = 210;
const BEAT_LEN = [480, 800, 480, 480];
const REEL = 2240;
const MECH = 240;
const VALUE = 360;
const LOCKUP = 240;

export const meta = {
  durationInFrames: HOOK + INTRO + NUMBER + REEL + MECH + VALUE + 540 + LOCKUP,
  fps: 60,
  height: 1080,
  width: 1920,
};

const BEATS = [
  {
    kind: "NODE",
    word: "Nodes",
    desc: "Everything on the canvas is a node.",
    Demo: NodesDemo,
  },
  {
    kind: "ACTION",
    word: "Actions",
    desc: "Every tool is an action.",
    Demo: ActionsDemo,
  },
  {
    kind: "PLUGIN",
    word: "Plugins",
    desc: "Features you plug in.",
    Demo: PluginsDemo,
  },
  {
    kind: "STORE",
    word: "Stores",
    desc: "One shared state, any backend.",
    Demo: StoresDemo,
  },
];

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* Letters slam up with overshoot. */
const SlamWord: React.FC<{ text: string; size: number }> = ({ text, size }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "-0.035em",
        lineHeight: 1,
        color: C.ink,
      }}
    >
      {Array.from(text).map((ch, i) => {
        const s = spring({
          frame: f - 6 - i * 4,
          fps,
          config: { damping: 9, stiffness: 170, mass: 0.8 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: Math.min(1, s * 3),
              transform: `translateY(${(1 - s) * 110}%) scale(${1 + (1 - s) * 0.35})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

const TagRow: React.FC<{ kind: string }> = ({ kind }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [6, 20], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 27,
        color: C.accentUp,
        opacity: o,
        transform: `translateY(${(1 - o) * 10}px)`,
        whiteSpace: "nowrap",
      }}
    >
      <span>{`[ ${kind} ]`}</span>
    </div>
  );
};

/* A drawn dimension line under the word, with end ticks and its length. */
const DimLine: React.FC<{
  width: number;
  delay: number;
  cx?: number;
  top?: number;
}> = ({ width, delay, cx = 480, top = 590 }) => {
  const f = useCurrentFrame();
  const p = easeOut(interpolate(f, [delay, delay + 36], [0, 1], clamp));
  const label = interpolate(f, [delay + 30, delay + 44], [0, 1], clamp);
  const w = width * p;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - width / 2,
        top,
        width,
        height: 40,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 18,
          width: w,
          borderTop: `3px solid ${C.accentUp}`,
        }}
      />
      {[0, 1].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: k ? w - 1.5 : 0,
            top: 6,
            width: 3,
            height: 26,
            background: C.accentUp,
            opacity: p > 0.02 ? 1 : 0,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: -26,
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 20,
          color: C.accentUp,
          opacity: label,
        }}
      >{`w ${width}`}</div>
    </div>
  );
};

const Desc: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 16, stiffness: 120 } });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontWeight: 500,
        fontSize: 42,
        letterSpacing: "-0.02em",
        color: C.muted,
        opacity: Math.max(0, s),
        transform: `translateY(${(1 - s) * 22}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Beat: React.FC<{ i: number }> = ({ i }) => {
  const { kind, word, desc, Demo } = BEATS[i];
  return (
    <FadeOut frames={6}>
      <Slot left={80} top={290} width={800} height={50}>
        <TagRow kind={kind} />
      </Slot>
      <Slot left={80} top={340} width={800} height={230}>
        <SlamWord text={word} size={i === 2 ? 190 : 206} />
      </Slot>
      <DimLine width={i === 3 ? 520 : 480} delay={34} />
      <Slot left={80} top={650} width={800} height={70}>
        <Desc text={desc} delay={52} />
      </Slot>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: (1080 - CARD_H) / 2,
          width: CARD_W,
          height: CARD_H,
        }}
      >
        <Demo />
      </div>
    </FadeOut>
  );
};

const Claims: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = [
    "Real-time collaboration, built in.",
    "A working product, not a mockup.",
    "Open source under Apache-2.0.",
  ];
  const ruleP = easeOut(interpolate(f, [70, 120], [0, 1], clamp));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 210, top: 330, width: 1500 }}>
        {lines.map((t, i) => {
          const s = spring({
            frame: f - 10 - i * 22,
            fps,
            config: { damping: 15, stiffness: 130 },
          });
          return (
            <div
              key={t}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 30,
                marginBottom: 26,
                opacity: Math.max(0, s),
                transform: `translateX(${(1 - s) * -120}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 30,
                  color: C.accentUp,
                  width: 56,
                }}
              >{`0${i + 1}`}</span>
              <span
                style={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 92,
                  letterSpacing: "-0.04em",
                  color: C.ink,
                  lineHeight: 1.05,
                }}
              >
                {t}
              </span>
            </div>
          );
        })}
        <div
          style={{
            marginLeft: 86,
            height: 3,
            width: 900 * ruleP,
            background: `linear-gradient(90deg, ${C.accentUp}, transparent)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const ChipRow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 790,
        display: "flex",
        justifyContent: "center",
        gap: 24,
      }}
    >
      {BEATS.map((b, i) => {
        const s = spring({
          frame: f - (96 + i * 14),
          fps,
          config: { damping: 10, stiffness: 160 },
        });
        return (
          <div
            key={b.word}
            style={{
              opacity: Math.max(0, Math.min(1, s * 2)),
              transform: `translateY(${(1 - s) * 40}px) scale(${0.85 + 0.15 * s})`,
              padding: "14px 30px",
              border: `2px solid ${C.accentUp}`,
              background: "rgba(26,26,255,0.28)",
              fontFamily: MONO,
              fontSize: 34,
              fontWeight: 700,
              color: C.ink,
            }}
          >
            {`${i + 1} ${b.word}`}
          </div>
        );
      })}
    </div>
  );
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 120 } });
  return (
    <FadeOut frames={6}>
      <div
        style={{
          position: "absolute",
          left: 960 - 90,
          top: 150,
          width: 180,
          height: 180,
          opacity: Math.min(1, s * 2),
          transform: `scale(${0.6 + 0.4 * s})`,
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{ width: 180, height: 180, borderRadius: 40 }}
        />
      </div>
      <Slot left={360} top={350} width={1200} height={240}>
        <SlamWord text="Weave.js" size={220} />
      </Slot>
      <DimLine width={760} delay={44} cx={960} top={620} />
      <Slot left={160} top={700} width={1600} height={80}>
        <Desc
          text="The open-source framework for collaborative canvas tools."
          delay={64}
        />
      </Slot>
    </FadeOut>
  );
};

const ToBlack: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(f, [durationInFrames - 75, durationInFrames - 6], [0, 1], {
    ...clamp,
    easing: (t) => t * t * (3 - 2 * t),
  });
  if (opacity <= 0) return null;
  return <AbsoluteFill style={{ background: "#000000", opacity }} />;
};

const HEADLESS = 540;

const HeadlessScene: React.FC = () => {
  const f = useCurrentFrame();
  const idx = skinIndexAt(f);
  const caption = SKINS[idx].caption;
  const since = f - (SKIN_FIRST + idx * SKIN_LEN);
  const p = interpolate(since, [0, 18], [0, 1], clamp);
  return (
    <FadeOut>
      <Slot left={80} top={290} width={800} height={50}>
        <TagRow kind="HEADLESS" />
      </Slot>
      <Slot left={80} top={340} width={800} height={230}>
        <SlamWord text="Headless" size={176} />
      </Slot>
      <DimLine width={500} delay={34} />
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 640,
          width: 800,
          height: 90,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 62,
          letterSpacing: "-0.035em",
          color: C.accentUp,
          opacity: f < 40 ? 0 : p,
          transform: `translateY(${(1 - p) * 26}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {caption}
      </div>
      <Slot left={80} top={740} width={800} height={50}>
        <Delayed from={70} duration={HEADLESS}>
          <Desc text="Same canvas. Same state. Your UI." delay={0} />
        </Delayed>
      </Slot>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: (1080 - ROOM_H) / 2,
          width: ROOM_W,
          height: ROOM_H,
        }}
      >
        <HeadlessRoom />
      </div>
    </FadeOut>
  );
};

const FromBlack: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 60], [1, 0], clamp);
  if (opacity <= 0) return null;
  return <AbsoluteFill style={{ background: "#000", opacity }} />;
};

const CropMarks: React.FC = () => {
  const mark = (style: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        width: 56,
        height: 56,
        borderColor: "rgba(59,130,255,0.5)",
        borderStyle: "solid",
        ...style,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {mark({ left: 40, top: 40, borderWidth: "2px 0 0 2px" })}
      {mark({ right: 40, top: 40, borderWidth: "2px 2px 0 0" })}
      {mark({ left: 40, bottom: 40, borderWidth: "0 0 2px 2px" })}
      {mark({ right: 40, bottom: 40, borderWidth: "0 2px 2px 0" })}
    </AbsoluteFill>
  );
};

type Kind = "sheet" | "iris" | "blur" | "tiles";
const DUR: Record<Kind, number> = { sheet: 48, iris: 44, blur: 56, tiles: 56 };
const EASE: Record<Kind, (t: number) => number> = {
  sheet: Easing.bezier(0.65, 0, 0.25, 1),
  iris: Easing.bezier(0.65, 0, 0.25, 1),
  blur: Easing.bezier(0.4, 0, 0.2, 1),
  tiles: Easing.bezier(0.5, 0, 0.3, 1),
};
const TURN = DUR.sheet;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const COLS = 16;
const ROWS = 9;
const TILE = 120;

/** Scene shell: draws the backdrop and plays the way in and the way out. */
const SceneShell: React.FC<{
  id: string;
  kindIn: Kind | null;
  kindOut: Kind | null;
  len: number;
  absFrom: number;
  children: React.ReactNode;
}> = ({ id, kindIn, kindOut, len, absFrom, children }) => {
  const f = useCurrentFrame();
  const tIn = kindIn ? DUR[kindIn] : 0;
  const tOut = kindOut ? DUR[kindOut] : 0;
  const inP = kindIn ? EASE[kindIn](clamp01(f / tIn)) : 1;
  const outStart = tIn + len - tOut;
  const outP = kindOut ? EASE[kindOut](clamp01((f - outStart) / tOut)) : 0;

  const style: React.CSSProperties = {};
  const transforms: string[] = [];
  const filters: string[] = [];
  let extra: React.ReactNode = null;

  if (kindIn === "sheet") {
    transforms.push(`translateX(${(1 - inP) * 100}%)`);
    style.boxShadow = "-60px 0 120px rgba(0,0,0,0.6)";
    if (inP < 0.995)
      extra = (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: "#fff" }} />
      );
  } else if (kindIn === "iris") {
    style.clipPath = `circle(${inP * 1250}px at 50% 50%)`;
  } else if (kindIn === "blur") {
    style.opacity = inP;
    filters.push(`blur(${(1 - inP) * 18}px)`);
    transforms.push(`scale(${0.94 + 0.06 * inP})`);
  }

  if (kindOut === "sheet") {
    transforms.push(`translateX(${-22 * outP}%) scale(${1 - 0.06 * outP})`);
    filters.push(`brightness(${1 - 0.6 * outP})`);
  } else if (kindOut === "iris") {
    transforms.push(`scale(${1 + 0.06 * outP})`);
    filters.push(`brightness(${1 - 0.5 * outP})`);
  } else if (kindOut === "blur") {
    transforms.push(`scale(${1 + 0.07 * outP})`);
    filters.push(`blur(${outP * 18}px)`);
  }

  const showRings = kindIn === "iris" && inP > 0 && inP < 1;
  return (
    <AbsoluteFill
      style={{
        ...style,
        transform: transforms.join(" ") || undefined,
        filter: filters.join(" ") || undefined,
      }}
    >
      {kindIn === "tiles" && inP < 0.5 ? null : (
        <>
          <Threads offset={absFrom} />
          <CropMarks />
        </>
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: kindIn === "tiles" && inP < 0.5 ? 0 : 1,
        }}
      >
        {children}
      </div>
      {extra}
      {kindIn === "tiles" && inP > 0 && inP < 1 ? (
        <svg
          width={1920}
          height={1080}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          {Array.from({ length: COLS * ROWS }).map((_, k) => {
            const c = k % COLS;
            const r = Math.floor(k / COLS);
            const d = (c + r) / (COLS + ROWS - 2);
            const spread = 0.8;
            const phase = inP < 0.5 ? inP * 2 : (inP - 0.5) * 2;
            const t = clamp01(phase * (1 + spread) - spread * d);
            const tp = inP < 0.5 ? t : 1 - t;
            const sz = TILE * tp;
            return sz > 0.5 ? (
              <rect
                key={k}
                x={c * TILE + (TILE - sz) / 2}
                y={r * TILE + (TILE - sz) / 2}
                width={sz}
                height={sz}
                fill={C.paper}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth={2}
              />
            ) : null;
          })}
        </svg>
      ) : null}
      {showRings ? (
        <>
          {[0, 1].map((k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 960 - inP * 1250 + k * 22,
                top: 540 - inP * 1250 + k * 22,
                width: (inP * 1250 - k * 22) * 2,
                height: (inP * 1250 - k * 22) * 2,
                borderRadius: "50%",
                border: k ? "1.5px solid rgba(59,130,255,0.9)" : "3px solid #fff",
                opacity: 1 - inP * 0.4,
              }}
            />
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ starts: number[]; origin: number }> = ({
  starts,
  origin,
}) => {
  const frame = useCurrentFrame() + origin;
  const i = Math.max(0, starts.filter((a) => frame >= a - TURN / 2).length - 1);
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 84,
        fontFamily: MONO,
        fontSize: 30,
        fontWeight: 700,
        color: C.muted,
        fontVariantNumeric: "tabular-nums",
        display: "flex",
      }}
    >
      <span style={{ color: C.ink }}>{`${i + 1}`}</span>
      <span>{"\u00A0/\u00A04"}</span>
    </div>
  );
};

const Lockup: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div
        style={{
          position: "absolute",
          left: 960 - 130,
          top: 270,
          width: 260,
          height: 260,
          opacity: Math.min(1, s * 2),
          transform: `scale(${0.6 + 0.4 * s})`,
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{ width: 260, height: 260, borderRadius: 58 }}
        />
      </div>
      <Slot left={160} top={600} width={1600} height={140}>
        <Delayed from={24} duration={LOCKUP}>
          <SoftBlurIn
            text="Weave.js: build collaborative canvas tools."
            fontSize={68}
            fontWeight={700}
            color={C.ink}
          />
        </Delayed>
      </Slot>
    </AbsoluteFill>
  );
};

export default function WeaveReel() {
  const scenes: { key: string; len: number; el: React.ReactNode }[] = [
    { key: "hook", len: HOOK, el: <HookLive /> },
    { key: "intro", len: INTRO, el: <Intro /> },
    {
      key: "number",
      len: NUMBER,
      el: (
        <FadeOut>
          <Slot left={320} top={190} width={420} height={560}>
            <RollingNumber from={0} to={4} fontSize={460} color={C.accentUp} />
          </Slot>
          <Slot left={780} top={400} width={900} height={160}>
            <Delayed from={46} duration={NUMBER}>
              <PerCharacterRise
                text="building blocks"
                fontSize={118}
                fontWeight={700}
                color={C.ink}
              />
            </Delayed>
          </Slot>
          <ChipRow />
        </FadeOut>
      ),
    },
    ...BEAT_LEN.map((len, i) => ({
      key: `beat${i}`,
      len,
      el: <Beat i={i} />,
    })),
    {
      key: "mech",
      len: MECH,
      el: (
        <MaskRevealUp
          text={"Combine nodes, actions, plugins, and a store.\nShip your own canvas."}
          fontSize={82}
          fontWeight={700}
          color={C.ink}
        />
      ),
    },
    { key: "value", len: VALUE, el: <Claims /> },
    { key: "headless", len: HEADLESS, el: <HeadlessScene /> },
    { key: "lockup", len: LOCKUP, el: <Lockup /> },
  ];

  const KIND_IN: Record<string, Kind> = {
    intro: "iris",
    number: "blur",
    beat0: "sheet",
    beat1: "sheet",
    beat2: "sheet",
    beat3: "sheet",
    mech: "tiles",
    value: "iris",
    headless: "blur",
    lockup: "tiles",
  };

  let at = 0;
  const placed = scenes.map((sc, i) => {
    const start = at;
    at += sc.len;
    const kindIn: Kind | null = i > 0 ? KIND_IN[sc.key] ?? "sheet" : null;
    const kindOut: Kind | null =
      i < scenes.length - 1 ? KIND_IN[scenes[i + 1].key] ?? "sheet" : null;
    const tIn = kindIn ? DUR[kindIn] : 0;
    const tOut = kindOut ? DUR[kindOut] : 0;
    return {
      ...sc,
      start,
      kindIn,
      kindOut,
      from: start - tIn,
      duration: sc.len + tIn + tOut,
    };
  });
  const beatScenes = placed.filter((p) => p.key.startsWith("beat"));
  const beatStarts = beatScenes.map((p) => p.start);
  const counterFrom = beatScenes[0].start - TURN;
  const counterEnd =
    beatScenes[beatScenes.length - 1].start + beatScenes[beatScenes.length - 1].len;

  return (
    <AbsoluteFill style={{ background: C.bg, ...fontVars }}>
      {placed.map((p) => (
        <Sequence key={p.key} from={p.from} durationInFrames={p.duration}>
          <SceneShell
            id={p.key}
            kindIn={p.kindIn}
            kindOut={p.kindOut}
            len={p.len}
            absFrom={p.from}
          >
            {p.el}
          </SceneShell>
        </Sequence>
      ))}

      <Sequence from={counterFrom} durationInFrames={counterEnd - counterFrom}>
        <Counter starts={beatStarts} origin={counterFrom} />
      </Sequence>

      <FromBlack />
      <ToBlack />
    </AbsoluteFill>
  );
}
