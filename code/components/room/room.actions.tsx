// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { Badge } from "../ui/badge";
import { Divider } from "../room-components/overlay/divider";
import { ConnectedUsers } from "../room-components/connected-users";
import { ConnectionStatus } from "../room-components/connection-status";
import { ShareToolbar } from "../room-components/toolbars/share.toolbar";
import { ExportToolbar } from "../room-components/toolbars/export.toolbar";
import { PresentationToolbar } from "../room-components/toolbars/presentation.toolbar";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

/**
 * What belongs to the room as a whole, for the top bar: the state of the
 * connection, who else is in the room, and what is made of it. Its dividers
 * are for the bar to hide when nothing comes before them.
 */
export function RoomActions({
  withExport = true,
}: Readonly<{ withExport?: boolean }>) {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const archived = useCollaborationRoom(
    (state) => state.roomInfo.data?.room?.status === "archived",
  );
  const isRoomReady = useIsRoomReady();

  return (
    <>
      <ConnectionStatus />
      {archived && <Badge variant="destructive">archived</Badge>}
      <ConnectedUsers />
      {isRoomReady && !isRoomSwitching && <Divider className="h-[20px]" />}
      {/* the presentation keeps what it built, so it is always here */}
      <ShareToolbar />
      {withExport && <ExportToolbar side="bottom" />}
      <PresentationToolbar side="bottom" />
    </>
  );
}
