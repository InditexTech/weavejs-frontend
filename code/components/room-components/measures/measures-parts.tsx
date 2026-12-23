// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const ANCHOR_ACTION =
  "text-[#d4d4d4] hover:!bg-white/15 hover:!text-white opacity-0 transition-[opacity,background-color] duration-150 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none";

export const ACTION =
  "text-[#595959] opacity-0 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

const PRIMARY_BUTTON =
  "h-[28px] cursor-pointer bg-[#1a1a1a] px-3 text-white transition-[background-color,transform] duration-150 hover:bg-black active:scale-[0.97] motion-reduce:transition-none";

/** The three steps shown while there is no line to measure yet. */
export const MeasuresSteps = ({
  header,
  secondStep,
  onStart,
  className,
}: Readonly<{
  header: React.ReactNode;
  secondStep: string;
  onStart: () => void;
  className?: string;
}>) => (
  <div className={cn("flex h-full w-full flex-col", className)}>
    {header}
    <div className="px-[12px] pb-1 pt-[14px] font-inter text-sm">
      Three steps to real units
    </div>
    <ol className="font-inter text-xs">
      {[
        ["Draw a line", "Over something whose length you know."],
        [secondStep, "The scale locks in."],
        ["Measure anything", "It reads in the unit from then on."],
      ].map(([title, text], i) => (
        <li
          key={title}
          className={cn(
            "grid grid-cols-[20px_1fr] items-start gap-3 border-b border-[#e5e5e5] px-[12px] py-3",
            { ["text-[#757575]"]: i > 0 },
          )}
        >
          <span
            className={cn(
              "grid size-[20px] place-items-center border text-[11px]",
              i === 0
                ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                : "border-[#c9c9c9]",
            )}
          >
            {i + 1}
          </span>
          <span>
            <b
              className={cn("block font-medium", {
                ["text-[#1a1a1a]"]: i === 0,
              })}
            >
              {title}
            </b>
            {text}
          </span>
        </li>
      ))}
    </ol>
    <div className="px-[12px] py-3">
      <button
        type="button"
        className="h-[28px] cursor-pointer bg-[#1a1a1a] px-3 font-inter text-xs text-white transition-[background-color,transform] duration-150 hover:bg-black active:scale-[0.97] motion-reduce:transition-none"
        onClick={onStart}
      >
        Start measuring
      </button>
    </div>
  </div>
);

/** The dark block of the line that gave the scale, with the scale under it. */
export const ReferenceBlock = ({
  scaleLabel,
  children,
}: Readonly<{ scaleLabel: string; children: React.ReactNode }>) => (
  <div className="bg-[#1a1a1a] px-[12px] py-1 text-white">
    {children}
    <span className="mb-2 mt-1 inline-block bg-[#333] px-2 py-[3px] font-inter text-xs tabular-nums">
      {scaleLabel}
    </span>
  </div>
);

export const ReferenceCard = ({
  first,
  onSelect,
  actions,
  value,
  unit,
  pixels,
}: Readonly<{
  first: boolean;
  onSelect: () => void;
  actions: React.ReactNode;
  value: string;
  unit: string;
  pixels: number;
}>) => (
  <div
    className={cn(
      "group -mx-[12px] cursor-pointer px-[12px] py-2 shadow-[inset_2px_0_transparent] transition-[background-color,box-shadow] duration-150 hover:bg-[#262626] hover:shadow-[inset_2px_0_#fff] focus-within:bg-[#262626] motion-reduce:transition-none",
      { ["border-t border-[#333]"]: !first },
    )}
    role="presentation"
    onClick={onSelect}
  >
    <div className="flex items-center justify-between gap-2 font-inter text-[11px] text-[#a8a8a8]">
      <span className="flex items-center gap-1.5 border border-[#595959] px-1.5 py-px tracking-[0.05em] text-white">
        <Check
          aria-hidden="true"
          size={12}
          strokeWidth={1.5}
          className="measure-tick"
        />
        REFERENCE
      </span>
      <div
        className="flex shrink-0 items-center"
        role="presentation"
        onClick={(e) => e.stopPropagation()}
      >
        {actions}
      </div>
    </div>
    <div className="mt-2 flex w-full min-w-0 items-baseline gap-1.5 font-inter text-2xl leading-[30px] tabular-nums">
      {value}
      <small className="text-xs text-[#a8a8a8]">{unit}</small>
    </div>
    <div className="mt-0.5 font-inter text-xs tabular-nums text-[#a8a8a8]">
      = {pixels.toFixed(2)} px
    </div>
  </div>
);

export const ReferenceNotSet = ({
  hint,
  primaryLabel,
  onPrimary,
  onDraw,
}: Readonly<{
  hint: React.ReactNode;
  primaryLabel: string;
  onPrimary: () => void;
  onDraw: () => void;
}>) => (
  <div className="border-b border-[#e5e5e5] px-[12px] py-3">
    <div className="flex items-center gap-1.5 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
      <i className="block size-2 bg-[#bbb]" />
      Reference · not set
    </div>
    <div className="mt-1 font-inter text-[22px] leading-7 text-[#757575]">
      —
    </div>
    <p className="mt-0.5 font-inter text-xs text-[#757575]">{hint}</p>
    <div className="mt-2 flex items-center gap-3 font-inter text-xs">
      <button type="button" className={PRIMARY_BUTTON} onClick={onPrimary}>
        {primaryLabel}
      </button>
      <button
        type="button"
        className="cursor-pointer text-[#757575] underline-offset-4 hover:text-black hover:underline"
        onClick={onDraw}
      >
        or draw a new line
      </button>
    </div>
  </div>
);

export const MeasuresListLabel = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div className="px-[12px] pb-1 pt-2 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
    {children}
  </div>
);

/** A line that is not the reference: its length, and what it waits for. */
export const MeasureRow = ({
  onSelect,
  actions,
  value,
  unit,
  note,
  flashing = false,
  pixels,
}: Readonly<{
  onSelect: () => void;
  actions: React.ReactNode;
  value: string;
  unit: string;
  note: string;
  flashing?: boolean;
  /** The length in pixels, shown at the side once the scale is set. */
  pixels?: number;
}>) => (
  <div
    className="group relative flex cursor-pointer items-center justify-between gap-2 border-b border-[#e5e5e5] px-[12px] py-[10px] transition-colors duration-150 hover:bg-[#f5f5f5] motion-reduce:transition-none"
    onClick={onSelect}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelect();
      }
    }}
  >
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      <div className="min-w-0">
        <div
          className={cn(
            "flex items-baseline gap-1.5 font-inter text-xl leading-[26px] tabular-nums",
            { ["measure-flash"]: flashing },
          )}
        >
          {value}
          <small className="text-xs text-[#757575]">{unit}</small>
        </div>
        <div className="font-inter text-[11px] text-[#757575]">{note}</div>
      </div>
      {pixels !== undefined && (
        <div className="shrink-0 font-inter text-[11px] tabular-nums text-[#757575]">
          {pixels.toFixed(2)} px
        </div>
      )}
    </div>
    <div
      className="absolute right-[8px] top-1/2 flex -translate-y-1/2 items-center bg-[#f5f5f5] opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {actions}
    </div>
  </div>
);
