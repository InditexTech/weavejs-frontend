// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Button } from "@/components/ui/button";
import { Trash, CircleCheckBig, Check } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import { CommentAvatar } from "./comment-avatar";
import { repliesLabel } from "./comment-labels";
import type { ThreadEntity } from "../hooks/types";
import {
  commentDateTitle,
  formatCommentDate,
} from "@/components/utils/comment-date";
import { getDisplayName } from "@/components/utils/users";

type CommentThreadItemProps = {
  thread: ThreadEntity;
  index: number;
  amountOfComments: number;
  canDelete: boolean;
  resolving: boolean;
  deleting: boolean;
  onFocus: (threadId: string) => void;
  /** Opens the thread in the sidebar. Without it the count is only text. */
  onOpen?: (threadId: string) => void;
  onResolve: (threadId: string) => void;
  onDelete: (threadId: string) => void;
};

const LINK =
  "font-inter text-xs text-[#1a1aff] cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a1aff]";

// 24px buttons with a 4px gap: the header keeps this room so nothing sits under them.
const actionsWidth = (count: number) =>
  count > 0 ? count * 24 + (count - 1) * 4 : 0;

/** The link that opens the thread, or the plain count where it cannot be opened. */
const RepliesLink = ({
  thread,
  onOpen,
}: Readonly<{
  thread: ThreadEntity;
  onOpen?: (threadId: string) => void;
}>) => {
  const resolved = thread.status === "resolved";

  if (thread.replies === 0 && (resolved || !onOpen)) {
    return <span />;
  }

  const label = thread.replies > 0 ? repliesLabel(thread.replies) : "Reply";

  if (!onOpen) {
    return <span className="font-inter text-xs text-[#1a1aff]">{label}</span>;
  }

  return (
    <button
      type="button"
      className={LINK}
      onClick={() => onOpen(thread.threadId)}
    >
      {label}
    </button>
  );
};

const HoverActions = ({
  showResolve,
  canDelete,
  resolving,
  deleting,
  onResolve,
  onDelete,
}: Readonly<{
  showResolve: boolean;
  canDelete: boolean;
  resolving: boolean;
  deleting: boolean;
  onResolve: () => void;
  onDelete: () => void;
}>) => (
  <div className="absolute top-[12px] right-3 flex gap-1 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-150">
    {showResolve && (
      <Button
        type="button"
        aria-label="Mark comment as resolved"
        title="Mark as resolved"
        className="rounded-none w-[24px] h-[24px] cursor-pointer disabled:cursor-default"
        variant="link"
        disabled={resolving}
        onClick={onResolve}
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
        disabled={deleting}
        onClick={onDelete}
      >
        <Trash strokeWidth={1} size={16} className="text-red-600" />
      </Button>
    )}
  </div>
);

export const CommentThreadItem = ({
  thread,
  index,
  amountOfComments,
  canDelete,
  resolving,
  deleting,
  onFocus,
  onOpen,
  onResolve,
  onDelete,
}: Readonly<CommentThreadItemProps>) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);

  const resolved = thread.status === "resolved";
  const showResolve = !resolved;
  const actionsCount = Number(showResolve) + Number(canDelete);
  const hasActions = actionsCount > 0;
  const name = getDisplayName(thread.userMetadata);
  const showFooter = resolved || thread.replies > 0 || (!!onOpen && !resolved);

  return (
    <div
      className={cn(
        "w-full group relative before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[2px] before:bg-transparent hover:before:bg-[#1a1aff] focus-within:before:bg-[#1a1aff] hover:bg-[#ededed99] focus-within:bg-[#ededed99]",
        resolved && "bg-[#fafafa]",
      )}
    >
      <button
        type="button"
        className="w-full p-3 pb-2 cursor-pointer flex flex-col gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1a1aff]"
        onClick={() => {
          onFocus(thread.threadId);
        }}
      >
        <div className="w-full grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-[10px] items-center">
          <CommentAvatar user={thread.userMetadata} />
          <div className="min-w-0 flex flex-col">
            <span
              title={name}
              className="truncate font-inter text-sm leading-5 font-normal text-[#1a1a1a] [unicode-bidi:plaintext]"
            >
              {name}
            </span>
            <span
              title={commentDateTitle(thread.updatedAt)}
              className="truncate font-inter text-xs leading-4 text-[#595959] [unicode-bidi:plaintext]"
            >
              {formatCommentDate(thread.updatedAt)}
            </span>
          </div>
          <span
            className={cn(
              "self-start text-end font-inter text-xs leading-6 text-[#595959] tabular-nums",
              hasActions &&
                "group-hover:invisible group-focus-within:invisible [@media(hover:none)]:invisible",
            )}
            style={{ minWidth: actionsWidth(actionsCount) }}
          >
            #{amountOfComments - index}
          </span>
        </div>
        <div
          dir="auto"
          className="w-full font-inter text-sm leading-5 font-light text-[#1a1a1a] text-left whitespace-pre-line [overflow-wrap:anywhere] [unicode-bidi:plaintext] line-clamp-[9]"
        >
          {thread.content?.trim() ? (
            thread.content
          ) : (
            <span className="text-[#595959]">No text</span>
          )}
        </div>
      </button>
      {showFooter && (
        <div className="w-full px-3 pb-3 flex items-center justify-between gap-2">
          <RepliesLink thread={thread} onOpen={onOpen} />
          {resolved && (
            <span className="flex items-center gap-1 font-inter text-xs text-[#1a6b26]">
              <Check strokeWidth={1} size={16} /> resolved
            </span>
          )}
        </div>
      )}
      {hasActions && (
        <HoverActions
          showResolve={showResolve}
          canDelete={canDelete}
          resolving={resolving}
          deleting={deleting}
          onResolve={() => onResolve(thread.threadId)}
          onDelete={() => setConfirmDeleteOpen(true)}
        />
      )}
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        tone="danger"
        title="Delete comment"
        description={`This deletes the comment${thread.replies > 0 ? " and its replies" : ""}. This can't be undone.`}
        confirmLabel="DELETE"
        pending={deleting}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDelete(thread.threadId);
        }}
      />
    </div>
  );
};
