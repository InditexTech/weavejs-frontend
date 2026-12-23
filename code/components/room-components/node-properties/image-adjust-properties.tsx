// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { areImageAdjustmentsEqual } from "@inditextech/weave-sdk";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import type {
  WeaveImageAdjustments,
  WeaveImageRecolor,
} from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { Contrast, Eye, RotateCcw } from "lucide-react";
import { PanelAction } from "../panel-action";
import { cn } from "@/lib/utils";
import {
  ADJUSTMENT_PRESETS,
  ADJUSTMENT_SLIDERS,
  NEUTRAL_ADJUSTMENTS,
  RECOLOR_PRESETS,
} from "@/lib/image-adjustments/constants";
import { InputColor } from "../inputs/input-color";
import { InputNumber } from "../inputs/input-number";
import { useAdjustAvailability } from "../hooks/use-adjust-availability";
import { useImageAdjustments } from "../hooks/use-image-adjustments";
import { isCopying, useCopying } from "../hooks/use-copy-mode";
import { useApplyShortcuts } from "../hooks/use-image-shortcuts";
import { PropertySection } from "./property-section";
import { AdjustSlider } from "./adjust-slider";
import { LookRow } from "./look-row";
import { ImageOperations } from "./image-tools-properties";
import { ImageCopyModeSwitch } from "./image-copy-mode-properties";

// the same picture in every tile, so the looks can be told apart
const SAMPLE_IMAGE = "/adjust-sample.jpg";

type Look = {
  filter?: string;
  overlay?: { color: string; blend: React.CSSProperties["mixBlendMode"] };
};

// CSS approximations for the thumbnails; the canvas shows the real result
const PRESET_LOOKS: Record<string, Look> = {
  Warm: { overlay: { color: "#ff9a3c", blend: "soft-light" } },
  Cool: { overlay: { color: "#3c8cff", blend: "soft-light" } },
  Bright: { filter: "brightness(1.2) contrast(1.05)" },
  Crisp: { filter: "contrast(1.2)" },
  Vivid: { filter: "saturate(1.5) contrast(1.1)" },
  Soft: { filter: "brightness(1.08) contrast(0.8) blur(0.3px)" },
  Dramatic: { filter: "brightness(0.9) contrast(1.3)" },
};

const recolorLook = (recolor: WeaveImageRecolor | null): Look => {
  switch (recolor?.type) {
    case "grayscale":
      return { filter: "grayscale(1)" };
    case "sepia":
      return { filter: "sepia(1)" };
    case "washout":
      return { filter: "brightness(1.35) contrast(0.55)" };
    case "tint":
      return {
        filter: "grayscale(1)",
        overlay: { color: recolor.color, blend: "color" },
      };
    default:
      return {};
  }
};

const RECOLOR_NAMES: Record<string, string> = {
  "Navy tint": "Navy",
  "Terracotta tint": "Terracotta",
  "Forest tint": "Forest",
};

const Tile = ({
  label,
  name = label,
  look,
  negate,
  active,
  ...props
}: React.ComponentProps<"button"> & {
  label: string;
  name?: string;
  look: Look;
  negate: boolean;
  active: boolean;
}) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={active}
    title={label}
    className="group flex w-20 shrink-0 snap-start cursor-pointer flex-col gap-1 outline-none disabled:cursor-default disabled:opacity-50"
    {...props}
  >
    <span
      className={cn(
        "relative isolate block h-20 w-full overflow-hidden border bg-[#f5f5f5] p-0.5 transition-[border-color,transform] duration-150 ease-out group-enabled:group-active:scale-[0.96] motion-reduce:transition-none",
        "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-[#0d99ff]",
        active
          ? "border-[#1a1a1a]"
          : "border-transparent group-enabled:group-hover:border-[#8c8c8c]",
      )}
    >
      {/* on the wrapper, so it inverts after the overlay, as the canvas does */}
      <span
        className="relative isolate block size-full overflow-hidden transition-[filter] duration-200 ease-out motion-reduce:transition-none"
        style={{ filter: negate ? "invert(1)" : "invert(0)" }}
      >
        <img
          src={SAMPLE_IMAGE}
          alt=""
          draggable={false}
          className="size-full object-cover transition-transform duration-200 ease-out group-enabled:group-hover:scale-110 motion-reduce:transition-none"
          style={{ filter: look.filter }}
        />
        {look.overlay && (
          <span
            className="absolute inset-0"
            style={{
              background: look.overlay.color,
              mixBlendMode: look.overlay.blend,
            }}
          />
        )}
      </span>
    </span>
    <span
      className={cn(
        "truncate text-center font-inter text-[10px]",
        active ? "text-[#1a1a1a]" : "text-[#757575]",
      )}
    >
      {name}
    </span>
  </button>
);

const HeaderButton = (props: React.ComponentProps<"button">) => (
  <button
    type="button"
    className="flex size-6 cursor-pointer items-center justify-center text-[#595959] hover:bg-[#f5f5f5] hover:text-black active:bg-[#e5e5e5] disabled:pointer-events-none disabled:opacity-30"
    {...props}
  />
);

const Label = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <span className="font-inter text-[11px] text-[#757575]">{children}</span>
);

const AdjustSession = ({
  nodeId,
  imageURL,
  saved,
  operations,
}: Readonly<{
  nodeId: string;
  imageURL: string | undefined;
  saved: WeaveImageAdjustments | undefined;
  operations: React.ReactNode;
}>) => {
  const {
    values,
    setValues,
    changed,
    applying,
    setComparing,
    apply,
    reset,
    cancel,
  } = useImageAdjustments({ nodeId, imageURL, saved });
  const copying = useCopying();
  const applyLabel = copying ? "Apply to copy" : "Apply";
  useApplyShortcuts({ nodeId, changed: changed && !applying, apply, cancel });

  const recolorType = values.recolor?.type;
  const replacesColor = !!recolorType && recolorType !== "washout";
  const tint =
    values.recolor?.type === "tint" ? values.recolor.color : "#27466e";

  const fineTuned = ADJUSTMENT_SLIDERS.some(
    ({ key }) => values[key] !== NEUTRAL_ADJUSTMENTS[key],
  );

  const recolorTiles = RECOLOR_PRESETS.map((preset) => ({
    label: preset.label,
    look: recolorLook(preset.recolor),
    active: areImageAdjustmentsEqual(
      { recolor: values.recolor },
      { recolor: preset.recolor },
    ),
    select: () => setValues({ recolor: preset.recolor }),
  }));

  return (
    <PropertySection
      title="Adjust"
      action={
        <div className="-my-1 flex gap-1">
          <HeaderButton
            aria-label="Compare with original"
            title="Hold to see the original"
            disabled={applying || (!changed && !saved)}
            onPointerDown={() => setComparing(true)}
            onPointerUp={() => setComparing(false)}
            onPointerLeave={() => setComparing(false)}
            onPointerCancel={() => setComparing(false)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") setComparing(true);
            }}
            onKeyUp={() => setComparing(false)}
            onBlur={() => setComparing(false)}
          >
            <Eye size={14} strokeWidth={1.5} />
          </HeaderButton>
        </div>
      }
    >
      {saved && (
        <PanelAction className="shrink-0" disabled={applying} onClick={reset}>
          <RotateCcw strokeWidth={1.5} />
          Back to original
        </PanelAction>
      )}

      {operations && <div className="mb-1">{operations}</div>}

      <LookRow label="Presets">
        {ADJUSTMENT_PRESETS.map((preset) => {
          const next = {
            ...NEUTRAL_ADJUSTMENTS,
            recolor: values.recolor,
            negate: values.negate,
            ...preset.values,
          };
          return (
            <Tile
              key={preset.label}
              label={preset.label}
              look={PRESET_LOOKS[preset.label] ?? {}}
              negate={!!values.negate}
              active={areImageAdjustmentsEqual(values, next)}
              disabled={applying}
              onClick={() => setValues(next)}
            />
          );
        })}
      </LookRow>

      <LookRow label="Color effect">
        {recolorTiles.map((preset) => (
          <Tile
            key={preset.label}
            label={preset.label}
            name={RECOLOR_NAMES[preset.label]}
            look={preset.look}
            negate={!!values.negate}
            active={preset.active}
            disabled={applying}
            onClick={preset.select}
          />
        ))}
      </LookRow>

      {/* not a color effect tile: it stacks on top of whichever one is picked */}
      <PanelAction
        primary={!!values.negate}
        className={cn(
          "mt-1 shrink-0",
          !values.negate && "!border-transparent !bg-[#f5f5f5] !font-normal",
        )}
        aria-pressed={!!values.negate}
        disabled={applying}
        onClick={() => setValues({ negate: !values.negate })}
      >
        <Contrast strokeWidth={1.5} />
        Invert colors
      </PanelAction>

      <fieldset
        className="flex min-w-0 flex-col gap-2"
        aria-labelledby="fine-tune-title"
      >
        <div className="flex h-6 items-center justify-between gap-2">
          <span
            id="fine-tune-title"
            className="font-inter text-[11px] text-[#757575]"
          >
            Fine-tune
          </span>
          {fineTuned && (
            <HeaderButton
              aria-label="Reset sliders"
              title="Reset sliders"
              disabled={applying}
              onClick={() =>
                setValues(
                  Object.fromEntries(
                    ADJUSTMENT_SLIDERS.map(({ key }) => [
                      key,
                      NEUTRAL_ADJUSTMENTS[key],
                    ]),
                  ),
                )
              }
            >
              <RotateCcw size={14} strokeWidth={1.5} />
            </HeaderButton>
          )}
        </div>

        <InputColor
          label="Custom tint"
          value={tint}
          disabled={applying}
          onChange={(color) => {
            const next = color.slice(0, 7);
            // leaving the field untouched must not tint the picture
            if (/^#[0-9a-f]{6}$/i.test(next) && next !== tint) {
              setValues({ recolor: { type: "tint", color: next } });
            }
          }}
        />

        {replacesColor && (
          <p className="m-0 font-inter text-[11px] text-[#757575]">
            To change saturation or temperature, set Color effect to None or
            Washout.
          </p>
        )}

        {ADJUSTMENT_SLIDERS.map(({ key, label, min, max, step }) => {
          const disabled =
            applying ||
            (replacesColor && (key === "saturation" || key === "temperature"));
          const setValue = (value: number) =>
            setValues({
              [key]: Math.round(Math.min(max, Math.max(min, value))),
            });
          return (
            <div
              key={key}
              className={cn("flex flex-col gap-1", disabled && "opacity-50")}
            >
              <InputNumber
                label={label}
                min={min}
                max={max}
                suffix={
                  { temperature: " K", saturation: "%" }[key as string] ?? ""
                }
                disabled={disabled}
                value={values[key]}
                onChange={setValue}
              />
              <AdjustSlider
                label={label}
                value={values[key]}
                neutral={NEUTRAL_ADJUSTMENTS[key]}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                track={
                  key === "temperature"
                    ? "linear-gradient(to right, #f29a4a, #e5e5e5 50%, #5b9be8)"
                    : undefined
                }
                onChange={setValue}
              />
              {key === "temperature" && (
                <div className="flex justify-between">
                  <Label>Warm</Label>
                  <Label>Cool</Label>
                </div>
              )}
            </div>
          );
        })}
      </fieldset>

      {(changed || applying) && (
        <div className="sticky bottom-0 -mx-3 -mb-3 grid grid-cols-2 gap-2 border-t border-[#e5e5e5] bg-white px-3 py-2">
          <PanelAction disabled={applying} onClick={cancel}>
            Cancel
          </PanelAction>
          <PanelAction
            primary
            disabled={applying}
            title={copying ? "Apply to a copy" : "Apply (Enter)"}
            onClick={(e) => apply(isCopying(e.altKey))}
          >
            {applying ? "Applying…" : applyLabel}
          </PanelAction>
        </div>
      )}
    </PropertySection>
  );
};

export function ImageAdjustProperties() {
  const nodeId = useWeave((state) => state.selection.node?.key);
  const connection = useWeave((state) => state.connection.status);
  const revealNodeId = useCollaborationRoom((state) => state.adjustingNodeId);
  const { adjustable, reason, node } = useAdjustAvailability(nodeId);
  const ref = React.useRef<HTMLDivElement>(null);

  // asked for from the toolbar or the context menu
  React.useEffect(() => {
    if (!adjustable || revealNodeId !== nodeId) return;

    ref.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });
    useCollaborationRoom.getState().setAdjustingNodeId(null);
  }, [adjustable, revealNodeId, nodeId]);

  if (!adjustable || !nodeId || !node) return null;

  const imageURL = node.props.imageURL as string | undefined;
  // a GIF cannot be adjusted, but it can still be flipped
  const operations = node.props.nodeType === "image" && (
    <div className="flex flex-col gap-3">
      <ImageCopyModeSwitch />
      <fieldset
        className="-mx-3 flex min-w-0 flex-col gap-1 border-t border-[#e5e5e5] px-3 pt-3"
        aria-label="Instant edits"
      >
        <ImageOperations
          disabled={
            connection !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
            !!node.props.locked
          }
        />
      </fieldset>
    </div>
  );

  return (
    <div ref={ref}>
      {reason ? (
        <PropertySection title="Adjust">
          <p className="m-0 font-inter text-[11px] text-[#757575]">{reason}</p>
          {operations}
        </PropertySection>
      ) : (
        <AdjustSession
          key={nodeId}
          nodeId={nodeId}
          imageURL={imageURL}
          saved={node.props.adjustments as WeaveImageAdjustments | undefined}
          operations={operations}
        />
      )}
    </div>
  );
}
