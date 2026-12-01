// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Logo } from "@/components/utils/logo";

/** The loader stays at least this long, so that its whole animation is seen. */
export const ROOM_LOADER_MIN_MS = 2200;

/** How long it takes to play its way out; the room is under it all along. */
export const ROOM_LOADER_LEAVE_MS = 800;

type ScreenProps = {
  /** The name of the room that is being entered; not known at first. */
  name?: string;
  /** What is going on, one of ROOM_STEPS. */
  step: string;
  /** Plays the way out. */
  leaving?: boolean;
};

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const HANDLES = [
  "-left-[4px] -top-[4px]",
  "-right-[4px] -top-[4px]",
  "-bottom-[4px] -left-[4px]",
  "-bottom-[4px] -right-[4px]",
];

const Handles = () => (
  <>
    {HANDLES.map((pos, i) => (
      <span
        key={pos}
        aria-hidden="true"
        style={{ "--i": i } as React.CSSProperties}
        className={`loader-handle absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
      />
    ))}
  </>
);

const Letters = ({ text }: { text: string }) => (
  <span aria-label={text} role="text">
    {[...text].map((char, i) => (
      <span
        key={`${char}-${i}`}
        aria-hidden="true"
        className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom"
      >
        <span
          className="loader-letter inline-block"
          style={{ "--i": Math.min(i, 24) } as React.CSSProperties}
        >
          {char === " " ? "\u00a0" : char}
        </span>
      </span>
    ))}
  </span>
);

/**
 * As the loaders of signing in and out: grey, the logo up, the room at the
 * foot with the step it is at. It comes in, and goes out, in the same way.
 */
export const RoomLoadingScreen = ({
  name,
  step,
  leaving = false,
}: Readonly<ScreenProps>) => (
  <div
    data-state={leaving ? "closed" : "open"}
    className="loader-root relative h-full w-full overflow-hidden"
  >
    <div className="loader-bg absolute inset-0 bg-neutral-100" />
    <div className="relative flex h-full w-full flex-col justify-between p-[clamp(1.5rem,5vw,4rem)]">
      <div className="loader-logo w-fit">
        <Logo kind="landscape" variant="no-text" scale={1.2} />
      </div>
      <div className="flex flex-col gap-8">
        {name && (
          <div className="relative w-fit max-w-full px-5 py-4">
            <svg
              className="loader-box absolute inset-0 size-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <rect
                className="loader-ants"
                x="0.5"
                y="0.5"
                width="100%"
                height="100%"
                stroke="#171717"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
            </svg>
            <Handles />
            <h1 className="font-inter text-[clamp(2.5rem,8vw,6rem)] font-light leading-[1] tracking-tight text-neutral-900">
              <Letters text={name} />
            </h1>
          </div>
        )}
        <p
          role="status"
          aria-live="polite"
          className="loader-note font-inter text-sm font-light text-neutral-500"
        >
          {sentence(step)}...
        </p>
      </div>
    </div>
  </div>
);
