// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";
import { useWeave } from "@inditextech/weave-react";
import { Badge } from "@/components/ui/badge";
import { useCollaborationRoom } from "@/store/store";
import { SquarePen } from "lucide-react";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

/** The name of the room and of the page that is open, with what edits them. */
export function RoomTitle({
  withPage = true,
}: Readonly<{ withPage?: boolean }>) {
  const selectionActive = useWeave((state) => state.selection.active);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const pagesListVisible = useCollaborationRoom(
    (state) => state.pages.listVisible,
  );
  const setPagesListVisible = useCollaborationRoom(
    (state) => state.setPagesListVisible,
  );
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsPageId = useCollaborationRoom((state) => state.setRoomsPageId);
  const setRoomsPageEditVisible = useCollaborationRoom(
    (state) => state.setRoomsPageEditVisible,
  );
  const setRoomsEditVisible = useCollaborationRoom(
    (state) => state.setRoomsEditVisible,
  );

  const isRoomReady = useIsRoomReady();

  const togglePagesList = () => {
    setPagesGridVisible(false);
    setPagesListVisible(!pagesListVisible);
  };

  return (
    <div
      className={cn(
        "w-full min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1",
        {
          ["pointer-events-none"]: selectionActive,
          ["pointer-events-auto"]: !selectionActive,
        },
      )}
    >
      <>
        <div className="flex flex-1 min-w-0 justify-start items-center gap-2 whitespace-nowrap font-inter text-sm overflow-hidden">
          <Badge variant="secondary" className="text-sm font-mono">
            Room
          </Badge>
          <div className="font-light min-w-0 truncate">
            {roomInfo?.room?.name || room}
          </div>
        </div>
        <ToolbarButton
          icon={<SquarePen strokeWidth={1} />}
          onClick={() => {
            setRoomsRoomId(actualPageElement.roomId ?? "");
            setRoomsPageId(actualPageElement.pageId ?? "");
            setRoomsEditVisible(true);
          }}
          disabled={isRoomSwitching || !isRoomReady}
          label={
            <div className="flex gap-3 justify-start items-center">
              <p>Edit room</p>
            </div>
          }
          size="small"
          variant="squared"
          tooltipSideOffset={14}
          tooltipSide="top"
          tooltipAlign="center"
        />
        {withPage && actualPageElement && (
          <>
            <div className="basis-full h-0" />
            <div
              role="button"
              className={cn(
                "cursor-pointer min-w-0 max-w-[calc(100%-40px)] flex justify-start whitespace-nowrap items-center gap-2 text-sm focus:outline-none",
                {
                  ["hover:text-muted-foreground"]: !(
                    isRoomSwitching || !isRoomReady
                  ),
                  ["pointer-events-none cursor-default text-black opacity-50"]:
                    isRoomSwitching || !isRoomReady,
                },
              )}
              tabIndex={0}
              onClick={togglePagesList}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  togglePagesList();
                }
              }}
            >
              <Badge variant="secondary" className="text-sm font-mono">
                Page
              </Badge>
              <div className="font-light min-w-0 truncate">
                {actualPageElement.name}
              </div>
            </div>
            <ToolbarButton
              icon={<SquarePen strokeWidth={1} />}
              onClick={(e) => {
                e.stopPropagation();
                setRoomsRoomId(actualPageElement.roomId ?? "");
                setRoomsPageId(actualPageElement.pageId ?? "");
                setRoomsPageEditVisible(true);
              }}
              disabled={isRoomSwitching || !isRoomReady}
              label={
                <div className="flex gap-3 justify-start items-center">
                  <p>Edit page</p>
                </div>
              }
              size="small"
              variant="squared"
              tooltipSideOffset={14}
              tooltipSide="top"
              tooltipAlign="center"
            />
          </>
        )}
      </>
    </div>
  );
}
