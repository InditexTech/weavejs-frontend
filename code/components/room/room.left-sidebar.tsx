// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { ROOM_RAIL_WIDTH } from "@/lib/room-layout";
import { leftTabOf } from "@/lib/left-tabs";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { PagesToolbar } from "../room-components/toolbars/pages.toolbar";
import { RoomPagesPanel } from "./room.pages-panel";
import { MemoryToolbar } from "../room-components/toolbars/memory.toolbar";
import { AsyncAssetsToolbar } from "../room-components/toolbars/async-assets.toolbar";
import { PresentationBuildStatus } from "../room-components/toolbars/presentation.toolbar";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { RoomTitle } from "./room.title";
import { RoomRail } from "./room.rail";
import { RoomLayoutButton } from "./room.layout-button";
import { LibraryPanels } from "./room.panels";
import { SidebarResizeHandle } from "./room.sidebar-resize-handle";

/**
 * What is at the left when docked, over the whole height of the room: the strip
 * of tabs and, next to it, the panel of the tab that is open. The file has the
 * room, its pages and its layers; the others have the libraries, the comments
 * or the chat. What is going on in the room is at the bottom.
 */
export const RoomLeftSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const { leftOpen, leftWidth } = useSidebarsLayout();
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const afterLoadFit = useCollaborationRoom((state) => state.afterLoadFit);
  const roomPageFetching = useCollaborationRoom(
    (state) => state.pages.fetching,
  );
  const roomPageAdding = useCollaborationRoom((state) => state.pages.adding);
  const roomPageRemoving = useCollaborationRoom(
    (state) => state.pages.removing,
  );

  const showContent = React.useMemo(() => {
    return (
      afterLoadFit && !roomPageFetching && !roomPageAdding && !roomPageRemoving
    );
  }, [afterLoadFit, roomPageFetching, roomPageAdding, roomPageRemoving]);

  const connected =
    WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus;
  const tab = leftTabOf(sidebarActive);
  const [fileView, setFileView] = React.useState<"pages" | "layers">("layers");
  const hidden = !leftOpen;

  return (
    <>
      <aside
        data-room-ui=""
        style={{ width: ROOM_RAIL_WIDTH }}
        className={cn(
          "absolute z-[2] top-0 bottom-0 left-0 bg-white border-r-[0.5px] border-r-[#c9c9c9] pointer-events-auto",
          { ["hidden pointer-events-none"]: hidden },
        )}
      >
        <RoomRail />
      </aside>
      <aside
        data-room-ui=""
        aria-label={tab === "file" ? "Layers" : "Library"}
        style={{ width: leftWidth, left: ROOM_RAIL_WIDTH }}
        className={cn(
          "absolute z-[2] top-0 bottom-0 bg-white border-r-[0.5px] border-r-[#c9c9c9] flex flex-col pointer-events-auto",
          { ["hidden pointer-events-none"]: hidden },
        )}
      >
        {tab === "file" && (
          <>
            <div className="shrink-0 border-b-[0.5px] border-[#c9c9c9] px-[12px] py-[8px] flex items-start gap-2">
              <RoomTitle withPage={false} />
              <RoomLayoutButton />
            </div>
            <div className="shrink-0 flex items-stretch border-b-[0.5px] border-[#c9c9c9]">
              <div
                role="tablist"
                aria-label="File"
                className="flex-1 grid grid-cols-2"
              >
                {(["pages", "layers"] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={fileView === name}
                    onClick={() => setFileView(name)}
                    className={cn(
                      "h-[32px] font-inter text-xs capitalize cursor-pointer border-b-2 focus-visible:outline-none focus-visible:bg-[#f4f4f4]",
                      {
                        ["border-black font-normal"]: fileView === name,
                        ["border-transparent font-light text-zinc-500 hover:text-black"]:
                          fileView !== name,
                      },
                    )}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {connected && !isRoomSwitching && (
                <div className="flex items-center gap-1 px-[8px] border-l-[0.5px] border-[#c9c9c9] [&>div:first-child:empty]:hidden">
                  <PagesToolbar />
                </div>
              )}
            </div>
            <div role="tabpanel" className="flex-1 min-h-0">
              {fileView === "pages" && connected && !isRoomSwitching && (
                <RoomPagesPanel />
              )}
              {fileView === "layers" &&
                showContent &&
                connected &&
                !isRoomSwitching && (
                  <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />
                )}
            </div>
          </>
        )}
        {tab !== "file" && (
          <div className="flex-1 min-h-0">
            {showContent && connected && !isRoomSwitching && <LibraryPanels />}
          </div>
        )}
        <div className="shrink-0 flex items-center gap-3 px-[12px] border-t-[0.5px] border-[#c9c9c9] empty:hidden [&>div:first-child:empty]:hidden">
          <MemoryToolbar />
          <AsyncAssetsToolbar />
          <PresentationBuildStatus />
        </div>
        <SidebarResizeHandle side="left" />
      </aside>
    </>
  );
};
