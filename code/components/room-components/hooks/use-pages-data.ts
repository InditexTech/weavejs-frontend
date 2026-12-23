// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getPages } from "@/api/pages/get-pages";
import { useCollaborationRoom } from "@/store/store";

const PAGE_SIZE = 5;

/**
 * The pages of the room, a few at a time, kept in the store for the rest of the
 * room (the amount of them and the list). It is mounted for the whole room, so
 * they are known wherever they are shown; whoever shows them reads the same query.
 */
export function usePagesData() {
  const roomId = useCollaborationRoom((state) => state.room);
  const setPagesAmount = useCollaborationRoom((state) => state.setPagesAmount);
  const setPagesActualPages = useCollaborationRoom(
    (state) => state.setPagesActualPages,
  );

  const query = useInfiniteQuery({
    queryKey: ["getPagesInfiniteList", roomId ?? ""],
    initialPageParam: 0 as number,
    getNextPageParam: (lastPage, allPages) => {
      const loadedSoFar = allPages.reduce(
        (sum, page) => sum + page.items.length,
        0,
      );
      if (loadedSoFar < lastPage.total) {
        return loadedSoFar; // next offset
      }
      return undefined; // no more pages
    },
    queryFn: async ({ pageParam = 0 }: { pageParam: number }) => {
      if (!roomId) return { items: [], total: 0 };

      return (await getPages(
        roomId,
        "active",
        pageParam,
        PAGE_SIZE,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      )) as any;
    },
    refetchOnWindowFocus: false,
    enabled: roomId !== undefined,
  });

  const allPages = React.useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (query.data?.pages.flatMap((page: any) => page.items ?? []) ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      []) as any[];
  }, [query.data]);

  React.useEffect(() => {
    setPagesActualPages(allPages);
  }, [allPages, setPagesActualPages]);

  React.useEffect(() => {
    if (query.data?.pages) {
      const totalPages = query.data.pages[0]?.total || 0;
      setPagesAmount(totalPages);
    }
  }, [query.data, setPagesAmount]);

  return { query, allPages };
}
