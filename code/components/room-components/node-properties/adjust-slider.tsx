// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import * as SliderPrimitive from "@radix-ui/react-slider";

type AdjustSliderProps = {
  label: string;
  value: number;
  neutral: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  /** CSS background of the track; it replaces the fill. */
  track?: string;
  onChange: (value: number) => void;
};

/** A slider filled from its neutral value; a double click goes back to it. */
export const AdjustSlider = ({
  label,
  value,
  neutral,
  min,
  max,
  step,
  disabled,
  track,
  onChange,
}: Readonly<AdjustSliderProps>) => {
  // a longer side is squeezed, so the neutral value sits at the centre
  const squeeze = (max - neutral) / (neutral - min);
  const toTrack = (n: number) =>
    n <= neutral ? n : neutral + (n - neutral) / squeeze;
  const fromTrack = (n: number) =>
    n <= neutral ? n : neutral + (n - neutral) * squeeze;
  const trackMax = toTrack(max);
  const toPercent = (n: number) =>
    ((toTrack(n) - min) / (trackMax - min)) * 100;
  const from = toPercent(Math.min(value, neutral));
  const to = toPercent(Math.max(value, neutral));

  return (
    <SliderPrimitive.Root
      className="relative flex h-4 w-full touch-none items-center select-none"
      value={[toTrack(value)]}
      min={min}
      max={trackMax}
      step={step}
      disabled={disabled}
      title="Double-click to reset"
      onValueChange={([next]) => onChange(fromTrack(next))}
      onDoubleClick={() => {
        if (!disabled) onChange(neutral);
      }}
    >
      <SliderPrimitive.Track
        className="relative h-0.5 w-full grow bg-[#e5e5e5]"
        style={{ background: track }}
      >
        {!track && (
          <span
            className="absolute h-full bg-[#1a1a1a]"
            style={{ left: `${from}%`, width: `${to - from}%` }}
          />
        )}
        <span
          className="absolute -top-[3px] h-2 w-px bg-[#8c8c8c]"
          style={{ left: `${toPercent(neutral)}%` }}
        />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={`${label} slider`}
        className="block size-3 cursor-pointer border border-[#1a1a1a] bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0d99ff]"
      />
    </SliderPrimitive.Root>
  );
};
