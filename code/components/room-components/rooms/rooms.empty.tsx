// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";

type EmptyProps = {
  /** The name of the page, and the way back when it has one, at the top of the box. */
  heading: React.ReactNode;
  onCreate: () => void;
  onJoin: () => void;
};

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const HANDLES = [
  "-left-[4px] -top-[4px]",
  "-right-[4px] -top-[4px]",
  "-bottom-[4px] -left-[4px]",
  "-bottom-[4px] -right-[4px]",
];

const Handles = () => (
  <>
    {HANDLES.map((pos) => (
      <span
        key={pos}
        aria-hidden="true"
        className={`absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
      />
    ))}
  </>
);

const Cursor = ({ name, color }: { name: string; color: string }) => (
  <span aria-hidden="true" className="pointer-events-none flex items-start">
    <svg width="16" height="20" viewBox="0 0 16 20">
      <path
        d="M1 1l0 16 4.5-4.5 3.5 7 3-1.5-3.5-7 6.5 0z"
        fill={color}
        stroke="#fff"
      />
    </svg>
    <span
      className="ml-1 mt-4 px-1.5 py-0.5 font-inter text-[11px] font-light leading-[14px] text-white"
      style={{ background: color }}
    >
      {name}
    </span>
  </span>
);

const DOTS = {
  backgroundImage: "radial-gradient(circle, #d4d4d4 1px, transparent 1.5px)",
  backgroundSize: "20px 20px",
};

const Display = ({ children }: { children: React.ReactNode }) => (
  <h2 className="max-w-[16ch] font-inter text-[clamp(2.25rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.035em] text-neutral-900 text-balance">
    {children}
  </h2>
);

/** The page itself is the canvas, with the first room as a selected object on it. */
export const EmptyCanvas = ({
  heading,
  onCreate,
  onJoin,
}: Readonly<EmptyProps>) => (
  <div
    className="relative flex h-full min-h-[480px] w-full items-center justify-center overflow-hidden p-[clamp(1.5rem,6vw,6rem)] pt-[clamp(8rem,20vh,12rem)]"
    style={DOTS}
  >
    <div className="relative w-full max-w-[min(100%,920px)] border border-dashed border-neutral-900 bg-white p-[clamp(1.5rem,4vw,3.5rem)]">
      <Handles />
      <div className="flex flex-col gap-6">
        <div>{heading}</div>
        <Display>Your first room starts here.</Display>
        <p className="max-w-[46ch] font-inter text-[17px] font-light leading-[26px] tracking-[-0.005em] text-[#595959] text-pretty">
          Create one, or join one with the code its owner shares with you.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCreate}
            className={cn(
              "h-[44px] cursor-pointer bg-neutral-900 px-6 font-inter text-sm font-normal tracking-[0.04em] text-white transition-colors duration-150 hover:bg-black",
              FOCUS,
            )}
          >
            CREATE A ROOM
          </button>
          <button
            type="button"
            onClick={onJoin}
            className={cn(
              "h-[44px] cursor-pointer border border-input bg-white px-6 font-inter text-sm font-normal tracking-[0.04em] transition-colors duration-150 hover:bg-neutral-50",
              FOCUS,
            )}
          >
            JOIN A ROOM
          </button>
        </div>
      </div>
    </div>
    <div
      aria-hidden="true"
      className="absolute bottom-[14%] right-[12%] hidden sm:block"
    >
      <Cursor name="Alex" color="#3d3fa5" />
    </div>
    <div
      aria-hidden="true"
      className="absolute left-[10%] top-[16%] hidden sm:block"
    >
      <Cursor name="Sam" color="#c2410c" />
    </div>
  </div>
);
