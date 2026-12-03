// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { ToggleIconButton } from "../toggle-icon-button";
import { ArrowUpRight, Circle, Minus, Square } from "lucide-react";
import InputSelect from "../inputs/input-select";
import { WEAVE_STROKE_SINGLE_NODE_TIP_TYPE } from "@inditextech/weave-sdk";
import { InputColor } from "../inputs/input-color";

export const ARROW_SIZE_OPTIONS = [
  { label: "Small", value: "1" },
  { label: "Medium", value: "3" },
  { label: "Large", value: "5" },
];

/** The nodes with a start and an end to style: the lines and the arrows. */
const TIPPED_NODE_TYPES = ["stroke-single", "arrow"];

/** A node that is being created has no type yet, so it is let through. */
export const hasTips = (node: { key: string; type: string }) =>
  node.key === "creating" || TIPPED_NODE_TYPES.includes(node.type);

export const ARROW_DASH_OPTIONS = [
  [
    { label: "Dashed (long)", value: [8, 4] },
    { label: "Dashed (short)", value: [4, 2] },
    { label: "Normal", value: [] },
  ],
  [
    { label: "Dashed (long)", value: [16, 8] },
    { label: "Dashed (short)", value: [8, 4] },
    { label: "Normal", value: [] },
  ],
  [
    { label: "Dashed (long)", value: [24, 12] },
    { label: "Dashed (short)", value: [12, 6] },
    { label: "Normal", value: [] },
  ],
];

export const ARROW_TIP_SIZE_OPTIONS = {
  [WEAVE_STROKE_SINGLE_NODE_TIP_TYPE.NONE]: [],
  [WEAVE_STROKE_SINGLE_NODE_TIP_TYPE.ARROW]: [
    {
      label: "Small",
      value: "5",
    },
    {
      label: "Medium",
      value: "10",
    },
    {
      label: "Large",
      value: "20",
    },
  ],
  [WEAVE_STROKE_SINGLE_NODE_TIP_TYPE.CIRCLE]: [
    {
      label: "Small",
      value: "2.5",
    },
    {
      label: "Medium",
      value: "5",
    },
    {
      label: "Large",
      value: "10",
    },
  ],
  [WEAVE_STROKE_SINGLE_NODE_TIP_TYPE.SQUARE]: [
    {
      label: "Small",
      value: "5",
    },
    {
      label: "Medium",
      value: "10",
    },
    {
      label: "Large",
      value: "20",
    },
  ],
};

type TipEnd = "Start" | "End";
type TipStyle = "arrow" | "circle" | "square" | "none";

const TIP_STYLES: { style: TipStyle; icon: React.ReactNode; label: string }[] =
  [
    { style: "none", icon: <Minus size={20} strokeWidth={2} />, label: "None" },
    {
      style: "arrow",
      icon: <ArrowUpRight size={20} strokeWidth={2} />,
      label: "Arrow",
    },
    {
      style: "circle",
      icon: <Circle size={20} strokeWidth={2} />,
      label: "Circle",
    },
    {
      style: "square",
      icon: <Square size={20} strokeWidth={2} />,
      label: "Square",
    },
  ];

/** The props that size a tip; they are all cleared before the new ones are set. */
const tipProps = (end: TipEnd, style: TipStyle, size?: string) => {
  const n = size ? parseInt(size) : 0;
  return {
    [`tip${end}Base`]: style === "arrow" ? n : undefined,
    [`tip${end}Height`]: style === "arrow" ? (Math.sqrt(3) / 2) * n : undefined,
    [`tip${end}Radius`]: style === "circle" ? n : undefined,
    [`tip${end}Width`]: style === "square" ? n : undefined,
    [`tip${end}Style`]: style,
  };
};

function TipRow({
  label,
  style,
  onSelect,
}: Readonly<{
  label: string;
  style: TipStyle;
  onSelect: (style: TipStyle) => void;
}>) {
  return (
    <div className="w-full flex justify-between items-center gap-4 col-span-2">
      <div className="text-[12px] text-[#1a1a1a] font-inter font-medium text-nowrap">
        {label}
      </div>
      <div
        className="w-full flex justify-end items-center gap-1"
        role="group"
        aria-label={label}
      >
        {TIP_STYLES.map((tip) => (
          <ToggleIconButton
            key={tip.style}
            kind="switch"
            icon={tip.icon}
            pressed={style === tip.style}
            ariaLabel={tip.label}
            className="min-h-8 min-w-8"
            onClick={() => onSelect(tip.style)}
          />
        ))}
      </div>
    </div>
  );
}

export function ArrowProperties() {
  const instance = useWeave((state) => state.instance);
  const node = useWeave((state) => state.selection.node);
  const actualAction = useWeave((state) => state.actions.actual);

  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
  );

  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );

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

  const tipStartStyle = React.useMemo(() => {
    if (!actualNode) return "none";
    return actualNode.props.tipStartStyle || "none";
  }, [actualNode]);

  const tipEndStyle = React.useMemo(() => {
    if (!actualNode) return "none";
    return actualNode.props.tipEndStyle || "none";
  }, [actualNode]);

  const arrowSizeIndex = React.useMemo(() => {
    if (!actualNode) return -1;
    return ARROW_SIZE_OPTIONS.findIndex(
      (option) => option.value === `${actualNode.props.strokeWidth ?? 1}`,
    );
  }, [actualNode]);

  if (!instance || !actualNode || !nodePropertiesAction) {
    return null;
  }

  if (!actualAction && !actualNode) return null;

  if (!hasTips(actualNode)) {
    return null;
  }

  if (
    actualAction &&
    !["selectionTool", "connectorTool"].includes(actualAction)
  ) {
    return null;
  }

  const sizeIndex = Math.max(arrowSizeIndex, 0);

  const selectTip = (end: TipEnd, style: TipStyle) => {
    const size =
      style === "none"
        ? undefined
        : ARROW_TIP_SIZE_OPTIONS[style][sizeIndex]?.value;
    updateElement({
      ...actualNode,
      props: { ...actualNode.props, ...tipProps(end, style, size) },
    });
  };

  return (
    <>
      <InputColor
        label="Color"
        value={actualNode.props.stroke}
        onChange={(value) =>
          updateElement({
            ...actualNode,
            props: { ...actualNode.props, stroke: value },
          })
        }
      />
      <InputSelect
        hideSearch
        label="Width"
        options={[{ label: "None", value: "0" }, ...ARROW_SIZE_OPTIONS]}
        value={`${actualNode.props.strokeWidth ?? 1}`}
        onChange={(value) => {
          const index = Math.max(
            ARROW_SIZE_OPTIONS.findIndex((option) => option.value === value),
            0,
          );
          const sized = (end: TipEnd, style: TipStyle) =>
            style === "none"
              ? {}
              : tipProps(
                  end,
                  style,
                  ARROW_TIP_SIZE_OPTIONS[style][index]?.value,
                );
          updateElement({
            ...actualNode,
            props: {
              ...actualNode.props,
              strokeWidth: parseInt(value),
              ...sized("Start", tipStartStyle),
              ...sized("End", tipEndStyle),
            },
          });
        }}
      />
      <div className="col-span-1">
        <InputSelect
          hideSearch
          label="Style"
          options={
            ARROW_DASH_OPTIONS[arrowSizeIndex]?.map((opt) => ({
              label: opt.label,
              value: opt.value.map((v) => `${v}`).join(","),
            })) || []
          }
          value={
            actualNode.props.dash && actualNode.props.dash.length > 0
              ? actualNode.props.dash.map((e: number) => `${e}`).join(",")
              : ""
          }
          onChange={(value) =>
            updateElement({
              ...actualNode,
              props: {
                ...actualNode.props,
                dash: value ? value.split(",").map((v) => parseInt(v)) : [],
              },
            })
          }
        />
      </div>
      <TipRow
        label="Start point"
        style={tipStartStyle}
        onSelect={(style) => selectTip("Start", style)}
      />
      <TipRow
        label="End point"
        style={tipEndStyle}
        onSelect={(style) => selectTip("End", style)}
      />
    </>
  );
}
