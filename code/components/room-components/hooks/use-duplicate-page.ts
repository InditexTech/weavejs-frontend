// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveStoreAzureWebPubsub } from "@inditextech/weave-store-azure-web-pubsub/client";
import { postPage } from "@/api/pages/post-page";
import { useCollaborationRoom } from "@/store/store";

/** Makes a new page with what the open page has now, and opens it. */
export function useDuplicatePage() {
  const instance = useWeave((state) => state.instance);

  const roomId = useCollaborationRoom((state) => state.room);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const setRoomPageAdding = useCollaborationRoom(
    (state) => state.setRoomPageAdding,
  );
  const setPagesActualPage = useCollaborationRoom(
    (state) => state.setPagesActualPage,
  );
  const setPagesActualPageId = useCollaborationRoom(
    (state) => state.setPagesActualPageId,
  );

  const allPages = useCollaborationRoom((state) => state.pages.actualPages);
  const queryClient = useQueryClient();

  return React.useCallback(async () => {
    if (!instance || !roomId) return;

    const store = instance.getStore() as WeaveStoreAzureWebPubsub;
    const snapshot = store.getStateSnapshot();
    const current = allPages.find(
      (page: { pageId: string }) => page.pageId === actualPageId,
    );
    const name = current?.name ? `${current.name} copy` : "New page";

    const loading = toast.loading("Duplicating page…", { duration: Infinity });
    setRoomPageAdding(true);

    try {
      const page = await postPage(roomId, { name, thumbnail: "" });

      queryClient.invalidateQueries({ queryKey: ["getPages", roomId] });
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteList", roomId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["getAllPages", roomId],
      });

      await store.switchToRoom(page.pageId, snapshot);
      setPagesActualPage(allPages.length + 1);
      setPagesActualPageId(page.pageId);
    } catch {
      toast.error("Couldn't duplicate the page. Try again.");
    } finally {
      toast.dismiss(loading);
      setRoomPageAdding(false);
    }
  }, [
    instance,
    roomId,
    actualPageId,
    allPages,
    queryClient,
    setRoomPageAdding,
    setPagesActualPage,
    setPagesActualPageId,
  ]);
}
