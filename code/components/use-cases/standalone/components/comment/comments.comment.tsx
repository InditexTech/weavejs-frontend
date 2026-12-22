// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { CommentThreadItem } from "@/components/room-components/comment/comment-thread-item";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { putStandaloneThread } from "@/api/standalone/put-standalone-thread";
import { delStandaloneThread } from "@/api/standalone/del-standalone-thread";
import { useStandaloneUseCase } from "../../store/store";
import { useComment } from "../../hooks/use-comment";
import { ThreadEntity, ThreadStatus } from "./types";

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

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );

  const { handleRefreshComments } = useComment({ node: null });

  const mutateMarkResolvedThread = useMutation({
    mutationFn: async ({
      threadId,
      status,
    }: {
      threadId: string;
      status: ThreadStatus;
    }) => {
      if (!session || !managingImageId) {
        return { answer: undefined };
      }

      return await putStandaloneThread({
        instanceId: instanceId,
        imageId: managingImageId,
        userId: session?.user.name ?? "",
        threadId,
        status,
      });
    },
    onSuccess() {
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

      if (!managingImageId) {
        return { status: "KO", message: "Image not defined" };
      }

      return await delStandaloneThread({
        instanceId: instanceId,
        imageId: managingImageId,
        userId: session?.user.name ?? "",
        threadId,
      });
    },
    onSuccess() {
      if (!instance) return;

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
    !!session?.user?.name &&
    thread.userMetadata.name === session.user.name &&
    thread.status !== "resolved";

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
      onResolve={(threadId) =>
        mutateMarkResolvedThread.mutate({ threadId, status: "resolved" })
      }
      onDelete={(threadId) => mutateDeleteThread.mutate({ threadId })}
    />
  );
};
