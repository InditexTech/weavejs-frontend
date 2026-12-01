// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PanelLeft, PictureInPicture2 } from "lucide-react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { useCollaborationRoom } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { useWeave } from "@inditextech/weave-react";

export const LayoutToolbar = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const setLayoutMode = useCollaborationRoom((state) => state.setLayoutMode);

  const docked = layoutMode === "docked";

  return (
    <ToolbarButton
      icon={
        docked ? (
          <PictureInPicture2 size={20} strokeWidth={1} />
        ) : (
          <PanelLeft size={20} strokeWidth={1} />
        )
      }
      ariaLabel={docked ? "Float the sidebars" : "Dock the sidebars"}
      disabled={isRoomSwitching}
      onClick={() => {
        if (!roomInfo) return;

        const room = roomInfo.room.roomId;
        const next = docked ? "floating" : "docked";

        const sessionConfig = getSessionConfig(room);
        sessionConfig.layoutMode = next;
        setSessionConfig(room, sessionConfig);

        setLayoutMode(next);
      }}
      label={
        <div className="flex gap-3 justify-start items-center">
          <p>{docked ? "Float the sidebars" : "Dock the sidebars"}</p>
        </div>
      }
      size="small"
      variant="squared"
      tooltipSideOffset={14}
      tooltipSide="top"
      tooltipAlign="end"
    />
  );
};
