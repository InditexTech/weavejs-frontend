// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PanelLeftOpen, PanelRightOpen } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";

/** What brings a sidebar back once it has been closed, at the corner it was in. */
export const RoomSidebarReveal = () => {
  const connected = useWeave(
    (state) =>
      state.connection.status === WEAVE_STORE_CONNECTION_STATUS.CONNECTED,
  );
  const showLeftSidebar = useCollaborationRoom(
    (state) => state.showLeftSidebar,
  );
  const showRightSidebar = useCollaborationRoom(
    (state) => state.showRightSidebar,
  );
  const setShowLeftSidebar = useCollaborationRoom(
    (state) => state.setShowLeftSidebar,
  );
  const setShowRightSidebar = useCollaborationRoom(
    (state) => state.setShowRightSidebar,
  );

  if (!connected) return null;

  return (
    <>
      {!showLeftSidebar && (
        <div className="absolute top-[8px] left-[8px] z-[3] bg-white border-[0.5px] border-[#c9c9c9] drop-shadow">
          <ToolbarButton
            icon={<PanelLeftOpen strokeWidth={1} />}
            ariaLabel="Show layers"
            onClick={() => setShowLeftSidebar(true)}
            label={<p>Show layers</p>}
            size="small"
            variant="squared"
            tooltipSideOffset={4}
            tooltipSide="right"
            tooltipAlign="center"
          />
        </div>
      )}
      {!showRightSidebar && (
        <div className="absolute top-[8px] right-[8px] z-[3] bg-white border-[0.5px] border-[#c9c9c9] drop-shadow">
          <ToolbarButton
            icon={<PanelRightOpen strokeWidth={1} />}
            ariaLabel="Show properties"
            onClick={() => setShowRightSidebar(true)}
            label={<p>Show properties</p>}
            size="small"
            variant="squared"
            tooltipSideOffset={4}
            tooltipSide="left"
            tooltipAlign="center"
          />
        </div>
      )}
    </>
  );
};
