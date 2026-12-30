// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import type { WeaveMeasureToolDirection } from "@inditextech/weave-sdk";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { useMeasureToolPref } from "@/store/measure-tool-pref";
import { useStartMeasure } from "./use-start-measure";

type Point = readonly [number, number];

/** Two points and the measure each direction draws between them. */
const DIRECTIONS: {
  value: WeaveMeasureToolDirection;
  label: string;
  line: readonly [Point, Point];
}[] = [
  {
    value: "aligned",
    label: "Aligned",
    line: [
      [-1.8, 10.4],
      [18.2, 0.4],
    ],
  },
  {
    value: "linear",
    label: "Linear",
    line: [
      [4, 4],
      [24, 4],
    ],
  },
];

const POINTS: readonly [Point, Point] = [
  [4, 22],
  [24, 12],
];

function DirectionDrawing({
  line,
}: Readonly<{ line: readonly [Point, Point] }>) {
  const [from, to] = line;

  return (
    <svg
      aria-hidden="true"
      viewBox="-3 -1 28 28"
      fill="none"
      stroke="currentColor"
      className="!size-6 overflow-visible"
    >
      <path
        d={`M${POINTS[0]}L${from}M${POINTS[1]}L${to}`}
        strokeWidth={0.9}
        strokeDasharray="2.6 2.6"
        opacity={0.6}
      />
      <path d={`M${from}L${to}`} strokeWidth={1.3} />
      {line.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={1.6}
          fill="currentColor"
          stroke="none"
        />
      ))}
      {POINTS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} strokeWidth={1} />
      ))}
    </svg>
  );
}

/** Option of the measure tool, shown while it is in use. */
export function MeasureDirectionBar({
  onStart,
}: Readonly<{
  /** Starts the tool where there is no room to take the scale from. */
  onStart?: (direction: WeaveMeasureToolDirection) => void;
}>) {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const direction = useMeasureToolPref((state) => state.direction);
  const setDirection = useMeasureToolPref((state) => state.setDirection);
  const startRoomMeasure = useStartMeasure();
  const startMeasure = onStart ?? startRoomMeasure;

  if (!instance || actualAction !== "measureTool") return null;

  return (
    <div className="pointer-events-auto absolute bottom-[52px] left-1/2 -translate-x-1/2 border-[0.5px] border-[#c9c9c9] bg-white p-1 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.28)]">
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-1 top-1 h-8 w-[104px] bg-[#2e2e2e] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          { ["translate-x-[104px]"]: direction === "linear" },
        )}
      />
      <ToggleGroup
        type="single"
        size="sm"
        aria-label="Measure direction"
        value={direction}
        onValueChange={(value) => {
          // Radix sends an empty value when the pressed item is pressed again
          if (!value) return;

          const next = value as WeaveMeasureToolDirection;
          setDirection(next);
          // the direction is read when the tool starts
          instance.cancelAction("measureTool");
          startMeasure(next);
        }}
      >
        {DIRECTIONS.map(({ value, label, line }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="relative z-10 w-[104px] flex-none !rounded-none cursor-pointer font-inter text-xs font-normal transition-colors duration-200 hover:bg-[#f0f0f0] hover:text-black data-[state=on]:bg-transparent data-[state=on]:text-white data-[state=on]:hover:bg-transparent data-[state=on]:hover:text-white motion-reduce:transition-none"
          >
            <DirectionDrawing line={line} />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
