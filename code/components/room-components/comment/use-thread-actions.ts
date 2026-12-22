// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { delThread } from "@/api/del-thread";
import { delThreadAnswer } from "@/api/del-thread-answer";
import { postThreadAnswer } from "@/api/post-thread-answer";
import { putThread } from "@/api/put-thread";
import { putThreadAnswer } from "@/api/put-thread-answer";
import { eventBus } from "@/components/utils/events-bus";
import { useCollaborationRoom } from "@/store/store";
import { useGetSession } from "../hooks/use-get-session";
import type { ThreadStatus } from "../hooks/types";

/** Every change to a thread, with no side effect on the screen: the caller shows errors. */
export const useThreadActions = (threadId: string | null) => {
  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const pageId = useCollaborationRoom((state) => state.pages.actualPageId);

  const queryClient = useQueryClient();

  const request = () => {
    if (!session || threadId === null) {
      throw new Error("There is no session or thread");
    }

    return {
      userId: session.user.id ?? "",
      clientId: clientId ?? "",
      roomId: pageId ?? "",
      threadId,
    };
  };

  const refreshComment = () =>
    queryClient.invalidateQueries({
      queryKey: ["comment", pageId ?? "", threadId],
    });
  const refreshAnswers = () =>
    queryClient.invalidateQueries({
      queryKey: ["comment-answers", pageId ?? "", threadId],
    });

  const setStatus = useMutation({
    mutationFn: async (status: ThreadStatus) =>
      putThread({ ...request(), status }),
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
      refreshComment();
    },
  });

  const editThread = useMutation({
    mutationFn: async (content: string) => putThread({ ...request(), content }),
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
      refreshComment();
    },
  });

  const removeThread = useMutation({
    mutationFn: async () => delThread(request()),
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
    },
  });

  const reply = useMutation({
    mutationFn: async (content: string) => {
      const current = request();
      return postThreadAnswer({
        ...current,
        userMetadata: session!.user,
        content,
      });
    },
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
      refreshAnswers();
    },
  });

  const editAnswer = useMutation({
    mutationFn: async ({
      answerId,
      content,
    }: {
      answerId: string;
      content: string;
    }) => putThreadAnswer({ ...request(), answerId, content }),
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
      refreshAnswers();
    },
  });

  const removeAnswer = useMutation({
    mutationFn: async (answerId: string) =>
      delThreadAnswer({ ...request(), answerId }),
    onSuccess: () => {
      eventBus.emit("onCommentsChanged");
      refreshAnswers();
    },
  });

  return {
    setStatus,
    editThread,
    removeThread,
    reply,
    editAnswer,
    removeAnswer,
  };
};
