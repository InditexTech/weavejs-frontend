// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { WeaveStoreAzureWebPubsub } from "@inditextech/weave-store-azure-web-pubsub/client";
import { useCollaborationRoom } from "@/store/store";
import { getPageByIndex } from "@/api/pages/get-page-by-index";
import { getRoomData } from "@/components/utils/data";

/** Opens the page with this number (and id, when it is known), falling back to opening it empty when its data is not there. */
export function useSwitchPage() {
  const instance = useWeave((state) => state.instance);

  const roomId = useCollaborationRoom((state) => state.room);
  const setPagesActualPage = useCollaborationRoom(
    (state) => state.setPagesActualPage,
  );
  const setPagesActualPageId = useCollaborationRoom(
    (state) => state.setPagesActualPageId,
  );
  const setRoomDataStatus = useCollaborationRoom(
    (state) => state.setRoomDataStatus,
  );
  const setRoomImageFallback = useCollaborationRoom(
    (state) => state.setRoomImageFallback,
  );

  const queryClient = useQueryClient();

  return React.useCallback(
    async (pageIndex: number, knownPageId?: string) => {
      if (!instance) return;

      if (!roomId || pageIndex < 1) return;

      const store = instance.getStore() as WeaveStoreAzureWebPubsub;

      // a page that is already known does not need to be asked for
      const pageElement = knownPageId
        ? { pageId: knownPageId }
        : await queryClient.fetchQuery({
            queryKey: ["getPageByIndex", roomId, pageIndex],
            queryFn: () => getPageByIndex(roomId, pageIndex),
          });

      if (!pageElement) {
        return;
      }

      try {
        const offlineData = await WeaveStoreAzureWebPubsub.roomHasIndexedDbData(
          pageElement.pageId,
        );

        if (!offlineData) {
          const { roomData: data } = await getRoomData(
            queryClient,
            roomId,
            pageElement.pageId,
            setRoomDataStatus,
            setRoomImageFallback,
          );
          store.switchToRoom(pageElement.pageId, data);
        } else {
          store.switchToRoom(pageElement.pageId, undefined);
        }
        // eslint-disable-next-line no-empty
      } catch {
        store.switchToRoom(pageElement.pageId, undefined);
      }

      setPagesActualPage(pageIndex);
      setPagesActualPageId(pageElement.pageId);
    },
    [
      instance,
      queryClient,
      setPagesActualPage,
      setPagesActualPageId,
      setRoomDataStatus,
      setRoomImageFallback,
      roomId,
    ],
  );
}
