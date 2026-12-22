// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check, CircleCheckBig, Undo2, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { CommentAnswer } from "./comment.viewing.answer";
import { CommentAnswers } from "./comment.viewing.answers";
import { CommentComposer } from "./comment-composer";
import { ThreadAnswerEntity, ThreadEntity, ThreadStatus } from "../hooks/types";
import { COMMENT_ACTION } from "./comment-controls";
import { useCommentData } from "./comment-data";

type CommentThreadProps = {
  threadId: string;
  thread: ThreadEntity;
  /** The element that scrolls, for the popup to follow new replies. */
  scrollRef?: React.MutableRefObject<HTMLDivElement | null>;
  /** Height limit of the scrolling part, which differs in the popover and the sidebar. */
  scrollClassName?: string;
  className?: string;
  /** Put the cursor in the reply box as soon as it shows. */
  autoFocusComposer?: boolean;
  onResolved?: () => void;
  onThreadEdited?: (content: string) => void;
  onThreadDeleted?: () => void;
};

/** The comment, its replies and the box to answer: the same in the popover and in the sidebar. */
export const CommentThread = ({
  threadId,
  thread,
  scrollRef,
  scrollClassName,
  className,
  autoFocusComposer = false,
  onResolved,
  onThreadEdited,
  onThreadDeleted,
}: Readonly<CommentThreadProps>) => {
  const { useActions, useThread } = useCommentData();
  const actions = useActions(threadId);
  const {
    answers: { data: answersData },
  } = useThread(threadId);

  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const setViewport = React.useCallback(
    (element: HTMLDivElement | null) => {
      viewportRef.current = element;
      if (scrollRef) scrollRef.current = element;
    },
    [scrollRef],
  );

  const [lastStatus, setLastStatus] = React.useState<ThreadStatus>("resolved");

  const resolved = thread.status === "resolved";
  const repliesCount = Array.isArray(answersData?.items)
    ? answersData.items.length
    : (thread.replies ?? 0);

  const main: ThreadAnswerEntity = {
    answerId: "main",
    threadId: thread.threadId,
    userId: thread.userMetadata?.id ?? thread.userId,
    userMetadata: thread.userMetadata,
    content: thread.content,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
  };

  const changeStatus = (status: ThreadStatus) => {
    setLastStatus(status);
    actions.setStatus.mutate(status, {
      onSuccess: () => {
        if (status === "resolved") onResolved?.();
      },
    });
  };

  return (
    <div className={cn("w-full min-h-0 flex flex-col", className)}>
      {actions.setStatus.isError && (
        <div
          role="alert"
          className="flex items-center gap-2 px-2 py-[6px] text-xs leading-[18px] text-red-600 border-b-[0.5px] border-[#c9c9c9]"
        >
          <span>
            Couldn&apos;t {lastStatus === "resolved" ? "resolve" : "reopen"} the
            thread.
          </span>
          <span className="flex-1" />
          <button
            type="button"
            className="text-[#1a1aff] cursor-pointer hover:underline"
            onClick={() => changeStatus(lastStatus)}
          >
            Try again
          </button>
          <button
            type="button"
            aria-label="Dismiss"
            className="text-[#595959] cursor-pointer"
            onClick={() => actions.setStatus.reset()}
          >
            <X strokeWidth={1} size={16} />
          </button>
        </div>
      )}
      <ScrollArea
        viewportRef={setViewport}
        viewportClassName="max-h-[inherit]"
        className={cn("w-full h-auto", scrollClassName)}
        onWheel={(e) => {
          // Scrolling the list must not zoom or pan the canvas behind it.
          const viewport = viewportRef.current;
          if (viewport && viewport.scrollHeight > viewport.clientHeight) {
            e.stopPropagation();
          }
        }}
      >
        <CommentAnswer
          threadId={threadId}
          answer={main}
          isMain
          resolved={resolved}
          repliesCount={repliesCount}
          onThreadEdited={onThreadEdited}
          onThreadDeleted={onThreadDeleted}
        />
        <CommentAnswers threadId={threadId} resolved={resolved} />
      </ScrollArea>
      <div className="w-full p-2 flex flex-col gap-2 border-t-[0.5px] border-[#c9c9c9]">
        {resolved ? (
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 min-w-0 text-xs text-[#1a6b26]">
              <Check strokeWidth={1} size={16} className="shrink-0" />
              <span className="truncate">Resolved</span>
            </span>
            <button
              type="button"
              className={cn(COMMENT_ACTION, "-me-2")}
              disabled={actions.setStatus.isPending}
              onClick={() => changeStatus("pending")}
            >
              <Undo2 strokeWidth={1} size={16} />
              Reopen
            </button>
          </div>
        ) : (
          <>
            <CommentComposer
              autoFocus={autoFocusComposer}
              errorText="Couldn't send the reply."
              onSubmit={(content) => actions.reply.mutateAsync(content)}
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className={cn(COMMENT_ACTION, "-ms-2")}
                disabled={actions.setStatus.isPending}
                onClick={() => changeStatus("resolved")}
              >
                <CircleCheckBig strokeWidth={1} size={16} />
                Mark as resolved
              </button>
              <span className="text-xs text-[#595959]">Enter to send</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
