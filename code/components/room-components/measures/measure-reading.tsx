// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type MeasureRole = "reference" | "scaled" | "unscaled";

type MeasureReadingProps = {
  role: MeasureRole;
  /** What is read: the length in the unit, or the pixels when there is no scale. */
  value: string;
  unit: string;
  /** The quiet line under the value. */
  detail: string;
  /** Next to the name of the role, "1 of 2" when there are several references. */
  badgeNote?: string;
  /** What can be done with it, under the reading. */
  children?: React.ReactNode;
};

/**
 * What a selected measure is, reading first, in the room and in a standalone image:
 * its value is what is seen, the role it has is the label above it, and its pixels and
 * the scale are the quiet line under it. The reference is the dark one.
 */
export const MeasureReading = ({
  role,
  value,
  unit,
  detail,
  badgeNote,
  children,
}: Readonly<MeasureReadingProps>) => (
  <section aria-label="Measure">
    {role === "reference" ? (
      <div className="bg-[#1a1a1a] px-3 py-3 text-white">
        <span className="inline-flex items-center gap-1.5 border border-[#595959] px-1.5 py-px font-inter text-[11px] tracking-[0.05em]">
          <Check aria-hidden="true" size={12} strokeWidth={1.5} />
          REFERENCE
          {badgeNote && ` · ${badgeNote}`}
        </span>
        <div className="mt-2 flex items-baseline gap-1.5 font-inter text-[28px] leading-[34px] tabular-nums">
          {value}
          <small className="text-xs text-[#a8a8a8]">{unit}</small>
        </div>
        <div className="mt-0.5 font-inter text-xs tabular-nums text-[#a8a8a8]">
          {detail}
        </div>
      </div>
    ) : (
      <div className="border-b border-[#e5e5e5] px-3 py-3">
        <div className="flex items-center gap-1.5 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
          <i
            className={cn(
              "block size-2",
              role === "scaled" ? "bg-[#1a1a1a]" : "bg-[#bbb]",
            )}
          />
          {role === "scaled" ? "From the scale" : "Not scaled"}
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 font-inter text-[28px] leading-[34px] tabular-nums">
          {value}
          <small className="text-xs text-[#757575]">{unit}</small>
        </div>
        <div className="mt-0.5 font-inter text-xs tabular-nums text-[#757575]">
          {detail}
        </div>
      </div>
    )}
    {children}
  </section>
);

const BUTTON =
  "flex h-[32px] w-full cursor-pointer items-center justify-center gap-2 border font-inter text-xs transition-[background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none";

/** The buttons under the reading; the first one is the main one when the line has no scale. */
export const MeasureActions = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div className="grid gap-1.5 border-b border-[#e5e5e5] px-3 py-3">
    {children}
  </div>
);

export const MeasureButton = ({
  primary = false,
  ghost = false,
  icon,
  onClick,
  children,
}: Readonly<{
  primary?: boolean;
  ghost?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}>) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      ghost
        ? "h-[28px] cursor-pointer font-inter text-xs text-[#757575] underline underline-offset-4 transition-colors hover:text-black"
        : BUTTON,
      !ghost &&
        (primary
          ? "border-[#1a1a1a] bg-[#1a1a1a] text-white hover:bg-black"
          : "border-[#c9c9c9] hover:bg-[#f0f0f0]"),
    )}
  >
    {icon}
    {children}
  </button>
);
