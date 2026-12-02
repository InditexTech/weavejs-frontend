// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useOnInView } from "react-intersection-observer";
import { useCollaborationRoom } from "@/store/store";
import { Page } from "./page";
import { useCreatePage } from "../hooks/use-create-page";
import { usePagesData } from "../hooks/use-pages-data";
import { useSwitchPage } from "../hooks/use-switch-page";

/** The pages one under the other, each with its thumbnail, as the strip had them, with a card to add one. */
export const PagesColumn = () => {
  const createToastRef = React.useRef<string | number | null>(null);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  const roomId = useCollaborationRoom((state) => state.room);
  const setRoomPageAdding = useCollaborationRoom(
    (state) => state.setRoomPageAdding,
  );

  const { query, allPages } = usePagesData();
  const switchPage = useSwitchPage();
  const queryClient = useQueryClient();

  const ref = useOnInView(
    (inView) => {
      if (inView) query.fetchNextPage();
    },
    {
      threshold: 0.1,
      root,
      skip: !root,
      trackVisibility: true,
      delay: 500,
    },
  );

  const createPage = useCreatePage({
    roomId,
    toastRef: createToastRef,
    onCreated: async (page) => {
      queryClient.invalidateQueries({ queryKey: ["getPages", roomId ?? ""] });
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteList", roomId ?? ""],
      });
      await switchPage(allPages.length + 1, page.pageId);
      setRoomPageAdding(false);
    },
  });

  return (
    <div
      ref={setRoot}
      className="w-full h-full overflow-y-auto flex flex-col gap-3 p-[12px]"
    >
      {query.isFetching && allPages.length === 0 && (
        <div className="text-xs font-light text-center">loading pages</div>
      )}
      {!query.isFetching && allPages.length === 0 && (
        <div className="text-xs font-light text-center">no pages</div>
      )}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {allPages.map((page: any, index: number) => (
        <Page key={page.pageId} page={page} index={index} fluid />
      ))}
      {query.hasNextPage && (
        <div
          ref={(el) => {
            ref(el);
          }}
          className="h-[1px]"
        />
      )}
      {query.isFetchingNextPage && (
        <div className="text-xs font-light text-center">
          Loading more pages...
        </div>
      )}
      {!query.isFetching && !query.isFetchingNextPage && (
        <button
          type="button"
          aria-label="New page"
          className="shrink-0 aspect-video w-full border-[0.5px] border-[#c9c9c9] rounded-lg overflow-hidden flex justify-center items-center hover:bg-black/5 transition-colors cursor-pointer"
          onClick={() => {
            createToastRef.current = toast.loading("Creating page...", {
              duration: Infinity,
            });
            createPage.mutate({ name: `New page`, thumbnail: "" });
          }}
        >
          <Plus strokeWidth={1} size={32} />
        </button>
      )}
    </div>
  );
};
