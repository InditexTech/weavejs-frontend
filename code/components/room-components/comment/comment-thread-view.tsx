// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { CommentThread } from "./comment-thread";
import {
  CommentThreadLoadError,
  CommentThreadLoading,
  CommentThreadMissing,
} from "./comment-thread-states";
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
    content = <CommentThreadLoading />;
  } else if (isError) {
    content = <CommentThreadLoadError onRetry={() => refetch()} />;
  } else if (thread) {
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
  } else {
    content = (
      <CommentThreadMissing>
        <button
          type="button"
          className="text-xs text-[#1a1aff] cursor-pointer hover:underline"
          onClick={onBack}
        >
          Back to comments
        </button>
      </CommentThreadMissing>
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
