// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { RoomHeaderShadowDom } from "../room-components/overlay/room-header-shadow-dom";
import { RoomHeader } from "./room.header";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { RoomPageSelector } from "./room.page-selector";

type RoomLeftSidebarProps = {
  inShadowDom: boolean;
};

export const RoomLeftSidebar = ({
  inShadowDom,
}: Readonly<RoomLeftSidebarProps>) => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const showLeftSidebarFloating = useCollaborationRoom(
    (state) => state.showLeftSidebarFloating,
  );

  const viewType = useCollaborationRoom((state) => state.viewType);
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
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

  // if (
  //   WEAVE_STORE_CONNECTION_STATUS.CONNECTED !== weaveConnectionStatus &&
  //   !roomSwitching
  // ) {
  //   return null;
  // }

  return (
    <section
      className={cn("", {
        ["top-0 left-0 bottom-[var(--room-footer-h)] w-[var(--room-left-w)]"]:
          viewType === "fixed",
        ["top-[var(--room-float-top)] left-[var(--room-float-left)] bottom-[calc(var(--room-footer-h)+var(--room-float-gap))] w-[var(--room-left-w)] drop-shadow"]:
          viewType === "floating" && showLeftSidebarFloating,
        ["fixed pointer-events-auto bg-white border-r-[0.5px] border-r-[#c9c9c9]"]:
          !imageCroppingEnabled &&
          ((viewType === "floating" && showLeftSidebarFloating) ||
            viewType === "fixed"),
        ["hidden pointer-events-none"]:
          imageCroppingEnabled ||
          (viewType === "floating" && !showLeftSidebarFloating),
      })}
    >
      {inShadowDom && viewType === "fixed" && <RoomHeaderShadowDom />}
      {!inShadowDom && viewType === "fixed" && <RoomHeader />}
      {viewType === "fixed" && <RoomPageSelector />}
      {showContent &&
        WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus &&
        !isRoomSwitching && <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />}
    </section>
  );
};
