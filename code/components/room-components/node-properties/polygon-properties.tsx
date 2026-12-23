// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Diamond, Hexagon, Octagon, Pentagon, Triangle } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_POLYGON_PRESETS,
  WeavePolygonToolAction,
  instantiatePreset,
} from "@inditextech/weave-sdk";
import { WeaveStateElement } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { PropertySection } from "./property-section";
import { InputNumber } from "../inputs/input-number";

const PRESETS = [
  { id: "triangle", label: "Triangle", Icon: Triangle },
  { id: "diamond", label: "Rhombus", Icon: Diamond },
  { id: "pentagon", label: "Pentagon", Icon: Pentagon },
  { id: "hexagon", label: "Hexagon", Icon: Hexagon },
  { id: "octagon", label: "Octagon", Icon: Octagon },
];

const MIN_SIDES = 3;
const MAX_SIDES = 24;

const clampSides = (value: number) =>
  Math.min(MAX_SIDES, Math.max(MIN_SIDES, Math.round(value)));

const presetIdForSides = (sides: number) =>
  PRESETS.find(({ id }) => WEAVE_POLYGON_PRESETS[id]?.sides === sides)?.id;

// Regular n-gon with a vertex on top, in the circumscribed unit space the SDK presets use.
const ensureRegularPreset = (sides: number): string => {
  const known = presetIdForSides(sides);
  if (known) return known;
  const id = `regular-${sides}`;
  if (WEAVE_POLYGON_PRESETS[id]) return id;

  const normalizedPoints = Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides;
    return { x: 0.5 + 0.5 * Math.sin(angle), y: 0.5 - 0.5 * Math.cos(angle) };
  });
  const half = (0.5 * Math.cos(Math.PI / sides)) / Math.SQRT2;
  WEAVE_POLYGON_PRESETS[id] = {
    label: `${sides} sides`,
    sides,
    defaultWidth: 100,
    defaultHeight: 100,
    normalizedPoints,
    normalizedInnerRect: {
      tl: { x: 0.5 - half, y: 0.5 - half },
      tr: { x: 0.5 + half, y: 0.5 - half },
      bl: { x: 0.5 - half, y: 0.5 + half },
      br: { x: 0.5 + half, y: 0.5 + half },
    },
  };
  return id;
};

export function PolygonProperties() {
  const instance = useWeave((state) => state.instance);
  const node = useWeave((state) => state.selection.node);
  const actualAction = useWeave((state) => state.actions.actual);

  const [toolPreset, setToolPreset] = React.useState("pentagon");

  React.useEffect(() => {
    if (!instance || actualAction !== "polygonTool") return;
    const tool =
      instance.getActionHandler<WeavePolygonToolAction>("polygonTool");
    if (tool) setToolPreset(tool.getPolygonPreset());
  }, [instance, actualAction]);

  const creating = actualAction === "polygonTool";
  const editing =
    !creating && actualAction === "selectionTool" && node?.type === "polygon";

  if (!instance || (!creating && !editing)) {
    return null;
  }

  const sides = creating
    ? (WEAVE_POLYGON_PRESETS[toolPreset]?.sides ?? 5)
    : ((node?.props.sides as number | undefined) ?? 5);
  const preset = presetIdForSides(sides) ?? "";

  const applyPreset = (id: string) => {
    if (creating) {
      const tool =
        instance.getActionHandler<WeavePolygonToolAction>("polygonTool");
      if (!tool) return;
      setToolPreset(id);
      tool.setPolygonPreset(id);
      return;
    }
    if (!node || WEAVE_POLYGON_PRESETS[id]?.sides === node.props.sides) return;
    const def = WEAVE_POLYGON_PRESETS[id];
    const base = instantiatePreset(def, def.defaultWidth, def.defaultHeight);
    const width = (node.props.width ?? base.width) as number;
    const height = (node.props.height ?? base.height) as number;
    const geometry = instantiatePreset(
      def,
      (width * def.defaultWidth) / base.width,
      (height * def.defaultHeight) / base.height,
    );
    const updatedNode: WeaveStateElement = {
      ...node,
      props: { ...node.props, ...geometry, sides: def.sides },
    };
    instance.updateNode(updatedNode);
  };

  return (
    <PropertySection title="Shape">
      <div role="radiogroup" aria-label="Polygon shape" className="flex gap-1">
        {PRESETS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={preset === id}
            aria-label={label}
            title={label}
            className={cn(
              "flex h-[36px] flex-1 cursor-pointer items-center justify-center border border-[#e5e5e5] bg-white text-[#1a1a1a] transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-[#0d99ff]",
              preset === id &&
                "border-[#0d99ff] bg-[#f0f8ff] text-[#0b6bcb] hover:bg-[#f0f8ff]",
            )}
            onClick={() => applyPreset(id)}
          >
            <Icon size={18} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 w-full">
        <InputNumber
          label="Sides"
          value={sides}
          min={MIN_SIDES}
          max={MAX_SIDES}
          onChange={(next) => {
            const clamped = clampSides(next);
            if (clamped !== sides) applyPreset(ensureRegularPreset(clamped));
          }}
        />
      </div>
    </PropertySection>
  );
}
