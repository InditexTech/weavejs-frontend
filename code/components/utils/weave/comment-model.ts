// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_COMMENT_STATUS,
  type WeaveCommentNodeModel,
} from "@inditextech/weave-sdk";
import type { ThreadEntity } from "@/components/room-components/hooks/types";
import { getInitials } from "@/components/utils/users";

/**
 * `getUserImage` is read by the Weave.js release that draws the author photo on the
 * pin. A release without it ignores the function, so the pin keeps the initials.
 */
export type CommentNodeModel<T> = WeaveCommentNodeModel<T> & {
  getUserImage?: (comment: T) => string | undefined;
};

/** How the comment pin reads a thread: the same in the room and in the standalone use case. */
export const commentNodeModel: CommentNodeModel<ThreadEntity> = {
  getDate: (comment) => (comment.updatedAt as unknown as string) ?? "",
  getId: (comment) => comment.threadId,
  getUserId: (comment) => comment.userMetadata.name,
  getStatus: (comment) => comment.status,
  getUserShortName: (comment) => getInitials(comment.userMetadata.name),
  getUserFullName: (comment) => comment.userMetadata.name,
  getUserImage: (comment) => comment.userMetadata.image || undefined,
  canUserDrag: () => true,
  getContent: (comment) => comment.content,
  setMarkResolved: (comment) => ({
    ...comment,
    status: WEAVE_COMMENT_STATUS.RESOLVED,
  }),
  setContent: (comment, content) => ({ ...comment, content }),
};
