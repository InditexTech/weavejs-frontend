// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getThread } from "@/api/get-thread";
import { getThreadAnswers } from "@/api/get-thread-answers";
import { useCollaborationRoom } from "@/store/store";
import { useGetSession } from "../hooks/use-get-session";

/** The thread and its answers, by thread id: shared by the popover and the sidebar. */
export const useThread = (threadId: string | null) => {
  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const pageId = useCollaborationRoom((state) => state.pages.actualPageId);

  const queryClient = useQueryClient();

  const comment = useQuery({
    queryKey: ["comment", pageId ?? "", threadId],
    queryFn: () => {
      return getThread({
        roomId: pageId ?? "",
        threadId: threadId ?? "",
        userId: session?.user.id ?? "",
        clientId: clientId ?? "",
      });
    },
    enabled: threadId !== null,
    retry: 1,
  });

  const answers = useQuery({
    queryKey: ["comment-answers", pageId ?? "", threadId],
    queryFn: () => {
      return getThreadAnswers(pageId ?? "", threadId ?? "", false);
    },
    enabled: threadId !== null,
    retry: 1,
  });

  const handleRefreshComment = React.useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: ["comment", pageId ?? "", threadId],
    });
  }, [queryClient, pageId, threadId]);

  const handleRefreshCommentAnswers = React.useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: ["comment-answers", pageId ?? "", threadId],
    });
  }, [queryClient, pageId, threadId]);

  return {
    comment,
    answers,
    handleRefreshComment,
    handleRefreshCommentAnswers,
  };
};
