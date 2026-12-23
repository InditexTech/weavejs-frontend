// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import auroraLargeSrc from "@/assets/images/aurora-large.webp";
import bauhausSrc from "@/assets/images/bauhaus.webp";
import rectsSrc from "@/assets/images/rects.webp";
import { Handles } from "@/components/home/canvas-bits";
import { DemoStage } from "./engine";
import { designReview } from "./design-review";
import "./home-demo.css";

/** The board the script is written for, and where the sign-in card sits in it. */
const BOARD = { width: 1440, height: 820, centerX: 756, centerY: 402 };
/** The width of the part of the board around the card that the script uses. */
const USED_WIDTH = 1368;
const MIN_SCALE = 1;
const MAX_SCALE = 1.6;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A picture of the board that goes on past the edge of the screen: only a very wide screen sees it. */
const FarNode = ({
  src,
  tag,
  style,
}: Readonly<{ src: string; tag: string; style: React.CSSProperties }>) => (
  <div
    className="absolute border border-dashed border-neutral-900 bg-white"
    style={style}
  >
    <Handles />
    <span className="absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white">
      {tag}
    </span>
    <img
      src={src}
      alt=""
      loading="lazy"
      className="block size-full object-cover"
    />
  </div>
);

/**
 * Three people working on a board behind the sign-in card: a design review that
 * loops. The board grows with the screen around a card that does not, and it goes
 * on past the sides of a very wide one. It says nothing and nothing can be touched.
 */
export const HomeDemo = () => {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const layerRef = React.useRef<HTMLDivElement>(null);
  const inkRef = React.useRef<SVGSVGElement>(null);
  const cursRef = React.useRef<HTMLDivElement>(null);
  const chromeRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const { width, height } = root.getBoundingClientRect();
      if (!width || !height) return;
      setScale(
        Math.min(
          MAX_SCALE,
          Math.max(
            MIN_SCALE,
            Math.min(width / USED_WIDTH, height / BOARD.height),
          ),
        ),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const layer = layerRef.current;
    const ink = inkRef.current;
    const curs = cursRef.current;
    const chrome = chromeRef.current;
    if (!layer || !ink || !curs || !chrome) return;

    const still = prefersReducedMotion();
    const stage = new DemoStage(layer, ink, curs, chrome, still ? 1000 : 1.4);
    let stopped = false;

    const play = async () => {
      do {
        const id = stage.begin();
        await designReview(stage, { bauhaus: bauhausSrc });
        if (!stage.alive(id) || stopped || still) return;
        await stage.clear();
        await stage.sleep(300);
      } while (!stopped);
    };
    void play();

    return () => {
      stopped = true;
      stage.stop();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden select-none overflow-hidden min-[1440px]:block [@media(max-height:44rem)]:hidden"
    >
      <div
        className="absolute left-1/2 top-1/2 size-0"
        style={{ transform: `scale(${scale})` }}
      >
        <div
          className="absolute"
          style={{
            left: -BOARD.centerX,
            top: -BOARD.centerY,
            width: BOARD.width,
            height: BOARD.height,
          }}
        >
          <FarNode
            src={auroraLargeSrc}
            tag="aurora.webp · 1100 × 700"
            style={{ left: 1536, top: 72, width: 520, height: 330 }}
          />
          <FarNode
            src={bauhausSrc}
            tag="bauhaus.webp · 1600 × 1000"
            style={{ left: -494, top: 462, width: 490, height: 310 }}
          />
          <FarNode
            src={rectsSrc}
            tag="rects.webp · 1600 × 1000"
            style={{ left: 1556, top: 492, width: 400, height: 250 }}
          />
          <div
            className="absolute w-[150px] -rotate-3 bg-[#fff3b0] p-3 text-xs font-light shadow-[0_1px_0_rgba(0,0,0,0.08),0_6px_14px_-8px_rgba(0,0,0,0.25)]"
            style={{ left: -250, top: 150 }}
          >
            Ideas
            <br />— sketch it
            <br />— share it
            <br />— build it together
          </div>
          <div
            className="absolute size-[90px] rounded-full border border-neutral-900 bg-white"
            style={{ left: -200, top: 330 }}
          />
          <div ref={layerRef} className="absolute inset-0" />
          <svg
            ref={inkRef}
            className="absolute inset-0 overflow-visible"
            width={BOARD.width}
            height={BOARD.height}
            viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
          />
          <div ref={cursRef} className="absolute inset-0" />
        </div>
      </div>
      <div ref={chromeRef} className="absolute inset-0" />
    </div>
  );
};
