// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import {
  WeaveAlignNodesToolAction,
  WeaveAlignNodesToolActionTriggerParams,
} from "@inditextech/weave-sdk";
import { PropertySection } from "./property-section";

type AlignTo = WeaveAlignNodesToolActionTriggerParams["alignTo"];
type Axis = "x" | "y";

type Alignment = {
  alignTo: AlignTo;
  label: string;
  /** The word under the icon. */
  short: string;
  axis: Axis;
  guide: number;
  // start of each bar along the axis, for a long (10) and a short (6) bar
  bars: [number, number];
  // how far from the guide each bar rests; hovering brings it there
  rest: [number, number];
};

const HORIZONTAL: Alignment[] = [
  {
    alignTo: "left-horizontal",
    label: "Align left",
    short: "Left",
    axis: "x",
    guide: 3,
    bars: [5, 5],
    rest: [2.5, 2.5],
  },
  {
    alignTo: "center-horizontal",
    label: "Align horizontal centers",
    short: "Center",
    axis: "x",
    guide: 10,
    bars: [5, 7],
    rest: [-2.5, 2.5],
  },
  {
    alignTo: "right-horizontal",
    label: "Align right",
    short: "Right",
    axis: "x",
    guide: 17,
    bars: [5, 9],
    rest: [-2.5, -2.5],
  },
];

const VERTICAL: Alignment[] = [
  {
    alignTo: "top-vertical",
    label: "Align top",
    short: "Top",
    axis: "y",
    guide: 3,
    bars: [5, 5],
    rest: [2.5, 2.5],
  },
  {
    alignTo: "center-vertical",
    label: "Align vertical centers",
    short: "Middle",
    axis: "y",
    guide: 10,
    bars: [5, 7],
    rest: [-2.5, 2.5],
  },
  {
    alignTo: "bottom-vertical",
    label: "Align bottom",
    short: "Bottom",
    axis: "y",
    guide: 17,
    bars: [5, 9],
    rest: [-2.5, -2.5],
  },
];

function AlignIcon({ axis, guide, bars, rest }: Readonly<Alignment>) {
  // drawn for the x axis; the y axis is the same drawing mirrored on the diagonal
  const bar = (index: number) => ({
    style: { "--rest": `${rest[index]}px` } as React.CSSProperties,
    className:
      "translate-x-[var(--rest)] transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-enabled:group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none",
  });

  return (
    <svg
      aria-hidden="true"
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <g transform={axis === "y" ? "matrix(0 1 1 0 0 0)" : undefined}>
        <path
          d={`M${guide} 2V18`}
          fill="none"
          strokeWidth={1}
          className="stroke-[#8c8c8c] group-enabled:group-hover:stroke-[#0d99ff] group-focus-visible:stroke-[#0d99ff]"
        />
        <rect x={bars[0]} y={4.5} width={10} height={4} {...bar(0)} />
        <rect x={bars[1]} y={11.5} width={6} height={4} {...bar(1)} />
      </g>
    </svg>
  );
}

export function AlignProperties() {
  const [canAlign, setCanAlign] = React.useState(false);

  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);
  const actualAction = useWeave((state) => state.actions.actual);

  React.useEffect(() => {
    if (!instance) return;

    if (nodes) {
      const alignNodesTool =
        instance.getActionHandler<WeaveAlignNodesToolAction>("alignNodesTool");
      if (alignNodesTool) {
        setCanAlign(alignNodesTool.canAlignSelectedNodes());
      }
    }
  }, [instance, nodes]);

  if (!instance || !actualAction || !nodes || (nodes && nodes.length < 2))
    return null;

  return (
    <PropertySection title="Alignment">
      {[HORIZONTAL, VERTICAL].map((group) => (
        <fieldset
          key={group[0].axis}
          aria-label={
            group[0].axis === "x"
              ? "Horizontal alignment"
              : "Vertical alignment"
          }
          className="grid min-w-0 grid-cols-3 bg-[#f5f5f5]"
        >
          {group.map((alignment) => (
            <button
              key={alignment.alignTo}
              type="button"
              aria-label={alignment.label}
              disabled={!canAlign}
              className="group flex h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-none font-inter text-[10px] text-[#595959] transition-colors hover:bg-[#ebebeb] hover:text-black active:bg-[#e0e0e0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent motion-reduce:transition-none"
              onClick={() => {
                instance.triggerAction<
                  WeaveAlignNodesToolActionTriggerParams,
                  void
                >("alignNodesTool", { alignTo: alignment.alignTo });
              }}
            >
              <AlignIcon {...alignment} />
              {alignment.short}
            </button>
          ))}
        </fieldset>
      ))}
      {!canAlign && (
        <p className="m-0 font-inter text-xs font-light text-[#757575]">
          To align, select two or more movable elements in the same frame or
          group. Connectors, measures, comments, locked and hidden elements stay
          in place.
        </p>
      )}
    </PropertySection>
  );
}
