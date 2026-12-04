// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { PropertySection } from "./property-section";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { InputNumber } from "../inputs/input-number";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Maximize2, MoveVertical, Sparkles, Square } from "lucide-react";
import { KeepRatioToggle } from "./keep-ratio-toggle";
import {
  TEXT_LAYOUT,
  WEAVE_IMAGE_TOOL_ACTION_NAME,
} from "@inditextech/weave-sdk";

const TEXT_LAYOUT_OPTIONS = [
  {
    value: TEXT_LAYOUT.SMART,
    label: "Smart size",
    description: "Grows with the text, then follows the handles you drag",
    icon: Sparkles,
  },
  {
    value: TEXT_LAYOUT.AUTO_ALL,
    label: "Auto size",
    description: "Width and height follow the text",
    icon: Maximize2,
  },
  {
    value: TEXT_LAYOUT.AUTO_HEIGHT,
    label: "Auto height",
    description: "Fixed width, the height follows the text",
    icon: MoveVertical,
  },
  {
    value: TEXT_LAYOUT.FIXED,
    label: "Fixed size",
    description: "You set both, and the text wraps inside",
    icon: Square,
  },
];

export function SizeProperties() {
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

  const [maintainAspectRatio, setMaintainAspectRatio] = React.useState(true);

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

  const resizeStroke = React.useCallback(
    (node: WeaveStateElement, newWidth: number, newHeight: number) => {
      if (!instance) return;
      const width = node.props.width || 1;
      const height = node.props.height || 1;
      const konvaNode = instance
        .getStage()
        .findOne(`#${node.props.id ?? node.key}`);
      const handler = instance.getNodeHandler<{
        scaleReset: (node: Konva.Node) => void;
        serialize: (node: Konva.Node) => WeaveStateElement;
      }>("stroke");
      if (!konvaNode || !handler) return;
      konvaNode.scale({
        x: Math.max(newWidth, 1) / width,
        y: Math.max(newHeight, 1) / height,
      });
      handler.scaleReset(konvaNode);
      instance.updateNode(handler.serialize(konvaNode));
    },
    [instance],
  );

  React.useEffect(() => {
    if (actualNode && ["image", "image-with-title"].includes(actualNode.type)) {
      setMaintainAspectRatio(true);
    }
    if (actualNode && typeof actualNode.props.keepAspectRatio !== "undefined") {
      setMaintainAspectRatio(actualNode.props.keepAspectRatio);
    }
  }, [actualNode]);

  if (nodes && nodes.length > 1) return null;

  if (!instance || !actualNode || !nodePropertiesAction) {
    return null;
  }

  if (!actualAction && !actualNode) return null;

  if (["stroke-single", "arrow"].includes(actualNode.type)) {
    return null;
  }

  if (
    actualAction &&
    ["selectionTool"].includes(actualAction) &&
    ["mask", "fuzzy-mask", "ellipse", "regular-polygon", "star"].includes(
      actualNode.type,
    )
  ) {
    return null;
  }

  if (
    actualAction &&
    !["selectionTool", "rectangleTool", WEAVE_IMAGE_TOOL_ACTION_NAME].includes(
      actualAction,
    )
  ) {
    return null;
  }

  return (
    <PropertySection title="Layout">
      {/* <div className="w-full flex justify-between items-center gap-3">
        <div className="cursor-pointer hover:no-underline items-center py-0">
          <span className="text-[13px] font-inter font-light">
            Size
          </span>
        </div>
      </div> */}
      <div className="grid grid-cols-1 gap-2 w-full">
        {actualNode.type === "text" && (
          <Select
            value={actualNode.props.layout ?? TEXT_LAYOUT.SMART}
            onValueChange={(value) => {
              updateElement({
                ...actualNode,
                props: {
                  ...actualNode.props,
                  layout: value,
                  smartFixedWidth: false,
                  smartFixedHeight: false,
                },
              });
            }}
          >
            <div
              className="w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white"
              title="Text layout"
            >
              <span className="pl-2 shrink-0 text-[11px] leading-none font-inter text-[#8c8c8c] select-none">
                Text layout
              </span>
              <SelectTrigger
                aria-label="Text layout"
                className="h-full flex-1 min-w-0 px-2 py-0 rounded-none !h-full !border-0 !ring-0 !shadow-none bg-transparent font-inter !text-[12px] font-normal text-[#1a1a1a] gap-2 cursor-pointer justify-end text-right"
              >
                <SelectValue>
                  {(() => {
                    const current =
                      TEXT_LAYOUT_OPTIONS.find(
                        (option) =>
                          option.value ===
                          (actualNode.props.layout ?? TEXT_LAYOUT.SMART),
                      ) ?? TEXT_LAYOUT_OPTIONS[0];
                    const Icon = current.icon;
                    return (
                      <span className="flex min-w-0 flex-1 items-center justify-end gap-2">
                        <Icon
                          size={14}
                          strokeWidth={1.5}
                          className="shrink-0 text-[#1a1a1a]"
                        />
                        <span className="truncate font-medium">
                          {current.label}
                        </span>
                      </span>
                    );
                  })()}
                </SelectValue>
              </SelectTrigger>
            </div>
            <SelectContent className="rounded-none min-w-[260px]">
              <SelectGroup>
                {TEXT_LAYOUT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="group items-start py-1.5 rounded-none"
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="mt-px flex size-6 shrink-0 items-center justify-center bg-white/10 group-data-[highlighted]:bg-white/20">
                          <Icon size={14} strokeWidth={1.5} />
                        </span>
                        <span className="flex flex-col">
                          <span className="font-inter text-[12px] font-medium leading-4">
                            {option.label}
                          </span>
                          <span className="font-inter text-[10px] font-normal leading-[14px] text-white/50 group-data-[highlighted]:text-white/80">
                            {option.description}
                          </span>
                        </span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
        <div className="grid grid-cols-2 gap-2 w-full">
          <InputNumber
            label="W"
            value={actualNode.props.width ?? 0.0}
            disabled={actualNode.type === "frame"}
            onChange={(value) => {
              const isImage = ["image", "image-with-title"].includes(
                actualNode.type,
              );
              const isText = actualNode.type === "text";

              let newWidth = value;
              let newHeight = actualNode.props.height;
              if (
                isImage &&
                maintainAspectRatio &&
                actualNode.props.imageInfo
              ) {
                const ratio =
                  actualNode.props.imageInfo.width /
                  actualNode.props.imageInfo.height;

                newWidth = value;
                newHeight = value / ratio;
              }
              if (!isImage && maintainAspectRatio) {
                const ratio = actualNode.props.width / actualNode.props.height;

                newWidth = value;
                newHeight = value / ratio;
              }

              if (actualNode.type === "stroke") {
                resizeStroke(actualNode, newWidth, newHeight);
                return;
              }

              const updatedNode: WeaveStateElement = {
                ...actualNode,
                props: {
                  ...actualNode.props,
                  ...(isImage && {
                    uncroppedImage: {
                      width: newWidth,
                      height: newHeight,
                    },
                  }),
                  ...(isText && { layout: "fixed" }),
                  width: newWidth,
                  height: newHeight,
                },
              };
              updateElement(updatedNode);
            }}
          />
          <InputNumber
            label="H"
            value={actualNode.props.height ?? 0.0}
            disabled={actualNode.type === "frame"}
            onChange={(value) => {
              const isImage = ["image", "image-with-title"].includes(
                actualNode.type,
              );
              const isText = actualNode.type === "text";

              let newWidth = actualNode.props.width;
              let newHeight = value;
              if (
                isImage &&
                actualNode.props.imageInfo &&
                maintainAspectRatio
              ) {
                const ratio =
                  actualNode.props.imageInfo.height /
                  actualNode.props.imageInfo.width;

                newWidth = value / ratio;
                newHeight = value;
              }
              if (!isImage && maintainAspectRatio) {
                const ratio = actualNode.props.width / actualNode.props.height;

                newWidth = value * ratio;
                newHeight = value;
              }

              if (actualNode.type === "stroke") {
                resizeStroke(actualNode, newWidth, newHeight);
                return;
              }

              const updatedNode: WeaveStateElement = {
                ...actualNode,
                props: {
                  ...actualNode.props,
                  ...(isImage && {
                    uncroppedImage: {
                      width: newWidth,
                      height: newHeight,
                    },
                  }),
                  ...(isText && { layout: "fixed" }),
                  width: newWidth,
                  height: newHeight,
                },
              };
              updateElement(updatedNode);
            }}
          />
          <KeepRatioToggle
            disabled={["image", "image-with-title", "frame"].includes(
              actualNode.type,
            )}
            pressed={maintainAspectRatio}
            onClick={() => {
              setMaintainAspectRatio((prev) => !prev);
            }}
          />
        </div>
      </div>
    </PropertySection>
  );
}
