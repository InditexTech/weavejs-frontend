// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { PropertySection } from "./property-section";
import { WeaveStateElement } from "@inditextech/weave-types";
import { Hexagon, Slash, Spline, Tally1, Tally2, Tally3 } from "lucide-react";
import { InputColor } from "../inputs/input-color";
import { ToggleIconButton } from "../toggle-icon-button";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { InputNumber } from "../inputs/input-number";
import InputSelect from "../inputs/input-select";
import { PenSection } from "./pen-section";
import { PENS_AND_ERASER_AVAILABLE } from "@/lib/pens-eraser/availability";

export function StrokeProperties() {
  const instance = useWeave((state) => state.instance);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);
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

  if (nodes && nodes.length > 1) return null;

  if (!instance || !actualAction || !actualNode) {
    return null;
  }

  if (!actualAction && !actualNode) return null;

  // A line or an arrow, while drawn, has the fields it has once created:
  // they are in the appearance section.
  if (
    [
      "colorTokenTool",
      "frameTool",
      "textTool",
      "richTextTool",
      "strokeTool",
      "arrowTool",
    ].includes(actualAction)
  )
    return null;

  if (
    [
      "arrow",
      "image",
      "image-with-title",
      "image-template",
      "group",
      "mask",
      "stroke-single",
      "fuzzy-mask",
      "text",
      "color-token",
      "frame",
      "sticky-note",
    ].includes(actualNode.type)
  ) {
    return null;
  }

  // The pen section carries the size, colour and opacity of the brush.
  const penSection = PENS_AND_ERASER_AVAILABLE && actualAction === "brushTool";

  const lineStyling =
    ["stroke-single", "connector"].includes(actualNode.type) ||
    ["strokeTool", "arrowTool"].includes(actualAction);

  return (
    <PropertySection title="Stroke">
      {/* <div className="w-full flex justify-between items-center gap-3">
        <div className="cursor-pointer hover:no-underline items-center py-0">
          <span className="text-[13px] font-inter font-light">
            Stroke
          </span>
        </div>
        <ToggleIconButton
          kind="toggle"
          icon={<Eye size={20} strokeWidth={1} />}
          pressedIcon={<EyeOff size={20} strokeWidth={1} />}
          pressed={actualNode.props.strokeEnabled ?? true}
          onClick={(e) => {
            e.stopPropagation();
            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                strokeEnabled: !(actualNode.props.strokeEnabled ?? true),
              },
            };
            updateElement(updatedNode);
          }}
        />
      </div> */}
      <div className="grid grid-cols-2 gap-2 w-full">
        {!penSection && (
          <div className={lineStyling ? "col-span-2" : "col-span-1"}>
            <InputColor
              label="Color"
              value={actualNode.props.stroke}
              onChange={(value) => {
                const updatedNode: WeaveStateElement = {
                  ...actualNode,
                  props: {
                    ...actualNode.props,
                    stroke: value,
                  },
                };
                updateElement(updatedNode);
              }}
            />
          </div>
        )}
        {lineStyling && (
          <>
            <InputNumber
              label="Width"
              value={actualNode.props.strokeWidth ?? 1}
              onChange={(value) => {
                const updatedNode: WeaveStateElement = {
                  ...actualNode,
                  props: {
                    ...actualNode.props,
                    strokeWidth: value,
                  },
                };
                updateElement(updatedNode);
              }}
            />
            <div className="col-span-1">
              <InputSelect
                hideSearch
                label="Style"
                options={[
                  { label: "Normal", value: "" },
                  { label: "Short dashed", value: "5,5" },
                  { label: "Long dashed", value: "10,10" },
                ]}
                value={
                  actualNode.props.dash && actualNode.props.dash.length > 0
                    ? actualNode.props.dash.map((e: number) => `${e}`).join(",")
                    : ""
                }
                onChange={(value) => {
                  const dashArray: number[] = [];
                  const tokens = value.split(",");
                  for (const token of tokens) {
                    dashArray.push(parseInt(token));
                  }

                  const updatedNode: WeaveStateElement = {
                    ...actualNode,
                    props: {
                      ...actualNode.props,
                      dash: value ? dashArray : [],
                    },
                  };
                  updateElement(updatedNode);
                }}
              />
            </div>
          </>
        )}
        {([
          "rectangle",
          "ellipse",
          "regular-polygon",
          "polygon",
          "star",
        ].includes(actualNode.type) ||
          [
            "rectangleTool",
            "ellipseTool",
            "regularPolygonTool",
            "polygonTool",
            "starTool",
          ].includes(actualAction)) && (
          <InputNumber
            label="Width"
            value={actualNode.props.strokeWidth ?? 1}
            min={0}
            onChange={(value) => {
              const updatedNode: WeaveStateElement = {
                ...actualNode,
                props: {
                  ...actualNode.props,
                  strokeWidth: value,
                },
              };
              updateElement(updatedNode);
            }}
          />
        )}
        {actualAction === "brushTool" && <PenSection />}
        {(actualNode.type === "stroke" || actualAction === "brushTool") &&
          !penSection && (
            <InputNumber
              label="Brush size"
              value={actualNode.props.strokeWidth ?? 1}
              min={1}
              max={50}
              onChange={(value) => {
                const updatedNode: WeaveStateElement = {
                  ...actualNode,
                  props: {
                    ...actualNode.props,
                    strokeWidth: value,
                  },
                };
                updateElement(updatedNode);
              }}
            />
          )}
        {(["stroke-single"].includes(actualNode.type) ||
          ["strokeTool", "arrowTool"].includes(actualAction)) && (
          <>
            <div className="col-span-2">
              <InputNumber
                label="Tension"
                value={actualNode.props.tension ?? 0}
                onChange={(value) => {
                  const updatedNode: WeaveStateElement = {
                    ...actualNode,
                    props: {
                      ...actualNode.props,
                      tension: value,
                    },
                  };
                  updateElement(updatedNode);
                }}
              />
            </div>
            <div className="w-full flex justify-between items-center gap-4 col-span-2">
              <div className="text-xs text-[#757575] font-inter font-light text-nowrap">
                Line join
              </div>
              <div className="w-full flex justify-end items-center gap-1">
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally1 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineJoin ?? "miter") === "miter"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineJoin: "miter",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally2 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineJoin ?? "miter") === "round"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineJoin: "round",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally3 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineJoin ?? "miter") === "bevel"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineJoin: "bevel",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
              </div>
            </div>
            <div className="w-full flex justify-between items-center gap-4 col-span-2">
              <div className="text-xs text-[#757575] font-inter font-light text-nowrap">
                Line cap
              </div>
              <div className="w-full flex justify-end items-center gap-1">
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally1 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineCap ?? "butt") === "butt"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineCap: "butt",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally2 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineCap ?? "butt") === "round"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineCap: "round",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
                <ToggleIconButton
                  kind="switch"
                  icon={<Tally3 size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.lineCap ?? "butt") === "square"}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        lineCap: "square",
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
              </div>
            </div>
            <div className="w-full flex justify-between items-center gap-4 col-span-2">
              <div className="text-xs text-[#757575] font-inter font-light text-nowrap">
                Open / Closed
              </div>
              <div className="w-full flex justify-end items-center gap-1">
                <ToggleIconButton
                  kind="switch"
                  icon={<Slash size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.closed ?? false) === false}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        closed: false,
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
                <ToggleIconButton
                  kind="switch"
                  icon={<Hexagon size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.closed ?? false) === true}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        closed: true,
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
              </div>
            </div>
            <div className="w-full flex justify-between items-center gap-4 col-span-2">
              <div className="text-xs text-[#757575] font-inter font-light text-nowrap">
                Bezier
              </div>
              <div className="w-full flex justify-end items-center gap-1">
                <ToggleIconButton
                  kind="switch"
                  icon={<Spline size={20} strokeWidth={1} />}
                  pressed={(actualNode.props.bezier ?? false) === true}
                  onClick={() => {
                    const updatedNode: WeaveStateElement = {
                      ...actualNode,
                      props: {
                        ...actualNode.props,
                        bezier: !(actualNode.props.bezier ?? false),
                      },
                    };
                    updateElement(updatedNode);
                  }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </PropertySection>
  );
}
