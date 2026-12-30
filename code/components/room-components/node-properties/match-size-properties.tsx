// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type {
  WeaveArrangeRefusal,
  WeaveMatchSizeNodesOptions,
} from "@inditextech/weave-sdk";
import { MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARRANGE_REFUSALS } from "@/lib/arrange-notice";
import { drawAlignOverlay } from "../align/align-overlay";
import { AlignChoice } from "../align/align-choice";
import { PropertySection } from "./property-section";

type Dimension = WeaveMatchSizeNodesOptions["dimension"];
type From = "largest" | "smallest" | "element";

const DIMENSIONS: { value: Dimension; label: string }[] = [
  { value: "width", label: "Width" },
  { value: "height", label: "Height" },
  { value: "both", label: "Both" },
];

function DimensionPicture({ dimension }: Readonly<{ dimension: Dimension }>) {
  return (
    <svg aria-hidden="true" width={44} height={30} viewBox="0 0 44 30">
      <rect x={12} y={5} width={20} height={16} fill="#8c8c8c" />
      {dimension !== "height" && (
        <path d="M12 26H32M12 23v6M32 23v6" stroke="#ff3366" />
      )}
      {dimension !== "width" && (
        <path d="M38 5V21M35 5h6M35 21h6" stroke="#ff3366" />
      )}
    </svg>
  );
}

const toNumber = (value: string) => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : undefined;
};

export function MatchSizeProperties({ ids }: Readonly<{ ids: string[] }>) {
  const [from, setFrom] = React.useState<From>("largest");
  const [anchor, setAnchor] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [width, setWidth] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [hovered, setHovered] = React.useState<Dimension | null>(null);
  const [revision, setRevision] = React.useState(0);

  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);

  const anchorId = anchor && ids.includes(anchor) ? anchor : null;
  const size = { width: toNumber(width), height: toNumber(height) };
  // a typed size replaces the choice of where to take it from
  const exact = size.width !== undefined || size.height !== undefined;
  const waiting = !exact && from === "element" && !anchorId;

  const target = (): WeaveMatchSizeNodesOptions["to"] => {
    if (exact) return size;
    if (from !== "element") return from;
    return anchorId ? { nodeId: anchorId } : "largest";
  };

  React.useEffect(() => {
    if (!instance) return;
    const redraw = () => setRevision((count) => count + 1);
    instance.addEventListener("onZoomChange", redraw);
    return () => instance.removeEventListener("onZoomChange", redraw);
  }, [instance]);

  React.useEffect(() => {
    if (!picking) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setPicking(false);
    };
    window.addEventListener("keydown", cancel, true);
    return () => window.removeEventListener("keydown", cancel, true);
  }, [picking]);

  React.useEffect(() => {
    if (!instance) return;
    const dimension = picking || waiting ? null : hovered;
    if (!dimension && !picking) return;

    const preview = dimension
      ? instance.previewMatchSizeNodes(ids, { dimension, to: target() })
      : null;
    if (preview?.reason) return;

    return drawAlignOverlay(instance, {
      // only a chosen element is left as it is
      targets: !exact && from === "element" && preview ? preview.targets : [],
      moves: preview?.moves ?? [],
      sizeLabels: true,
      skippedIds: preview?.skipped.map(({ id }) => id) ?? [],
      skippedLabel: "Won't resize",
      pickIds: picking ? ids : [],
      onPick: (id) => {
        setAnchor(id);
        setPicking(false);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    instance,
    ids,
    nodes,
    from,
    anchorId,
    width,
    height,
    hovered,
    picking,
    revision,
  ]);

  if (!instance) return null;

  // checked on every render, as a node may get locked or busy while selected
  const check = instance.canMatchSizeNodes(ids, { to: target() });
  const refusal = (reason: WeaveArrangeRefusal) =>
    reason === "not-enough-nodes"
      ? "Select two or more elements that can be resized."
      : ARRANGE_REFUSALS[reason];
  const message = !waiting && check.reason ? refusal(check.reason) : null;

  const enabled = (dimension: Dimension) => {
    if (!check.ok || waiting || picking) return false;
    if (!exact) return true;
    if (dimension === "both") {
      return size.width !== undefined && size.height !== undefined;
    }
    return size[dimension] !== undefined;
  };

  const match = (dimension: Dimension) => {
    instance.matchSizeNodes(ids, { dimension, to: target() });
    setHovered(null);
    setRevision((count) => count + 1);
  };

  const chooseFrom = (next: string) => {
    setFrom(next as From);
    setPicking(next === "element" && !anchorId);
  };

  return (
    <PropertySection title="Match size">
      <AlignChoice
        label="Size from"
        value={from}
        onChange={chooseFrom}
        options={[
          { value: "largest", label: "Largest" },
          { value: "smallest", label: "Smallest" },
          { value: "element", label: "One element" },
        ]}
      />
      {from === "element" && (picking || !anchorId) && (
        <p
          aria-live="polite"
          className="m-0 font-inter text-xs font-light text-[#757575]"
        >
          {picking
            ? "Click a selected element on the canvas to copy its size. Press Esc to cancel."
            : "Pick the element to copy the size from."}
        </p>
      )}
      {from === "element" && !picking && (
        <Button
          type="button"
          className="h-7 w-full cursor-pointer rounded-none font-inter text-[11px]"
          onClick={() => setPicking(true)}
        >
          <MousePointerClick className="size-3.5" strokeWidth={1.5} />
          {anchorId ? "Pick another element" : "Pick on canvas"}
        </Button>
      )}
      {message && (
        <p
          aria-live="polite"
          className="m-0 font-inter text-xs font-light text-[#757575]"
        >
          {message}
        </p>
      )}
      <div className="grid min-w-0 grid-cols-3 gap-0.5">
        {DIMENSIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            disabled={!enabled(value)}
            onPointerEnter={() => setHovered(value)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(value)}
            onBlur={() => setHovered(null)}
            onClick={() => match(value)}
            className="flex cursor-pointer flex-col items-center gap-0.5 rounded-none bg-[#f5f5f5] px-1 pb-1 pt-1.5 font-inter text-[11px] text-[#1a1a1a] transition-colors hover:bg-[#ebebeb] active:bg-[#e0e0e0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#f5f5f5] motion-reduce:transition-none"
          >
            <DimensionPicture dimension={value} />
            {label}
          </button>
        ))}
      </div>
      <span className="font-inter text-[11px] text-[#757575]">
        Exact size (replaces the choice above)
      </span>
      <div className="grid grid-cols-2 gap-0.5">
        {[
          { label: "W", name: "Exact width", value: width, set: setWidth },
          { label: "H", name: "Exact height", value: height, set: setHeight },
        ].map((field) => (
          <label
            key={field.label}
            className="flex h-7 min-w-0 items-center gap-2 bg-[#f5f5f5] px-2 font-inter text-[11px] text-[#757575]"
          >
            {field.label}
            <input
              type="number"
              min={1}
              aria-label={field.name}
              value={field.value}
              placeholder="Auto"
              onChange={(event) => field.set(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              className="min-w-0 flex-1 border-0 bg-transparent text-right text-xs tabular-nums text-[#1a1a1a] outline-none"
            />
          </label>
        ))}
      </div>
    </PropertySection>
  );
}
