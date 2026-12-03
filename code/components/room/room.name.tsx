// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { putRoom } from "@/api/rooms/put-room";
import { useCollaborationRoom } from "@/store/store";
import { InlineName } from "@/components/ui/inline-name";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

/** The name of the room, the title of the panel: double-click it to rename it, as a layer is. */
export const RoomName = () => {
  const queryClient = useQueryClient();
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const isRoomReady = useIsRoomReady();

  const name = roomInfo?.room?.name || room || "";
  const canEdit =
    roomInfo?.roomUser?.role === "owner" && isRoomReady && !isRoomSwitching;

  const rename = useMutation({
    mutationFn: async (newName: string) =>
      await putRoom(roomInfo?.room?.roomId ?? room ?? "", { name: newName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getRooms"] });
      queryClient.invalidateQueries({ queryKey: ["getRoomInfo", room ?? ""] });
    },
    onError: () => {
      toast.error("Failed to rename the room. Please check and try again");
    },
  });

  return (
    <span
      className={
        canEdit
          ? "min-w-0 w-fit max-w-full focus-within:w-full -ml-[6px] px-[6px] h-[24px] flex items-center cursor-text transition-colors duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] focus-within:bg-white focus-within:hover:bg-white focus-within:ring-1 focus-within:ring-inset focus-within:ring-[#0d99ff]"
          : "min-w-0 w-full flex-1 flex items-center cursor-default"
      }
    >
      <InlineName
        name={name}
        ariaLabel="Room name"
        editable={canEdit}
        onRename={(newName) => rename.mutate(newName)}
        inputClassName="px-0 h-[24px] bg-transparent ring-0 text-[inherit] font-[inherit]"
      />
    </span>
  );
};
