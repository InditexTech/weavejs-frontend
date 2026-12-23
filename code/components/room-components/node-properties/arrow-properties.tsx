// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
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

const previewWidth = (width: number) => Math.min(Math.max(width, 1), 5);

const WidthPreview = ({ width }: { width: number }) => (
  <svg
    width="32"
    height="21"
    viewBox="0 0 32 16"
    fill="none"
    stroke="currentColor"
    className="shrink-0"
    aria-hidden="true"
  >
    {width > 0 ? (
      <line x1="1" y1="8" x2="31" y2="8" strokeWidth={width} />
    ) : (
      <line
        x1="1"
        y1="8"
        x2="31"
        y2="8"
        strokeWidth="1"
        strokeDasharray="1 3"
        opacity="0.5"
      />
    )}
  </svg>
);

const TipPreview = ({
  style,
  end,
  width,
}: {
  style: TipStyle;
  end: TipEnd;
  width: number;
}) => {
  const w = previewWidth(width);
  const scale = 1 + (w - 1) * 0.25;
  const x1 = end === "Start" ? 14 : 2;
  const x2 = end === "Start" ? 2 : 14;
  const dir = end === "Start" ? -1 : 1;
  const h = 3 * scale;
  return (
    <svg
      width="32"
      height="21"
      viewBox="0 0 24 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={w}
      className="shrink-0"
      aria-hidden="true"
    >
      <g transform={end === "Start" ? "translate(8 0)" : undefined}>
        <line x1={x1} y1="8" x2={x2} y2="8" />
        {style === "arrow" && (
          <path
            d={`M${x2 - dir * 4 * scale} ${8 - h} L${x2} 8 L${x2 - dir * 4 * scale} ${8 + h} Z`}
            fill="currentColor"
          />
        )}
        {style === "circle" && (
          <circle cx={x2} cy="8" r={h} fill="currentColor" stroke="none" />
        )}
        {style === "square" && (
          <rect
            x={x2 - h}
            y={8 - h}
            width={h * 2}
            height={h * 2}
            fill="currentColor"
            stroke="none"
          />
        )}
      </g>
    </svg>
  );
};

const DashPreview = ({ dash, width }: { dash: number[]; width: number }) => (
  <svg
    width="32"
    height="21"
    viewBox="0 0 32 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={previewWidth(width)}
    className="shrink-0"
    aria-hidden="true"
  >
    <line
      x1="1"
      y1="8"
      x2="31"
      y2="8"
      strokeDasharray={
        dash.length ? dash.map((d) => d / 2).join(" ") : undefined
      }
    />
  </svg>
);

const tipOptions = (end: TipEnd, width: number) =>
  [
    { value: "none", label: "None" },
    { value: "arrow", label: "Arrow" },
    { value: "circle", label: "Circle" },
    { value: "square", label: "Square" },
  ].map((o) => ({
    ...o,
    icon: <TipPreview style={o.value as TipStyle} end={end} width={width} />,
  }));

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
    !["selectionTool", "connectorTool", "strokeTool", "arrowTool"].includes(
      actualAction,
    )
  ) {
    return null;
  }

  const sizeIndex = Math.max(arrowSizeIndex, 0);
  const strokeWidth = actualNode.props.strokeWidth ?? 1;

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
      <div className="col-span-2 grid grid-cols-1 gap-2">
        <InputSelect
          hideSearch
          label="Width"
          options={[{ label: "None", value: "0" }, ...ARROW_SIZE_OPTIONS].map(
            (option) => ({
              ...option,
              icon: <WidthPreview width={parseInt(option.value)} />,
            }),
          )}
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
        <InputSelect
          hideSearch
          label="Style"
          options={
            ARROW_DASH_OPTIONS[Math.max(arrowSizeIndex, 0)]?.map((opt) => ({
              label: opt.label,
              value: opt.value.map((v) => `${v}`).join(","),
              icon: <DashPreview dash={opt.value} width={strokeWidth} />,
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
      <InputSelect
        hideSearch
        label="Start"
        options={tipOptions("Start", strokeWidth)}
        value={tipStartStyle}
        onChange={(value) => selectTip("Start", value as TipStyle)}
      />
      <InputSelect
        hideSearch
        label="End"
        options={tipOptions("End", strokeWidth)}
        value={tipEndStyle}
        onChange={(value) => selectTip("End", value as TipStyle)}
      />
    </>
  );
}
