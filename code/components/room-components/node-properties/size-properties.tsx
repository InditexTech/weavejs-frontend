// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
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
import { KeepRatioToggle } from "./keep-ratio-toggle";
import {
  TEXT_LAYOUT,
  WEAVE_IMAGE_TOOL_ACTION_NAME,
} from "@inditextech/weave-sdk";

const TEXT_LAYOUT_OPTIONS = [
  { value: TEXT_LAYOUT.SMART, label: "Smart size" },
  { value: TEXT_LAYOUT.AUTO_ALL, label: "Auto size" },
  { value: TEXT_LAYOUT.AUTO_HEIGHT, label: "Auto height" },
  { value: TEXT_LAYOUT.FIXED, label: "Fixed size" },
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
          <div className="w-full flex flex-col gap-1">
            <span className="font-inter text-[11px] text-[#757575]">
              Text sizing
            </span>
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
              <SelectTrigger
                aria-label="Text sizing"
                className="w-full font-inter text-xs rounded-none !h-[28px] gap-2 px-2 !border-[0.5px] !border-[#c9c9c9] !shadow-none cursor-pointer"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectGroup>
                  {TEXT_LAYOUT_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="font-inter text-xs rounded-none"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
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

                newWidth = value;
                newHeight = value / ratio;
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
          {["update"].includes(nodePropertiesAction) && (
            <InputNumber
              label="Scale %"
              value={(actualNode.props.scaleX ?? 1) * 100}
              disabled={actualNode.type === "frame"}
              onChange={(value) => {
                const updatedNode: WeaveStateElement = {
                  ...actualNode,
                  props: {
                    ...actualNode.props,
                    scaleX: value / 100,
                    scaleY: value / 100,
                  },
                };
                updateElement(updatedNode);
              }}
            />
          )}

          <KeepRatioToggle
            disabled={["image", "image-with-title"].includes(actualNode.type)}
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
