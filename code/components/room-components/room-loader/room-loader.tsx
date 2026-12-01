// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import React from "react";
import { useGetSession } from "../hooks/use-get-session";
import { RoomLoadingScreen } from "./room-loading-screen";
import { RoomUnavailable, reasonOf } from "./room-unavailable";
import { useWeave } from "@inditextech/weave-react";

const STATES_MAP = {
  STARTING: "starting",
  LOADING_ROOM_INFORMATION: "loading room definition",
  LOADING_ROOM_DATA: "loading room data",
  LOADING_ROOM_METADATA: "loading room metadata",
  CONNECTING_TO_ROOM: "connecting to room",
  LOADING_ROOM: "loading room",
  ROOM_LOADED: "room loaded",
};

export function RoomLoader({
  leaving = false,
}: Readonly<{ leaving?: boolean }>) {
  const status = useWeave((state) => state.status);

  const room = useCollaborationRoom((state) => state.room);
  const roomDataStatus = useCollaborationRoom((state) => state.dataStatus);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const roomInfoLoading = useCollaborationRoom(
    (state) => state.roomInfo.loading,
  );
  const roomInfoError = useCollaborationRoom((state) => state.roomInfo.error);
  const roomImageFallbackLoading = useCollaborationRoom(
    (state) => state.roomImageFallbackLoading,
  );

  const { session, isPending } = useGetSession();

  const loadingDescription = React.useMemo(() => {
    if (roomInfoLoading) {
      return STATES_MAP.LOADING_ROOM_INFORMATION;
    }
    if (roomDataStatus === "pending") {
      return STATES_MAP.LOADING_ROOM_DATA;
    }
    if (roomImageFallbackLoading) {
      return STATES_MAP.LOADING_ROOM_METADATA;
    }
    if (["idle", "starting"].includes(status)) {
      return STATES_MAP.STARTING;
    }
    if (status === "connectingToRoom") {
      return STATES_MAP.CONNECTING_TO_ROOM;
    }
    if (status === "loadingRoom") {
      return STATES_MAP.LOADING_ROOM;
    }
    return STATES_MAP.ROOM_LOADED;
  }, [status, roomImageFallbackLoading, roomDataStatus, roomInfoLoading]);

  // Someone signed in, or who may be, goes into the loader from the first moment, and only a
  // room that cannot be entered leaves it: no frame of anything else before.
  const failed = !!roomInfoError && !roomInfo;
  if (isPending || (session && !failed)) {
    return (
      <div className="h-full w-full overflow-hidden z-[101]">
        <RoomLoadingScreen
          name={roomInfo?.room?.name}
          step={loadingDescription}
          leaving={leaving}
        />
      </div>
    );
  }

  // Without a session the route has already sent the visitor to sign in.
  if (!session) return null;

  return (
    <RoomUnavailable reason={reasonOf(roomInfoError?.cause)} roomId={room} />
  );
}
