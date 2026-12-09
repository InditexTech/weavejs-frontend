// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toast } from "sonner";
import React from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCollaborationRoom } from "@/store/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadPageInfo } from "../hooks/use-load-page-info";
import { delPage } from "@/api/pages/del-page";

export function DeleteRoomPageDialog() {
  const nameRef = React.useRef<HTMLInputElement>(null);
  const loadingRef = React.useRef<string | number | null>(null);

  const [deleting, setDeleting] = React.useState<boolean>(false);

  const roomId = useCollaborationRoom((state) => state.rooms.roomId);
  const pageId = useCollaborationRoom((state) => state.rooms.pageId);
  const deleteRoomPageVisible = useCollaborationRoom(
    (state) => state.rooms.deletePage.visible,
  );
  const setRoomsPageDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsPageDeleteVisible,
  );
  const setRoomPageRemoving = useCollaborationRoom(
    (state) => state.setRoomPageRemoving,
  );

  React.useEffect(() => {
    if (deleteRoomPageVisible) {
      setTimeout(() => {
        nameRef.current?.focus();
      }, 0);
    }
  }, [deleteRoomPageVisible]);

  const { data: pageInfo } = useLoadPageInfo(roomId ?? "", pageId ?? "");

  const queryClient = useQueryClient();

  const deletePageMutation = useMutation({
    mutationFn: async ({
      roomId,
      pageId,
    }: {
      roomId: string;
      pageId: string;
    }) => {
      setRoomPageRemoving(true);
      setDeleting(true);
      setRoomsPageDeleteVisible(false);
      loadingRef.current = toast.loading(`Deleting page…`);

      return await delPage(roomId, pageId);
    },
    onSettled: () => {
      setDeleting(false);
      if (loadingRef.current) {
        toast.dismiss(loadingRef.current);
      }
    },
    onSuccess: (_, { roomId: rid }) => {
      toast.success(`Page deleted`);
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteGrid", rid],
      });
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteList", rid],
      });
      queryClient.invalidateQueries({ queryKey: ["getAllPages", rid] });
    },
    onError() {
      toast.error(`Couldn't delete the page. Try again.`);
    },
  });

  const handleDeletePage = React.useCallback(() => {
    deletePageMutation.mutate({
      roomId: roomId ?? "",
      pageId: pageId ?? "",
    });
  }, [roomId, pageId, deletePageMutation]);

  const onKeyDown = React.useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (e: any) => {
      if (!deleteRoomPageVisible) return;

      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        handleDeletePage();
      }
    },
    [deleteRoomPageVisible, handleDeletePage],
  );

  React.useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onKeyDown]);

  return (
    <ConfirmDialog
      open={deleteRoomPageVisible}
      onOpenChange={(open) => setRoomsPageDeleteVisible(open)}
      tone="danger"
      icon={Trash2}
      title="Delete page"
      description={
        <>
          You are about to delete the page{" "}
          <span className="text-[#1b1d22]">{pageInfo?.name ?? "loading"}</span>?
        </>
      }
      confirmLabel="DELETE"
      pendingLabel="DELETING"
      pending={deleting}
      onConfirm={handleDeletePage}
    />
  );
}
