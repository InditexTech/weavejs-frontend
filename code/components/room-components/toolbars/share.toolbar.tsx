// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { Button } from "@/components/ui/button";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";

/** Opens the link that gives access to the room, to share it. */
export const ShareToolbar = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const room = useCollaborationRoom((state) => state.room);
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsAccessVisible = useCollaborationRoom(
    (state) => state.setRoomsAccessVisible,
  );
  // it is there once the room has run, also while the page changes or the connection is down: then it is greyed out
  const running =
    useWeave((state) => state.status) === WEAVE_INSTANCE_STATUS.RUNNING;
  const hasRun = React.useRef(false);
  if (running) {
    hasRun.current = true;
  }
  const isRoomReady = hasRun.current;

  if (!isRoomReady) {
    return null;
  }

  return (
    <Button
      type="button"
      size="sm"
      disabled={isRoomSwitching || !running}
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
