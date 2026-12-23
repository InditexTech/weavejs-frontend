// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { putRoom } from "@/api/rooms/put-room";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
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
      toast.error("Couldn't rename the room. Try again.");
    },
  });

  return (
    <span
      className={
        "text-[15px] " +
        (canEdit
          ? "min-w-0 w-fit max-w-full focus-within:w-full ml-[-2px] px-[6px] h-[28px] flex items-center cursor-pointer [&_*]:cursor-pointer focus-within:cursor-text focus-within:[&_*]:cursor-text transition-colors duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] focus-within:bg-white focus-within:hover:bg-white focus-within:ring-1 focus-within:ring-inset focus-within:ring-[#0d99ff]"
          : "min-w-0 w-full flex-1 ml-[4px] flex items-center cursor-default")
      }
    >
      <InlineName
        name={name}
        ariaLabel="Room name"
        editable={canEdit}
        onRename={(newName) => rename.mutate(newName)}
        className={cn("leading-[22px] h-[22px]", canEdit && "cursor-pointer")}
        inputClassName="mx-0 px-0 h-[28px] bg-transparent ring-0 !cursor-text text-[inherit] font-[inherit] leading-[22px]"
      />
    </span>
  );
};
