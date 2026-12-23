// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";

/**
 * What belongs to a room does not outlive it. Left in the store, the next room
 * that is opened starts with the id and the pages of the last one, loads their
 * data, and never gets round to its own.
 *
 * Use it once, in the component that is the room page: the loader and other
 * parts of the room come and go while the room is open.
 */
export function useResetRoomOnLeave() {
  const setRoom = useCollaborationRoom((state) => state.setRoom);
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
  const setLeavingRoom = useCollaborationRoom((state) => state.setLeavingRoom);

  React.useEffect(() => {
    return () => {
      setRoom(undefined);
      setPagesActualPage(0);
      setPagesActualPageId(null);
      setRoomInfoData(undefined);
      setRoomInfoError(undefined);
      setRoomDataStatus("pending");
      setAfterLoadFit(false);
      setLeavingRoom(false);
    };
  }, [
    setRoom,
    setPagesActualPage,
    setPagesActualPageId,
    setRoomInfoData,
    setRoomInfoError,
    setRoomDataStatus,
    setAfterLoadFit,
    setLeavingRoom,
  ]);
}
