// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Eye } from "lucide-react";
import {
  WEAVE_GRID_DOT_TYPES,
  WEAVE_GRID_TYPES,
  WeaveStageGridDotType,
  WeaveStageGridType,
} from "@inditextech/weave-sdk";
import { useWeave } from "@inditextech/weave-react";
import { BACKGROUND_COLOR, BackgroundColor } from "@/store/store";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Divider } from "../overlay/divider";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import { useIsRoomReady } from "../hooks/use-is-room-ready";
import { useRoomView } from "../hooks/use-room-view";

const ITEM = "text-xs cursor-pointer rounded-none";
const LABEL = "px-2 py-1 pt-2 text-zinc-600 font-light text-xs";

// A choice does not close the menu, so that several can be made.
const keepOpen = (event: Event) => event.preventDefault();

const BACKGROUNDS: { color: BackgroundColor; name: string }[] = [
  { color: BACKGROUND_COLOR.WHITE, name: "White" },
  { color: BACKGROUND_COLOR.GRAY, name: "Gray" },
];

/** What of the canvas is shown, in one menu: the toggles of the view, the grid and the background. */
export const ViewToolbar = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const isRoomReady = useIsRoomReady();
  const view = useRoomView();

  if (isRoomSwitching || !isRoomReady) {
    return null;
  }

  const dotsDisabled =
    !view.gridEnabled || view.gridType === WEAVE_GRID_TYPES.LINES;

  return (
    <>
      <Divider className="h-[20px]" />
      <ToolbarMenu
        icon={<Eye />}
        label="View"
        side="top"
        align="start"
        contentClassName="min-w-[220px]"
      >
        <DropdownMenuCheckboxItem
          className={ITEM}
          checked={view.usersPointersVisible}
          onCheckedChange={view.toggleUsersPointers}
          onSelect={keepOpen}
        >
          Users pointers
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          className={ITEM}
          checked={view.commentsVisible}
          onCheckedChange={view.toggleComments}
          onSelect={keepOpen}
        >
          Comments
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          className={ITEM}
          checked={view.referenceAreaVisible}
          onCheckedChange={view.toggleReferenceArea}
          onSelect={keepOpen}
        >
          Page area reference
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className={LABEL}>Reference grid</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          className={ITEM}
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
            className={ITEM}
            value={WEAVE_GRID_TYPES.LINES}
            disabled={!view.gridEnabled}
            onSelect={keepOpen}
          >
            Lines
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            className={ITEM}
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
            className={ITEM}
            value={WEAVE_GRID_DOT_TYPES.CIRCLE}
            disabled={dotsDisabled}
            onSelect={keepOpen}
          >
            Circle
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            className={ITEM}
            value={WEAVE_GRID_DOT_TYPES.SQUARE}
            disabled={dotsDisabled}
            onSelect={keepOpen}
          >
            Square
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className={LABEL}>Background</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={view.backgroundColor}
          onValueChange={(color) =>
            view.changeBackgroundColor(color as BackgroundColor)
          }
        >
          {BACKGROUNDS.map(({ color, name }) => (
            <DropdownMenuRadioItem
              key={color}
              className={ITEM}
              value={color}
              onSelect={keepOpen}
            >
              <span className="flex w-full items-center justify-between gap-2">
                {name}
                <span
                  aria-hidden="true"
                  className="size-4 border border-[#c9c9c9]"
                  style={{ background: color }}
                />
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </ToolbarMenu>
    </>
  );
};
