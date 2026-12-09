// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { Trash, CircleCheckBig, Check } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CommentAvatar } from "@/components/room-components/comment/comment-avatar";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { putStandaloneThread } from "@/api/standalone/put-standalone-thread";
import { delStandaloneThread } from "@/api/standalone/del-standalone-thread";
import { cn } from "@/lib/utils";
import { useStandaloneUseCase } from "../../store/store";
import { useComment } from "../../hooks/use-comment";
import { ThreadEntity, ThreadStatus } from "./types";

type CommentsCommentProps = {
  thread: ThreadEntity;
  index: number;
  amountOfComments: number;
};

export const CommentsComment = ({
  thread,
  index,
  amountOfComments,
}: Readonly<CommentsCommentProps>) => {
  const instance = useWeave((state) => state.instance);
  const { session } = useGetSession();

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );

  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);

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
    <div
      className={cn(
        "w-full group relative hover:bg-[#ededed99] focus-within:bg-[#ededed99]",
        thread.status === "resolved" && "bg-[#fafafa]",
      )}
    >
      <button
        type="button"
        className="w-full p-3 cursor-pointer flex flex-col gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1a1aff]"
        onClick={() => {
          handleFocusOnNode(thread.threadId);
        }}
      >
        <CommentAvatar user={thread.userMetadata} />
        <div className="w-full flex flex-col justify-center items-start gap-1">
          <div className="w-full flex justify-between items-center gap-2">
            <div className="flex min-w-0 justify-start items-center gap-1">
              <div className="font-normal text-xs shrink-0">
                #{amountOfComments - index} ·
              </div>
              <div className="font-normal text-xs truncate text-[#1a1a1a]">
                {thread.userMetadata.name ?? ""}
              </div>
            </div>
            <div className="font-inter text-xs text-[#595959] shrink-0 whitespace-nowrap">
              {formatDistanceToNow(new Date(thread.updatedAt), {
                addSuffix: true,
              })}
            </div>
          </div>
          <div className="font-inter text-[13px] leading-[18px] text-[#1a1a1a] text-left whitespace-pre-line break-words line-clamp-[9] w-full">
            {thread.content}
          </div>
          {(thread.replies > 0 || thread.status === "resolved") && (
            <div className="w-full mt-2 flex justify-between items-center">
              {thread.replies > 0 ? (
                <span className="font-inter text-xs text-[#1a1aff]">
                  {thread.replies} {thread.replies === 1 ? "reply" : "replies"}
                </span>
              ) : (
                <span />
              )}
              {thread.status === "resolved" && (
                <span className="flex items-center gap-1 font-inter text-xs text-[#1a6b26]">
                  <Check strokeWidth={1} size={16} /> resolved
                </span>
              )}
            </div>
          )}
        </div>
      </button>
      {(thread.status === "pending" || canDelete) && (
        <div className="absolute top-[16px] right-3 flex gap-1 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-150">
          {thread.status === "pending" && (
            <Button
              type="button"
              aria-label="Mark comment as resolved"
              title="Mark as resolved"
              className="rounded-none w-[24px] h-[24px] cursor-pointer disabled:cursor-default"
              variant="link"
              disabled={mutateMarkResolvedThread.isPending}
              onClick={() => {
                mutateMarkResolvedThread.mutate({
                  threadId: thread.threadId,
                  status: "resolved",
                });
              }}
            >
              <CircleCheckBig strokeWidth={1} size={16} />
            </Button>
          )}
          {canDelete && (
            <Button
              type="button"
              aria-label="Delete comment"
              title="Delete comment"
              className="rounded-none w-[24px] h-[24px] cursor-pointer disabled:cursor-default"
              variant="link"
              disabled={mutateDeleteThread.isPending}
              onClick={() => {
                setConfirmDeleteOpen(true);
              }}
            >
              <Trash strokeWidth={1} size={16} className="text-red-600" />
            </Button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        tone="danger"
        title="Delete comment"
        description={`This deletes the comment${thread.replies > 0 ? " and its replies" : ""}. This can't be undone.`}
        confirmLabel="DELETE"
        pending={mutateDeleteThread.isPending}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          mutateDeleteThread.mutate({ threadId: thread.threadId });
        }}
      />
    </div>
  );
};
