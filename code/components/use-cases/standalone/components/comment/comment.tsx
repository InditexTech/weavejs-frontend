// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WeaveElementInstance } from "@inditextech/weave-types";
import { CommentCreating } from "@/components/room-components/comment/comment.creating";
import { CommentViewing } from "@/components/room-components/comment/comment.viewing";
import { CommentDataProvider } from "@/components/room-components/comment/comment-data";
import { standaloneCommentData } from "../../hooks/use-standalone-comment-data";
import {
  WeaveCommentNodeCreateAction,
  WeaveCommentNodeViewAction,
} from "@inditextech/weave-sdk";

const queryClient = new QueryClient();

type CommentProps = {
  node: WeaveElementInstance;
} & (
  | {
      action: "creating";
      finish: (
        node: WeaveElementInstance,
        content: string,
        action: WeaveCommentNodeCreateAction,
      ) => void;
      close: () => void;
    }
  | {
      action: "viewing";
      finish: (
        node: WeaveElementInstance,
        content: string,
        action: WeaveCommentNodeViewAction,
      ) => void;
      close: () => void;
    }
);

export const Comment = ({
  node,
  action,
  finish,
  close,
}: Readonly<CommentProps>) => {
  if (action === "creating") {
    return <CommentCreating node={node} finish={finish} close={close} />;
  }

  if (action === "viewing") {
    return (
      <QueryClientProvider client={queryClient}>
        <CommentDataProvider source={standaloneCommentData}>
          <CommentViewing node={node} finish={finish} close={close} />
        </CommentDataProvider>
      </QueryClientProvider>
    );
  }

  return null;
};
