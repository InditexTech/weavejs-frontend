// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { createPortal } from "react-dom";
import { Lock } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { setGuidesLocked, useGuidesLock } from "../hooks/guides-lock";

const DRAG_ATTEMPT = "snappingManager:onLockedGuideDragAttempt";
const SHOWN_FOR_MS = 3000;
// next to the pointer, clear of the position the guide shows under it
const OFFSET = 14;

type Attempt = { x: number; y: number; count: number };

const shake = (element: HTMLDivElement | null) => {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate?.(
    [0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 320, easing: "ease-out" },
  );
};

/** Offers to unlock the guides to whoever pulls on a locked one. */
export const LockedGuideOffer = () => {
  const instance = useWeave((state) => state.instance);
  const { locked } = useGuidesLock();
  const [attempt, setAttempt] = React.useState<Attempt | null>(null);
  const [held, setHeld] = React.useState(false);

  React.useEffect(() => {
    if (!instance) return;
    const offer = ({ position }: { position: { x: number; y: number } }) => {
      const canvas = instance.getStage().container().getBoundingClientRect();
      setAttempt((previous) => ({
        x: canvas.left + position.x + OFFSET,
        y: canvas.top + position.y + OFFSET,
        count: (previous?.count ?? 0) + 1,
      }));
    };
    instance.addEventListener(DRAG_ATTEMPT, offer);
    return () => instance.removeEventListener(DRAG_ATTEMPT, offer);
  }, [instance]);

  // it stays while the pointer or the focus is on it
  React.useEffect(() => {
    if (!attempt || held) return;
    const timer = setTimeout(() => setAttempt(null), SHOWN_FOR_MS);
    return () => clearTimeout(timer);
  }, [attempt, held]);

  React.useEffect(() => {
    if (!locked) {
      setAttempt(null);
      setHeld(false);
    }
  }, [locked]);

  if (!attempt || !locked) return null;

  return createPortal(
    <div
      key={attempt.count}
      ref={shake}
      role="status"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="fixed z-50 flex h-[32px] items-center gap-2 border border-[#c9c9c9] bg-white pl-[10px] font-inter text-xs text-black shadow-md"
      style={{ left: attempt.x, top: attempt.y }}
    >
      <Lock aria-hidden="true" size={14} strokeWidth={1.25} />
      Guides are locked
      <button
        type="button"
        onClick={() => setGuidesLocked(instance, false)}
        className="h-full cursor-pointer border-l border-[#c9c9c9] px-[10px] font-medium hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff]"
      >
        Unlock
      </button>
    </div>,
    document.body,
  );
};
