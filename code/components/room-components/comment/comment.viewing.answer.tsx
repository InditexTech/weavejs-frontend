// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Ellipsis } from "lucide-react";
import { CommentAvatar } from "./comment-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MENU_SURFACE } from "@/components/room/room.menu-style";
import { Button } from "@/components/ui/button";
import { CommentComposer } from "./comment-composer";
import { CommentText } from "./comment-text";
import { ThreadAnswerEntity } from "../hooks/types";
import { useGetSession } from "../hooks/use-get-session";
import { useThreadActions } from "./use-thread-actions";
import {
  commentDateTitle,
  formatCommentDate,
} from "@/components/utils/comment-date";
import { getDisplayName, isCommentOwner } from "@/components/utils/users";

type CommentAnswerProps = {
  threadId: string;
  answer: ThreadAnswerEntity;
  /** The first message of the thread, shown as the tinted block. */
  isMain: boolean;
  resolved: boolean;
  /** Replies of the thread, to say what a delete takes with it. */
  repliesCount?: number;
  onThreadEdited?: (content: string) => void;
  onThreadDeleted?: () => void;
};

export const CommentAnswer = ({
  threadId,
  answer,
  isMain,
  resolved,
  repliesCount = 0,
  onThreadEdited,
  onThreadDeleted,
}: Readonly<CommentAnswerProps>) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);

  const { session } = useGetSession();
  const actions = useThreadActions(threadId);

  const removal = isMain ? actions.removeThread : actions.removeAnswer;
  const noun = isMain ? "comment" : "reply";

  const name = getDisplayName(answer.userMetadata);
  const canManage = isCommentOwner(answer, session?.user?.id) && !resolved;

  const handleEdit = React.useCallback(
    async (content: string) => {
      if (isMain) {
        await actions.editThread.mutateAsync(content);
        onThreadEdited?.(content);
      } else {
        await actions.editAnswer.mutateAsync({
          answerId: answer.answerId,
          content,
        });
      }
      setEditing(false);
    },
    [
      isMain,
      actions.editThread,
      actions.editAnswer,
      answer.answerId,
      onThreadEdited,
    ],
  );

  const handleDelete = () => {
    if (isMain) {
      actions.removeThread.mutate(undefined, {
        onSuccess: () => onThreadDeleted?.(),
      });
      return;
    }

    actions.removeAnswer.mutate(answer.answerId, {
      onSuccess: () => setConfirmingDelete(false),
    });
  };

  const time = (
    <time
      className="shrink-0 whitespace-nowrap text-xs leading-4 text-[#595959] [unicode-bidi:plaintext]"
      title={commentDateTitle(answer.updatedAt)}
    >
      {formatCommentDate(answer.updatedAt)}
    </time>
  );

  const menu = canManage && (
    <DropdownMenu modal={false} open={menuOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          aria-label="More actions"
          title="More"
          className="rounded-none w-[24px] h-[24px] shrink-0 cursor-pointer"
          variant="link"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <Ellipsis strokeWidth={1} className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        onFocusOutside={() => {
          setMenuOpen(false);
        }}
        align="end"
        side="bottom"
        alignOffset={0}
        sideOffset={4}
        className={MENU_SURFACE}
      >
        <DropdownMenuItem
          className="cursor-pointer"
          onPointerDown={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            setEditing(true);
          }}
        >
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onPointerDown={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            removal.reset();
            setConfirmingDelete(true);
          }}
        >
          Delete…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const body = editing ? (
    <CommentComposer
      initialValue={answer.content}
      placeholder={isMain ? "Comment" : "Reply"}
      submitLabel="Save"
      errorText={`Couldn't save the ${noun}.`}
      clearOnSuccess={false}
      autoFocus
      onSubmit={handleEdit}
      onCancel={() => setEditing(false)}
    />
  ) : (
    <CommentText text={answer.content} collapsible={isMain} />
  );

  const confirmDelete = confirmingDelete && (
    <div
      role="alertdialog"
      aria-label={`Delete ${noun}`}
      className="mt-2 flex flex-col gap-1 border-[0.5px] border-[#c9c9c9] bg-white p-2 text-sm"
    >
      <span>
        {isMain && repliesCount > 0
          ? `Delete this comment and its ${repliesCount.toLocaleString("en-US")} ${repliesCount === 1 ? "reply" : "replies"}?`
          : `Delete this ${noun}?`}
      </span>
      <span className="text-xs text-[#595959]">This can&apos;t be undone.</span>
      {removal.isError && (
        <span role="alert" className="text-xs text-red-600">
          Couldn&apos;t delete the {noun}. Try again.
        </span>
      )}
      <div className="flex justify-end gap-1">
        <Button
          type="button"
          variant="secondary"
          className="rounded-none h-8 text-xs font-normal cursor-pointer"
          disabled={removal.isPending}
          onClick={() => setConfirmingDelete(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="rounded-none h-8 text-xs font-normal cursor-pointer"
          disabled={removal.isPending}
          onClick={handleDelete}
        >
          {removal.isPending ? "Deleting…" : "Delete"}
        </Button>
      </div>
    </div>
  );

  if (isMain) {
    return (
      <div className="w-full bg-[#fafafa] border-b-[0.5px] border-[#c9c9c9] px-2 py-3 grid grid-cols-[32px_minmax(0,1fr)] gap-x-[10px]">
        <CommentAvatar user={answer.userMetadata} />
        <div className="min-w-0 flex flex-col gap-1">
          {!editing && (
            <div className="flex items-baseline justify-between gap-2">
              <span
                title={name}
                className="min-w-0 text-sm leading-5 font-normal line-clamp-2 [overflow-wrap:anywhere] [unicode-bidi:plaintext]"
              >
                {name}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {time}
                {menu}
              </span>
            </div>
          )}
          {body}
          {confirmDelete}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full grid grid-cols-[24px_minmax(0,1fr)] gap-x-[10px]">
      <CommentAvatar
        user={answer.userMetadata}
        className="size-[24px] text-[11px] shadow-[0_0_0_3px_#fff]"
      />
      <div className="min-w-0 flex flex-col gap-[2px]">
        {!editing && (
          <div className="flex items-baseline gap-[6px] min-w-0">
            <span
              title={name}
              className="min-w-0 truncate text-xs leading-4 font-normal [unicode-bidi:plaintext]"
            >
              {name}
            </span>
            {time}
            <span className="flex-1" />
            {menu}
          </div>
        )}
        {body}
        {confirmDelete}
      </div>
    </div>
  );
};
