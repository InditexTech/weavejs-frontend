// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ListTree } from "lucide-react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { Divider } from "../overlay/divider";

export const LeftSidebarToolbar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const showLeftSidebar = useCollaborationRoom(
    (state) => state.showLeftSidebar,
  );
  const setShowLeftSidebar = useCollaborationRoom(
    (state) => state.setShowLeftSidebar,
  );

  if (weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED) {
    return null;
  }

  return (
    <>
      {!showLeftSidebar && (
        <>
          <Divider className="h-[20px]" />
          <ToolbarButton
            icon={<ListTree strokeWidth={1} />}
            onClick={() => {
              setShowLeftSidebar(true);
            }}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Show elements tree</p>
              </div>
            }
            size="small"
            variant="squared"
            tooltipSideOffset={4}
            tooltipSide="top"
            tooltipAlign="start"
          />
        </>
      )}
    </>
  );
};
