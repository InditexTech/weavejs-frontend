// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Logo } from "@/components/utils/logo";

type SignLoaderProps = {
  label: string;
  /** Plays the way out; the parent unmounts it when that is done. */
  leaving: boolean;
};

/** The words rise into place one letter at a time, and rise away the same way. */
const Letters = ({ text }: Readonly<{ text: string }>) => (
  <span aria-label={text} role="text" key={text}>
    {[...text].map((char, i) => (
      <span
        key={`${char}-${i}`}
        aria-hidden="true"
        className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom"
      >
        <span
          className="loader-letter inline-block"
          style={{ "--i": i } as React.CSSProperties}
        >
          {char === " " ? "\u00a0" : char}
        </span>
      </span>
    ))}
  </span>
);

const HANDLES = [
  "-left-[4px] -top-[4px]",
  "-right-[4px] -top-[4px]",
  "-bottom-[4px] -left-[4px]",
  "-bottom-[4px] -right-[4px]",
];

/** The words, picked out as a selected object on the canvas. */
const Selected = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div className="relative w-fit px-5 py-4">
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
    {HANDLES.map((pos, i) => (
      <span
        key={pos}
        aria-hidden="true"
        style={{ "--i": i } as React.CSSProperties}
        className={`loader-handle absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
      />
    ))}
    {children}
  </div>
);

/** The loader of signing in and out, a full screen of its own. */
export const SignLoader = ({ label, leaving }: Readonly<SignLoaderProps>) => (
  <div
    role="status"
    aria-live="polite"
    data-state={leaving ? "closed" : "open"}
    className="loader-root pointer-events-auto fixed inset-0 z-[1000] data-[state=closed]:pointer-events-none"
  >
    <div className="loader-bg absolute inset-0 bg-neutral-100" />
    <div className="relative flex h-full w-full flex-col justify-between p-[clamp(1.5rem,5vw,4rem)]">
      <div className="loader-logo w-fit">
        <Logo kind="landscape" variant="no-text" scale={1.2} />
      </div>
      <div className="flex flex-col gap-8">
        <Selected>
          <div className="font-inter font-light text-[clamp(2.5rem,9vw,6rem)] leading-[1] tracking-tight text-neutral-900">
            <Letters text={label} />
          </div>
        </Selected>
        <div className="loader-note font-inter font-light text-sm text-neutral-500">
          Please wait...
        </div>
      </div>
    </div>
  </div>
);
