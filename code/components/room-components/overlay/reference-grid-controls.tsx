// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  WEAVE_GRID_SPACING_MODES,
  WEAVE_GRID_TYPES,
  type WeaveStageGridSpacingMode,
  type WeaveStageGridType,
} from "@inditextech/weave-sdk";
import { cn } from "@/lib/utils";
import { NumberInput } from "../inputs/number-input";

// smaller than this the board is all grid
export const MIN_GRID_SIZE = 5;

const BUTTON =
  "cursor-pointer rounded-none font-inter text-[11px] transition-colors duration-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-default disabled:opacity-40 motion-reduce:transition-none";

const state = (pressed: boolean) =>
  pressed
    ? "bg-[#1a1a1a] text-white"
    : "text-[#1a1a1a] enabled:hover:bg-[#ebebeb]";

const CROSSES = [10, 22, 34].flatMap((x) => [7, 17].map((y) => [x, y]));

const TYPES: {
  type: WeaveStageGridType;
  label: string;
  picture: React.ReactNode;
}[] = [
  {
    type: WEAVE_GRID_TYPES.LINES,
    label: "Lines",
    picture: <path d="M6 7h32M6 17h32M14 2v20M30 2v20" fill="none" />,
  },
  {
    type: WEAVE_GRID_TYPES.DOTS,
    label: "Dots",
    picture: CROSSES.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
    )),
  },
  {
    type: WEAVE_GRID_TYPES.CROSSES,
    label: "Crosses",
    picture: CROSSES.map(([x, y]) => (
      <path key={`${x}-${y}`} d={`M${x - 3} ${y}h6M${x} ${y - 3}v6`} />
    )),
  },
];

const SPACINGS: { mode: WeaveStageGridSpacingMode; label: string }[] = [
  { mode: WEAVE_GRID_SPACING_MODES.ADAPTIVE, label: "Own size" },
  { mode: WEAVE_GRID_SPACING_MODES.RULERS, label: "Match rulers" },
];

export const GridTypeButtons = ({
  value,
  disabled,
  onChange,
}: Readonly<{
  value: WeaveStageGridType;
  disabled: boolean;
  onChange: (type: WeaveStageGridType) => void;
}>) => (
  <div
    role="group"
    aria-label="Grid type"
    className="col-span-2 grid grid-cols-3 bg-[#f5f5f5]"
  >
    {TYPES.map(({ type, label, picture }) => (
      <button
        key={type}
        type="button"
        disabled={disabled}
        aria-pressed={!disabled && value === type}
        onClick={() => onChange(type)}
        className={cn(
          BUTTON,
          "flex h-[52px] flex-col items-center justify-center gap-1",
          state(!disabled && value === type),
        )}
      >
        <svg
          aria-hidden="true"
          width={44}
          height={24}
          viewBox="0 0 44 24"
          fill="currentColor"
          stroke="currentColor"
        >
          {picture}
        </svg>
        {label}
      </button>
    ))}
  </div>
);

/** The size as typed: it is applied once it is one the grid can use. */
const GridSize = ({
  value,
  disabled,
  onChange,
}: Readonly<{
  value: number;
  disabled: boolean;
  onChange: (size: number) => void;
}>) => {
  const [draft, setDraft] = React.useState<number | undefined>(value);

  React.useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <NumberInput
      label="Size"
      aria-label="Grid size"
      disabled={disabled}
      decimalScale={0}
      value={draft}
      onValueChange={(size) => {
        setDraft(size);
        if (size !== undefined && size >= MIN_GRID_SIZE) onChange(size);
      }}
      onBlur={() => setDraft(value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
};

export const GridSpacing = ({
  mode,
  size,
  disabled,
  onModeChange,
  onSizeChange,
}: Readonly<{
  mode: WeaveStageGridSpacingMode;
  size: number;
  disabled: boolean;
  onModeChange: (mode: WeaveStageGridSpacingMode) => void;
  onSizeChange: (size: number) => void;
}>) => (
  <div className="col-span-2 flex flex-col gap-2">
    <span className="font-inter text-[11px] text-[#757575]">Spacing</span>
    <div
      role="group"
      aria-label="Grid spacing"
      className="grid grid-cols-2 bg-[#f5f5f5]"
    >
      {SPACINGS.map((option) => (
        <button
          key={option.mode}
          type="button"
          disabled={disabled}
          aria-pressed={mode === option.mode}
          onClick={() => onModeChange(option.mode)}
          className={cn(BUTTON, "h-7", state(mode === option.mode))}
        >
          {option.label}
        </button>
      ))}
    </div>
    {mode === WEAVE_GRID_SPACING_MODES.ADAPTIVE && (
      <GridSize value={size} disabled={disabled} onChange={onSizeChange} />
    )}
  </div>
);
