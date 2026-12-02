// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { RoomHeader } from "./room.header";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { PagesToolbar } from "../room-components/toolbars/pages.toolbar";
import { MemoryToolbar } from "../room-components/toolbars/memory.toolbar";
import { AsyncAssetsToolbar } from "../room-components/toolbars/async-assets.toolbar";
import { PresentationBuildStatus } from "../room-components/toolbars/presentation.toolbar";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { SidebarResizeHandle } from "./room.sidebar-resize-handle";

/**
 * The sidebar at the left, over the whole height of the room: the room and its
 * pages at the top, the layers of the page below, and what is going on in the
 * room at the bottom.
 */
export const RoomLeftSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const { docked, leftOpen, leftWidth } = useSidebarsLayout();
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
  const hidden = !leftOpen;

  return (
    <aside
      aria-label="Layers"
      style={{ width: leftWidth }}
      className={cn(
        "absolute z-[2] bg-white flex flex-col pointer-events-auto",
        {
          ["top-0 bottom-0 left-0 border-r-[0.5px] border-r-[#c9c9c9]"]: docked,
          ["top-[8px] bottom-[8px] left-[8px] border-[0.5px] border-[#c9c9c9] rounded-[8px] drop-shadow"]:
            !docked,
          ["hidden pointer-events-none"]: hidden,
        },
      )}
    >
      {/* the header loads the settings of the user, so it is always here */}
      <RoomHeader />
      {connected && !isRoomSwitching && (
        <div className="shrink-0 flex items-center gap-1 px-[12px] py-[4px] border-b-[0.5px] border-[#c9c9c9] [&>div:first-child:empty]:hidden">
          <PagesToolbar />
        </div>
      )}
      <div className="flex-1 min-h-0">
        {showContent && connected && !isRoomSwitching && (
          <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />
        )}
      </div>
      <div className="shrink-0 flex items-center gap-3 px-[12px] border-t-[0.5px] border-[#c9c9c9] empty:hidden [&>div:first-child:empty]:hidden">
        <MemoryToolbar />
        <AsyncAssetsToolbar />
        <PresentationBuildStatus />
      </div>
      <SidebarResizeHandle side="left" />
    </aside>
  );
};
