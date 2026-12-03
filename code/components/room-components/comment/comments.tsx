// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Badge } from "@/components/ui/badge";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { SidebarSelector } from "../sidebar-selector";
import { useCollaborationRoom } from "@/store/store";
import { Ellipsis, Check, Clock } from "lucide-react";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { getThreads } from "@/api/get-threads";
import { useWeave } from "@inditextech/weave-react";
import { ThreadEntity } from "../hooks/types";
import { eventBus } from "@/components/utils/events-bus";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import { Checkbox } from "@/components/ui/checkbox";
import {
  WeaveCommentNode,
  WeaveCommentsRendererPlugin,
} from "@inditextech/weave-sdk";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { cn } from "@/lib/utils";
import { CommentsComment } from "./comments.comment";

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

  const [menuOpen, setMenuOpen] = React.useState(false);

  const queryClient = useQueryClient();

  const handleRefreshComments = React.useCallback(() => {
    const queryKey = ["comments", pageId ?? ""];
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, pageId]);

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

  return (
    <div
      className={cn("w-full h-full", {
        ["hidden pointer-events-none"]:
          sidebarActive !== SIDEBAR_ELEMENTS.comments,
        ["flex flex-col pointer-events-auto"]:
          sidebarActive === SIDEBAR_ELEMENTS.comments,
      })}
    >
      <SidebarHeader
        actions={
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <HeaderAction
                icon={
                  <Ellipsis
                    size={20}
                    className="group-disabled:text-[#cccccc]"
                    strokeWidth={1}
                  />
                }
                ariaLabel="More options"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                }}
                tooltipSideOffset={4}
                tooltipSide="bottom"
                tooltipAlign="end"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="bottom"
              align="end"
              sideOffset={12}
              className={MENU_SURFACE}
            >
              <DropdownMenuItem
                className={MENU_ITEM}
                onClick={() => {
                  if (!instance) {
                    return;
                  }

                  const newCommentsStatus =
                    commentsStatus === "pending" ? "all" : "pending";
                  setCommentsStatus(newCommentsStatus);
                  setMenuOpen(false);

                  const commentsHandler =
                    instance.getNodeHandler<WeaveCommentNode<ThreadEntity>>(
                      "comment",
                    );

                  if (commentsHandler) {
                    commentsHandler.setShowResolved(
                      newCommentsStatus === "all",
                    );
                  }

                  handleRefreshComments();
                }}
              >
                <Checkbox checked={commentsStatus === "all"} />
                Show resolved comments
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        <SidebarSelector title="Comments" />
      </SidebarHeader>
      {isLoading && (
        <div className="w-full flex-1 min-h-0 font-inter text-sm flex justify-center items-center">
          Loading...
        </div>
      )}
      {!isLoading && error && (
        <div
          role="alert"
          className="w-full py-[32px] px-[24px] font-inter text-sm font-light flex flex-col justify-center items-center text-center gap-2"
        >
          <b className="font-normal text-[14px]">Couldn't load comments</b>
          <button
            type="button"
            className="text-[12px] text-[#1a1aff] hover:underline cursor-pointer"
            onClick={() => {
              refetch();
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!isLoading && !error && (data?.items?.length ?? 0) === 0 && (
        <div className="w-full py-[32px] px-[24px] font-inter text-sm font-light flex flex-col justify-center items-center text-center">
          <b className="font-normal text-[14px]">No comments yet</b>
          <span className="text-[12px]">
            Comments added to the page show here
          </span>
        </div>
      )}
      {!isLoading && !error && (data?.items?.length ?? 0) > 0 && (
        <ScrollArea className="w-full flex-1 min-h-0 overflow-auto">
          <div className="flex flex-col gap-3 w-full p-[12px]">
            {data?.items.map((thread: ThreadEntity, index: number) => {
              return (
                <CommentsComment
                  key={thread.threadId}
                  thread={thread}
                  index={index}
                  amountOfComments={data?.items.length ?? 0}
                />
              );
            })}
          </div>
        </ScrollArea>
      )}
      <div className="mt-auto shrink-0 w-full h-[40px] px-[24px] flex gap-3 justify-center items-center border-t border-[#c9c9c9]">
        <div className="flex justify-start items-center gap-2">
          <div className="flex gap-1 font-inter text-xs text-[#b34200] items-center">
            <Clock strokeWidth={1} size={16} /> pending
          </div>
          <Badge variant="secondary" className="font-inter !text-xs">
            {data?.items?.filter((c: ThreadEntity) => c.status === "pending")
              .length ?? 0}
          </Badge>
        </div>
        {commentsStatus === "all" && (
          <>
            <div>·</div>
            <div className="flex justify-start items-center gap-2">
              <div className="flex gap-1 font-inter text-xs text-[#238830] items-center">
                <Check strokeWidth={1} size={16} /> resolved
              </div>
              <Badge variant="secondary" className="font-inter !text-xs">
                {data?.items?.filter(
                  (c: ThreadEntity) => c.status === "resolved",
                ).length ?? 0}
              </Badge>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
