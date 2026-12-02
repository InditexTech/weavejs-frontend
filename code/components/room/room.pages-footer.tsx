// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { LayoutGrid, List } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

/**
 * At the foot of the pages: the one that is open, and how they are shown, as a
 * list beside the canvas or as a grid over it.
 */
export const RoomPagesFooter = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const actualPages = useCollaborationRoom((state) => state.pages.actualPages);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const actualPage = useCollaborationRoom((state) => state.pages.actualPage);
  const pagesAmount = useCollaborationRoom((state) => state.pages.amount);
  const gridVisible = useCollaborationRoom((state) => state.pages.gridVisible);
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );
  const isRoomReady = useIsRoomReady();

  const disabled = !isRoomReady || isRoomSwitching;

  // the page that was chosen, even before the room says it has it
  const current = actualPages.find((page) => page.pageId === actualPageId);
  const index = current
    ? actualPage || current.index
    : actualPageElement?.index;
  const name = current?.name ?? actualPageElement?.name;

  return (
    <div className="shrink-0 flex items-center justify-between gap-2 px-[12px] py-[4px] border-t-[0.5px] border-[#c9c9c9]">
      <div className="min-w-0 flex items-center gap-2 font-inter text-xs">
        <span className="font-mono text-[11px] text-zinc-500 whitespace-nowrap">
          {index ?? "-"} / {pagesAmount || "-"}
        </span>
        <span className="truncate font-light">{name ?? ""}</span>
      </div>
      <div
        role="group"
        aria-label="Pages view"
        className="flex items-center border-[0.5px] border-[#c9c9c9]"
      >
        <ToolbarButton
          icon={<List strokeWidth={1} />}
          ariaLabel="Pages list"
          active={!gridVisible}
          pressed={!gridVisible}
          disabled={disabled}
          onClick={() => setPagesGridVisible(false)}
          label={<p>List</p>}
          size="small"
          variant="squared"
          tooltipSideOffset={8}
          tooltipSide="top"
          tooltipAlign="center"
        />
        <ToolbarButton
          icon={<LayoutGrid strokeWidth={1} />}
          ariaLabel="Pages grid"
          active={gridVisible}
          pressed={gridVisible}
          disabled={disabled}
          onClick={() => setPagesGridVisible(true)}
          label={<p>Grid</p>}
          size="small"
          variant="squared"
          tooltipSideOffset={8}
          tooltipSide="top"
          tooltipAlign="center"
        />
      </div>
    </div>
  );
};
