// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { ChevronDown } from "lucide-react";
import {
  WEAVE_GRID_DOT_TYPES,
  WEAVE_GRID_TYPES,
  type WeaveStageGridDotType,
  type WeaveStageGridType,
} from "@inditextech/weave-sdk";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuPortal,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { useIsRoomReady } from "../hooks/use-is-room-ready";
import { useRoomView } from "../hooks/use-room-view";

const ITEM = MENU_ITEM;
const SURFACE = MENU_SURFACE;
const SUB = `${ITEM} data-[state=open]:bg-accent`;
const CHECK_ITEM = `${ITEM} pl-8`;
const LABEL = "px-[10px] py-1 text-[11px] font-normal text-[#757575]";

// A choice does not close the menu, so that several can be made.
const keepOpen = (event: Event) => event.preventDefault();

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
  const view = useRoomView();

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  const fit = (actionName: string) =>
    handleTriggerActionWithParams(actionName, {
      previousAction: actualAction,
      overrideZoom: false,
    });

  const dotsDisabled =
    !view.gridEnabled || view.gridType === WEAVE_GRID_TYPES.LINES;

  return (
    <ToolbarMenu
      label="Zoom"
      disabled={!isZoomingAllowed || isRoomSwitching}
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
          {formatForDisplay("Shift+ArrowDown")}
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
          {formatForDisplay("Shift+ArrowUp")}
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuSeparator className="my-0 bg-[#e5e5e5]" />
      <DropdownMenuItem
        className={ITEM}
        onSelect={() => fit("fitToScreenTool")}
      >
        Fit to screen
        <DropdownMenuShortcut>
          {formatForDisplay("Shift+1")}
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem
        className={ITEM}
        onSelect={() => fit("fitToSelectionTool")}
      >
        Fit to selection
        <DropdownMenuShortcut>
          {formatForDisplay("Shift+2")}
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem className={ITEM} onSelect={() => fit("fitToPageTool")}>
        Fit to page
        <DropdownMenuShortcut>
          {formatForDisplay("Shift+3")}
        </DropdownMenuShortcut>
      </DropdownMenuItem>

      <DropdownMenuSeparator className="my-0 bg-[#e5e5e5]" />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className={SUB}>Show</DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className={SURFACE}>
            <DropdownMenuCheckboxItem
              className={CHECK_ITEM}
              checked={view.usersPointersVisible}
              onCheckedChange={view.toggleUsersPointers}
              onSelect={keepOpen}
            >
              Users pointers
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              className={CHECK_ITEM}
              checked={view.commentsVisible}
              onCheckedChange={view.toggleComments}
              onSelect={keepOpen}
            >
              Comments
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              className={CHECK_ITEM}
              checked={view.referenceAreaVisible}
              onCheckedChange={view.toggleReferenceArea}
              onSelect={keepOpen}
            >
              Page area reference
            </DropdownMenuCheckboxItem>
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className={SUB}>
          Reference grid
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className={SURFACE}>
            <DropdownMenuCheckboxItem
              className={CHECK_ITEM}
              checked={view.gridEnabled}
              onCheckedChange={view.toggleGrid}
              onSelect={keepOpen}
            >
              Show grid
            </DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup
              value={view.gridType}
              onValueChange={(type) =>
                view.changeGridType(type as WeaveStageGridType)
              }
            >
              <DropdownMenuRadioItem
                className={CHECK_ITEM}
                value={WEAVE_GRID_TYPES.LINES}
                disabled={!view.gridEnabled}
                onSelect={keepOpen}
              >
                Lines
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                className={CHECK_ITEM}
                value={WEAVE_GRID_TYPES.DOTS}
                disabled={!view.gridEnabled}
                onSelect={keepOpen}
              >
                Dots
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuLabel className={LABEL}>Dots</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={view.gridDotsKind}
              onValueChange={(kind) =>
                view.changeGridDotsKind(kind as WeaveStageGridDotType)
              }
            >
              <DropdownMenuRadioItem
                className={CHECK_ITEM}
                value={WEAVE_GRID_DOT_TYPES.CIRCLE}
                disabled={dotsDisabled}
                onSelect={keepOpen}
              >
                Circle
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                className={CHECK_ITEM}
                value={WEAVE_GRID_DOT_TYPES.SQUARE}
                disabled={dotsDisabled}
                onSelect={keepOpen}
              >
                Square
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>
    </ToolbarMenu>
  );
}
