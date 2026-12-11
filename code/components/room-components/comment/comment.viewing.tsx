// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { WeaveElementInstance } from "@inditextech/weave-types";
import { Button } from "@/components/ui/button";
import { eventBus } from "@/components/utils/events-bus";
import { useWeave } from "@inditextech/weave-react";
import { useComment } from "./use-comment";
import { CommentThread } from "./comment-thread";
import { WeaveCommentNodeViewAction } from "@inditextech/weave-sdk";
import { useGetSession } from "../hooks/use-get-session";

type CommentViewingProps = {
  node: WeaveElementInstance;
  finish: (
    node: WeaveElementInstance,
    content: string,
    action: WeaveCommentNodeViewAction,
  ) => void;
  close: () => void;
};

const NEAR_BOTTOM_PX = 40;

export const CommentViewing = ({
  node,
  finish,
  close,
}: Readonly<CommentViewingProps>) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const stickToBottom = React.useRef(false);
  const answersCount = React.useRef<number | null>(null);

  const instance = useWeave((state) => state.instance);

  const { session } = useGetSession();

  const {
    commentId,
    comment: {
      data: commentData,
      isLoading: isLoadingComment,
      isError,
      refetch,
    },
    answers: { data: answersData, isLoading: isLoadingAnswers },
    handleRefreshComment,
    handleRefreshCommentAnswers,
  } = useComment({ node });

  React.useEffect(() => {
    const handlerCommentsChanged = () => {
      handleRefreshComment();
      handleRefreshCommentAnswers();
    };

    eventBus.on("onCommentsChanged", handlerCommentsChanged);

    return () => {
      eventBus.off("onCommentsChanged", handlerCommentsChanged);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCloseComment = React.useCallback(() => {
    close();
    finish(node, "", "close");
  }, [node, finish, close]);

  // Open at the top, on the comment. Follow the end only after a new reply, and only
  // when the reader is already at the end or the reply is their own.
  React.useEffect(() => {
    const area = scrollAreaRef.current;
    if (!area) return;

    const onScroll = () => {
      stickToBottom.current =
        area.scrollHeight - area.scrollTop - area.clientHeight < NEAR_BOTTOM_PX;
    };

    area.addEventListener("scroll", onScroll);
    return () => area.removeEventListener("scroll", onScroll);
  }, [commentData]);

  React.useEffect(() => {
    if (isLoadingAnswers || !Array.isArray(answersData?.items)) return;

    const items = answersData.items as { userId?: string }[];
    const previous = answersCount.current;
    answersCount.current = items.length;

    if (previous === null || items.length <= previous) return;

    const mine = items[items.length - 1]?.userId === session?.user?.id;
    if (stickToBottom.current || mine) {
      scrollAreaRef.current?.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [answersData, isLoadingAnswers, session?.user?.id]);

  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing) return;

      e.preventDefault();
      e.stopPropagation();
      handleCloseComment();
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

  const thread = commentData?.thread;
  const resolved = thread?.status === "resolved";

  let content: React.ReactNode;

  if (isLoadingComment) {
    content = (
      <div className="w-full p-3 flex flex-col gap-4" aria-busy="true">
        <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-[10px]">
          <Skeleton className="size-[32px] rounded-full" />
          <div className="flex flex-col gap-2 pt-1">
            <Skeleton className="h-[10px] w-[46%]" />
            <Skeleton className="h-[10px] w-full" />
            <Skeleton className="h-[10px] w-full" />
          </div>
        </div>
      </div>
    );
  } else if (isError) {
    content = (
      <div role="alert" className="w-full p-3 flex flex-col gap-1 items-start">
        <span className="text-sm">Couldn&apos;t load this comment</span>
        <span className="text-xs text-[#595959]">
          Check your connection and try again.
        </span>
        <button
          type="button"
          className="text-xs text-[#1a1aff] cursor-pointer hover:underline"
          onClick={() => refetch()}
        >
          Try again
        </button>
      </div>
    );
  } else if (!thread) {
    content = (
      <div role="status" className="w-full p-3 flex flex-col gap-1">
        <span className="text-sm">This comment no longer exists</span>
        <span className="text-xs text-[#595959]">
          It was deleted by someone else.
        </span>
      </div>
    );
  } else {
    content = (
      <CommentThread
        threadId={thread.threadId}
        thread={thread}
        scrollRef={scrollAreaRef}
        scrollClassName="max-h-[calc(100dvh-40dvh-41px)]"
        onResolved={() => finish(node, "", "markResolved")}
        onThreadEdited={(text) => finish(node, text, "edit")}
        onThreadDeleted={() => {
          close();
          finish(node, "", "delete");
        }}
      />
    );
  }

  return (
    <motion.div
      id={commentId ?? ""}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: 0 }}
      ref={ref}
      className="relative w-[320px] max-h-[calc(100dvh-48px)] flex flex-col bg-white border border-[#C9C9C9] shadow pointer-events-auto cursor-default hover:cursor-default"
    >
      <span
        aria-hidden="true"
        className="absolute -left-[6px] top-[14px] size-[10px] rotate-45 bg-white border-l border-b border-[#C9C9C9]"
      />
      <div className="p-2 border-b border-[#C9C9C9] flex justify-between items-center gap-2 min-h-[41px]">
        <div className="min-w-0 truncate font-inter text-xs text-[#595959]">
          Comment{resolved ? " · Resolved" : ""}
        </div>
        <Button
          aria-label="Close comment"
          title="Close (Esc)"
          className="rounded-none cursor-pointer w-[24px] h-[24px] shrink-0"
          variant="link"
          onClick={handleCloseComment}
        >
          <X strokeWidth={1} size={16} />
        </Button>
      </div>
      {content}
    </motion.div>
  );
};
