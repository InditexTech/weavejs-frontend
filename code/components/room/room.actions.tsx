// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { Badge } from "../ui/badge";
import { ConnectedUsers } from "../room-components/connected-users";
import { ConnectionStatus } from "../room-components/connection-status";
import { ShareToolbar } from "../room-components/toolbars/share.toolbar";
import { ZoomToolbar } from "../room-components/toolbars/zoom.toolbar";
import { PresentationToolbar } from "../room-components/toolbars/presentation.toolbar";

/**
 * What belongs to the room as a whole, for the top bar: the state of the
 * connection, who else is in the room, and what is made of it. Its dividers
 * are for the bar to hide when nothing comes before them.
 */
export function RoomActions() {
  const archived = useCollaborationRoom(
    (state) => state.roomInfo.data?.room?.status === "archived",
  );

  const floating =
    useCollaborationRoom((state) => state.layoutMode) === "floating";

  return (
    <>
      <div className="min-w-0 flex items-center gap-2">
        <ConnectionStatus />
        {archived && <Badge variant="destructive">archived</Badge>}
        <ConnectedUsers />
      </div>
      <div className="flex items-center gap-2">
        {floating && <ZoomToolbar />}
        {/* the presentation keeps what it built, so it is always here */}
        <PresentationToolbar side="bottom" />
        <ShareToolbar />
      </div>
    </>
  );
}
