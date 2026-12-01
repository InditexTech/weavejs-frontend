// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { ChevronUp, ZoomIn, ZoomOut } from "lucide-react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import {
  DropdownMenuItem,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { Divider } from "../overlay/divider";
import { useIsRoomReady } from "../hooks/use-is-room-ready";

export function ZoomToolbar() {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const zoomValue = useWeave((state) => state.zoom.value);
  const canZoomIn = useWeave((state) => state.zoom.canZoomIn);
  const canZoomOut = useWeave((state) => state.zoom.canZoomOut);

  const handleTriggerActionWithParams = React.useCallback(
    (actionName: string, params: unknown) => {
      if (instance) {
        const triggerSelection = actualAction === "selectionTool";
        instance.triggerAction(actionName, params);
        if (triggerSelection) {
          instance.triggerAction("selectionTool");
        }
      }
    },
    [instance, actualAction],
  );

  const isZoomingAllowed = React.useMemo(() => {
    const allowedZoomActions = ["selectionTool", "moveTool", "eraserTool"];
    if (typeof actualAction === "undefined") {
      return true;
    }
    if (allowedZoomActions.includes(actualAction)) {
      return true;
    }
    return false;
  }, [actualAction]);

  const isRoomReady = useIsRoomReady();

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  const fit = (actionName: string) =>
    handleTriggerActionWithParams(actionName, {
      previousAction: actualAction,
      overrideZoom: false,
    });

  return (
    <>
      <ToolbarButton
        icon={<ZoomOut size={20} strokeWidth={1} />}
        disabled={!canZoomOut || !isZoomingAllowed || isRoomSwitching}
        onClick={() => {
          handleTriggerActionWithParams("zoomOutTool", {
            previousAction: actualAction,
          });
        }}
        label={
          <div className="flex gap-3 justify-start items-center">
            <p>Zoom out</p>
            {formatForDisplay("Shift+ArrowUp")}
          </div>
        }
        size="small"
        variant="squared"
        tooltipSideOffset={14}
        tooltipSide="top"
        tooltipAlign="center"
      />
      <ToolbarMenu
        label="Zoom"
        disabled={!isZoomingAllowed || isRoomSwitching}
        text={
          <span className="flex w-[64px] items-center justify-center gap-1 font-mono text-xs">
            {parseFloat(`${zoomValue * 100}`).toFixed(0)}%
            <ChevronUp aria-hidden="true" size={12} strokeWidth={1} />
          </span>
        }
        side="top"
        align="end"
        contentClassName="min-w-[200px]"
      >
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          onSelect={() => fit("fitToScreenTool")}
        >
          Fit to screen
          <DropdownMenuShortcut>
            {formatForDisplay("Shift+1")}
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          onSelect={() => fit("fitToSelectionTool")}
        >
          Fit to selection
          <DropdownMenuShortcut>
            {formatForDisplay("Shift+2")}
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          onSelect={() => fit("fitToPageTool")}
        >
          Fit to page
          <DropdownMenuShortcut>
            {formatForDisplay("Shift+3")}
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </ToolbarMenu>
      <ToolbarButton
        icon={<ZoomIn size={20} strokeWidth={1} />}
        disabled={!canZoomIn || !isZoomingAllowed || isRoomSwitching}
        onClick={() => {
          handleTriggerActionWithParams("zoomInTool", {
            previousAction: actualAction,
          });
        }}
        label={
          <div className="flex gap-3 justify-start items-center">
            <p>Zoom in</p>
            {formatForDisplay("Shift+ArrowDown")}
          </div>
        }
        size="small"
        variant="squared"
        tooltipSideOffset={14}
        tooltipSide="top"
        tooltipAlign="center"
      />
      <Divider className="h-[20px]" />
    </>
  );
}
