// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey } from "@/components/ui/hotkey";
import React from "react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { Check, ChevronDown } from "lucide-react";
import type { WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { InputNumber } from "../inputs/input-number";
import { useIsRoomReady } from "../hooks/use-is-room-ready";

const ITEM = MENU_ITEM;
const SURFACE = MENU_SURFACE;

const MIN_ZOOM_PERCENT = 1;
const MAX_ZOOM_PERCENT = 5000;
const PRESET_ZOOM_PERCENTS = [50, 100, 200];

export function ZoomToolbar({
  alwaysVisible = false,
  disabled = false,
  fitImageId,
}: Readonly<{
  alwaysVisible?: boolean;
  disabled?: boolean;
  /** The image that is open, in a standalone room: "fit" is then to it, and not to the stage. */
  fitImageId?: string | null;
}>) {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const hasSelection = useWeave((state) => state.selection.nodes.length > 0);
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

  const handleSetZoom = React.useCallback(
    (percent: number) => {
      const clamped = Math.min(
        MAX_ZOOM_PERCENT,
        Math.max(MIN_ZOOM_PERCENT, percent),
      );
      instance
        ?.getPlugin<WeaveStageZoomPlugin>("stageZoom")
        ?.setZoom(clamped / 100);
    },
    [instance],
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

  const fitToImage = React.useCallback(() => {
    if (!fitImageId) {
      return;
    }
    instance
      ?.getPlugin<WeaveStageZoomPlugin>("stageZoom")
      ?.fitToNodes([fitImageId]);
  }, [instance, fitImageId]);

  // The room has the same key for "fit to page": only one of the two is on, since this one needs an image to fit.
  useHotkey({ key: "3", mod: false, shift: true }, fitToImage, {
    enabled: !!fitImageId && isRoomReady && isZoomingAllowed && !disabled,
    conflictBehavior: "allow",
  });

  // while switching pages it stays in place, disabled, so the bar does not shift
  if (!alwaysVisible && !isRoomReady && !isRoomSwitching) {
    return null;
  }

  const fit = (actionName: string) =>
    handleTriggerActionWithParams(actionName, {
      previousAction: actualAction,
      overrideZoom: false,
    });

  return (
    <ToolbarMenu
      label="Zoom"
      disabled={
        !isZoomingAllowed ||
        isRoomSwitching ||
        disabled ||
        (alwaysVisible && !isRoomReady)
      }
      text={
        <span className="flex min-w-[56px] items-center justify-end gap-1 pl-2 pr-1 font-mono text-xs tabular-nums">
          {parseFloat(`${zoomValue * 100}`).toFixed(0)}%
          <ChevronDown aria-hidden="true" size={12} strokeWidth={1} />
        </span>
      }
      side="bottom"
      align="end"
      contentClassName={`${SURFACE} min-w-[220px]`}
    >
      <div onKeyDown={(event) => event.stopPropagation()}>
        <InputNumber
          tone="dark"
          label="Zoom"
          suffix="%"
          min={MIN_ZOOM_PERCENT}
          max={MAX_ZOOM_PERCENT}
          value={Math.round(zoomValue * 100)}
          onChange={handleSetZoom}
        />
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={ITEM}
        disabled={!canZoomIn}
        onSelect={() =>
          handleTriggerActionWithParams("zoomInTool", {
            previousAction: actualAction,
          })
        }
      >
        Zoom in
        <DropdownMenuShortcut>
          <Hotkey keys={"Shift+ArrowDown"} />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem
        className={ITEM}
        disabled={!canZoomOut}
        onSelect={() =>
          handleTriggerActionWithParams("zoomOutTool", {
            previousAction: actualAction,
          })
        }
      >
        Zoom out
        <DropdownMenuShortcut>
          <Hotkey keys={"Shift+ArrowUp"} />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      {PRESET_ZOOM_PERCENTS.map((percent) => {
        const isCurrent = Math.round(zoomValue * 100) === percent;
        return (
          <DropdownMenuItem
            key={percent}
            className={`${ITEM} justify-between`}
            data-current={isCurrent ? "true" : undefined}
            aria-current={isCurrent ? "true" : undefined}
            onSelect={() => handleSetZoom(percent)}
          >
            Zoom to {percent}%
            {isCurrent && (
              <Check aria-hidden="true" size={14} strokeWidth={1.5} />
            )}
          </DropdownMenuItem>
        );
      })}
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={ITEM}
        onSelect={() => fit("fitToScreenTool")}
      >
        Fit to screen
        <DropdownMenuShortcut>
          <Hotkey keys={"Shift+1"} />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem
        className={ITEM}
        disabled={!hasSelection}
        onSelect={() => fit("fitToSelectionTool")}
      >
        Fit to selection
        <DropdownMenuShortcut>
          <Hotkey keys={"Shift+2"} />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      {!fitImageId && (
        <DropdownMenuItem
          className={ITEM}
          onSelect={() => fit("fitToPageTool")}
        >
          Fit to page
          <DropdownMenuShortcut>
            <Hotkey keys={"Shift+3"} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
      {fitImageId && (
        <DropdownMenuItem
          className={ITEM}
          disabled={!isRoomReady}
          onSelect={fitToImage}
        >
          Fit to image
          <DropdownMenuShortcut>
            <Hotkey keys={"Shift+3"} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      )}
    </ToolbarMenu>
  );
}
