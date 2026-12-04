// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { CommentAvatar } from "./comment-avatar";
import { useCollaborationRoom } from "@/store/store";
import { Trash, CircleCheckBig, Check, X } from "lucide-react";
import { DialogDescription } from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWeave } from "@inditextech/weave-react";
import { ThreadEntity, ThreadStatus } from "../hooks/types";
import { putThread } from "@/api/put-thread";
import { delThread } from "@/api/del-thread";
import { eventBus } from "@/components/utils/events-bus";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { cn } from "@/lib/utils";
import { useGetSession } from "../hooks/use-get-session";
import { isCommentOwner } from "@/components/utils/users";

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

  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);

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
                handleMarkResolvedComment(thread.threadId);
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
      <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <DialogContent className="w-full rounded-none top-5 min-w-3/12 max-w-3/12 translate-y-0">
          <DialogHeader>
            <div className="w-full flex gap-5 justify-between items-center">
              <DialogTitle className="font-inter text-2xl font-normal uppercase">
                Delete comment
              </DialogTitle>
              <DialogClose
                aria-label="Close"
                className="cursor-pointer bg-transparent hover:bg-accent p-[2px]"
              >
                <X size={16} strokeWidth={1} />
              </DialogClose>
            </div>
          </DialogHeader>
          <DialogDescription>
            This deletes the comment
            {thread.replies > 0 ? " and its replies" : ""}. This can&apos;t be
            undone.
          </DialogDescription>
          <div className="w-full min-h-[0.5px] h-[0.5px] bg-[#c9c9c9] my-2"></div>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              className="cursor-pointer font-inter rounded-none"
              onClick={() => setConfirmDeleteOpen(false)}
            >
              CANCEL
            </Button>
            <Button
              type="button"
              autoFocus
              className="cursor-pointer font-inter rounded-none"
              disabled={mutateDeleteThread.isPending}
              onClick={() => {
                setConfirmDeleteOpen(false);
                handleDeleteComment(thread.threadId);
              }}
            >
              DELETE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
