// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { delStandaloneThread } from "@/api/standalone/del-standalone-thread";
import { delStandaloneThreadAnswer } from "@/api/standalone/del-standalone-thread-answer";
import { getStandaloneThread } from "@/api/standalone/get-standalone-thread";
import { getStandaloneThreadAnswers } from "@/api/standalone/get-standalone-thread-answers";
import { postStandaloneThreadAnswer } from "@/api/standalone/post-standalone-thread-answer";
import { putStandaloneThread } from "@/api/standalone/put-standalone-thread";
import { putStandaloneThreadAnswer } from "@/api/standalone/put-standalone-thread-answer";
import type { CommentDataSource } from "@/components/room-components/comment/comment-data";
import type { ThreadStatus } from "@/components/room-components/hooks/types";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { useStandaloneUseCase } from "../store/store";

export const STANDALONE_COMMENT_CHANGED = "onStandaloneCommentChanged";

const useScope = () => {
  const { session } = useGetSession();

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const imageId = useStandaloneUseCase((state) => state.managing.imageId);

  return { session, instanceId, imageId };
};

/** The comments of an image in the standalone use case: its own endpoints and its own keys. */
export const standaloneCommentData: CommentDataSource = {
  useThread: (threadId) => {
    const { session, instanceId, imageId } = useScope();
    const queryClient = useQueryClient();

    const comment = useQuery({
      queryKey: ["standaloneComment", instanceId, imageId, threadId],
      queryFn: () =>
        getStandaloneThread({
          instanceId: instanceId ?? "",
          imageId: imageId ?? "",
          threadId: threadId ?? "",
          userId: session?.user.name ?? "",
        }),
      enabled: threadId !== null,
      retry: 1,
    });

    const answers = useQuery({
      queryKey: ["standaloneComment-answers", instanceId, imageId, threadId],
      queryFn: () =>
        getStandaloneThreadAnswers(
          instanceId,
          imageId ?? "",
          threadId ?? "",
          false,
        ),
      enabled: threadId !== null,
      retry: 1,
    });

    const handleRefreshComment = React.useCallback(() => {
      queryClient.invalidateQueries({
        queryKey: ["standaloneComment", instanceId, imageId, threadId],
      });
    }, [queryClient, instanceId, imageId, threadId]);

    const handleRefreshCommentAnswers = React.useCallback(() => {
      queryClient.invalidateQueries({
        queryKey: ["standaloneComment-answers", instanceId, imageId, threadId],
      });
    }, [queryClient, instanceId, imageId, threadId]);

    return {
      comment,
      answers,
      handleRefreshComment,
      handleRefreshCommentAnswers,
    };
  },

  useActions: (threadId) => {
    const { session, instanceId, imageId } = useScope();
    const queryClient = useQueryClient();

    const request = () => {
      if (!session || threadId === null || !instanceId || !imageId) {
        throw new Error("There is no session, instance, image or thread");
      }

      return {
        userId: session.user.name ?? "",
        instanceId,
        imageId,
        threadId,
      };
    };

    const changed = () => {
      queryClient.invalidateQueries({
        queryKey: ["standaloneComment", instanceId, imageId, threadId],
      });
      queryClient.invalidateQueries({
        queryKey: ["standaloneComment-answers", instanceId, imageId, threadId],
      });
      queryClient.invalidateQueries({
        queryKey: ["standaloneComments", instanceId, imageId],
      });
      window.dispatchEvent(new CustomEvent(STANDALONE_COMMENT_CHANGED));
    };

    const setStatus = useMutation({
      mutationFn: async (status: ThreadStatus) =>
        putStandaloneThread({ ...request(), status }),
      onSuccess: changed,
    });

    const editThread = useMutation({
      mutationFn: async (content: string) =>
        putStandaloneThread({ ...request(), content }),
      onSuccess: changed,
    });

    const removeThread = useMutation({
      mutationFn: async () => delStandaloneThread(request()),
      onSuccess: changed,
    });

    const reply = useMutation({
      mutationFn: async (content: string) =>
        postStandaloneThreadAnswer({
          ...request(),
          userMetadata: session!.user,
          content,
        }),
      onSuccess: changed,
    });

    const editAnswer = useMutation({
      mutationFn: async ({
        answerId,
        content,
      }: {
        answerId: string;
        content: string;
      }) => putStandaloneThreadAnswer({ ...request(), answerId, content }),
      onSuccess: changed,
    });

    const removeAnswer = useMutation({
      mutationFn: async (answerId: string) =>
        delStandaloneThreadAnswer({ ...request(), answerId }),
      onSuccess: changed,
    });

    return {
      setStatus,
      editThread,
      removeThread,
      reply,
      editAnswer,
      removeAnswer,
    };
  },

  // In the standalone use case a comment belongs to the user with that name.
  useIsOwner: () => {
    const { session } = useGetSession();
    const name = session?.user?.name;

    return React.useCallback(
      (author) => !!name && author.userMetadata?.name === name,
      [name],
    );
  },

  subscribeChanged: (listener) => {
    window.addEventListener(STANDALONE_COMMENT_CHANGED, listener);
    return () => {
      window.removeEventListener(STANDALONE_COMMENT_CHANGED, listener);
    };
  },
};
