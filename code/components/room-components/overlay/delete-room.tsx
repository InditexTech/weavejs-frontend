// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toast } from "sonner";
import React from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCollaborationRoom } from "@/store/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { delRoom } from "@/api/rooms/del-room";
import { useLoadRoomInfo } from "../hooks/use-load-room-info";

export function DeleteRoomDialog() {
  const nameRef = React.useRef<HTMLInputElement>(null);
  const loadingRef = React.useRef<string | number | null>(null);

  const [deleting, setDeleting] = React.useState<boolean>(false);

  const roomId = useCollaborationRoom((state) => state.rooms.roomId);
  const deleteRoomVisible = useCollaborationRoom(
    (state) => state.rooms.delete.visible,
  );
  const setRoomsDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsDeleteVisible,
  );

  React.useEffect(() => {
    if (deleteRoomVisible) {
      setTimeout(() => {
        nameRef.current?.focus();
      }, 0);
    }
  }, [deleteRoomVisible]);

  const { data } = useLoadRoomInfo(roomId);

  const queryClient = useQueryClient();

  const deleteRoomMutation = useMutation({
    mutationFn: async ({ roomId }: { roomId: string }) => {
      setDeleting(true);
      setRoomsDeleteVisible(false);
      loadingRef.current = toast.loading(`Deleting room…`);

      return await delRoom(roomId);
    },
    onSettled: () => {
      if (loadingRef.current) {
        toast.dismiss(loadingRef.current);
      }
      setDeleting(false);
    },
    onSuccess: () => {
      const queryKey = ["getRooms"];
      queryClient.invalidateQueries({ queryKey });

      toast.success(`Room deleted`);
    },
    onError() {
      toast.error(`Couldn't delete the room. Try again.`);
    },
  });

  const handleDeleteRoom = React.useCallback(() => {
    deleteRoomMutation.mutate({
      roomId: data?.room?.roomId ?? "",
    });
  }, [data, deleteRoomMutation]);

  const onKeyDown = React.useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (e: any) => {
      if (!deleteRoomVisible) return;

      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        handleDeleteRoom();
      }
    },
    [deleteRoomVisible, handleDeleteRoom],
  );

  React.useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onKeyDown]);

  return (
    <ConfirmDialog
      open={deleteRoomVisible}
      onOpenChange={(open) => setRoomsDeleteVisible(open)}
      tone="danger"
      icon={Trash2}
      title="Delete room"
      description={
        <>
          You are about to delete the room{" "}
          <span className="text-[#1b1d22]">
            {data?.room?.name ?? "loading"}
          </span>
          ?
        </>
      }
      confirmLabel="DELETE"
      pendingLabel="DELETING"
      pending={deleting}
      onConfirm={handleDeleteRoom}
    />
  );
}
