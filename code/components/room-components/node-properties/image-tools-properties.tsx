// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import Konva from "konva";
import {
  BrushCleaning,
  Crop,
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
} from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_IMAGE_CROP_END_TYPE } from "@inditextech/weave-sdk";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { PanelAction } from "../panel-action";
import { useStateNode } from "../hooks/use-adjust-availability";
import {
  IMAGE_OPERATIONS,
  useImageOperations,
} from "../hooks/use-image-operations";
import { PropertySection } from "./property-section";

const Action = ({ className, ...props }: React.ComponentProps<"button">) => (
  <button
    type="button"
    className={cn(
      "flex h-7 min-w-0 cursor-pointer items-center gap-2 border border-transparent bg-[#f5f5f5] px-2 font-inter text-xs text-[#1a1a1a] outline-none transition-colors hover:border-[#e0e0e0] focus-visible:border-[#0d99ff] active:bg-[#e5e5e5] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[14px] [&_svg]:shrink-0",
      className,
    )}
    {...props}
  />
);

const OPERATION_ICONS: Record<string, React.ReactNode> = {
  "remove-background": <BrushCleaning strokeWidth={1.5} />,
  "flip-horizontal": <FlipHorizontal strokeWidth={1.5} />,
  "flip-vertical": <FlipVertical strokeWidth={1.5} />,
};

/** The one-click operations of an image, shown in its Adjust section. */
export function ImageOperations({ disabled }: Readonly<{ disabled: boolean }>) {
  const cropping = useCollaborationRoom((state) => state.images.cropping);
  const run = useImageOperations();

  return (
    <div className="grid grid-cols-2 gap-1">
      {IMAGE_OPERATIONS.map((operation) => (
        <Action
          key={operation.id}
          className={cn(
            "active:scale-[0.97] transition-[background-color,border-color,transform] motion-reduce:transition-none motion-reduce:active:scale-100",
            "justify-center",
            !operation.short && "col-span-2",
          )}
          title={operation.label}
          aria-label={operation.label}
          disabled={disabled || cropping.enabled}
          onClick={(e) => run(operation, e.altKey)}
        >
          {OPERATION_ICONS[operation.id]}
          <span className="max-w-full truncate">
            {operation.short ?? operation.label}
          </span>
        </Action>
      ))}
    </div>
  );
}

/** The crop section of the selected image. */
export function ImageToolsProperties() {
  const instance = useWeave((state) => state.instance);
  const connection = useWeave((state) => state.connection.status);
  const nodeId = useWeave((state) => state.selection.node?.key);
  const selected = useWeave((state) => state.selection.nodes.length);
  const cropping = useCollaborationRoom((state) => state.images.cropping);
  const node = useStateNode(nodeId);

  if (node?.props.nodeType !== "image" || selected > 1) return null;

  const disabled =
    connection !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
    !!node.props.locked;

  const imageNode = () =>
    instance?.getStage().findOne(`#${nodeId}`) as Konva.Group | undefined;

  const closeCrop = (type: keyof typeof WEAVE_IMAGE_CROP_END_TYPE) =>
    (cropping.node as Konva.Group | undefined)?.closeCrop(
      WEAVE_IMAGE_CROP_END_TYPE[type],
    );

  return (
    <PropertySection title="Crop">
      {cropping.enabled && cropping.node ? (
        <div className="grid grid-cols-2 gap-2">
          <PanelAction onClick={() => closeCrop("CANCEL")}>Cancel</PanelAction>
          <PanelAction primary onClick={() => closeCrop("ACCEPT")}>
            Apply
          </PanelAction>
        </div>
      ) : (
        <>
          {!!node.props.cropInfo && (
            <PanelAction
              className="shrink-0"
              disabled={disabled}
              onClick={() => imageNode()?.resetCrop()}
            >
              <RotateCcw strokeWidth={1.5} />
              Reset crop
            </PanelAction>
          )}
          <Action
            className="justify-center"
            disabled={disabled}
            onClick={() => imageNode()?.triggerCrop()}
          >
            <Crop strokeWidth={1.5} />
            <span className="truncate">Crop image</span>
          </Action>
        </>
      )}
    </PropertySection>
  );
}
