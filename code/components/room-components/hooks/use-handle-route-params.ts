// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { useParams, useSearch } from "@tanstack/react-router";
import React from "react";

function useHandleRouteParams() {
  const [loadedParams, setLoadedParams] = React.useState(false);
  const setRoom = useCollaborationRoom((state) => state.setRoom);
  const params = useParams({ from: "/rooms/$roomId" });
  const searchParams = useSearch({ from: "/rooms/$roomId" });

  React.useEffect(() => {
    const roomId = params.roomId;
    if (roomId) {
      setRoom(roomId);
    }
    setLoadedParams(true);
  }, [params.roomId, searchParams, setRoom]);

  // What belongs to a room does not outlive it. Left in the store, the next
  // room that is opened starts with the id and the pages of the last one, loads
  // their data, and never gets round to its own.
  const setPagesActualPage = useCollaborationRoom(
    (state) => state.setPagesActualPage,
  );
  const setPagesActualPageId = useCollaborationRoom(
    (state) => state.setPagesActualPageId,
  );
  const setRoomInfoData = useCollaborationRoom(
    (state) => state.setRoomInfoData,
  );
  const setRoomInfoError = useCollaborationRoom(
    (state) => state.setRoomInfoError,
  );
  const setRoomDataStatus = useCollaborationRoom(
    (state) => state.setRoomDataStatus,
  );
  const setAfterLoadFit = useCollaborationRoom(
    (state) => state.setAfterLoadFit,
  );

  React.useEffect(() => {
    return () => {
      setRoom(undefined);
      setPagesActualPage(0);
      setPagesActualPageId(null);
      setRoomInfoData(undefined);
      setRoomInfoError(undefined);
      setRoomDataStatus("pending");
      setAfterLoadFit(false);
    };
  }, [
    setRoom,
    setPagesActualPage,
    setPagesActualPageId,
    setRoomInfoData,
    setRoomInfoError,
    setRoomDataStatus,
    setAfterLoadFit,
  ]);

  return {
    loadedParams,
  };
}

export default useHandleRouteParams;
