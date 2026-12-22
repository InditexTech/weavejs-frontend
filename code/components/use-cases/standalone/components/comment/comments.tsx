// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCheck } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import { WeaveCommentsRendererPlugin } from "@inditextech/weave-sdk";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarHeader } from "@/components/room-components/sidebar-header";
import { HeaderAction } from "@/components/room-components/header-action";
import { PanelFooter } from "@/components/room-components/panel-footer";
import { getStandaloneThreads } from "@/api/standalone/get-standalone-threads";
import { WeaveCommentNode } from "@inditextech/weave-sdk";
import { useStandaloneUseCase } from "../../store/store";
import { useComment } from "../../hooks/use-comment";
import { ThreadEntity } from "./types";
import { CommentsComment } from "./comments.comment";
import { CommentThreadView } from "@/components/room-components/comment/comment-thread-view";
import { CommentDataProvider } from "@/components/room-components/comment/comment-data";
import { standaloneCommentData } from "../../hooks/use-standalone-comment-data";

export const Comments = () => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const activeSidebar = useStandaloneUseCase((state) => state.sidebar.active);
  const commentsStatus = useStandaloneUseCase((state) => state.comments.status);
  const setCommentsStatus = useStandaloneUseCase(
    (state) => state.setCommentsStatus,
  );

  const { handleRefreshComments } = useComment({ node: null });

  const [openThreadId, setOpenThreadId] = React.useState<string | null>(null);

  const { data, refetch, error, isLoading } = useQuery({
    queryKey: ["standaloneComments", instanceId, managingImageId],
    queryFn: () => {
      if (!instanceId || !managingImageId) {
        return Promise.resolve({ items: [], total: 0 });
      }

      return getStandaloneThreads(
        instanceId,
        managingImageId,
        commentsStatus,
        true,
      );
    },
    staleTime: 0,
    enabled:
      typeof instance !== "undefined" &&
      instanceId !== null &&
      managingImageId !== null,
  });

  const handleToggleResolved = React.useCallback(() => {
    if (!instance) {
      return;
    }

    const newCommentsStatus = commentsStatus === "pending" ? "all" : "pending";
    setCommentsStatus(newCommentsStatus);

    const commentsHandler =
      instance.getNodeHandler<WeaveCommentNode<ThreadEntity>>("comment");

    if (commentsHandler) {
      commentsHandler.setShowResolved(newCommentsStatus === "all");
    }

    handleRefreshComments();
  }, [instance, commentsStatus, setCommentsStatus, handleRefreshComments]);

  React.useEffect(() => {
    refetch();
  }, [commentsStatus, refetch]);

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    if (isLoading && error) {
      return;
    }

    if (status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded && data?.items) {
      const commentsRendererPlugin =
        instance.getPlugin<WeaveCommentsRendererPlugin<ThreadEntity>>(
          "commentsRenderer",
        );
      commentsRendererPlugin?.setComments(data.items);
      commentsRendererPlugin?.render();
    }
  }, [instance, status, roomLoaded, data?.items, error, isLoading]);

  if (activeSidebar !== "comments") {
    return null;
  }

  const items: ThreadEntity[] = data?.items ?? [];
  const pendingCount = items.filter((c) => c.status === "pending").length;
  const resolvedCount = items.filter((c) => c.status === "resolved").length;

  if (openThreadId !== null) {
    return (
      <div className="w-full h-full flex flex-col">
        <CommentDataProvider source={standaloneCommentData}>
          <CommentThreadView
            threadId={openThreadId}
            onBack={() => setOpenThreadId(null)}
          />
        </CommentDataProvider>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <SidebarHeader
        actions={
          <HeaderAction
            icon={<CheckCheck />}
            label={
              commentsStatus === "all"
                ? "Hide resolved comments"
                : "Show resolved comments"
            }
            pressed={commentsStatus === "all"}
            onClick={handleToggleResolved}
          />
        }
      >
        <span className="ml-[4px] text-[15px] leading-[22px]">Comments</span>
      </SidebarHeader>
      {isLoading && (
        <div className="w-full flex-1 min-h-0 flex justify-center items-center">
          Loading comments…
        </div>
      )}
      {!isLoading && error && (
        <div
          role="alert"
          className="w-full py-[32px] px-[24px] font-light flex flex-col justify-center items-center text-center gap-2"
        >
          <b className="font-normal text-sm">Couldn't load comments</b>
          <button
            type="button"
            className="text-xs text-[#1a1aff] hover:underline cursor-pointer"
            onClick={() => {
              refetch();
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!isLoading && !error && items.length === 0 && (
        <div className="w-full py-[32px] px-[24px] font-light flex flex-col justify-center items-center text-center">
          <b className="font-normal text-sm">No comments yet</b>
          <span className="text-xs">Comments added to the image show here</span>
        </div>
      )}
      {!isLoading && !error && items.length > 0 && (
        <ScrollArea className="w-full flex-1 min-h-0 overflow-auto">
          <div className="flex flex-col w-full divide-y-[0.5px] divide-[#c9c9c9]">
            {items.map((thread, index) => (
              <CommentsComment
                key={thread.threadId}
                thread={thread}
                index={index}
                amountOfComments={items.length}
                onOpen={setOpenThreadId}
              />
            ))}
          </div>
        </ScrollArea>
      )}
      <PanelFooter>
        <span>{pendingCount.toLocaleString("en-US")} pending</span>
        {commentsStatus === "all" && (
          <>
            <span aria-hidden="true" className="px-[6px]">
              ·
            </span>
            <span>{resolvedCount.toLocaleString("en-US")} resolved</span>
          </>
        )}
      </PanelFooter>
    </div>
  );
};
