// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";

export const RoomLeftSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const showLeftSidebar = useCollaborationRoom(
    (state) => state.showLeftSidebar,
  );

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
        ["absolute z-1 top-[var(--room-toolbar-h)] left-0 bottom-[var(--room-footer-h)] w-[var(--room-left-w)] pointer-events-auto bg-white border-r-[0.5px] border-r-[#c9c9c9]"]:
          !imageCroppingEnabled && showLeftSidebar && layoutMode === "docked",
        ["absolute z-1 top-[var(--room-float-top)] left-[var(--room-float-left)] bottom-[calc(var(--room-footer-h)+var(--room-float-gap))] w-[var(--room-left-w)] pointer-events-auto bg-white border-[0.5px] border-[#c9c9c9] drop-shadow"]:
          !imageCroppingEnabled && showLeftSidebar && layoutMode === "floating",
        ["hidden pointer-events-none"]:
          imageCroppingEnabled || !showLeftSidebar,
      })}
    >
      {showContent &&
        WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus &&
        !isRoomSwitching && <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />}
    </section>
  );
};
