// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarSelector } from "../sidebar-selector";
import { useCollaborationRoom } from "@/store/store";
import { CheckCheck } from "lucide-react";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { getThreads } from "@/api/get-threads";
import { useWeave } from "@inditextech/weave-react";
import { ThreadEntity } from "../hooks/types";
import { eventBus } from "@/components/utils/events-bus";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import {
  WeaveCommentNode,
  WeaveCommentsRendererPlugin,
} from "@inditextech/weave-sdk";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { PanelFooter } from "../panel-footer";
import { cn } from "@/lib/utils";
import { CommentsComment } from "./comments.comment";
import { CommentThreadView } from "./comment-thread-view";

export const Comments = () => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);

  const pageId = useCollaborationRoom((state) => state.pages.actualPageId);
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const commentsStatus = useCollaborationRoom((state) => state.comments.status);
  const setCommentsStatus = useCollaborationRoom(
    (state) => state.setCommentsStatus,
  );

  const [openThreadId, setOpenThreadId] = React.useState<string | null>(null);

  const queryClient = useQueryClient();

  const handleRefreshComments = React.useCallback(() => {
    const queryKey = ["comments", pageId ?? ""];
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, pageId]);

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

  const { data, refetch, error, isLoading } = useQuery({
    queryKey: ["comments", pageId ?? ""],
    queryFn: () => {
      if (!pageId) {
        return Promise.resolve({ items: [], total: 0 });
      }

      return getThreads(pageId ?? "", commentsStatus, true);
    },
    enabled: typeof instance !== "undefined",
  });

  React.useEffect(() => {
    const handlerCommentsChanged = () => {
      handleRefreshComments();
    };

    eventBus.on("onCommentsChanged", handlerCommentsChanged);

    return () => {
      eventBus.off("onCommentsChanged", handlerCommentsChanged);
    };
  }, [handleRefreshComments]);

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

  const pendingCount =
    data?.items?.filter((c: ThreadEntity) => c.status === "pending").length ??
    0;
  const resolvedCount =
    data?.items?.filter((c: ThreadEntity) => c.status === "resolved").length ??
    0;

  return (
    <div
      className={cn("w-full h-full", {
        ["hidden pointer-events-none"]:
          sidebarActive !== SIDEBAR_ELEMENTS.comments,
        ["flex flex-col pointer-events-auto"]:
          sidebarActive === SIDEBAR_ELEMENTS.comments,
      })}
    >
      {openThreadId !== null ? (
        <CommentThreadView
          threadId={openThreadId}
          onBack={() => setOpenThreadId(null)}
        />
      ) : (
        <>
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
            <SidebarSelector title="Comments" />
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
          {!isLoading && !error && (data?.items?.length ?? 0) === 0 && (
            <div className="w-full py-[32px] px-[24px] font-light flex flex-col justify-center items-center text-center">
              <b className="font-normal text-sm">No comments yet</b>
              <span className="text-xs">
                Comments added to the page show here
              </span>
            </div>
          )}
          {!isLoading && !error && (data?.items?.length ?? 0) > 0 && (
            <ScrollArea className="w-full flex-1 min-h-0 overflow-auto">
              <div className="flex flex-col w-full divide-y-[0.5px] divide-[#c9c9c9]">
                {data?.items.map((thread: ThreadEntity, index: number) => {
                  return (
                    <CommentsComment
                      key={thread.threadId}
                      thread={thread}
                      index={index}
                      amountOfComments={data?.items.length ?? 0}
                      onOpen={setOpenThreadId}
                    />
                  );
                })}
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
        </>
      )}
    </div>
  );
};
