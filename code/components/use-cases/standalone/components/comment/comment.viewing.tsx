// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { CircleCheckBig, Check, Trash, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { WeaveElementInstance } from "@inditextech/weave-types";
import { Button } from "@/components/ui/button";
import { useWeave } from "@inditextech/weave-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CommentAnswer } from "./comment.viewing.answer";
import { CommentAnswers } from "./comment.viewing.answers";
import { CommentReply } from "./comment.viewing.reply";
import {
  WEAVE_COMMENT_STATUS,
  WeaveCommentNodeViewAction,
} from "@inditextech/weave-sdk";
import { useComment } from "../../hooks/use-comment";
import { ThreadStatus } from "./types";
import { useStandaloneUseCase } from "../../store/store";
import { putStandaloneThread } from "@/api/standalone/put-standalone-thread";
import { delStandaloneThread } from "@/api/standalone/del-standalone-thread";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";

type CommentViewingProps = {
  node: WeaveElementInstance;
  finish: (
    node: WeaveElementInstance,
    content: string,
    action: WeaveCommentNodeViewAction,
  ) => void;
  close: () => void;
};

export const CommentViewing = ({
  node,
  finish,
  close,
}: Readonly<CommentViewingProps>) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const instance = useWeave((state) => state.instance);

  const { session } = useGetSession();

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );

  const {
    commentId,
    comment: { data: commentData, isLoading: isLoadingComment },
    answers: { data: answerData, isLoading: isLoadingAnswer },
    handleRefreshComments,
    handleRefreshComment,
  } = useComment({ node });

  React.useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, []);

  const mutateMarkResolvedThread = useMutation({
    mutationFn: async ({
      threadId,
      status,
    }: {
      node: WeaveElementInstance;
      threadId: string;
      status: ThreadStatus;
    }) => {
      if (!session || !managingImageId) {
        return { answer: undefined };
      }

      return await putStandaloneThread({
        userId: session?.user.name ?? "",
        instanceId: instanceId ?? "",
        imageId: managingImageId ?? "",
        threadId,
        status,
      });
    },
    onSuccess(_, { node }) {
      finish(node, "", "markResolved");

      handleRefreshComment();

      handleRefreshComments();

      const event = new CustomEvent("onStandaloneCommentChanged", {
        detail: { node },
      });
      window.dispatchEvent(event);
    },
    onError(error) {
      console.error(error);
      toast.error("Couldn't post the reply. Try again.");
    },
  });

  const mutateDeleteThread = useMutation({
    mutationFn: async ({
      threadId,
    }: {
      node: WeaveElementInstance;
      threadId: string;
    }) => {
      if (!session) {
        return { status: "KO", message: "User not defined" };
      }

      if (!managingImageId) {
        return { status: "KO", message: "Image not defined" };
      }

      return await delStandaloneThread({
        userId: session?.user.name ?? "",
        instanceId: instanceId ?? "",
        imageId: managingImageId ?? "",
        threadId,
      });
    },
    onSuccess(_, { node }) {
      close();
      finish(node, "", "delete");

      handleRefreshComments();

      const event = new CustomEvent("onStandaloneCommentChanged", {
        detail: { node },
      });
      window.dispatchEvent(event);
    },
    onError(error) {
      console.error(error);
      toast.error("Couldn't delete the thread. Try again.");
    },
  });

  const handleMarkResolvedComment = React.useCallback(() => {
    mutateMarkResolvedThread.mutate({
      node,
      threadId: commentId ?? "",
      status: WEAVE_COMMENT_STATUS.RESOLVED,
    });
  }, [node, commentId, mutateMarkResolvedThread]);

  const handleDeleteComment = React.useCallback(() => {
    mutateDeleteThread.mutate({
      node,
      threadId: commentId ?? "",
    });
  }, [node, commentId, mutateDeleteThread]);

  const handleCloseComment = React.useCallback(() => {
    close();
    finish(node, "", "close");
  }, [node, finish, close]);

  React.useEffect(() => {
    if (scrollAreaRef.current && !isLoadingAnswer) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [answerData, isLoadingAnswer]);

  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseComment();
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);

    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [handleCloseComment]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!instance) return;

      const stage = instance.getStage();
      const target = event.target as HTMLElement;

      const stageContainer = target.closest(`#${stage.container().id}`);

      if (!stageContainer) {
        return;
      }

      if (ref.current && !ref.current.contains(target as Node)) {
        handleCloseComment();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [instance, node, commentId, handleCloseComment]);

  if (!commentData) {
    return null;
  }

  return (
    <motion.div
      id={commentId ?? ""}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: 0 }}
      ref={ref}
      className="w-[320px] max-h-[calc(100dvh-48px)] bg-white border border-[#C9C9C9] shadow pointer-events-auto cursor-default hover:cursor-default"
    >
      <div className="p-2 border-b border-[#C9C9C9] flex justify-between items-center min-h-[24px]">
        <div className="font-inter text-xs min-h-[24px] flex justify-start items-center">
          Comment
        </div>
        <div className="flex justify-end items-center gap-1">
          {commentData?.thread?.userMetadata.name === session?.user.name &&
            commentData?.thread?.status !== "resolved" && (
              <Button
                className="rounded-none cursor-pointer w-[24px] h-[24px] color-red"
                variant="link"
                disabled={isLoadingComment}
                onClick={handleDeleteComment}
              >
                <Trash strokeWidth={1} size={16} />
              </Button>
            )}
          {!isLoadingComment && (
            <Button
              className="rounded-none cursor-pointer w-[24px] h-[24px]"
              variant="link"
              disabled={commentData?.thread?.status === "resolved"}
              onClick={handleMarkResolvedComment}
            >
              {commentData?.thread?.status === "resolved" ? (
                <Check strokeWidth={1} size={16} />
              ) : (
                <CircleCheckBig strokeWidth={1} size={16} />
              )}
            </Button>
          )}
          <Button
            className="rounded-none cursor-pointer w-[24px] h-[24px]"
            variant="link"
            onClick={handleCloseComment}
          >
            <X strokeWidth={1} size={16} />
          </Button>
        </div>
      </div>
      <div className="w-full max-h-[calc(100dvh-40dvh-41px)]">
        <ScrollArea
          ref={scrollAreaRef}
          className="w-full h-auto max-h-[calc(100dvh-40dvh-41px)] overflow-auto"
          onWheel={(e) => {
            if (e.currentTarget.scrollHeight > e.currentTarget.clientHeight) {
              e.stopPropagation();
            }
          }}
        >
          <div className="w-full p-2 flex flex-col gap-3">
            {isLoadingComment && (
              <div className="w-full flex items-center gap-2">
                <Skeleton className="h-[32px] w-[32px] rounded-full" />
                <div className="w-full flex flex-col gap-2">
                  <Skeleton className="h-2 w-full mt-4" />
                  <Skeleton className="h-2 w-full" />
                </div>
              </div>
            )}
            {!isLoadingComment && commentData.thread && (
              <>
                <CommentAnswer
                  node={node}
                  finish={finish}
                  answer={{
                    answerId: "main",
                    threadId: commentData.thread.threadId,
                    userId: commentData.thread.userMetadata.id,
                    userMetadata: commentData.thread.userMetadata,
                    content: commentData.thread.content,
                    createdAt: commentData.thread.createdAt,
                    updatedAt: commentData.thread.updatedAt,
                  }}
                  isMain
                />
                <CommentAnswers node={node} finish={finish} />
              </>
            )}
          </div>
          {commentData?.thread?.status === "pending" && (
            <CommentReply node={node} />
          )}
        </ScrollArea>
      </div>
    </motion.div>
  );
};
