// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { delChat } from "@/api/del-chat";
import { useIAChat } from "@/store/ia-chat";
import { useCollaborationRoom } from "@/store/store";
import { useGetSession } from "../hooks/use-get-session";

type ChatBotDialogDeleteChatProps = {
  threadId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const ChatBotDialogDeleteChat = ({
  threadId,
  open,
  setOpen,
}: ChatBotDialogDeleteChatProps) => {
  const [deleting, setDeleting] = React.useState<boolean>(false);

  const { session } = useGetSession();

  const room = useCollaborationRoom((state) => state.room);

  const resourceId = useIAChat((state) => state.resourceId);
  const setAiView = useIAChat((state) => state.setView);
  const setThreadId = useIAChat((state) => state.setThreadId);

  const queryClient = useQueryClient();

  const mutateDeleteChat = useMutation({
    mutationFn: async ({
      threadId,
      resourceId,
    }: {
      threadId: string;
      resourceId: string;
    }) => {
      if (!room) throw new Error("No room available");

      setDeleting(true);

      return await delChat(room, threadId, resourceId);
    },
    onSettled() {
      setDeleting(false);
    },
    async onSuccess(_, { threadId }) {
      if (!session || !room) return;

      const actualChat = sessionStorage.getItem(
        `weave.js_${room}_${session?.user.id ?? ""}_ai_thread_id`,
      );

      if (threadId === actualChat) {
        sessionStorage.removeItem(
          `weave.js_${room}_${session?.user.id ?? ""}_ai_thread_id`,
        );
      }

      const queryKey = ["getChats", resourceId];
      await queryClient.invalidateQueries({ queryKey });

      sessionStorage.removeItem(
        `weave.js_${room}_${session?.user.id ?? ""}_ai_thread_id`,
      );
      setOpen(false);
      setThreadId("not-defined");
      setAiView("chats");

      toast.success("Chat deleted");
    },
    onError() {
      toast.error("Couldn't delete the chat. Try again.");
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(open) => setOpen(open)}
      tone="danger"
      title="Delete chat"
      description="This chat and its messages will be gone for good. This can't be undone."
      confirmLabel="DELETE"
      pendingLabel="DELETING"
      pending={deleting}
      onConfirm={() => {
        mutateDeleteChat.mutate({ threadId, resourceId });
      }}
    />
  );
};
