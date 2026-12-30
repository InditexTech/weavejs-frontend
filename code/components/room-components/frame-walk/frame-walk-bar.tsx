// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveStateElement } from "@inditextech/weave-types";
import { orderFrames } from "@/lib/frame-order";
import { readFramesOrder } from "../frames-library/frames-order";
import { useFrameWalk } from "@/store/frame-walk";
import { flyHome } from "./fly";
import { useGoToFrame } from "./use-go-to-frame";

const BUTTON =
  "flex h-full cursor-pointer items-center justify-center rounded-none transition-colors hover:bg-[#f0f0f0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent motion-reduce:transition-none";

const ICON_BUTTON = `${BUTTON} aspect-square shrink-0`;

// keys pressed in these belong to them
const OWN_KEYS =
  "input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu'], [role='listbox'], [role='slider']";

/** Shown after going to a frame: walk to the others, or go back. */
export function FrameWalkBar() {
  const instance = useWeave((state) => state.instance);
  const appState = useWeave((state) => state.appState);
  const actualAction = useWeave((state) => state.actions.actual);
  const hasSelection = useWeave((state) => !!state.selection.nodes?.length);
  const { frameId, home, end } = useFrameWalk();
  const goTo = useGoToFrame();

  const frames = React.useMemo(() => {
    if (!instance || !frameId || !appState?.weave) return [];
    const ids = instance
      .findNodesByType(appState.weave as WeaveStateElement, "frame")
      .map((node) => node.key as string);
    // the same order as the Frames panel
    return orderFrames(ids, readFramesOrder(appState), (id) => id);
  }, [instance, appState, frameId]);

  const index = frameId ? frames.indexOf(frameId) : -1;
  // the measure options take the same place
  const shown = !!instance && index >= 0 && actualAction !== "measureTool";

  const walk = React.useCallback(
    (step: number) => {
      const next = frames[(index + step + frames.length) % frames.length];
      if (next) goTo(next);
    },
    [frames, index, goTo],
  );

  const goBack = React.useCallback(() => {
    if (instance && home) flyHome(instance, home);
    end();
  }, [instance, home, end]);

  // the frame was deleted, or the page or the room changed
  React.useEffect(() => {
    if (frameId && appState?.weave && index < 0) end();
  }, [frameId, appState, index, end]);

  React.useEffect(() => end, [end]);

  React.useEffect(() => {
    // with something selected the arrows move it and Escape lets go of it
    if (!shown || hasSelection) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if ((event.target as Element | null)?.closest?.(OWN_KEYS)) return;

      if (event.key === "ArrowLeft") walk(-1);
      else if (event.key === "ArrowRight") walk(1);
      else if (event.key === "Escape") goBack();
      else return;

      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [shown, hasSelection, walk, goBack]);

  if (!shown) return null;

  const title = instance.getStage().findOne(`#${frameId}`)?.getAttrs().title;

  return (
    <div
      role="toolbar"
      aria-label="Frame walk"
      className="pointer-events-auto absolute bottom-[52px] left-1/2 flex h-[var(--room-tools-h)] -translate-x-1/2 items-center border-[0.5px] border-[#c9c9c9] bg-white font-inter text-xs shadow-[0_8px_24px_-12px_rgba(0,0,0,0.28)]"
    >
      <button
        type="button"
        aria-label="Previous frame"
        title="Previous frame (←)"
        className={ICON_BUTTON}
        disabled={frames.length < 2}
        onClick={() => walk(-1)}
      >
        <ChevronLeft size={16} strokeWidth={1.25} />
      </button>
      <span
        aria-live="polite"
        className="min-w-[160px] max-w-[240px] truncate px-2 text-center tabular-nums"
      >
        {index + 1} of {frames.length} · {title}
      </span>
      <button
        type="button"
        aria-label="Next frame"
        title="Next frame (→)"
        className={ICON_BUTTON}
        disabled={frames.length < 2}
        onClick={() => walk(1)}
      >
        <ChevronRight size={16} strokeWidth={1.25} />
      </button>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-[#c9c9c9]" />
      <button
        type="button"
        title="Back to my view (Esc)"
        className={`${BUTTON} whitespace-nowrap px-3`}
        onClick={goBack}
      >
        Back to my view
      </button>
      <button
        type="button"
        aria-label="Close and stay here"
        title="Close and stay here"
        className={ICON_BUTTON}
        onClick={end}
      >
        <X size={16} strokeWidth={1.25} />
      </button>
    </div>
  );
}
