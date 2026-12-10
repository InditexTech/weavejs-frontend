// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Hotkey } from "@/components/ui/hotkey";
import {
  INTRO_REPLAY_EVENT,
  INTRO_VIDEO_URL,
  introSeen,
  markIntroSeen,
} from "@/lib/intro-video";
import "./intro-video.css";

/** The skip control shows after this long, so that the first seconds are not skipped by reflex. */
const SKIP_AFTER_MS = 1200;
/** How long the video has to be ready: after it, the visitor goes on to the page without it. */
const READY_WITHIN_MS = 4000;
/** The leave: the line and the split. */
const LEAVE_MS = 1100;
const LEAVE_REDUCED_MS = 300;

type Phase = "idle" | "loading" | "playing" | "leaving";

/**
 * The showcase video that opens the app on a first visit, over the page that was asked for.
 * It plays once: when it ends or is skipped, the visitor has seen it and it opens like a
 * curtain onto the page. It can be played again from the help page.
 */
export function IntroVideo() {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [canSkip, setCanSkip] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const begin = React.useCallback(() => {
    setCanSkip(false);
    setProgress(0);
    setPhase("loading");
  }, []);

  // a first visit plays it; the automated browsers of the tests do not see it
  React.useEffect(() => {
    if (navigator.webdriver) return;
    if (!introSeen()) begin();
  }, [begin]);

  React.useEffect(() => {
    window.addEventListener(INTRO_REPLAY_EVENT, begin);
    return () => window.removeEventListener(INTRO_REPLAY_EVENT, begin);
  }, [begin]);

  // a video that does not come is not waited for
  React.useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => setPhase("idle"), READY_WITHIN_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  React.useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const leave = React.useCallback(() => {
    markIntroSeen();
    setPhase("leaving");
  }, []);

  React.useEffect(() => {
    if (phase !== "leaving") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => {
        videoRef.current?.pause();
        setPhase("idle");
      },
      reduced ? LEAVE_REDUCED_MS : LEAVE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  React.useEffect(() => {
    if (phase !== "playing" || !canSkip) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== " ") return;
      event.preventDefault();
      leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, canSkip, leave]);

  if (phase === "idle") return null;

  const shown = phase !== "loading";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Introduction video"
      data-phase={phase}
      className="intro-video fixed inset-0 z-[9999] bg-black text-white"
      style={{ opacity: shown ? 1 : 0, pointerEvents: shown ? "auto" : "none" }}
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO_URL}
        autoPlay
        muted
        playsInline
        preload="auto"
        className="size-full object-cover"
        onCanPlay={() => setPhase((p) => (p === "loading" ? "playing" : p))}
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          if (duration) setProgress(currentTime / duration);
        }}
        onEnded={leave}
        onError={() => setPhase("idle")}
      />
      <span className="absolute left-6 top-6 z-[3] font-inter text-xs font-light uppercase tracking-[0.14em] text-white/80">
        Weave.js · Welcome
      </span>
      <span className="absolute bottom-6 left-6 z-[3] font-mono text-xs text-white/70">
        Opening {window.location.pathname}
      </span>
      <button
        type="button"
        onClick={leave}
        autoFocus
        tabIndex={canSkip ? 0 : -1}
        aria-hidden={!canSkip}
        className="absolute right-6 top-6 z-[3] flex h-8 cursor-pointer items-center gap-3 border border-white/40 bg-black/40 px-3 font-inter text-xs font-light text-white transition-[opacity,background-color] duration-200 hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{
          opacity: canSkip ? 1 : 0,
          pointerEvents: canSkip ? "auto" : "none",
        }}
      >
        Skip intro
        <Hotkey keys="Escape" />
      </button>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-[3] h-[3px] bg-white/20"
      >
        <i
          className="block h-full origin-left bg-white"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
      <i className="intro-video-seam" aria-hidden="true" />
    </div>
  );
}
