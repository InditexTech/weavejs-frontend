// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { InputNumber } from "../inputs/input-number";
import { KeepRatioToggle } from "./keep-ratio-toggle";
import { PropertySection } from "./property-section";
import { cn } from "@/lib/utils";

const MIN_POINTS = 3;
const MAX_POINTS = 24;
const FALLBACK_OUTER_RADIUS = 50;

const STAR_PRESETS = [
  { name: "Classic", numPoints: 5, ratio: 0.4 },
  { name: "Sharp", numPoints: 5, ratio: 0.2 },
  { name: "Hexagram", numPoints: 6, ratio: 0.58 },
  { name: "Octagram", numPoints: 8, ratio: 0.5 },
  { name: "Burst", numPoints: 12, ratio: 0.75 },
  { name: "Seal", numPoints: 20, ratio: 0.9 },
] as const;

function starGlyph(numPoints: number, ratio: number) {
  const coords: string[] = [];
  for (let i = 0; i < numPoints * 2; i++) {
    const r = i % 2 === 0 ? 10 : 10 * ratio;
    const a = (Math.PI * i) / numPoints - Math.PI / 2;
    coords.push(
      `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`,
    );
  }
  return coords.join(" ");
}

export function StarProperties() {
  const instance = useWeave((state) => state.instance);
  const node = useWeave((state) => state.selection.node);
  const actualAction = useWeave((state) => state.actions.actual);

  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
  );

  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );

  const [maintainAspectRatio, setMaintainAspectRatio] = React.useState(false);

  const actualNode = React.useMemo(() => {
    if (actualAction && nodePropertiesAction === "create") {
      return {
        key: "creating",
        type: "undefined",
        props: {
          ...nodeCreateProps,
        },
      };
    }
    if (node && nodePropertiesAction === "update") {
      return node;
    }
    return undefined;
  }, [actualAction, node, nodePropertiesAction, nodeCreateProps]);

  const updateElement = React.useCallback(
    (updatedNode: WeaveStateElement) => {
      if (!instance) return;
      if (actualAction && nodePropertiesAction === "create") {
        instance.updatePropsAction(actualAction, updatedNode.props);
      }
      if (nodePropertiesAction === "update") {
        instance.updateNode(updatedNode);
      }
    },
    [instance, actualAction, nodePropertiesAction],
  );

  React.useEffect(() => {
    if (actualNode && typeof actualNode.props.keepAspectRatio !== "undefined") {
      setMaintainAspectRatio(actualNode.props.keepAspectRatio);
    }
  }, [actualNode]);

  const applyPreset = React.useCallback(
    (preset: (typeof STAR_PRESETS)[number]) => {
      if (!actualNode) return;
      const outer = actualNode.props.outerRadius || FALLBACK_OUTER_RADIUS;
      updateElement({
        ...actualNode,
        props: {
          ...actualNode.props,
          numPoints: preset.numPoints,
          outerRadius: outer,
          innerRadius: Math.round(outer * preset.ratio * 100) / 100,
        },
      });
    },
    [actualNode, updateElement],
  );

  if (!instance || !actualNode || !nodePropertiesAction) {
    return null;
  }

  if (!actualAction && !actualNode) return null;

  if (
    actualAction &&
    ["selectionTool"].includes(actualAction) &&
    !["star"].includes(actualNode.type)
  ) {
    return null;
  }

  if (actualAction && !["selectionTool", "starTool"].includes(actualAction)) {
    return null;
  }

  return (
    <PropertySection title="Shape">
      <div
        role="group"
        aria-label="Star presets"
        className="grid grid-cols-6 gap-1 w-full"
      >
        {STAR_PRESETS.map((preset) => {
          const outer = actualNode.props.outerRadius || FALLBACK_OUTER_RADIUS;
          const active =
            actualNode.props.numPoints === preset.numPoints &&
            Math.abs(
              (actualNode.props.innerRadius ?? 0) / outer - preset.ratio,
            ) < 0.01;
          return (
            <button
              key={preset.name}
              type="button"
              title={preset.name}
              aria-label={`${preset.name} star, ${preset.numPoints} points`}
              aria-pressed={active}
              onClick={() => applyPreset(preset)}
              className={cn(
                "flex items-center justify-center aspect-square cursor-pointer",
                "border border-[#e5e5e5] text-[#595959] hover:text-black hover:border-[#1a1a1a]",
                "transition-colors duration-200 ease-in-out",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff]",
                { ["text-black border-[#1a1a1a] bg-[#f5f5f5]"]: active },
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                aria-hidden="true"
                fill="currentColor"
              >
                <polygon points={starGlyph(preset.numPoints, preset.ratio)} />
              </svg>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2 w-full">
        <InputNumber
          label="Inner"
          min={0}
          value={actualNode.props.innerRadius ?? 0.0}
          onChange={(value) => {
            let newInnerRadius = value;
            let newOuterRadius = actualNode.props.outerRadius;
            if (maintainAspectRatio) {
              const ratio =
                actualNode.props.innerRadius / actualNode.props.outerRadius;

              newInnerRadius = value;
              newOuterRadius = value / ratio;
            }

            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                innerRadius: newInnerRadius,
                outerRadius: newOuterRadius,
                keepAspectRatio: maintainAspectRatio,
              },
            };
            updateElement(updatedNode);
          }}
        />
        <InputNumber
          label="Outer"
          min={0}
          value={actualNode.props.outerRadius ?? 0.0}
          onChange={(value) => {
            let newInnerRadius = actualNode.props.innerRadius;
            let newOuterRadius = value;
            if (maintainAspectRatio) {
              const ratio =
                actualNode.props.outerRadius / actualNode.props.innerRadius;

              newInnerRadius = value / ratio;
              newOuterRadius = value;
            }

            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                innerRadius: newInnerRadius,
                outerRadius: newOuterRadius,
                keepAspectRatio: maintainAspectRatio,
              },
            };
            updateElement(updatedNode);
          }}
        />
        <InputNumber
          label="Points"
          min={MIN_POINTS}
          max={MAX_POINTS}
          value={actualNode.props.numPoints ?? 5}
          onChange={(value) => {
            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                numPoints: value,
              },
            };
            updateElement(updatedNode);
          }}
        />
        <KeepRatioToggle
          className="self-center"
          pressed={maintainAspectRatio}
          onClick={() => {
            setMaintainAspectRatio((prev) => !prev);

            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                keepAspectRatio: !maintainAspectRatio,
              },
            };
            updateElement(updatedNode);
          }}
        />
      </div>
    </PropertySection>
  );
}
