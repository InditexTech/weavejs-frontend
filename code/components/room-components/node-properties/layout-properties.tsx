// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type { Weave } from "@inditextech/weave-sdk";
import type Konva from "konva";
import {
  defaultColumns,
  getLayoutOptions,
  type LayoutGroup,
  type LayoutKind,
} from "@/lib/arrange-layout";
import { ARRANGE_REFUSALS } from "@/lib/arrange-notice";
import { drawAlignOverlay } from "../align/align-overlay";
import { AlignChoice } from "../align/align-choice";
import { PropertySection } from "./property-section";

const DEFAULT_GAP = 20;

const KINDS: {
  kind: LayoutKind;
  label: string;
  /** Marked, as it changes the size of the elements and not only their place. */
  resizes?: boolean;
  hint: Record<"selection" | "parent", string>;
  /** x, y, width and, when it is not the usual one, height. */
  rects: [number, number, number, number?][];
}[] = [
  {
    kind: "grid",
    label: "Grid",
    hint: {
      selection: "Lines the elements up in columns.",
      parent: "Lines the elements up in columns.",
    },
    rects: [
      [2, 3, 12],
      [16, 3, 12],
      [30, 3, 12],
      [2, 14, 12],
      [16, 14, 12],
      [30, 14, 12],
    ],
  },
  {
    kind: "rows",
    label: "Rows",
    hint: {
      selection: "Places them side by side and wraps at the current width.",
      parent: "Places them side by side and wraps at the frame edge.",
    },
    rects: [
      [2, 3, 14],
      [18, 3, 8],
      [28, 3, 14],
      [2, 14, 9],
      [13, 14, 20],
    ],
  },
  {
    kind: "masonry",
    label: "Masonry",
    resizes: true,
    hint: {
      selection: "Same width for all, stacked in columns. Resizes them.",
      parent: "Columns of one width that fill the frame. Resizes them.",
    },
    rects: [
      [8, 2, 8, 13],
      [18, 2, 8, 7],
      [28, 2, 8, 10],
      [18, 11, 8, 11],
      [28, 14, 8, 8],
      [8, 17, 8, 5],
    ],
  },
  {
    kind: "justified",
    label: "Justified",
    resizes: true,
    hint: {
      selection: "Rows of equal height filling the width. Resizes them.",
      parent: "Rows of equal height filling the frame. Resizes them.",
    },
    rects: [
      [6, 2, 12, 10],
      [20, 2, 18, 10],
      [6, 14, 20, 8],
      [28, 14, 10, 8],
    ],
  },
];

/** The elements that would take part, grouped by the container they are in. */
function layoutGroups(
  instance: Weave,
  ids: string[],
  reference: "selection" | "parent",
): LayoutGroup[] {
  const { skipped } = instance.previewArrangeNodes(ids, {
    layout: "grid",
    reference,
  });
  const staying = new Set(skipped.map(({ id }) => id));
  const stage = instance.getStage();
  const groups = new Map<Konva.Node | null, Konva.Node[]>();

  for (const id of ids) {
    const node = staying.has(id) ? undefined : stage.findOne(`#${id}`);
    if (!node) continue;
    const parent = node.getParent();
    groups.set(parent, [...(groups.get(parent) ?? []), node]);
  }

  return [...groups.values()].map((nodes) => {
    // the SDK adds `getSnapPoints` to every node without typing it
    const xs = nodes.flatMap((node) =>
      (node as Konva.Node & { getSnapPoints: () => { x: number }[] })
        .getSnapPoints()
        .map((point) => point.x),
    );
    return { count: nodes.length, width: Math.max(...xs) - Math.min(...xs) };
  });
}

const toNumber = (value: string) => {
  const number = Number(value);
  return value.trim() !== "" && Number.isFinite(number) ? number : undefined;
};

export function LayoutProperties({ ids }: Readonly<{ ids: string[] }>) {
  const [arrangeIn, setArrangeIn] = React.useState<"selection" | "parent">(
    "selection",
  );
  const [columns, setColumns] = React.useState("");
  const [gap, setGap] = React.useState("");
  const [hovered, setHovered] = React.useState<LayoutKind | null>(null);
  const [revision, setRevision] = React.useState(0);

  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);

  // checked on every render, as elements may move in or out of a frame
  const frameRefusal = instance?.canArrangeNodes(ids, {
    layout: "grid",
    reference: "parent",
  }).reason;
  const reference = frameRefusal ? "selection" : arrangeIn;

  const optionsOf = (weave: Weave, kind: LayoutKind) =>
    getLayoutOptions({
      kind,
      reference,
      groups: layoutGroups(weave, ids, reference),
      columns: toNumber(columns),
      gap: toNumber(gap),
    });

  React.useEffect(() => {
    if (!instance) return;
    const redraw = () => setRevision((count) => count + 1);
    instance.addEventListener("onZoomChange", redraw);
    return () => instance.removeEventListener("onZoomChange", redraw);
  }, [instance]);

  React.useEffect(() => {
    if (!instance || !hovered) return;

    const preview = instance.previewArrangeNodes(
      ids,
      optionsOf(instance, hovered),
    );
    if (preview.reason) return;

    return drawAlignOverlay(instance, {
      targets: preview.targets,
      moves: preview.moves,
      skippedIds: preview.skipped.map(({ id }) => id),
      pickIds: [],
      onPick: () => {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance, ids, nodes, reference, columns, gap, hovered, revision]);

  if (!instance) return null;

  // checked on every render, as a node may get locked or busy while selected
  const checks = KINDS.map((item) => ({
    ...item,
    check: instance.canArrangeNodes(ids, optionsOf(instance, item.kind)),
  }));
  const reason = checks.find(({ check }) => check.reason)?.check.reason;
  const auto = defaultColumns(layoutGroups(instance, ids, reference));

  const arrange = (kind: LayoutKind) => {
    instance.arrangeNodes(ids, optionsOf(instance, kind));
    setHovered(null);
    setRevision((count) => count + 1);
  };

  const fields = [
    { label: "Columns", value: columns, set: setColumns, placeholder: auto },
    {
      label: "Space between",
      value: gap,
      set: setGap,
      placeholder: DEFAULT_GAP,
    },
  ];

  return (
    <PropertySection title="Layout">
      <AlignChoice
        label="Arrange in"
        value={reference}
        onChange={(next) => setArrangeIn(next as "selection" | "parent")}
        options={[
          { value: "selection", label: "Selection" },
          {
            value: "parent",
            label: "Frame",
            disabled: frameRefusal ? ARRANGE_REFUSALS[frameRefusal] : undefined,
          },
        ]}
      />
      {reason && (
        <p
          aria-live="polite"
          className="m-0 font-inter text-xs font-light text-[#757575]"
        >
          {ARRANGE_REFUSALS[reason]}
        </p>
      )}
      <div className="grid min-w-0 grid-cols-4 bg-[#f5f5f5]">
        {checks.map(({ kind, label, resizes, rects, check }) => (
          <button
            key={kind}
            type="button"
            disabled={!check.ok}
            onPointerEnter={() => setHovered(kind)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(kind)}
            onBlur={() => setHovered(null)}
            onClick={() => arrange(kind)}
            className="relative flex h-[52px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-none font-inter text-[11px] text-[#1a1a1a] transition-colors hover:bg-[#ebebeb] active:bg-[#e0e0e0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent motion-reduce:transition-none"
          >
            {resizes && (
              <span
                aria-hidden="true"
                className="absolute right-1 top-0.5 text-[#757575]"
              >
                ⤢
              </span>
            )}
            <svg aria-hidden="true" width={44} height={24} viewBox="0 0 44 24">
              {rects.map(([x, y, width, height = 9]) => (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill="#8c8c8c"
                />
              ))}
            </svg>
            {label}
          </button>
        ))}
      </div>
      {fields.map((field) => (
        <label
          key={field.label}
          className="flex h-7 items-center gap-2 bg-[#f5f5f5] px-2 font-inter text-[11px] text-[#757575]"
        >
          {field.label}
          <input
            type="number"
            value={field.value}
            placeholder={String(field.placeholder)}
            onChange={(event) => field.set(event.target.value)}
            onKeyDown={(event) => event.stopPropagation()}
            className="min-w-0 flex-1 border-0 bg-transparent text-right text-xs tabular-nums text-[#1a1a1a] outline-none"
          />
        </label>
      ))}
      {/* two lines are kept for it, so nothing below moves on hover */}
      <p
        aria-live="polite"
        className="m-0 h-7 font-inter text-[11px] leading-[14px] text-[#757575]"
      >
        {KINDS.find(({ kind }) => kind === hovered)?.hint[reference] ??
          "Hover a layout to see what it does."}
      </p>
    </PropertySection>
  );
}
