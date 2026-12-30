// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { leftTabOf } from "@/lib/left-tabs";
import { useWeave } from "@inditextech/weave-react";
import { useTextNodeEditing } from "../room-components/overlay/text-toolbar/use-text-node-editing";
import { PageProperties } from "../room-components/overlay/page-properties";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { RoomAccountBar, RoomViewControls } from "./room.controls";
import { LibraryPanels, PropertiesPanel } from "./room.panels";
import { MinimapSection } from "@/components/room-components/minimap/minimap";

/**
 * The sidebar at the right, over the whole height, with who is in the room, the
 * share, the export, the presentation, the account and the zoom on top, and the
 * properties below: those of the selection, or of the page when there is none.
 * Docked it is beside the canvas; floating, over it, a gap off the edges. A
 * library that a tool asked for takes the place of the properties when floating.
 */
export const RoomRightSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const actualAction = useWeave((state) => state.actions.actual);
  const hasSelection = useWeave((state) => state.selection.nodes.length > 0);

  const { docked, rightOpen, rightWidth } = useSidebarsLayout();
  const minimal = useCollaborationRoom((state) => state.minimalUi) && !docked;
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

  // while disconnected, or while the page changes, it stays as it is, but nothing in it can be used
  const leaving = useCollaborationRoom((state) => state.leavingRoom);
  const disabled =
    WEAVE_STORE_CONNECTION_STATUS.CONNECTED !== weaveConnectionStatus ||
    isRoomSwitching ||
    !showContent ||
    leaving;
  const slow = disabled && !leaving;
  const contentSeen = React.useRef(false);
  if (!disabled) {
    contentSeen.current = true;
  }

  const editingText = useTextNodeEditing();
  const ofShape =
    hasSelection ||
    editingText ||
    (nodePropertiesAction === "create" && actualAction !== "selectionTool");
  const library = !docked && leftTabOf(sidebarActive) !== "room";

  return (
    <aside
      data-room-ui=""
      aria-label="Properties"
      style={{ width: rightWidth }}
      className={cn("absolute z-[2] bg-white flex flex-col", {
        ["top-0 bottom-0 right-0 border-l-[0.5px] border-l-[#c9c9c9]"]: docked,
        ["top-[calc(8px+var(--room-ruler,0px))] right-[8px] border-[0.5px] border-[#c9c9c9] shadow-surface"]:
          !docked,
        ["bottom-[8px]"]: !docked && !minimal,
        ["pointer-events-auto"]: rightOpen && !disabled,
        ["hidden pointer-events-none"]: !rightOpen,
        ["pointer-events-none select-none"]: disabled && rightOpen,
      })}
      aria-disabled={disabled || undefined}
      {...(disabled ? ({ inert: "" } as object) : {})}
    >
      <div
        className={cn(
          "shrink-0 flex flex-col gap-2 px-[12px] py-[8px] transition-opacity duration-200",
          {
            ["border-b border-[#e5e5e5]"]: !minimal,
            ["opacity-50 grayscale"]: slow && rightOpen,
          },
        )}
      >
        <RoomAccountBar />
        {!minimal && <RoomViewControls />}
      </div>
      {!minimal && (!disabled || contentSeen.current) && (
        <div
          className={cn(
            "w-full flex-1 min-h-0 bg-white transition-opacity duration-200",
            { ["opacity-50 grayscale"]: slow && rightOpen },
          )}
        >
          {library && <LibraryPanels />}
          {!library && (ofShape ? <PropertiesPanel /> : <PageProperties />)}
        </div>
      )}
      {!minimal && !library && rightOpen && <MinimapSection />}
    </aside>
  );
};
