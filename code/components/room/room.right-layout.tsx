// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { ROOM_FLOAT_BOTTOM, ROOM_FLOAT_TOP } from "@/lib/room-layout";
import { leftTabOf } from "@/lib/left-tabs";
import { useWeave } from "@inditextech/weave-react";
import { PageProperties } from "../room-components/overlay/page-properties";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { RoomAccountBar, RoomViewControls } from "./room.controls";
import { LibraryPanels, PropertiesPanel } from "./room.panels";
import { SidebarResizeHandle } from "./room.sidebar-resize-handle";

/**
 * The sidebar at the right. Docked, it is over the whole height with the
 * account and the zoom on top and the properties below: those of the selection,
 * or of the page when there is none. Floating, it is a panel that is there
 * while there is something to show, over the canvas: the properties, or the
 * library that a tool asked for.
 */
export const RoomRightSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const actualAction = useWeave((state) => state.actions.actual);
  const hasSelection = useWeave((state) => state.selection.nodes.length > 0);

  const { docked, rightOpen, rightWidth } = useSidebarsLayout();
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
  );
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

  if (WEAVE_STORE_CONNECTION_STATUS.CONNECTED !== weaveConnectionStatus) {
    return null;
  }

  const ofShape =
    hasSelection ||
    (nodePropertiesAction === "create" && actualAction !== "selectionTool");
  const library = !docked && leftTabOf(sidebarActive) !== "file";

  return (
    <aside
      data-room-ui=""
      aria-label="Properties"
      style={
        docked
          ? { width: rightWidth }
          : {
              width: rightWidth,
              top: ROOM_FLOAT_TOP,
              bottom: ROOM_FLOAT_BOTTOM,
            }
      }
      className={cn("absolute z-[2] bg-white flex flex-col", {
        ["top-0 bottom-0 right-0 border-l-[0.5px] border-l-[#c9c9c9]"]: docked,
        ["right-[8px] border-[0.5px] border-[#c9c9c9] rounded-[8px] drop-shadow"]:
          !docked,
        ["pointer-events-auto"]: rightOpen,
        ["hidden pointer-events-none"]: !rightOpen,
      })}
    >
      {docked && (
        <div className="shrink-0 flex flex-col gap-2 px-[12px] py-[8px] border-b-[0.5px] border-[#c9c9c9]">
          <RoomAccountBar withExport={false} />
          <RoomViewControls withExport />
        </div>
      )}
      {showContent && !isRoomSwitching && (
        <div className="w-full flex-1 min-h-0 bg-white">
          {library && <LibraryPanels />}
          {!library && (ofShape ? <PropertiesPanel /> : <PageProperties />)}
        </div>
      )}
      {docked && <SidebarResizeHandle side="right" />}
    </aside>
  );
};
