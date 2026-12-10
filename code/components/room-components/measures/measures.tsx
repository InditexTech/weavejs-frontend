// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { selectMeasure } from "./select-measure";
import type Konva from "konva";
import { Check, Ruler, X } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { SidebarHeader } from "../sidebar-header";
import { SidebarSelector } from "../sidebar-selector";
import { HeaderAction } from "../header-action";
import { useReferenceMeasure, useRoomMeasures } from "./use-reference-measure";

const ANCHOR_ACTION =
  "text-[#d4d4d4] hover:!bg-white/15 hover:!text-white opacity-0 transition-[opacity,background-color] duration-150 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none";

const ACTION =
  "text-[#595959] opacity-0 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

/**
 * The measures of the page. The line that gave the scale is at the top, and it
 * is the scale: its length in the unit against its pixels. The others are listed
 * under it, edge to edge, with their length in that unit.
 */
export const Measures = () => {
  const instance = useWeave((state) => state.instance);
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);

  const {
    measures,
    units,
    referenceUnits,
    pixelsPerUnit,
    distanceOf,
    isReference,
  } = useRoomMeasures();
  const { set: setReference, clear: clearReference } = useReferenceMeasure();

  const references = measures.filter(isReference);
  const others = measures.filter((m) => !isReference(m));
  const scaleSet = references.length > 0 && pixelsPerUnit !== null;

  // the lengths that turn from pixels into units flash once, when the scale locks in
  const wasSet = React.useRef(scaleSet);
  const [flash, setFlash] = React.useState(false);
  React.useEffect(() => {
    if (scaleSet && !wasSet.current) {
      setFlash(true);
      const timeout = setTimeout(() => setFlash(false), 700);
      wasSet.current = true;
      return () => clearTimeout(timeout);
    }
    wasSet.current = scaleSet;
  }, [scaleSet]);

  if (sidebarActive !== SIDEBAR_ELEMENTS.measures) {
    return null;
  }

  const select = (measure: Konva.Group) =>
    selectMeasure(instance, measure.getAttr("id") as string);

  const startMeasuring = () => instance?.triggerAction("measureTool", {});

  const header = (
    <SidebarHeader>
      <SidebarSelector title="Measures" />
    </SidebarHeader>
  );

  if (measures.length === 0) {
    return (
      <div className="flex h-full w-full flex-col pointer-events-auto">
        {header}
        <div className="px-[12px] pb-1 pt-[14px] font-inter text-sm">
          Three steps to real units
        </div>
        <ol className="font-inter text-xs">
          {[
            ["Draw a line", "Over something whose length you know."],
            ["Set it as the reference", "The scale locks in."],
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
            onClick={startMeasuring}
          >
            Start measuring
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col pointer-events-auto">
      {header}
      <ScrollArea className="min-h-0 flex-1">
        {scaleSet ? (
          <div className="bg-[#1a1a1a] px-[12px] py-1 text-white">
            {references.map((measure, index) => (
              <div
                key={measure.getAttr("id")}
                className={cn(
                  "group -mx-[12px] cursor-pointer px-[12px] py-2 shadow-[inset_2px_0_transparent] transition-[background-color,box-shadow] duration-150 hover:bg-[#262626] hover:shadow-[inset_2px_0_#fff] focus-within:bg-[#262626] motion-reduce:transition-none",
                  { ["border-t border-[#333]"]: index > 0 },
                )}
                role="presentation"
                onClick={() => select(measure)}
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
                    <HeaderAction
                      ariaLabel="Stop using it as the reference"
                      label="Stop using it as the reference"
                      tooltipAlign="center"
                      className={ANCHOR_ACTION}
                      icon={<X size={16} strokeWidth={1.25} />}
                      onClick={clearReference}
                    />
                  </div>
                </div>
                <div className="mt-2 flex w-full min-w-0 items-baseline gap-1.5 font-inter text-2xl leading-[30px] tabular-nums">
                  {referenceUnits}
                  <small className="text-xs text-[#a8a8a8]">{units}</small>
                </div>
                <div className="mt-0.5 font-inter text-xs tabular-nums text-[#a8a8a8]">
                  = {distanceOf(measure).toFixed(2)} px
                </div>
              </div>
            ))}
            <span className="mb-2 mt-1 inline-block bg-[#333] px-2 py-[3px] font-inter text-xs tabular-nums">
              {pixelsPerUnit?.toFixed(2)} px / {units}
            </span>
          </div>
        ) : (
          <div className="border-b border-[#e5e5e5] px-[12px] py-3">
            <div className="flex items-center gap-1.5 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
              <i className="block size-2 bg-[#bbb]" />
              Reference · not set
            </div>
            <div className="mt-1 font-inter text-[22px] leading-7 text-[#757575]">
              —
            </div>
            <p className="mt-0.5 font-inter text-xs text-[#757575]">
              Pick one line as the reference. It stands for {referenceUnits}{" "}
              {units}, and every other line follows.
            </p>
            <div className="mt-2 flex items-center gap-3 font-inter text-xs">
              <button
                type="button"
                className="h-[28px] cursor-pointer bg-[#1a1a1a] px-3 text-white transition-[background-color,transform] duration-150 hover:bg-black active:scale-[0.97] motion-reduce:transition-none"
                onClick={() => setReference(others[0])}
              >
                Use the first line
              </button>
              <button
                type="button"
                className="cursor-pointer text-[#757575] underline-offset-4 hover:text-black hover:underline"
                onClick={startMeasuring}
              >
                or draw a new line
              </button>
            </div>
          </div>
        )}
        {others.length > 0 && (
          <div className="px-[12px] pb-1 pt-2 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
            {scaleSet ? "Others" : "Lines"}
          </div>
        )}
        {others.map((measure) => {
          const px = distanceOf(measure);
          return (
            <div
              key={measure.getAttr("id")}
              className="group relative flex cursor-pointer items-center justify-between gap-2 border-b border-[#e5e5e5] px-[12px] py-[10px] transition-colors duration-150 hover:bg-[#f5f5f5] motion-reduce:transition-none"
              onClick={() => select(measure)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  select(measure);
                }
              }}
            >
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <div className="min-w-0">
                  <div
                    className={cn(
                      "flex items-baseline gap-1.5 font-inter text-xl leading-[26px] tabular-nums",
                      { ["measure-flash"]: flash && pixelsPerUnit !== null },
                    )}
                  >
                    {pixelsPerUnit !== null
                      ? (px / pixelsPerUnit).toFixed(2)
                      : px.toFixed(2)}
                    <small className="text-xs text-[#757575]">
                      {pixelsPerUnit !== null ? units : "px"}
                    </small>
                  </div>
                  <div className="font-inter text-[11px] text-[#757575]">
                    {pixelsPerUnit !== null
                      ? "From the scale"
                      : "Waiting for the scale"}
                  </div>
                </div>
                {pixelsPerUnit !== null && (
                  <div className="shrink-0 font-inter text-[11px] tabular-nums text-[#757575]">
                    {px.toFixed(2)} px
                  </div>
                )}
              </div>
              <div
                className="absolute right-[8px] top-1/2 flex -translate-y-1/2 items-center bg-[#f5f5f5] opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <HeaderAction
                  ariaLabel="Set as reference measure"
                  label="Set as reference measure"
                  tooltipAlign="center"
                  className={ACTION}
                  icon={<Ruler size={16} strokeWidth={1.25} />}
                  onClick={() => setReference(measure)}
                />
              </div>
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );
};
