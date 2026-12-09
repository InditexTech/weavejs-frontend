// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import Konva from "konva";
import { Check, PencilRuler, Ruler, X } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useStandaloneUseCase } from "../../store/store";
import { HeaderAction } from "@/components/room-components/header-action";
import { RightSidebarTitle } from "../page/right-sidebar-title";
import { MeasureNode } from "../../nodes/measure/measure";
import { useMeasuresInfo } from "../../hooks/use-measures-info";
import { MEASURE_NODE_TYPE } from "../../nodes/measure/constants";

type Kind = "reference" | "derived" | "pending";

const kindOf = (measure: Konva.Group): Kind => {
  if (measure.getAttr("realMeasure") !== undefined) return "reference";
  return Number.isNaN(parseFloat(measure.getAttr("unitPerPixel")))
    ? "pending"
    : "derived";
};

const ACTION =
  "text-[#595959] opacity-0 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

const ANCHOR_ACTION =
  "text-[#d4d4d4] hover:!bg-white/15 hover:!text-white opacity-0 transition-[opacity,background-color] duration-150 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none";

/**
 * The measures of the image. The line that gave the scale is at the top, and it
 * is the scale: its real length against its pixels. The others are listed under
 * it, edge to edge, with their length in the unit of the scale.
 */
export const Measures = () => {
  const instance = useWeave((state) => state.instance);
  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const activeSidebar = useStandaloneUseCase((state) => state.sidebar.active);
  const measureUnit = useStandaloneUseCase((state) => state.measurement.unit);
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );

  const { scale, measures } = useMeasuresInfo();

  const references = measures.filter((m) => kindOf(m) === "reference");
  const others = measures.filter((m) => kindOf(m) !== "reference");
  const scaleSet = references.length > 0 && !!scale && !Number.isNaN(scale);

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

  if (activeSidebar !== "measures") {
    return null;
  }

  const handler = instance?.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);

  const define = (measure: Konva.Group) => {
    setMeasureId(measure.getAttr("id") as string);
    setMeasurementDefinitionOpen(true);
  };

  const clear = (measure: Konva.Group) => {
    if (!instance) return;
    const config = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );
    instance.emitEvent("onMeasureChange", {
      nodeId: measure.getAttr("id"),
      unit: config.measurement?.unit,
    });
  };

  const select = (measure: Konva.Group) => {
    if (!instance) return;
    const id = measure.getAttr("id") as string;
    instance.selectNodesByKey([id]);
    instance
      .getPlugin<WeaveStageZoomPlugin>("stageZoom")
      ?.fitToNodes([id], { smartZoom: true, overrideZoom: false });
  };

  const startMeasuring = () => instance?.triggerAction("customMeasureTool", {});

  const Row = ({
    measure,
    children,
    actions,
  }: {
    measure: Konva.Group;
    children: React.ReactNode;
    actions?: React.ReactNode;
  }) => (
    <div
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
        {children}
      </div>
      {actions && (
        <div
          className="absolute right-[8px] top-1/2 flex -translate-y-1/2 items-center bg-[#f5f5f5] opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {actions}
        </div>
      )}
    </div>
  );

  const Value = ({
    value,
    unit,
    note,
    flashing = false,
  }: {
    value: string;
    unit: string;
    note: string;
    flashing?: boolean;
  }) => (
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
  );

  const px = (measure: Konva.Group) =>
    handler ? handler.getDistance(measure) : 0;

  if (measures.length === 0) {
    return (
      <div className="flex h-full w-full flex-col">
        <div className="flex h-[44px] shrink-0 items-center border-b border-[#e5e5e5] px-[12px]">
          <RightSidebarTitle />
        </div>
        <div className="px-[12px] pb-1 pt-[14px] font-inter text-sm">
          Three steps to real units
        </div>
        <ol className="font-inter text-xs">
          {[
            ["Draw a line", "Over something whose length you know."],
            ["Enter its length", "The scale locks in."],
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
    <div className="flex h-full w-full flex-col">
      <div className="flex h-[44px] shrink-0 items-center border-b border-[#e5e5e5] px-[12px]">
        <RightSidebarTitle />
      </div>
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
                    onClick={(e) => e.stopPropagation()}
                  >
                    <HeaderAction
                      ariaLabel="Change its length"
                      label="Change its length"
                      tooltipAlign="center"
                      className={ANCHOR_ACTION}
                      icon={<PencilRuler size={16} strokeWidth={1.25} />}
                      onClick={() => define(measure)}
                    />
                    <HeaderAction
                      ariaLabel="Stop using it as the reference"
                      label="Stop using it as the reference"
                      tooltipAlign="center"
                      className={ANCHOR_ACTION}
                      icon={<X size={16} strokeWidth={1.25} />}
                      onClick={() => clear(measure)}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-2 flex w-full min-w-0 cursor-pointer items-baseline gap-1.5 text-left font-inter text-2xl leading-[30px] tabular-nums focus-visible:outline-none"
                >
                  {String(measure.getAttr("realMeasure"))}
                  <small className="text-xs text-[#a8a8a8]">
                    {measureUnit}
                  </small>
                </button>
                <div className="mt-0.5 font-inter text-xs tabular-nums text-[#a8a8a8]">
                  = {px(measure).toFixed(2)} px
                </div>
              </div>
            ))}
            <span className="mb-2 mt-1 inline-block bg-[#333] px-2 py-[3px] font-inter text-xs tabular-nums">
              {scale?.toFixed(2)} px / {measureUnit}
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
              Pick one line and give it a real length. Every other line follows.
            </p>
            <div className="mt-2 flex items-center gap-3 font-inter text-xs">
              <button
                type="button"
                className="h-[28px] cursor-pointer bg-[#1a1a1a] px-3 text-white transition-[background-color,transform] duration-150 hover:bg-black active:scale-[0.97] motion-reduce:transition-none"
                onClick={() => define(others[0])}
              >
                Set length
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
            {scaleSet ? "Other lines" : "Lines"}
          </div>
        )}
        {others.map((measure) => {
          const kind = kindOf(measure);
          const unitPerPixel = parseFloat(measure.getAttr("unitPerPixel"));
          return (
            <Row
              key={measure.getAttr("id")}
              measure={measure}
              actions={
                <HeaderAction
                  ariaLabel="Give it a real length"
                  label="Give it a real length"
                  tooltipAlign="center"
                  className={ACTION}
                  icon={<Ruler size={16} strokeWidth={1.25} />}
                  onClick={() => define(measure)}
                />
              }
            >
              {kind === "derived" ? (
                <>
                  <Value
                    value={(px(measure) / unitPerPixel).toFixed(2)}
                    unit={measureUnit ?? ""}
                    note="From the scale"
                    flashing={flash}
                  />
                  <div className="shrink-0 font-inter text-[11px] tabular-nums text-[#757575]">
                    {px(measure).toFixed(2)} px
                  </div>
                </>
              ) : (
                <Value
                  value={px(measure).toFixed(2)}
                  unit="px"
                  note="Waiting for the scale"
                />
              )}
            </Row>
          );
        })}
      </ScrollArea>
    </div>
  );
};
