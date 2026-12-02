// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SquarePen } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { HeaderAction } from "../room-components/header-action";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

const useRoomName = () => {
  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  return roomInfo?.room?.name || room || "";
};

/** Edits the room: the name of it is in the tooltip. */
export const RoomEditAction = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const room = useCollaborationRoom((state) => state.room);
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsEditVisible = useCollaborationRoom(
    (state) => state.setRoomsEditVisible,
  );
  const isRoomReady = useIsRoomReady();
  const name = useRoomName();

  return (
    <HeaderAction
      icon={<SquarePen />}
      ariaLabel="Edit room"
      label={
        <div className="flex flex-col gap-1">
          <p>Edit room</p>
          {name && <p className="max-w-[240px] truncate opacity-70">{name}</p>}
        </div>
      }
      disabled={isRoomSwitching || !isRoomReady}
      onClick={() => {
        setRoomsRoomId(room ?? "");
        setRoomsEditVisible(true);
      }}
    />
  );
};

/** The name of the room, small, at the top of what the panel lists. */
export const RoomName = () => {
  const name = useRoomName();

  return (
    <div
      title={name}
      className="shrink-0 h-[28px] px-[12px] flex items-center font-inter text-[11px] text-[#757575] border-b-[0.5px] border-[#e5e5e5]"
    >
      <span className="truncate">{name}</span>
    </div>
  );
};
