// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { useWeave } from "@inditextech/weave-react";
import { MEASURE_NODE_TYPE } from "@/components/use-cases/standalone/nodes/measure/constants";
import type { MeasureNode } from "@/components/use-cases/standalone/nodes/measure/measure";

const FIELD =
  "h-8 border-[0.5px] border-[#c9c9c9] bg-white px-2 font-inter text-xs tabular-nums text-[#1a1a1a] outline-none focus-visible:border-[#1a1a1a] focus-visible:ring-1 focus-visible:ring-[#1a1a1a]";

/**
 * The base distance of the canvas: how long a line really is. The selected line is the
 * one asked about, or the first one; the scale it gives is applied to every line.
 */
export const MeasureBase = ({
  className,
}: Readonly<{ className?: string }>) => {
  const instance = useWeave((state) => state.instance);
  const [measures, setMeasures] = React.useState<Konva.Group[]>([]);
  const [selectedId, setSelectedId] = React.useState<string>();
  const [reference, setReference] =
    React.useState<ReturnType<MeasureNode["getReference"]>>();
  const [length, setLength] = React.useState("");
  const [unit, setUnit] = React.useState("cm");

  const handler = () =>
    instance?.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE) ?? undefined;

  React.useEffect(() => {
    if (!instance) return;
    const sync = () => {
      const stage = instance.getStage();
      if (!stage) return;
      setMeasures(stage.find<Konva.Group>(`.${MEASURE_NODE_TYPE}`));
      setReference(handler()?.getReference());
    };
    const onSelect = (nodes: unknown) => {
      const first = Array.isArray(nodes)
        ? (nodes[0] as { instance?: Konva.Node } | undefined)?.instance
        : undefined;
      setSelectedId(
        first?.getAttr("nodeType") === MEASURE_NODE_TYPE
          ? (first.getAttr("id") as string)
          : undefined,
      );
      sync();
    };
    sync();
    instance.addEventListener("onStateChange", sync);
    instance.addEventListener("onMeasureReferenceChange", sync);
    instance.addEventListener("onNodesChange", onSelect);
    return () => {
      instance.removeEventListener("onStateChange", sync);
      instance.removeEventListener("onMeasureReferenceChange", sync);
      instance.removeEventListener("onNodesChange", onSelect);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance]);

  const target =
    measures.find((measure) => measure.getAttr("id") === selectedId) ??
    measures[0];

  // the field starts from what the line reads now, in the unit of the scale
  React.useEffect(() => {
    if (reference) setUnit(reference.unit);
  }, [reference]);
  const targetId = target?.getAttr("id") as string | undefined;
  React.useEffect(() => {
    const node = target;
    const nodeHandler = handler();
    if (!node || !nodeHandler) return setLength("");
    const px = nodeHandler.getDistance(node);
    setLength(reference ? (px / reference.unitPerPixel).toFixed(2) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, reference]);

  if (!instance || measures.length === 0 || !target) return null;

  const value = Number.parseFloat(length);
  const cleanUnit = unit.trim();
  const valid = Number.isFinite(value) && value > 0 && cleanUnit.length > 0;

  const apply = () => {
    const nodeHandler = handler();
    if (!nodeHandler || !valid) return;
    const px = nodeHandler.getDistance(target);
    if (px === 0) return;
    instance.emitEvent("onMeasureReferenceChange", {
      unit: cleanUnit,
      unitPerPixel: px / value,
    });
  };

  const clear = () => {
    instance.emitEvent("onMeasureReferenceChange", {
      unit: cleanUnit || "cm",
      unitPerPixel: undefined,
    });
    setLength("");
  };

  return (
    <form
      aria-label="Base distance"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      onKeyDown={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <p className="font-inter text-xs font-medium text-[#1a1a1a]">
        Base distance
      </p>
      <p className="mt-1 max-w-[220px] font-inter text-xs font-light text-[#757575]">
        {reference
          ? `${(1 / reference.unitPerPixel).toFixed(3)} ${reference.unit} per pixel. Change it by typing the real length of the ${
              measures.length > 1 && !selectedId ? "first" : "selected"
            } line.`
          : "How long is the line really? Every line then reads in that unit."}
      </p>
      <div className="mt-2 flex items-center gap-1">
        <input
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          aria-label="Real length of the line"
          placeholder="Length"
          value={length}
          onChange={(event) => setLength(event.target.value)}
          className={`${FIELD} w-[84px]`}
        />
        <input
          type="text"
          aria-label="Unit"
          maxLength={8}
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          className={`${FIELD} w-[52px]`}
        />
        <button
          type="submit"
          disabled={!valid}
          className="h-8 cursor-pointer bg-[#2d2d2d] px-3 font-inter text-xs text-white transition-colors duration-100 hover:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
        >
          Set
        </button>
      </div>
      {reference && (
        <button
          type="button"
          onClick={clear}
          className="mt-2 cursor-pointer font-inter text-xs text-[#757575] underline underline-offset-2 hover:text-[#1a1a1a]"
        >
          Back to pixels
        </button>
      )}
    </form>
  );
};
