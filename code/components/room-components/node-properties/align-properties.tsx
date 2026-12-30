// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type {
  WeaveAlignNodesToolActionTriggerParams,
  WeaveArrangeMoveAs,
  WeaveArrangeRefusal,
} from "@inditextech/weave-sdk";
import { toReference, type AlignTarget } from "@/lib/align-target";
import { drawAlignOverlay } from "../align/align-overlay";
import { AlignChoice } from "../align/align-choice";
import { ARRANGE_REFUSALS } from "@/lib/arrange-notice";
import { MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertySection } from "./property-section";
import { SpacingProperties } from "./spacing-properties";
import { MatchSizeProperties } from "./match-size-properties";
import { LayoutProperties } from "./layout-properties";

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

type AlignFrames = {
  /** Frames that hold the elements, when all of them are in one. */
  frames: string[];
  /** Why the elements cannot be aligned to their frames. */
  refusal?: WeaveArrangeRefusal;
};

export function AlignProperties() {
  const [wanted, setWanted] = React.useState<AlignTarget>("selection");
  const [wantedMoveAs, setMoveAs] = React.useState<WeaveArrangeMoveAs>("each");
  const [anchor, setAnchor] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [hovered, setHovered] = React.useState<AlignTo | null>(null);
  const [inFrames, setInFrames] = React.useState<AlignFrames>({ frames: [] });
  const [zoom, setZoom] = React.useState(0);

  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);
  const actualAction = useWeave((state) => state.actions.actual);

  const ids = React.useMemo(
    () => (nodes ?? []).flatMap(({ node }) => (node ? [node.key] : [])),
    [nodes],
  );
  const several = ids.length > 1;

  const anchorId = anchor && ids.includes(anchor) ? anchor : null;
  const target: AlignTarget =
    !several || (wanted === "parent" && inFrames.refusal)
      ? "selection"
      : wanted;
  // together has nothing to go to when the elements are their own reference
  const moveAs = target === "selection" ? "each" : wantedMoveAs;
  const reference = toReference(target, anchorId);
  const waiting = target === "element" && !anchorId;

  React.useEffect(() => {
    if (!instance || ids.length === 0) return;

    const { targets, reason } = instance.previewAlignNodes(ids, {
      alignTo: "left-horizontal",
      reference: "parent",
    });
    const frames = targets.flatMap(({ type, nodeId }) =>
      type === "frame" && nodeId ? [nodeId] : [],
    );
    setInFrames({ frames: [...new Set(frames)], refusal: reason });
  }, [instance, ids, nodes]);

  // the lines and tags are drawn at the size they have on screen
  React.useEffect(() => {
    if (!instance) return;
    const redraw = () => setZoom((count) => count + 1);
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
    if (!instance || ids.length === 0) return;

    const idle = !hovered && target === "selection";
    if (idle && !picking) return;

    const preview =
      waiting || picking
        ? null
        : instance.previewAlignNodes(ids, {
            alignTo: hovered ?? "left-horizontal",
            reference,
            moveAs,
          });

    return drawAlignOverlay(instance, {
      targets: preview?.targets ?? [],
      moves: hovered ? (preview?.moves ?? []) : [],
      skippedIds: hovered
        ? (preview?.skipped ?? []).map((skipped) => skipped.id)
        : [],
      pickIds: picking ? ids : [],
      onPick: (id) => {
        setAnchor(id);
        setPicking(false);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance, ids, nodes, target, anchorId, moveAs, hovered, picking, zoom]);

  if (!instance || !actualAction || ids.length === 0) return null;

  // checked on every render, as a node may get locked or busy while selected
  const check = instance.canAlignNodes(ids, { reference, moveAs });
  const canAlign = check.ok && !waiting && !picking;

  // a lone element only has something to align to inside a frame
  if (!several && !check.ok) return null;

  const frames = inFrames.frames.length;
  const chooseTarget = (next: string) => {
    setWanted(next as AlignTarget);
    setPicking(next === "element" && !anchorId);
  };

  return (
    <>
      <PropertySection title="Alignment">
        {several && (
          <AlignChoice
            label="Align to"
            value={target}
            onChange={chooseTarget}
            options={[
              {
                value: "selection",
                label: frames > 1 ? "Same spot" : "Each other",
              },
              {
                value: "parent",
                label: frames > 1 ? "Their frames" : "Frame",
                disabled: inFrames.refusal
                  ? ARRANGE_REFUSALS[inFrames.refusal]
                  : undefined,
              },
              { value: "element", label: "Element" },
            ]}
          />
        )}
        {target === "element" && (!anchorId || picking) && (
          <p
            aria-live="polite"
            className="m-0 font-inter text-xs font-light text-[#757575]"
          >
            {picking
              ? "Click a selected element on the canvas to use it as reference. It stays put. Press Esc to cancel."
              : "Pick a reference element to enable alignment."}
          </p>
        )}
        {target === "element" && !picking && (
          <Button
            type="button"
            className="h-7 w-full cursor-pointer rounded-none font-inter text-[11px]"
            onClick={() => setPicking(true)}
          >
            <MousePointerClick className="size-3.5" strokeWidth={1.5} />
            {anchorId ? "Pick another element" : "Pick on canvas"}
          </Button>
        )}
        {several && (
          <AlignChoice
            label="Move"
            value={moveAs}
            onChange={(next) => setMoveAs(next as WeaveArrangeMoveAs)}
            options={[
              { value: "each", label: "Each on its own" },
              { value: "block", label: "Together" },
            ].map((option) => ({
              ...option,
              // together has nothing to go to unless there is a reference
              disabled:
                target === "selection"
                  ? "Align to a frame or an element to choose how they move."
                  : undefined,
            }))}
          />
        )}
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
                onPointerEnter={() => setHovered(alignment.alignTo)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(alignment.alignTo)}
                onBlur={() => setHovered(null)}
                className="group flex h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-none font-inter text-[10px] text-[#595959] transition-colors hover:bg-[#ebebeb] hover:text-black active:bg-[#e0e0e0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent motion-reduce:transition-none"
                onClick={() => {
                  instance.triggerAction<
                    WeaveAlignNodesToolActionTriggerParams,
                    void
                  >("alignNodesTool", {
                    alignTo: alignment.alignTo,
                    reference,
                    moveAs,
                  });
                  setHovered(null);
                }}
              >
                <AlignIcon {...alignment} />
                {alignment.short}
              </button>
            ))}
          </fieldset>
        ))}
      </PropertySection>
      {several && <SpacingProperties ids={ids} target={target} />}
      {several && (
        <LayoutProperties
          ids={ids}
          reference={target === "parent" ? "parent" : "selection"}
        />
      )}
      {several && <MatchSizeProperties ids={ids} />}
    </>
  );
}
