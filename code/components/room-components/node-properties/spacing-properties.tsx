// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { useWeave } from "@inditextech/weave-react";
import type {
  Weave,
  WeaveAlignPreview,
  WeaveDistributeNodesOptions,
  WeaveDistributeNodesToolActionAxis,
  WeaveDistributeNodesToolActionMode,
} from "@inditextech/weave-sdk";
import type { AlignTarget } from "@/lib/align-target";
import { ARRANGE_REFUSALS } from "@/lib/arrange-notice";
import {
  getSpacingSpans,
  isInside,
  type Corners,
} from "@/lib/spacing-measures";
import { drawAlignOverlay } from "../align/align-overlay";
import { AlignChoice } from "../align/align-choice";
import { PropertySection } from "./property-section";

type Axis = WeaveDistributeNodesToolActionAxis;
type Mode = WeaveDistributeNodesToolActionMode;
type Hovered = { mode: Mode; gap?: number };

/** Space between the last box and the line that shows the distances, on screen. */
const LINE_OFFSET = 22;

// three boxes of different sizes, placed as each mode would leave them
const SIZES = [12, 36, 20];
const CARDS: {
  mode: Mode;
  label: Record<Axis, string>;
  starts: [number, number, number];
  marks: [number, number][];
}[] = [
  {
    mode: "gaps",
    label: { horizontal: "Space between", vertical: "Space between" },
    starts: [5, 38, 95],
    marks: [
      [17, 38],
      [74, 95],
    ],
  },
  {
    mode: "centers",
    label: { horizontal: "Centers", vertical: "Centers" },
    starts: [5, 40, 95],
    marks: [
      [11, 58],
      [58, 105],
    ],
  },
  {
    mode: "starts",
    label: { horizontal: "Left edges", vertical: "Top edges" },
    starts: [5, 50, 95],
    marks: [
      [5, 50],
      [50, 95],
    ],
  },
  {
    mode: "ends",
    label: { horizontal: "Right edges", vertical: "Bottom edges" },
    starts: [5, 30, 95],
    marks: [
      [17, 66],
      [66, 115],
    ],
  },
];

function CardPicture({
  axis,
  starts,
  marks,
}: Readonly<{
  axis: Axis;
  starts: number[];
  marks: [number, number][];
}>) {
  const vertical = axis === "vertical";

  return (
    <svg
      aria-hidden="true"
      viewBox={vertical ? "0 0 46 120" : "0 0 120 46"}
      className={vertical ? "h-[76px]" : "w-full"}
    >
      {/* drawn for the x axis; the y axis is the same drawing mirrored on the diagonal */}
      <g transform={vertical ? "matrix(0 1 1 0 0 0)" : undefined}>
        {starts.map((start, index) => (
          <rect
            key={start}
            x={start}
            y={5}
            width={SIZES[index]}
            height={23}
            fill="#8c8c8c"
          />
        ))}
        {marks.map(([from, to]) => (
          <g key={from} stroke="#ff3366" fill="none">
            <path
              d={`M${from} 28V42M${to} 28V42`}
              strokeWidth={0.75}
              strokeDasharray="2 2"
            />
            <path d={`M${from} 39H${to}`} strokeWidth={1.25} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function cornersOf(instance: Weave, id: string): Corners | null {
  // the SDK adds `getSnapPoints` to every node without typing it
  const node = instance.getStage().findOne(`#${id}`) as
    (Konva.Node & { getSnapPoints: () => Corners }) | undefined;
  return node?.getSnapPoints() ?? null;
}

/** The distances between the boxes of each group the preview arranges. */
function previewSpans(
  instance: Weave,
  ids: string[],
  { targets, moves, skipped }: WeaveAlignPreview,
  axis: Axis,
  mode: Mode,
) {
  const offset = LINE_OFFSET / instance.getStage().scaleX();
  const landing = new Map(moves.map(({ id, to }) => [id, to]));
  const staying = new Set(skipped.map(({ id }) => id));
  const boxes = ids.flatMap((id) => {
    if (staying.has(id)) return [];
    const corners = landing.get(id) ?? cornersOf(instance, id);
    return corners ? [corners] : [];
  });

  return targets.flatMap(({ corners }) => {
    const group = boxes.filter((box) =>
      isInside(
        { x: (box[0].x + box[2].x) / 2, y: (box[0].y + box[2].y) / 2 },
        corners,
      ),
    );
    return getSpacingSpans(group, axis, mode, offset);
  });
}

/** The space between the elements now, or nothing when it is not the same. */
function currentGap(instance: Weave, ids: string[], axis: Axis) {
  const groups = new Map<Konva.Node | null, Corners[]>();
  for (const id of ids) {
    const node = instance.getStage().findOne(`#${id}`);
    const corners = cornersOf(instance, id);
    if (!node || !corners) continue;
    const parent = node.getParent();
    groups.set(parent, [...(groups.get(parent) ?? []), corners]);
  }

  const gaps = [...groups.values()].flatMap((boxes) =>
    getSpacingSpans(boxes, axis, "gaps", 0).map((span) =>
      Math.round(span.distance),
    ),
  );
  const same = gaps.every((gap) => Math.abs(gap - gaps[0]) <= 1);

  return same && gaps.length > 0 ? String(gaps[0]) : "";
}

export function SpacingProperties({
  ids,
  target,
}: Readonly<{ ids: string[]; target: AlignTarget }>) {
  const [axis, setAxis] = React.useState<Axis>("horizontal");
  const [hovered, setHovered] = React.useState<Hovered | null>(null);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [revision, setRevision] = React.useState(0);

  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);

  const reference: WeaveDistributeNodesOptions["reference"] =
    target === "parent" ? "parent" : "selection";
  const unavailable = target === "element";

  React.useEffect(() => {
    if (!instance) return;
    const redraw = () => setRevision((count) => count + 1);
    instance.addEventListener("onZoomChange", redraw);
    return () => instance.removeEventListener("onZoomChange", redraw);
  }, [instance]);

  React.useEffect(() => {
    if (!instance || !hovered || unavailable) return;

    const preview = instance.previewDistributeNodes(ids, {
      ...hovered,
      axis,
      reference,
    });
    if (preview.reason) return;

    return drawAlignOverlay(instance, {
      targets: preview.targets,
      moves: preview.moves,
      spans: previewSpans(instance, ids, preview, axis, hovered.mode),
      skippedIds: preview.skipped.map(({ id }) => id),
      pickIds: [],
      onPick: () => {},
    });
  }, [instance, ids, nodes, axis, reference, unavailable, hovered, revision]);

  if (!instance) return null;

  // checked on every render, as a node may get locked or busy while selected
  const spread = instance.canDistributeNodes(ids, { reference });
  const exact = instance.canDistributeNodes(ids, { reference, gap: 0 });
  const enoughForGap = exact.ok && !unavailable;

  const refusal = () => {
    if (unavailable)
      return "To space elements, align to each other or a frame.";
    if (spread.ok || !spread.reason) return null;
    if (spread.reason !== "not-enough-nodes") {
      return ARRANGE_REFUSALS[spread.reason];
    }
    return exact.ok
      ? "Spacing needs three elements. With two, type an exact gap."
      : "Select three or more elements to space them.";
  };
  const message = refusal();

  const distribute = (mode: Mode, gap?: number) => {
    instance.distributeNodes(ids, { axis, mode, gap, reference });
    setHovered(null);
    setRevision((count) => count + 1);
  };

  const commitGap = () => {
    const gap = Number.parseFloat(draft ?? "");
    if (Number.isFinite(gap)) distribute("gaps", gap);
    setDraft(null);
    setHovered(null);
  };

  return (
    <PropertySection title="Spacing">
      <AlignChoice
        label="Direction"
        value={axis}
        onChange={(next) => setAxis(next as Axis)}
        options={[
          { value: "horizontal", label: "Horizontal" },
          { value: "vertical", label: "Vertical" },
        ]}
      />
      {message && (
        <p
          aria-live="polite"
          className="m-0 font-inter text-xs font-light text-[#757575]"
        >
          {message}
        </p>
      )}
      <div className="grid min-w-0 grid-cols-2 gap-0.5">
        {CARDS.map(({ mode, label, starts, marks }) => (
          <button
            key={mode}
            type="button"
            disabled={!spread.ok || unavailable}
            onPointerEnter={() => setHovered({ mode })}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered({ mode })}
            onBlur={() => setHovered(null)}
            onClick={() => distribute(mode)}
            className="flex cursor-pointer flex-col items-center justify-end gap-0.5 rounded-none bg-[#f5f5f5] px-1.5 pb-1 pt-1.5 font-inter text-[11px] text-[#1a1a1a] transition-colors hover:bg-[#ebebeb] active:bg-[#e0e0e0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#f5f5f5] motion-reduce:transition-none"
          >
            <CardPicture axis={axis} starts={starts} marks={marks} />
            {label[axis]}
          </button>
        ))}
      </div>
      <label className="flex h-7 items-center gap-2 bg-[#f5f5f5] px-2 font-inter text-[11px] text-[#757575]">
        Exact gap
        <input
          type="number"
          disabled={!enoughForGap}
          value={draft ?? currentGap(instance, ids, axis)}
          placeholder="Mixed"
          onChange={(event) => {
            setDraft(event.target.value);
            const gap = Number.parseFloat(event.target.value);
            setHovered(Number.isFinite(gap) ? { mode: "gaps", gap } : null);
          }}
          onBlur={() => draft !== null && commitGap()}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Enter") commitGap();
            if (event.key === "Escape") {
              setDraft(null);
              setHovered(null);
            }
          }}
          className="min-w-0 flex-1 border-0 bg-transparent text-right text-xs tabular-nums text-[#1a1a1a] outline-none disabled:cursor-not-allowed disabled:opacity-40"
        />
      </label>
    </PropertySection>
  );
}
