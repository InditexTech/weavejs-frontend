// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import { WeaveElementInstance } from "@inditextech/weave-types";
import React from "react";
import { ThreadEntity } from "../hooks/types";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { useThread } from "./use-thread";

type UseCommentProps = {
  node: WeaveElementInstance;
};

export const useComment = ({ node }: Readonly<UseCommentProps>) => {
  const instance = useWeave((state) => state.instance);

  const commentId: string | null = React.useMemo(() => {
    if (!instance) return null;

    const commentHandler =
      instance.getNodeHandler<WeaveCommentNode<ThreadEntity>>("comment");

    if (commentHandler) {
      return commentHandler.getCommentId(node);
    }

    return null;
  }, [instance, node]);

  return { commentId, ...useThread(commentId) };
};
