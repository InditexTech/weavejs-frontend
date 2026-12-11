// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { CommentThread } from "./comment-thread";
import { ThreadEntity } from "../hooks/types";
import { useCommentData } from "./comment-data";

type CommentThreadViewProps = {
  threadId: string;
  onBack: () => void;
};

/** A thread read in the sidebar: the list gives way to the comment, its replies and the box to answer. */
export const CommentThreadView = ({
  threadId,
  onBack,
}: Readonly<CommentThreadViewProps>) => {
  const instance = useWeave((state) => state.instance);
  const { useThread, subscribeChanged } = useCommentData();

  const {
    comment: { data, isLoading, isError, refetch },
    handleRefreshComment,
    handleRefreshCommentAnswers,
  } = useThread(threadId);

  // The popup on the canvas answers in another React tree: its changes arrive as events.
  React.useEffect(
    () =>
      subscribeChanged(() => {
        handleRefreshComment();
        handleRefreshCommentAnswers();
      }),
    [subscribeChanged, handleRefreshComment, handleRefreshCommentAnswers],
  );

  const thread = data?.thread as ThreadEntity | undefined;

  const handleDeleted = React.useCallback(() => {
    const commentHandler =
      instance?.getNodeHandler<WeaveCommentNode<ThreadEntity>>("comment");

    commentHandler?.setCommentViewing(null);
    onBack();
  }, [instance, onBack]);

  let content: React.ReactNode;

  if (isLoading) {
    content = (
      <div className="w-full p-3" aria-busy="true">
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
        <button
          type="button"
          className="text-xs text-[#1a1aff] cursor-pointer hover:underline self-start"
          onClick={onBack}
        >
          Back to comments
        </button>
      </div>
    );
  } else {
    content = (
      <CommentThread
        className="flex-1"
        autoFocusComposer
        threadId={thread.threadId}
        thread={thread}
        scrollClassName="flex-1 min-h-0"
        onThreadDeleted={handleDeleted}
      />
    );
  }

  return (
    <>
      <SidebarHeader
        actions={
          <HeaderAction
            icon={<ArrowLeft />}
            label="Back to comments"
            onClick={onBack}
          />
        }
      >
        Comment
      </SidebarHeader>
      {content}
    </>
  );
};
