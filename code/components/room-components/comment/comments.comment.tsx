// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { ThreadEntity, ThreadStatus } from "../hooks/types";
import { putThread } from "@/api/put-thread";
import { delThread } from "@/api/del-thread";
import { eventBus } from "@/components/utils/events-bus";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { useGetSession } from "../hooks/use-get-session";
import { CommentThreadItem } from "./comment-thread-item";
import { isCommentOwner } from "@/components/utils/users";

type CommentsCommentProps = {
  thread: ThreadEntity;
  index: number;
  amountOfComments: number;
  onOpen: (threadId: string) => void;
};

export const CommentsComment = ({
  thread,
  index,
  amountOfComments,
  onOpen,
}: Readonly<CommentsCommentProps>) => {
  const instance = useWeave((state) => state.instance);

  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const pageId = useCollaborationRoom((state) => state.pages.actualPageId);

  const queryClient = useQueryClient();

  const handleRefreshComments = React.useCallback(() => {
    const queryKey = ["comments", pageId ?? ""];
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, pageId]);

  const mutateMarkResolvedThread = useMutation({
    mutationFn: async ({
      threadId,
      status,
    }: {
      threadId: string;
      status: ThreadStatus;
    }) => {
      if (!session) {
        return { answer: undefined };
      }

      return await putThread({
        userId: session?.user?.id ?? "",
        clientId: clientId ?? "",
        threadId,
        roomId: pageId ?? "",
        status,
      });
    },
    onSuccess() {
      eventBus.emit("onCommentsChanged");
      handleRefreshComments();
    },
    onError(error) {
      console.error(error);
      toast.error("Couldn't resolve the thread. Try again.");
    },
  });

  const mutateDeleteThread = useMutation({
    mutationFn: async ({ threadId }: { threadId: string }) => {
      if (!session) {
        return { status: "KO", message: "User not defined" };
      }

      return await delThread({
        userId: session?.user.id ?? "",
        clientId: clientId ?? "",
        roomId: pageId ?? "",
        threadId,
      });
    },
    onSuccess() {
      if (!instance) return;

      eventBus.emit("onCommentsChanged");

      const commentHandler =
        instance.getNodeHandler<WeaveCommentNode<ThreadEntity>>("comment");

      if (commentHandler) {
        commentHandler.setCommentViewing(null);
      }

      handleRefreshComments();
    },
    onError(error) {
      console.error(error);
      toast.error("Couldn't delete the thread. Try again.");
    },
  });

  const canDelete =
    isCommentOwner(thread, session?.user?.id) && thread.status !== "resolved";

  const handleMarkResolvedComment = React.useCallback(
    (threadId: string) => {
      mutateMarkResolvedThread.mutate({
        threadId,
        status: "resolved",
      });
    },
    [mutateMarkResolvedThread],
  );

  const handleDeleteComment = React.useCallback(
    (threadId: string) => {
      mutateDeleteThread.mutate({
        threadId,
      });
    },
    [mutateDeleteThread],
  );

  const handleFocusOnNode = React.useCallback(
    (threadId: string) => {
      if (!instance) {
        return;
      }

      const node = instance.getStage().findOne(`#${threadId}`);

      const commentsHandler =
        instance.getNodeHandler<WeaveCommentNode<ThreadEntity>>("comment");

      if (node && commentsHandler) {
        commentsHandler.focusOn(threadId, 0.5);
      }
    },
    [instance],
  );

  return (
    <CommentThreadItem
      thread={thread}
      index={index}
      amountOfComments={amountOfComments}
      canDelete={canDelete}
      resolving={mutateMarkResolvedThread.isPending}
      deleting={mutateDeleteThread.isPending}
      onFocus={handleFocusOnNode}
      onOpen={onOpen}
      onResolve={handleMarkResolvedComment}
      onDelete={handleDeleteComment}
    />
  );
};
