// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { ROOM_RAIL_WIDTH } from "@/lib/room-layout";
import { LEFT_TAB_LABELS, leftTabOf } from "@/lib/left-tabs";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { RoomName } from "./room.name";
import { RoomConnectionNotice } from "./room.connection-notice";
import { RoomLayersPages } from "./room.layers-pages";
import { SidebarHeader } from "../room-components/sidebar-header";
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

  const leaving = useCollaborationRoom((state) => state.leavingRoom);
  // while it is left on purpose the room still looks as it did
  const connected =
    WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus ||
    leaving;
  // while the page changes the rail and the panel stay as they are, but nothing in them can be used
  const busy = isRoomSwitching || !showContent || leaving;
  const contentSeen = React.useRef(false);
  if (connected && !busy) {
    contentSeen.current = true;
  }
  const showPanel = connected && (!busy || contentSeen.current);
  const panelProps = busy ? ({ inert: "" } as object) : {};
  // the sidebar keeps its white background and only what is in it greys out, so
  // the canvas never shows through while the page changes
  const busyClass = busy
    ? leaving
      ? "pointer-events-none select-none"
      : "pointer-events-none select-none *:opacity-50 *:grayscale"
    : "";
  const tab = leftTabOf(sidebarActive);
  const hidden = !leftOpen;

  return (
    <>
      <aside
        data-room-ui=""
        style={{ width: ROOM_RAIL_WIDTH }}
        className={cn(
          "absolute z-[2] top-0 bottom-0 left-0 bg-white border-r-[0.5px] border-r-[#c9c9c9] pointer-events-auto *:transition-opacity *:duration-200",
          { ["hidden pointer-events-none"]: hidden },
          busyClass,
        )}
        aria-disabled={busy || undefined}
        {...panelProps}
      >
        <RoomRail />
      </aside>
      <aside
        data-room-ui=""
        aria-label={tab === "room" ? "Layers" : "Library"}
        style={{ width: leftWidth, left: ROOM_RAIL_WIDTH }}
        className={cn(
          "absolute z-[2] top-0 bottom-0 bg-white border-r-[0.5px] border-r-[#c9c9c9] flex flex-col pointer-events-auto *:transition-opacity *:duration-200",
          { ["hidden pointer-events-none"]: hidden },
          busyClass,
        )}
        aria-disabled={busy || undefined}
        {...panelProps}
      >
        {tab === "room" && (
          <>
            <SidebarHeader actions={<RoomLayoutButton />}>
              <RoomName />
            </SidebarHeader>
            <div className="flex-1 min-h-0 bg-white">
              {showPanel && <RoomLayersPages showLayers />}
              {!connected && <RoomConnectionNotice />}
            </div>
          </>
        )}
        {tab !== "room" && (
          <>
            {!connected && (
              <SidebarHeader>
                <span className="ml-[4px] text-[15px] leading-[22px]">
                  {LEFT_TAB_LABELS[tab]}
                </span>
              </SidebarHeader>
            )}
            <div className="flex-1 min-h-0 bg-white">
              {showPanel && <LibraryPanels />}
              {!connected && <RoomConnectionNotice />}
            </div>
          </>
        )}
        <SidebarResizeHandle side="left" />
      </aside>
    </>
  );
};
