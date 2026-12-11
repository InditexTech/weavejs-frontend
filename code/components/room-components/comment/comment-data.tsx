// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { eventBus } from "@/components/utils/events-bus";
import { isCommentOwner } from "@/components/utils/users";
import { useGetSession } from "../hooks/use-get-session";
import type {
  ThreadAnswerEntity,
  ThreadEntity,
  ThreadStatus,
} from "../hooks/types";
import { useThread } from "./use-thread";
import { useThreadActions } from "./use-thread-actions";

export type ThreadData = {
  comment: UseQueryResult<{ thread?: ThreadEntity } | null>;
  answers: UseQueryResult<{ items?: ThreadAnswerEntity[] }>;
  handleRefreshComment: () => void;
  handleRefreshCommentAnswers: () => void;
};

export type ThreadActions = {
  setStatus: UseMutationResult<unknown, Error, ThreadStatus>;
  editThread: UseMutationResult<unknown, Error, string>;
  removeThread: UseMutationResult<unknown, Error, void>;
  reply: UseMutationResult<unknown, Error, string>;
  editAnswer: UseMutationResult<
    unknown,
    Error,
    { answerId: string; content: string }
  >;
  removeAnswer: UseMutationResult<unknown, Error, string>;
};

type Author = {
  userId?: string;
  userMetadata?: { id?: string; name?: string };
};

/**
 * Where the comments come from. The room and the standalone use case keep them in
 * different places, but both show them with the same popup and the same thread view.
 */
export type CommentDataSource = {
  useThread: (threadId: string | null) => ThreadData;
  useActions: (threadId: string | null) => ThreadActions;
  /** Whether the signed-in user wrote this comment or reply. */
  useIsOwner: () => (author: Author) => boolean;
  /** Called when any comment changed, here or in another part of the page. */
  subscribeChanged: (listener: () => void) => () => void;
};

export const roomCommentData: CommentDataSource = {
  useThread,
  useActions: useThreadActions,
  useIsOwner: () => {
    const { session } = useGetSession();
    const userId = session?.user?.id;
    return React.useCallback(
      (author: Author) => isCommentOwner(author, userId),
      [userId],
    );
  },
  subscribeChanged: (listener) => {
    eventBus.on("onCommentsChanged", listener);
    return () => {
      eventBus.off("onCommentsChanged", listener);
    };
  },
};

const CommentDataContext =
  React.createContext<CommentDataSource>(roomCommentData);

export const CommentDataProvider = ({
  source,
  children,
}: Readonly<{ source: CommentDataSource; children: React.ReactNode }>) => (
  <CommentDataContext.Provider value={source}>
    {children}
  </CommentDataContext.Provider>
);

export const useCommentData = () => React.useContext(CommentDataContext);
