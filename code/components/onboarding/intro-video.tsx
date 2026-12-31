// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useLocation } from "@tanstack/react-router";
import { Hotkey } from "@/components/ui/hotkey";
import {
  INTRO_REPLAY_EVENT,
  INTRO_VIDEO_URL,
  introAvailable,
  introPlaysOnLoad,
  introSeen,
  markIntroSeen,
} from "@/lib/intro-video";
import "./intro-video.css";

/** The skip control shows after this long, so that the first seconds are not skipped by reflex. */
const SKIP_AFTER_MS = 1200;
/** After this long, a video that can play is started even if the browser is not sure it will not stall. */
const SOFT_READY_MS = 6000;
/** The longest the curtain waits for the video; after it, the visitor goes on to the page without it. */
const GIVE_UP_MS = 12000;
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
  const [loaded, setLoaded] = React.useState(0);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canPlayRef = React.useRef(false);
  // set when the visitor asked for it: that one is not cut by a change of page
  const askedRef = React.useRef(false);
  const { pathname } = useLocation();
  // the page the visitor landed on, kept: the intro opens for that one, not for the next
  const landingPath = React.useRef(pathname).current;

  const begin = React.useCallback((asked = false) => {
    askedRef.current = asked;
    canPlayRef.current = false;
    setCanSkip(false);
    setProgress(0);
    setLoaded(0);
    setPhase("loading");
  }, []);

  // a first visit plays it; the automated browsers of the tests do not see it
  React.useEffect(() => {
    if (navigator.webdriver || !introPlaysOnLoad(landingPath)) return;
    if (!introSeen()) begin();
  }, [begin, landingPath]);

  React.useEffect(() => {
    if (!introAvailable()) return;
    const onReplay = () => begin(true);
    window.addEventListener(INTRO_REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(INTRO_REPLAY_EVENT, onReplay);
  }, [begin]);

  // a policy opened from the cookie settings is read, not watched: one that opens
  // while the intro is still on closes it, and it is not marked as seen, so the
  // visitor still gets it the next time the app opens
  React.useEffect(() => {
    if (askedRef.current) return;
    if (phase !== "loading" && phase !== "playing") return;
    if (!introPlaysOnLoad(pathname)) setPhase("leaving");
  }, [pathname, phase]);

  // the curtain waits for the video with a bar; a slow video is started anyway after a while,
  // and one that does not come is given up on, without marking the intro as seen
  React.useEffect(() => {
    if (phase !== "loading") return;
    const soft = window.setTimeout(() => {
      if (canPlayRef.current) setPhase("playing");
    }, SOFT_READY_MS);
    const giveUp = window.setTimeout(() => setPhase("leaving"), GIVE_UP_MS);
    return () => {
      window.clearTimeout(soft);
      window.clearTimeout(giveUp);
    };
  }, [phase]);

  // the video starts when the curtain lets it be seen, not while it is still buffering
  React.useEffect(() => {
    if (phase !== "playing") return;
    void videoRef.current?.play().catch(() => setPhase("leaving"));
  }, [phase]);

  // the visitor is never trapped behind the curtain
  React.useEffect(() => {
    if (phase !== "loading" && phase !== "playing") return;
    const timer = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const leave = React.useCallback(() => {
    markIntroSeen();
    setPhase("leaving");
  }, []);

  const trackLoaded = React.useCallback((video: HTMLVideoElement) => {
    const { buffered, duration } = video;
    if (!duration || !buffered.length) return;
    setLoaded(Math.min(1, buffered.end(buffered.length - 1) / duration));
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
    if ((phase !== "playing" && phase !== "loading") || !canSkip) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== " ") return;
      event.preventDefault();
      leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, canSkip, leave]);

  // the bar follows the frame on screen, not the ~4Hz timeupdate event
  React.useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video?.duration) {
        setProgress(video.currentTime / video.duration);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === "idle") return null;

  const loading = phase === "loading";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Introduction video"
      data-phase={phase}
      className="intro-video fixed inset-0 z-[9999] bg-black text-white"
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <video
          ref={videoRef}
          src={INTRO_VIDEO_URL}
          muted
          playsInline
          preload="auto"
          className="intro-video-media transition-opacity duration-500"
          style={{ opacity: loading ? 0 : 1 }}
          onCanPlay={() => {
            canPlayRef.current = true;
          }}
          onCanPlayThrough={() =>
            setPhase((p) => (p === "loading" ? "playing" : p))
          }
          onProgress={(e) => trackLoaded(e.currentTarget)}
          onLoadedMetadata={(e) => trackLoaded(e.currentTarget)}
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            if (duration) setProgress(currentTime / duration);
          }}
          onEnded={leave}
          onError={() => setPhase("idle")}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 z-[2] h-[2px] w-[clamp(160px,22vw,520px)] -translate-x-1/2 -translate-y-1/2 bg-white/20 transition-opacity duration-500"
        style={{ opacity: loading ? 1 : 0 }}
      >
        <i
          className="block h-full origin-left bg-white transition-transform duration-200 ease-linear"
          style={{ transform: `scaleX(${loaded})` }}
        />
      </div>
      <button
        type="button"
        onClick={leave}
        autoFocus
        tabIndex={canSkip ? 0 : -1}
        aria-hidden={!canSkip}
        className="absolute left-1/2 top-[clamp(14px,1.2vw,32px)] z-[3] flex h-[clamp(24px,1.6vw,38px)] -translate-x-1/2 cursor-pointer items-center gap-[clamp(8px,0.6vw,16px)] border border-white/30 bg-black/40 px-[clamp(10px,0.7vw,20px)] font-inter text-[clamp(10px,0.7vw,16px)] font-light text-white transition-[opacity,background-color] duration-200 hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{
          opacity: canSkip ? 1 : 0,
          pointerEvents: canSkip ? "auto" : "none",
        }}
      >
        Skip intro
        <Hotkey keys="Escape" className="!text-[0.85em]" />
      </button>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-[3] h-[clamp(3px,0.25vw,6px)] bg-white/20"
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
