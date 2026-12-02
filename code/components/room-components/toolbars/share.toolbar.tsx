// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import { Button } from "@/components/ui/button";
import { useCollaborationRoom } from "@/store/store";
import { useIsRoomReady } from "../hooks/use-is-room-ready";

/** Opens the link that gives access to the room, to share it. */
export const ShareToolbar = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const room = useCollaborationRoom((state) => state.room);
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsAccessVisible = useCollaborationRoom(
    (state) => state.setRoomsAccessVisible,
  );
  const isRoomReady = useIsRoomReady();

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  return (
    <Button
      type="button"
      size="sm"
      className="h-[28px] rounded-none px-3 font-inter text-xs cursor-pointer"
      onClick={() => {
        setRoomsRoomId(room ?? "");
        setRoomsAccessVisible(true);
      }}
    >
      Share
    </Button>
  );
};
