// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Skeleton } from "@/components/ui/skeleton";
import { CommentAnswer } from "./comment.viewing.answer";
import { ThreadAnswerEntity } from "../hooks/types";
import { useCommentData } from "./comment-data";

type CommentAnswersProps = {
  threadId: string;
  resolved: boolean;
};

const AnswerSkeleton = () => (
  <div className="w-full grid grid-cols-[24px_minmax(0,1fr)] gap-x-[10px]">
    <Skeleton className="size-[24px] rounded-full" />
    <div className="flex flex-col gap-2 pt-1">
      <Skeleton className="h-[10px] w-[46%]" />
      <Skeleton className="h-[10px] w-full" />
    </div>
  </div>
);

export const countLabel = (count: number) => {
  if (count === 0) return "No replies yet";
  if (count === 1) return "1 reply";
  return `${count.toLocaleString("en-US")} replies`;
};

export const CommentAnswers = ({
  threadId,
  resolved,
}: Readonly<CommentAnswersProps>) => {
  const { useThread } = useCommentData();
  const {
    answers: { data, isLoading, isError },
    handleRefreshCommentAnswers,
  } = useThread(threadId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-[14px] px-2 py-3" aria-busy="true">
        <AnswerSkeleton />
        <AnswerSkeleton />
      </div>
    );
  }

  if (isError || !Array.isArray(data?.items)) {
    return (
      <div role="alert" className="flex flex-col gap-1 items-start px-2 py-3">
        <span className="text-xs text-red-600">
          Couldn&apos;t load the replies.
        </span>
        <button
          type="button"
          className="text-xs text-[#1a1aff] cursor-pointer hover:underline"
          onClick={handleRefreshCommentAnswers}
        >
          Try again
        </button>
      </div>
    );
  }

  const items = data.items as ThreadAnswerEntity[];

  if (items.length === 0) {
    return (
      <div className="px-2 py-3 text-xs text-[#595959]">
        {resolved ? "No replies." : "No replies yet. Be the first to answer."}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="px-2 pt-2 text-xs text-[#595959]">
        {countLabel(items.length)}
      </div>
      <div className="relative flex flex-col gap-[14px] px-2 py-3 before:content-[''] before:absolute before:left-[19px] before:top-6 before:bottom-6 before:w-px before:bg-[#c9c9c9]">
        {items.map((answer) => (
          <CommentAnswer
            key={answer.answerId}
            threadId={threadId}
            answer={answer}
            isMain={false}
            resolved={resolved}
          />
        ))}
      </div>
    </div>
  );
};
