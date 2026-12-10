// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type { Weave } from "@inditextech/weave-sdk";
import type { WeaveElementInstance } from "@inditextech/weave-types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { ColorPickerInput } from "@/components/room-components/inputs/color-picker";
import { cn } from "@/lib/utils";
import type { FeatureControl } from "@/lib/feature-rooms";

/** What the first selected node has now for a prop, read from the canvas: the selection may hold an older copy. */
export const readProp = (
  instance: Weave,
  selected: { instance: WeaveElementInstance }[],
  prop: string,
): unknown => {
  const first = selected[0]?.instance;
  if (!first) return undefined;
  const fresh = instance.getStage().findOne(`#${first.getAttrs().id}`);
  return (fresh ?? first).getAttrs()[prop];
};

const PANEL =
  "w-[232px] rounded-none border-0 bg-[#1e1e1e] p-3 font-inter font-light text-white shadow-surface";

const LABEL = "mb-2 block text-xs text-white/70";

const Swatches = ({
  swatches,
  value,
  onPick,
}: Readonly<{
  swatches: string[];
  value: string;
  onPick: (color: string) => void;
}>) => (
  <div className="mb-3 flex flex-wrap gap-1.5">
    {swatches.map((color) => {
      const current = value.toLowerCase() === color.toLowerCase();
      return (
        <button
          key={color}
          type="button"
          aria-label={color}
          aria-pressed={current}
          onClick={() => onPick(color)}
          style={{ background: color }}
          className={cn(
            "size-6 cursor-pointer border border-white/30 outline-offset-2 transition-transform duration-100 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff] motion-reduce:transition-none",
            current && "outline outline-2 outline-[#0d99ff]",
          )}
        />
      );
    })}
  </div>
);

const Preview = ({
  kind,
  value,
}: Readonly<{ kind: "line" | "corner"; value: number }>) =>
  kind === "line" ? (
    <span
      aria-hidden="true"
      className="block w-8 max-w-full shrink-0 border-current"
      style={
        value
          ? { height: Math.max(value, 2), backgroundColor: "currentColor" }
          : { height: 0, borderTopWidth: 2, borderTopStyle: "dashed" }
      }
    />
  ) : (
    <span
      aria-hidden="true"
      className="block size-8 border-2 border-current border-b-transparent border-r-transparent"
      style={{ borderTopLeftRadius: Math.min(value, 16) }}
    />
  );

export const TIPS = [
  { label: "None", value: "none" },
  { label: "Arrow", value: "arrow" },
  { label: "Circle", value: "circle" },
  { label: "Square", value: "square" },
];

const TipPreview = ({
  style,
  end,
}: Readonly<{ style: string; end: "Start" | "End" }>) => (
  <svg
    width="32"
    height="16"
    viewBox="0 0 32 16"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    className="shrink-0"
    transform={end === "Start" ? "scale(-1 1)" : undefined}
  >
    <line x1="2" y1="8" x2="22" y2="8" />
    {style === "arrow" && <path d="M20 3 L30 8 L20 13 Z" />}
    {style === "circle" && <circle cx="24" cy="8" r="5" stroke="none" />}
    {style === "square" && (
      <rect x="19" y="3" width="10" height="10" stroke="none" />
    )}
  </svg>
);

/** The panel of a button of the dock that sets one prop: a picker, a few presets, or a slider. */
export const FeatureControlPanel = ({
  control,
  instance,
  selected,
  trigger,
  enabled,
  onApply,
  side = "top",
}: Readonly<{
  control: FeatureControl;
  instance: Weave | null;
  selected: { instance: WeaveElementInstance }[];
  trigger: React.ReactNode;
  enabled: boolean;
  onApply: (value: unknown) => void;
  side?: "top" | "bottom";
}>) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<unknown>(undefined);

  const read = React.useCallback(() => {
    if (!instance) return undefined;
    return control.kind === "color" && control.read
      ? control.read({ instance, selected })
      : readProp(instance, selected, control.prop);
  }, [instance, selected, control]);

  const apply = (next: unknown) => {
    setValue(next);
    onApply(next);
  };

  return (
    <Popover
      open={open && enabled}
      onOpenChange={(next) => {
        if (next) setValue(read());
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        side={side}
        sideOffset={8}
        data-weave-text-edit-keep=""
        className={cn(
          PANEL,
          control.kind === "choice" &&
            control.options.length > 3 &&
            "w-[288px]",
          control.kind === "tip" && "w-[288px]",
        )}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        {control.kind === "color" && (
          <>
            <span className={LABEL}>Swatches</span>
            <Swatches
              swatches={control.swatches}
              value={typeof value === "string" ? value : ""}
              onPick={apply}
            />
            <span className={LABEL}>Custom</span>
            <ColorPickerInput
              value={typeof value === "string" ? value : "#ffffff"}
              onChange={(color) => apply(color)}
            />
          </>
        )}
        {control.kind === "choice" && (
          <div
            role="group"
            aria-label="Presets"
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${control.options.length}, minmax(0, 1fr))`,
            }}
          >
            {control.options.map((option) => {
              const current =
                ((typeof value === "number" ? value : control.fallback) ??
                  0) === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={current}
                  onClick={() => apply(option.value)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-2 px-1 py-2 text-xs transition-colors duration-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] motion-reduce:transition-none",
                    current ? "bg-[#0d99ff] hover:bg-[#0d99ff]" : "",
                  )}
                >
                  <span className="flex h-8 items-center justify-center">
                    <Preview kind={control.preview} value={option.value} />
                  </span>
                  {option.label}
                </button>
              );
            })}
          </div>
        )}
        {control.kind === "tip" && (
          <div role="group" aria-label="Tips" className="grid grid-cols-4">
            {TIPS.map((tip) => (
              <button
                key={tip.value}
                type="button"
                aria-pressed={
                  (typeof value === "string" ? value : "none") === tip.value
                }
                onClick={() => apply(tip.value)}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 px-1 py-2 text-xs transition-colors duration-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] motion-reduce:transition-none",
                  (typeof value === "string" ? value : "none") === tip.value
                    ? "bg-[#0d99ff] hover:bg-[#0d99ff]"
                    : "",
                )}
              >
                <span className="flex h-8 items-center justify-center">
                  <TipPreview style={tip.value} end={control.end} />
                </span>
                {tip.label}
              </button>
            ))}
          </div>
        )}
        {control.kind === "slider" && (
          <div>
            <div className="mb-3 flex items-baseline justify-between text-xs">
              <span className="text-white/70">Opacity</span>
              <output className="font-mono tabular-nums">
                {Math.round(
                  (typeof value === "number" ? value : control.fallback) * 100,
                )}
                %
              </output>
            </div>
            <Slider
              aria-label="Opacity"
              min={control.min}
              max={control.max}
              step={control.step}
              value={[typeof value === "number" ? value : control.fallback]}
              onValueChange={([next]) => apply(next)}
              className="[&_[data-slot=slider-range]]:bg-[#0d99ff] [&_[data-slot=slider-thumb]]:border-[#0d99ff] [&_[data-slot=slider-track]]:bg-white/20"
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
